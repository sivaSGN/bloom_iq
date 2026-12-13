import { Prisma, WorkflowStage } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import type { AuthUser } from '../middleware/auth.js';
import { isAdmin, ownCoursesWhere } from './access.js';

export async function getDashboardStats(user: AuthUser) {
  const admin = isAdmin(user);
  const courseWhere = ownCoursesWhere(user);
  const materialWhere: Prisma.MaterialWhereInput = admin
    ? {}
    : { uploadedById: user.id, course: courseWhere };
  const questionBaseWhere: Prisma.QuestionWhereInput = admin
    ? {}
    : { createdById: user.id, course: courseWhere };
  const paperWhere: Prisma.QuestionPaperWhereInput = admin
    ? {}
    : { createdById: user.id, course: courseWhere };

  const [
    coursesCount,
    materialsCount,
    pendingMcCount,
    pendingPcCount,
    approvedQuestionsCount,
    papersCount,
    recentCourses,
    recentPapers
  ] = await Promise.all([
    prisma.course.count({ where: courseWhere }),
    prisma.material.count({ where: materialWhere }),
    prisma.question.count({ where: { ...questionBaseWhere, workflowStage: WorkflowStage.PENDING_MC } }),
    prisma.question.count({ where: { ...questionBaseWhere, workflowStage: WorkflowStage.PENDING_PC } }),
    prisma.question.count({ where: { ...questionBaseWhere, workflowStage: WorkflowStage.APPROVED } }),
    prisma.questionPaper.count({ where: paperWhere }),
    prisma.course.findMany({
      where: courseWhere,
      take: 5,
      orderBy: { updatedAt: 'desc' },
      include: {
        department: { select: { name: true } },
        _count: { select: { materials: true, questions: true } }
      }
    }),
    prisma.questionPaper.findMany({
      where: paperWhere,
      take: 5,
      orderBy: { updatedAt: 'desc' },
      include: { course: { select: { code: true, name: true } } }
    })
  ]);

  return {
    stats: {
      coursesCount,
      materialsCount,
      pendingQuestionsCount: pendingMcCount + pendingPcCount,
      pendingMcCount,
      pendingPcCount,
      approvedQuestionsCount,
      papersCount
    },
    recentCourses: recentCourses.map((c) => ({
      id: c.id,
      code: c.code,
      name: c.name,
      department: c.department.name,
      _count: c._count
    })),
    recentPapers
  };
}
