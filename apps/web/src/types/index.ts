export type Role = 'FACULTY' | 'CC' | 'MC' | 'PC' | 'ADMIN';
export type BloomLevel = 'REMEMBER' | 'UNDERSTAND' | 'APPLY' | 'ANALYZE' | 'EVALUATE' | 'CREATE';
export type QuestionType = 'DIRECT' | 'PROBLEM_BASED' | 'SCENARIO_BASED';
export type WorkflowStage = 'DRAFT' | 'PENDING_MC' | 'PENDING_PC' | 'APPROVED' | 'REJECTED';
export type PatternStatus = 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED';
export type MaterialStatus = 'PROCESSING' | 'READY' | 'FAILED';
export type PaperStatus = 'DRAFT' | 'VALIDATED' | 'APPROVED' | 'PUBLISHED';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  department?: string | null;
  active?: boolean;
}

export interface Unit {
  id: string;
  courseId: string;
  unitNumber: number;
  title: string;
  description?: string | null;
}

export interface Course {
  id: string;
  code: string;
  name: string;
  department: string;
  semester?: string | null;
  coordinator?: { id: string; name: string; email: string } | null;
  units: Unit[];
  _count?: { materials: number; questions: number; papers: number };
}

export interface Material {
  id: string;
  courseId: string;
  unitId?: string | null;
  title: string;
  fileName: string;
  fileSize: number;
  status: MaterialStatus;
  chunkCount: number;
  errorMessage?: string | null;
  createdAt: string;
  course: { id: string; code: string; name: string };
  unit?: { id: string; unitNumber: number; title: string } | null;
  uploadedBy: { id: string; name: string };
}

export interface QuestionReview {
  id: string;
  stage: 'CC_SUBMIT' | 'MC_REVIEW' | 'PC_REVIEW';
  decision: 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'REVISION_REQUESTED';
  feedback?: string | null;
  createdAt: string;
  reviewer: { id: string; name: string; role: Role };
}

export interface Question {
  id: string;
  courseId: string;
  unitId?: string | null;
  text: string;
  answerKey?: string | null;
  marks: number;
  questionType: QuestionType;
  bloomLevel: BloomLevel;
  workflowStage: WorkflowStage;
  createdAt: string;
  course: { id: string; code: string; name: string };
  unit?: { id: string; unitNumber: number; title: string } | null;
  createdBy?: { id: string; name: string; role?: Role };
  reviews?: QuestionReview[];
}

export interface PatternSection {
  label: string;
  count: number;
  marksEach: number;
}

export interface ExamPattern {
  id: string;
  courseId: string;
  name: string;
  totalMarks: number;
  duration: string;
  sections: PatternSection[];
  instructions?: string | null;
  status: PatternStatus;
  course: { id: string; code: string; name: string };
  createdBy?: { id: string; name: string };
}

export interface PaperValidation {
  passed: boolean;
  expectedTotalMarks: number;
  actualTotalMarks: number;
  sectionChecks: Array<{
    label: string;
    expectedCount: number;
    actualCount: number;
    expectedMarks: number;
    actualMarks: number;
    passed: boolean;
  }>;
  bloomDistribution: Record<string, number>;
  unitDistribution: Record<string, number>;
}

export interface QuestionPaper {
  id: string;
  courseId: string;
  patternId: string;
  title: string;
  examName: string;
  semester: string;
  academicYear: string;
  headerText?: string | null;
  instructions?: string | null;
  totalMarks: number;
  status: PaperStatus;
  validation?: PaperValidation | null;
  updatedAt: string;
  course: { id: string; code: string; name: string; department?: string };
  pattern?: ExamPattern;
  items?: Array<{
    id: string;
    sectionLabel: string;
    orderIndex: number;
    marks: number;
    question: Question;
  }>;
  _count?: { items: number };
}

export interface ChatCitation {
  material_id: string;
  file_name: string;
  page_number: number;
  excerpt: string;
}

export interface ChatMessage {
  id: string;
  role: 'USER' | 'ASSISTANT';
  content: string;
  citations?: ChatCitation[] | null;
  createdAt: string;
}

export interface ChatSession {
  id: string;
  courseId: string;
  title: string;
  updatedAt: string;
  course: { id: string; code: string; name: string };
  messages?: ChatMessage[];
}
