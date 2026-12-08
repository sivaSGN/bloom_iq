import fs from 'fs/promises';
import { env } from '../config/env.js';
import { HttpError } from '../middleware/errorHandler.js';

async function callAi<T>(endpoint: string, init: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${env.AI_SERVICE_URL}${endpoint}`, {
      ...init,
      headers: {
        'X-Internal-API-Key': env.INTERNAL_API_KEY,
        ...(init.headers ?? {})
      }
    });
  } catch (err) {
    throw new HttpError(
      503,
      `AI service is unreachable at ${env.AI_SERVICE_URL}. Ensure the FastAPI service is running.`
    );
  }

  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new HttpError(response.status, body || `AI service error (${response.status})`);
  }

  return (await response.json()) as T;
}

export interface IngestResult {
  material_id: string;
  chunk_count: number;
  page_count: number;
}

export async function ingestMaterialPdf(params: {
  materialId: string;
  courseId: string;
  unitId?: string | null;
  filePath: string;
  fileName: string;
}): Promise<IngestResult> {
  const fileBytes = await fs.readFile(params.filePath);
  const form = new FormData();
  form.append('material_id', params.materialId);
  form.append('course_id', params.courseId);
  if (params.unitId) form.append('unit_id', params.unitId);
  form.append('file', new Blob([fileBytes], { type: 'application/pdf' }), params.fileName);

  return callAi<IngestResult>('/ai/ingest', {
    method: 'POST',
    body: form
  });
}

export interface GeneratedQuestionDto {
  text: string;
  answer_key: string;
  bloom_level: 'REMEMBER' | 'UNDERSTAND' | 'APPLY' | 'ANALYZE' | 'EVALUATE' | 'CREATE';
  question_type: 'DIRECT' | 'PROBLEM_BASED' | 'SCENARIO_BASED';
  marks: number;
  citations: Array<{ material_id: string; page_number: number; excerpt: string }>;
}

export async function generateQuestionsWithAi(payload: {
  course_id: string;
  course_name: string;
  unit_id?: string | null;
  unit_title?: string | null;
  marks: number;
  question_type: string;
  bloom_level: string;
  count: number;
  instructions?: string;
}): Promise<{ questions: GeneratedQuestionDto[] }> {
  return callAi<{ questions: GeneratedQuestionDto[] }>('/ai/generate-questions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
}

export interface KaiChatResponse {
  answer: string;
  citations: Array<{ material_id: string; file_name: string; page_number: number; excerpt: string }>;
}

export async function chatWithKaiAi(payload: {
  course_id: string;
  message: string;
  history: Array<{ role: 'USER' | 'ASSISTANT'; content: string }>;
}): Promise<KaiChatResponse> {
  return callAi<KaiChatResponse>('/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
}
