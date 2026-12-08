import { WorkflowStage } from '@prisma/client';
import { prisma } from '../config/prisma.js';

export async function getDashboardStats() {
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
    prisma.course.count(),
    prisma.material.count(),
    prisma.question.count({ where: { workflowStage: WorkflowStage.PENDING_MC } }),
    prisma.question.count({ where: { workflowStage: WorkflowStage.PENDING_PC } }),
    prisma.question.count({ where: { workflowStage: WorkflowStage.APPROVED } }),
    prisma.questionPaper.count(),
    prisma.course.findMany({
      take: 5,
      orderBy: { updatedAt: 'desc' },
      include: {
        department: { select: { name: true } },
        _count: { select: { materials: true, questions: true } }
      }
    }),
    prisma.questionPaper.findMany({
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
