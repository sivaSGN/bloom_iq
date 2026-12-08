import 'dotenv/config';
import {
  BloomLevel,
  CourseAssignmentRole,
  PatternStatus,
  PrismaClient,
  QuestionType,
  ReviewDecision,
  ReviewStage,
  Role,
  WorkflowStage
} from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

interface SeedCourse {
  code: string;
  name: string;
  deptCode: string;
  semester: string;
  units: [string, string, string, string, string];
}

const DEPARTMENTS = [
  { code: 'S&H', name: 'Science and Humanities' },
  { code: 'CSE', name: 'Computer Science and Engineering' },
  { code: 'ECE', name: 'Electronics and Communication Engineering' },
  { code: 'EEE', name: 'Electrical and Electronics Engineering' },
  { code: 'MECH', name: 'Mechanical Engineering' },
  { code: 'CIVIL', name: 'Civil Engineering' }
];

const ENGINEERING_COURSES: SeedCourse[] = [
  {
    code: 'MA101',
    name: 'Engineering Mathematics I',
    deptCode: 'S&H',
    semester: 'Semester I',
    units: [
      'Matrices & Eigenvalues',
      'Differential Calculus',
      'Functions of Several Variables',
      'Integral Calculus',
      'Multiple Integrals'
    ]
  },
  {
    code: 'PH101',
    name: 'Engineering Physics',
    deptCode: 'S&H',
    semester: 'Semester I',
    units: [
      'Properties of Matter',
      'Waves and Fiber Optics',
      'Thermal Physics',
      'Quantum Physics',
      'Crystal Physics'
    ]
  },
  {
    code: 'CY101',
    name: 'Engineering Chemistry',
    deptCode: 'S&H',
    semester: 'Semester I',
    units: [
      'Water Technology',
      'Surface Chemistry and Catalysis',
      'Alloys and Phase Rule',
      'Fuels and Combustion',
      'Energy Sources and Storage Devices'
    ]
  },
  {
    code: 'GE101',
    name: 'Problem Solving and Python Programming',
    deptCode: 'CSE',
    semester: 'Semester I',
    units: [
      'Algorithmic Problem Solving',
      'Data, Expressions, and Statements',
      'Control Flow and Functions',
      'Lists, Tuples, and Dictionaries',
      'Files, Modules, and Packages'
    ]
  },
  {
    code: 'GE102',
    name: 'Engineering Graphics',
    deptCode: 'MECH',
    semester: 'Semester I',
    units: [
      'Plane Curves and Freehand Sketching',
      'Projection of Points, Lines, and Planes',
      'Projection of Solids',
      'Section of Solids and Development of Surfaces',
      'Isometric and Perspective Projections'
    ]
  },
  {
    code: 'EE101',
    name: 'Basic Electrical and Electronics Engineering',
    deptCode: 'EEE',
    semester: 'Semester II',
    units: [
      'DC and AC Circuits',
      'Electrical Machines',
      'Semiconductor Devices',
      'Digital Electronics',
      'Measurements and Instrumentation'
    ]
  },
  {
    code: 'ME101',
    name: 'Engineering Mechanics',
    deptCode: 'MECH',
    semester: 'Semester II',
    units: [
      'Statics of Particles',
      'Equilibrium of Rigid Bodies',
      'Properties of Surfaces and Solids',
      'Dynamics of Particles',
      'Friction and Rigid Body Dynamics'
    ]
  },
  {
    code: 'CE101',
    name: 'Basic Civil Engineering',
    deptCode: 'CIVIL',
    semester: 'Semester II',
    units: [
      'Surveying and Levelling',
      'Building Materials',
      'Foundations and Masonry',
      'Superstructures and Bridges',
      'Water Supply and Transportation'
    ]
  },
  {
    code: 'CS301',
    name: 'Database Management Systems',
    deptCode: 'CSE',
    semester: 'Semester V',
    units: [
      'Relational Model & SQL',
      'Database Design & Normalization',
      'Transaction Management & Concurrency',
      'Indexing, Hashing & Query Optimization',
      'Distributed Databases & NoSQL'
    ]
  },
  {
    code: 'EC301',
    name: 'Signals and Systems',
    deptCode: 'ECE',
    semester: 'Semester III',
    units: [
      'Classification of Signals and Systems',
      'Analysis of Continuous-Time Signals',
      'Linear Time-Invariant Continuous Systems',
      'Analysis of Discrete-Time Signals',
      'Z-Transform and LTI Discrete Systems'
    ]
  }
];

async function main() {
  const defaultPassword = process.env.SEED_DEFAULT_PASSWORD || 'Faculty@123';
  const passwordHash = await bcrypt.hash(defaultPassword, 10);

  const deptMap = new Map<string, string>();
  for (const dept of DEPARTMENTS) {
    const saved = await prisma.department.upsert({
      where: { code: dept.code },
      update: { name: dept.name },
      create: dept
    });
    deptMap.set(dept.code, saved.id);
  }

  const csDeptId = deptMap.get('CSE')!;

  const admin = await prisma.user.upsert({
    where: { email: 'admin@bloomiq.edu' },
    update: {},
    create: {
      name: 'System Administrator',
      email: 'admin@bloomiq.edu',
      passwordHash,
      role: Role.ADMIN,
      departmentId: csDeptId
    }
  });

  const ccUser = await prisma.user.upsert({
    where: { email: 'cc.cs@bloomiq.edu' },
    update: {},
    create: {
      name: 'Prof. Arjun Menon (CC)',
      email: 'cc.cs@bloomiq.edu',
      passwordHash,
      role: Role.CC,
      departmentId: csDeptId
    }
  });

  const mcUser = await prisma.user.upsert({
    where: { email: 'mc.cs@bloomiq.edu' },
    update: {},
    create: {
      name: 'Dr. Kavitha Rao (MC)',
      email: 'mc.cs@bloomiq.edu',
      passwordHash,
      role: Role.MC,
      departmentId: csDeptId
    }
  });

  const pcUser = await prisma.user.upsert({
    where: { email: 'pc.cs@bloomiq.edu' },
    update: {},
    create: {
      name: 'Dr. Suresh Nair (PC)',
      email: 'pc.cs@bloomiq.edu',
      passwordHash,
      role: Role.PC,
      departmentId: csDeptId
    }
  });

  let cs301CourseId = '';

  for (const c of ENGINEERING_COURSES) {
    const departmentId = deptMap.get(c.deptCode) || csDeptId;
    const course = await prisma.course.upsert({
      where: { code: c.code },
      update: { name: c.name, departmentId, semester: c.semester },
      create: {
        code: c.code,
        name: c.name,
        departmentId,
        semester: c.semester
      }
    });

    if (c.code === 'CS301') {
      cs301CourseId = course.id;
    }

    for (let i = 0; i < c.units.length; i++) {
      await prisma.unit.upsert({
        where: {
          courseId_unitNumber: { courseId: course.id, unitNumber: i + 1 }
        },
        update: { title: c.units[i] },
        create: {
          courseId: course.id,
          unitNumber: i + 1,
          title: c.units[i]
        }
      });
    }

    await prisma.courseAssignment.upsert({
      where: {
        courseId_userId_assignmentRole: {
          courseId: course.id,
          userId: ccUser.id,
          assignmentRole: CourseAssignmentRole.CC
        }
      },
      update: {},
      create: {
        courseId: course.id,
        userId: ccUser.id,
        assignmentRole: CourseAssignmentRole.CC
      }
    });
  }

  if (cs301CourseId) {
    const csUnits = await prisma.unit.findMany({
      where: { courseId: cs301CourseId },
      orderBy: { unitNumber: 'asc' }
    });

    const existingQuestions = await prisma.question.count({ where: { courseId: cs301CourseId } });
    if (existingQuestions === 0 && csUnits.length >= 3) {
      await prisma.$transaction(async (tx) => {
        const q1 = await tx.question.create({
          data: {
            courseId: cs301CourseId,
            unitId: csUnits[0].id,
            createdById: ccUser.id,
            text: 'Define Boyce-Codd Normal Form (BCNF) and explain how it differs from 3NF.',
            answerKey: 'BCNF requires every determinant to be a candidate key.',
            marks: 2,
            questionType: QuestionType.DIRECT,
            bloomLevel: BloomLevel.REMEMBER,
            workflowStage: WorkflowStage.APPROVED
          }
        });

        const q2 = await tx.question.create({
          data: {
            courseId: cs301CourseId,
            unitId: csUnits[1].id,
            createdById: ccUser.id,
            text: 'Given a relation R(A, B, C, D) with functional dependencies A -> B, B -> C, and C -> D, decompose R into 3NF.',
            answerKey: 'Decompose into R1(A,B), R2(B,C), R3(C,D) preserving dependencies.',
            marks: 8,
            questionType: QuestionType.PROBLEM_BASED,
            bloomLevel: BloomLevel.APPLY,
            workflowStage: WorkflowStage.APPROVED
          }
        });

        const q3 = await tx.question.create({
          data: {
            courseId: cs301CourseId,
            unitId: csUnits[2].id,
            createdById: ccUser.id,
            text: 'Analyze how Two-Phase Locking (2PL) prevents dirty reads and non-repeatable reads in concurrent banking transactions.',
            answerKey: 'Strict 2PL holds exclusive locks until commit/abort.',
            marks: 16,
            questionType: QuestionType.SCENARIO_BASED,
            bloomLevel: BloomLevel.ANALYZE,
            workflowStage: WorkflowStage.PENDING_MC
          }
        });

        await tx.questionReview.createMany({
          data: [
            {
              questionId: q1.id,
              reviewerId: ccUser.id,
              stage: ReviewStage.CC_SUBMIT,
              decision: ReviewDecision.SUBMITTED,
              feedback: 'Submitted from Unit 1.'
            },
            {
              questionId: q1.id,
              reviewerId: mcUser.id,
              stage: ReviewStage.MC_REVIEW,
              decision: ReviewDecision.APPROVED,
              feedback: 'Accurate definition and clear marks allocation.'
            },
            {
              questionId: q1.id,
              reviewerId: pcUser.id,
              stage: ReviewStage.PC_REVIEW,
              decision: ReviewDecision.APPROVED,
              feedback: 'Approved for question bank.'
            },
            {
              questionId: q2.id,
              reviewerId: ccUser.id,
              stage: ReviewStage.CC_SUBMIT,
              decision: ReviewDecision.SUBMITTED
            },
            {
              questionId: q2.id,
              reviewerId: mcUser.id,
              stage: ReviewStage.MC_REVIEW,
              decision: ReviewDecision.APPROVED
            },
            {
              questionId: q2.id,
              reviewerId: pcUser.id,
              stage: ReviewStage.PC_REVIEW,
              decision: ReviewDecision.APPROVED
            },
            {
              questionId: q3.id,
              reviewerId: ccUser.id,
              stage: ReviewStage.CC_SUBMIT,
              decision: ReviewDecision.SUBMITTED,
              feedback: 'Ready for Module Coordinator check.'
            }
          ]
        });
      });
    }

    const existingPattern = await prisma.examPattern.count({ where: { courseId: cs301CourseId } });
    if (existingPattern === 0) {
      await prisma.examPattern.create({
        data: {
          courseId: cs301CourseId,
          createdById: ccUser.id,
          approvedById: pcUser.id,
          name: 'Standard End-Semester Pattern (100M)',
          totalMarks: 100,
          duration: '3 Hours',
          status: PatternStatus.APPROVED,
          instructions: 'Answer all questions in Part A, Part B, and Part C.',
          sections: [
            { label: 'Part A', count: 5, marksEach: 2 },
            { label: 'Part B', count: 5, marksEach: 8 },
            { label: 'Part C', count: 3, marksEach: 16 }
          ]
        }
      });
    }
  }

  const courseCount = await prisma.course.count();
  const unitCount = await prisma.unit.count();

  console.log('Seeded BloomIQ engineering courses:', {
    admin: admin.email,
    cc: ccUser.email,
    mc: mcUser.email,
    pc: pcUser.email,
    courses: courseCount,
    units: unitCount
  });
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
