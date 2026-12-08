import { ChatRole } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { HttpError } from '../middleware/errorHandler.js';
import { chatWithKaiAi } from './aiClient.js';

export async function listChatSessions(userId: string) {
  return prisma.chatSession.findMany({
    where: { userId },
    orderBy: { updatedAt: 'desc' },
    include: { course: { select: { id: true, code: true, name: true } } }
  });
}

export async function createChatSession(userId: string, courseId: string, title?: string) {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) throw new HttpError(404, 'Course not found');

  return prisma.chatSession.create({
    data: {
      userId,
      courseId: course.id,
      title: title?.trim() || `${course.code} — Syllabus & Material Chat`
    },
    include: {
      course: { select: { id: true, code: true, name: true } },
      messages: true
    }
  });
}

export async function getChatSession(sessionId: string, userId: string) {
  const session = await prisma.chatSession.findFirst({
    where: { id: sessionId, userId },
    include: {
      course: { select: { id: true, code: true, name: true } },
      messages: { orderBy: { createdAt: 'asc' } }
    }
  });
  if (!session) throw new HttpError(404, 'Chat session not found');
  return session;
}

export async function sendChatMessage(sessionId: string, userId: string, message: string) {
  const session = await prisma.chatSession.findFirst({
    where: { id: sessionId, userId },
    include: { messages: { orderBy: { createdAt: 'asc' }, take: 12 } }
  });
  if (!session) throw new HttpError(404, 'Chat session not found');

  const userMessage = await prisma.chatMessage.create({
    data: { sessionId: session.id, role: ChatRole.USER, content: message.trim() }
  });

  const aiReply = await chatWithKaiAi({
    course_id: session.courseId,
    message: message.trim(),
    history: session.messages.map((m) => ({ role: m.role, content: m.content }))
  });

  return prisma.$transaction(async (tx) => {
    const assistantMessage = await tx.chatMessage.create({
      data: {
        sessionId: session.id,
        role: ChatRole.ASSISTANT,
        content: aiReply.answer,
        citations: aiReply.citations
      }
    });

    await tx.chatSession.update({
      where: { id: session.id },
      data: { updatedAt: new Date() }
    });

    return { userMessage, assistantMessage };
  });
}
