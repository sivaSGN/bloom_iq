import fs from 'fs/promises';
import path from 'path';
import { MaterialStatus } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import type { AuthUser } from '../middleware/auth.js';
import { HttpError } from '../middleware/errorHandler.js';
import { assertCourseAccess, isAdmin, ownCourseFilter } from './access.js';
import { ingestMaterialPdf } from './aiClient.js';

export async function listMaterials(user: AuthUser, courseId?: string) {
  const courseFilter = await ownCourseFilter(user, courseId);
  return prisma.material.findMany({
    where: {
      ...courseFilter,
      ...(isAdmin(user) ? {} : { uploadedById: user.id })
    },
    orderBy: { createdAt: 'desc' },
    include: {
      course: { select: { id: true, code: true, name: true } },
      unit: { select: { id: true, unitNumber: true, title: true } },
      uploadedBy: { select: { id: true, name: true } }
    }
  });
}

export async function uploadAndIndexMaterial(
  user: AuthUser,
  input: {
    courseId: string;
    unitId?: string;
    title?: string;
    file: Express.Multer.File;
  }
) {
  await assertCourseAccess(user, input.courseId);

  const course = await prisma.course.findUnique({ where: { id: input.courseId } });
  if (!course) throw new HttpError(404, 'Course not found');

  const material = await prisma.material.create({
    data: {
      courseId: input.courseId,
      unitId: input.unitId || null,
      uploadedById: user.id,
      title: input.title?.trim() || path.parse(input.file.originalname).name,
      fileName: input.file.originalname,
      mimeType: input.file.mimetype || 'application/pdf',
      storagePath: input.file.path,
      fileSize: input.file.size,
      status: MaterialStatus.PROCESSING
    }
  });

  try {
    const ingest = await ingestMaterialPdf({
      materialId: material.id,
      courseId: material.courseId,
      unitId: material.unitId,
      filePath: material.storagePath,
      fileName: material.fileName
    });

    const updated = await prisma.material.update({
      where: { id: material.id },
      data: {
        status: MaterialStatus.READY,
        chunkCount: ingest.chunk_count
      },
      include: {
        course: { select: { id: true, code: true, name: true } },
        unit: { select: { id: true, unitNumber: true, title: true } },
        uploadedBy: { select: { id: true, name: true } }
      }
    });

    return { material: updated };
  } catch (aiErr) {
    const message = aiErr instanceof Error ? aiErr.message : 'PDF ingestion failed';
    const failed = await prisma.material.update({
      where: { id: material.id },
      data: { status: MaterialStatus.FAILED, errorMessage: message },
      include: {
        course: { select: { id: true, code: true, name: true } },
        unit: { select: { id: true, unitNumber: true, title: true } },
        uploadedBy: { select: { id: true, name: true } }
      }
    });
    return { material: failed, warning: message };
  }
}

export async function deleteMaterial(user: AuthUser, materialId: string) {
  const existing = await prisma.material.findUnique({ where: { id: materialId } });
  if (!existing) throw new HttpError(404, 'Material not found');

  await assertCourseAccess(user, existing.courseId);
  if (!isAdmin(user) && existing.uploadedById !== user.id) {
    throw new HttpError(403, 'You can only delete your own materials');
  }

  await prisma.material.delete({ where: { id: existing.id } });
  await fs.unlink(existing.storagePath).catch(() => undefined);
}
