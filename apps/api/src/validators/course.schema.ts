import { z } from 'zod';
import { CourseAssignmentRole } from '@prisma/client';

export const createCourseSchema = z.object({
  code: z.string().min(2).max(20),
  name: z.string().min(2).max(160),
  departmentId: z.string().uuid().optional(),
  department: z.string().min(2).max(160).optional(),
  semester: z.string().max(40).optional(),
  units: z
    .array(
      z.object({
        unitNumber: z.coerce.number().int().min(1).max(20),
        title: z.string().min(2).max(160),
        description: z.string().max(500).optional()
      })
    )
    .optional()
});

export const addUnitSchema = z.object({
  unitNumber: z.coerce.number().int().min(1).max(20),
  title: z.string().min(2).max(160),
  description: z.string().max(500).optional()
});

export const assignFacultySchema = z.object({
  userId: z.string().uuid(),
  assignmentRole: z.nativeEnum(CourseAssignmentRole)
});
