import {
  Certificate,
  Course,
  CourseQuiz,
  CourseRewardCode,
  Enrollment,
  QuizAttempt,
} from '../types/academy';
import { DEFAULT_COURSE_COMPLETION_DISCOUNT_PERCENT } from './pricing';

/**
 * Computes lesson completion progress percentage (0..100) for a course.
 */
export function calculateCourseProgressPercent(
  course: Course,
  completedLessonIds: string[]
): number {
  const allLessonIds = course.modules.flatMap((m) => m.lessons.map((l) => l.id));
  if (allLessonIds.length === 0) return 0;
  const completedSet = new Set(completedLessonIds);
  const validCompleted = allLessonIds.filter((id) => completedSet.has(id)).length;
  return Math.min(100, Math.round((validCompleted / allLessonIds.length) * 100));
}

/**
 * Grades a student's quiz submission across MCQ, multi-select, true/false, fill-blank, and short-answer questions.
 */
export function gradeQuizSubmission(
  quiz: CourseQuiz,
  userId: string,
  answers: Record<string, string | number | number[]>
): QuizAttempt {
  let earnedPoints = 0;
  let totalPoints = 0;
  const incorrectExplanations: string[] = [];

  for (const q of quiz.questions) {
    const pts = Math.max(1, q.points || 10);
    totalPoints += pts;
    const rawAns = answers[q.id];
    let isCorrect = false;

    if (q.type === 'mcq' || q.type === 'true_false') {
      isCorrect = typeof rawAns === 'number' && rawAns === q.correctOptionIndex;
    } else if (q.type === 'multi_select') {
      const expected = [...(q.correctOptionIndices || [])].sort((a, b) => a - b);
      const actual = Array.isArray(rawAns)
        ? [...rawAns].map(Number).sort((a, b) => a - b)
        : [];
      isCorrect =
        expected.length === actual.length &&
        expected.every((val, idx) => val === actual[idx]);
    } else if (q.type === 'fill_blank' || q.type === 'short_answer') {
      const text = typeof rawAns === 'string' ? rawAns.trim().toLowerCase() : '';
      const keywords = (q.acceptedKeywordsAr || []).map((k) => k.trim().toLowerCase());
      if (keywords.length > 0 && text.length >= 2) {
        isCorrect = keywords.some((kw) => text.includes(kw));
      }
    }

    if (isCorrect) {
      earnedPoints += pts;
    } else {
      incorrectExplanations.push(`• ${q.questionAr}: ${q.explanationAr}`);
    }
  }

  const scorePercent =
    totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
  const passed = scorePercent >= quiz.passScorePercent;

  const feedbackSummaryAr = passed
    ? `أحسنت! اجتزت الاختبار التقييمي بنسبة ${scorePercent}% (درجة النجاح المطلوبة ${quiz.passScorePercent}%).`
    : `حصلت على ${scorePercent}%، بينما درجة الاجتياز المطلوبة هي ${quiz.passScorePercent}%. راجع الشرح التوضيحي للإجابات وحاول مرة أخرى.`;

  return {
    id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    courseId: quiz.courseId,
    quizId: quiz.id,
    userId,
    scorePercent,
    passed,
    earnedPoints,
    totalPoints,
    answers,
    feedbackSummaryAr:
      incorrectExplanations.length > 0
        ? `${feedbackSummaryAr}\n\nمراجعة الأسئلة:\n${incorrectExplanations.join('\n')}`
        : feedbackSummaryAr,
    completedAt: new Date().toISOString(),
  };
}

/**
 * Checks whether an enrollment meets all requirements to issue a verified Arabic certificate & reward code.
 * Requirements:
 * 1. Course offers a certificate (`course.certificateAvailable === true`)
 * 2. Enrollment status is active or completed (`status !== 'suspended'`)
 * 3. 100% of course lessons are completed (`progressPercent === 100`)
 * 4. The final assessment quiz has been passed (`quizPassed === true`)
 */
export function canIssueCourseCertificate(
  course: Course,
  enrollment: Enrollment | undefined | null
): boolean {
  if (!course.certificateAvailable || !enrollment) return false;
  if (enrollment.status === 'suspended') return false;
  const progress = calculateCourseProgressPercent(
    course,
    enrollment.completedLessonIds
  );
  return progress >= 100 && enrollment.quizPassed === true;
}

/**
 * Creates a deterministic, verifiable Certificate record once completion criteria are met.
 */
export function buildCertificateRecord(params: {
  course: Course;
  enrollment: Enrollment;
}): Certificate {
  const courseCode = params.course.id
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 4);
  const stamp = Date.now().toString().slice(-5);
  const certNumber = `ZLK-CERT-${courseCode}-${stamp}`;

  return {
    id: `cert_${params.course.id}_${params.enrollment.userId}`,
    certificateNumber: certNumber,
    userId: params.enrollment.userId,
    studentName: params.enrollment.studentName || 'طالب أكاديمية زولك',
    studentEmail: params.enrollment.studentEmail,
    courseId: params.course.id,
    courseTitleAr: params.course.titleAr,
    instructorNameAr: params.course.instructor.nameAr,
    finalScorePercent: params.enrollment.bestQuizScorePercent || 100,
    issuedAt: new Date().toISOString(),
    isRevoked: false,
  };
}

const REWARD_CHARSET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

function generateHighEntropyToken(length = 6): string {
  let out = '';
  for (let i = 0; i < length; i++) {
    const idx = Math.floor(Math.random() * REWARD_CHARSET.length);
    out += REWARD_CHARSET[idx];
  }
  return out;
}

/**
 * Generates a unique, difficult-to-guess Course Completion Reward Code (10% discount on connected services).
 * - Only generates a code when `canIssueCourseCertificate(course, enrollment)` is true.
 * - Idempotent: if a reward code already exists for `(enrollment.userId, course.id)`, returns the existing code without creating a duplicate.
 */
export function generateCourseRewardCode(params: {
  course: Course;
  enrollment: Enrollment | undefined | null;
  existingCodes: CourseRewardCode[];
  discountPercent?: number;
  expiryDays?: number | null;
  nowIso?: string;
}): { reward: CourseRewardCode; isNew: boolean } | null {
  const { course, enrollment, existingCodes } = params;
  if (!enrollment || !canIssueCourseCertificate(course, enrollment)) {
    return null;
  }

  // Idempotency: return existing reward code for the same (userId, courseId)
  const existing = existingCodes.find(
    (r) => r.userId === enrollment.userId && r.courseId === course.id
  );
  if (existing) {
    return { reward: existing, isNew: false };
  }

  const brandSlug = course.id
    .replace(/^course-/, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 4);

  let codeCandidate = `ZLK-RWD-${brandSlug}-${generateHighEntropyToken(6)}`;
  const existingCodeStrings = new Set(existingCodes.map((c) => c.code.toUpperCase()));
  while (existingCodeStrings.has(codeCandidate)) {
    codeCandidate = `ZLK-RWD-${brandSlug}-${generateHighEntropyToken(6)}`;
  }

  const issuedAt = params.nowIso || new Date().toISOString();
  const expiryDays = params.expiryDays === undefined ? 30 : params.expiryDays;
  const expiresAt =
    expiryDays != null && expiryDays > 0
      ? new Date(new Date(issuedAt).getTime() + expiryDays * 86400 * 1000).toISOString()
      : null;

  const discountPercent = Math.max(
    1,
    Math.min(
      100,
      Math.round(params.discountPercent ?? DEFAULT_COURSE_COMPLETION_DISCOUNT_PERCENT)
    )
  );

  const reward: CourseRewardCode = {
    id: `rwd_${course.id}_${enrollment.userId}`,
    code: codeCandidate,
    userId: enrollment.userId,
    studentName: enrollment.studentName || 'متعلم أكاديمية زولك',
    studentEmail: enrollment.studentEmail || 'student@zolak.sd',
    courseId: course.id,
    courseTitleAr: course.titleAr,
    eligibleServiceIds: [...(course.relatedServiceIds || [])],
    discountPercent,
    status: 'available',
    issuedAt,
    expiresAt,
    updatedAt: issuedAt,
  };

  return { reward, isNew: true };
}

/**
 * Verifies whether a user is authorized to access a restricted lesson or downloadable material.
 */
export function canAccessCourseMaterial(params: {
  course: Course;
  isFreePreview?: boolean;
  isRestrictedToEnrolled?: boolean;
  enrollment?: Enrollment | null;
  isAdmin?: boolean;
}): boolean {
  if (params.isAdmin) return true;
  if (params.isFreePreview && !params.isRestrictedToEnrolled) return true;
  if (!params.enrollment || params.enrollment.status === 'suspended') {
    return false;
  }
  return params.enrollment.courseId === params.course.id;
}
