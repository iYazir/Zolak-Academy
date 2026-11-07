export type CourseLevel = 'مبتدئ' | 'متوسط' | 'متقدم';
export type CourseAccessType = 'free' | 'paid';
export type LessonMaterialType = 'PDF' | 'XLSX' | 'TEMPLATE' | 'PROMPT_SHEET' | 'CHECKLIST';
export type QuizQuestionType =
  | 'mcq'
  | 'true_false'
  | 'multi_select'
  | 'fill_blank'
  | 'short_answer';

export interface LearningCategory {
  id: string;
  slug: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  iconName: string;
  sortOrder: number;
}

export interface InstructorProfile {
  id: string;
  nameAr: string;
  titleAr: string;
  bioAr: string;
  avatarColor: string;
  channelUrl?: string;
  attributionNoteAr?: string;
}

export interface YouTubeChapterMarker {
  titleAr: string;
  timeLabel: string;
  startSeconds: number;
}

export interface VideoStreamConfig {
  provider: 'youtube_embed' | 'html5_adaptive' | 'hls_dash_ready';
  videoId?: string;
  playlistId?: string;
  startSeconds?: number;
  endSeconds?: number;
  sourceUrl?: string;
  embedUrl?: string;
  creatorName?: string;
  creatorChannelUrl?: string;
  originalVideoTitle?: string;
  chapters?: YouTubeChapterMarker[];
  embedStatus?: 'verified_embeddable' | 'fallback_available' | 'restricted';
  streamUrl: string;
  lowBandwidthAudioUrl?: string;
  posterTitleAr: string;
  durationSeconds: number;
  subtitlesArVtt: string;
  subtitlesEnVtt?: string;
  requiresSignedToken: boolean;
}

export interface LessonMaterial {
  id: string;
  titleAr: string;
  fileType: LessonMaterialType;
  fileSizeLabel: string;
  version: string;
  descriptionAr: string;
  contentPreviewAr: string;
  downloadFilename?: string;
  isRestrictedToEnrolled: boolean;
}

export interface InteractiveCardItem {
  frontAr: string;
  backAr: string;
}

export interface InteractiveActivity {
  type: 'flashcards' | 'checklist' | 'scenario';
  titleAr: string;
  items: InteractiveCardItem[];
}

export interface QuizQuestion {
  id: string;
  type: QuizQuestionType;
  questionAr: string;
  optionsAr?: string[];
  correctOptionIndex?: number;
  correctOptionIndices?: number[];
  acceptableAnswersAr?: string[];
  acceptedKeywordsAr?: string[];
  explanationAr: string;
  points: number;
}

export interface CourseQuiz {
  id: string;
  courseId: string;
  titleAr: string;
  descriptionAr: string;
  passScorePercent: number;
  questions: QuizQuestion[];
}

export interface CourseLesson {
  id: string;
  moduleId: string;
  courseId: string;
  orderIndex: number;
  titleAr: string;
  durationMinutes: number;
  isFreePreview: boolean;
  descriptionAr: string;
  learningObjectiveAr?: string;
  articleContentAr: string;
  keyTakeawaysAr?: string[];
  stepByStepInstructionsAr?: string[];
  practicalExamplesAr?: string[];
  commonMistakesAr?: string[];
  practicalExerciseAr?: string;
  isSupplementaryZolakContent?: boolean;
  videoConfig: VideoStreamConfig;
  materials: LessonMaterial[];
  interactiveActivity?: InteractiveActivity;
  moduleQuiz?: CourseQuiz;
}

export interface CourseModule {
  id: string;
  courseId: string;
  orderIndex: number;
  titleAr: string;
  descriptionAr: string;
  lessons: CourseLesson[];
}

export interface CourseSourceResearchRecord {
  sourceUrl: string;
  playlistId?: string;
  creatorName: string;
  creatorChannelUrl: string;
  originalTitle: string;
  totalVideosFound: number;
  totalVideosEmbedded: number;
  captionsStatusAr: string;
  verificationNotesAr: string;
  lastInspectedAt: string;
}

export interface PracticalCourseAssignment {
  titleAr: string;
  descriptionAr: string;
  deliverablesAr: string[];
  evaluationCriteriaAr: string[];
}

export interface Course {
  id: string;
  slug: string;
  categoryId: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  descriptionAr: string;
  level: CourseLevel;
  languageAr: string;
  accessType: CourseAccessType;
  priceSdg: number;
  originalPriceSdg?: number;
  discountPercentage?: number;
  durationHours: number;
  lessonsCount: number;
  certificateAvailable: boolean;
  certificateConditionsAr: string;
  instructor: InstructorProfile;
  whatYouWillLearnAr: string[];
  targetAudienceAr: string[];
  prerequisitesAr: string[];
  relatedServiceIds: string[];
  modules: CourseModule[];
  finalQuiz: CourseQuiz;
  sourceResearchRecord?: CourseSourceResearchRecord;
  practicalAssignmentAr?: PracticalCourseAssignment;
  isPublished: boolean;
  isFeatured: boolean;
  enrollmentCount: number;
  updatedAt: string;
}

export interface LearningPathway {
  id: string;
  titleAr: string;
  subtitleAr: string;
  targetRoleAr: string;
  durationWeeks: number;
  courseIds: string[];
  outcomesAr: string[];
}

export interface LibraryResource {
  id: string;
  categoryId: string;
  titleAr: string;
  fileType: LessonMaterialType;
  fileSizeLabel: string;
  isFreeOpenAccess: boolean;
  linkedCourseId?: string;
  descriptionAr: string;
  contentBodyAr: string;
  updatedAt: string;
}

export type EnrollmentStatus = 'active' | 'pending_verification' | 'completed' | 'suspended';

export interface Enrollment {
  id: string;
  userId: string;
  studentName: string;
  studentEmail: string;
  courseId: string;
  orderId?: string;
  status: EnrollmentStatus;
  completedLessonIds: string[];
  lastAccessedLessonId: string;
  videoResumeSeconds: Record<string, number>;
  progressPercent: number;
  quizPassed: boolean;
  bestQuizScorePercent: number;
  certificateId?: string;
  rewardCodeId?: string;
  rewardCode?: string;
  enrolledAt: string;
  updatedAt: string;
}

export type RewardCodeStatus =
  | 'available'
  | 'reserved'
  | 'redeemed'
  | 'expired'
  | 'revoked';

export interface CourseRewardCode {
  id: string;
  code: string;
  userId: string;
  studentName: string;
  studentEmail: string;
  courseId: string;
  courseTitleAr: string;
  eligibleServiceIds: string[];
  discountPercent: number;
  status: RewardCodeStatus;
  issuedAt: string;
  expiresAt?: string | null;
  reservedOrderId?: string;
  reservedAt?: string;
  redeemedOrderId?: string;
  redeemedAt?: string;
  revokedReasonAr?: string;
  updatedAt: string;
}

export interface QuizAttempt {
  id: string;
  userId: string;
  courseId: string;
  quizId: string;
  scorePercent: number;
  earnedPoints: number;
  totalPoints: number;
  passed: boolean;
  answers: Record<string, string | number | number[]>;
  feedbackSummaryAr: string;
  submittedAt?: string;
  completedAt?: string;
}

export interface Certificate {
  id: string;
  certificateNumber: string;
  userId: string;
  studentName: string;
  studentEmail?: string;
  courseId: string;
  courseTitleAr: string;
  instructorNameAr: string;
  finalScorePercent: number;
  issuedAt: string;
  isRevoked: boolean;
  revokedReasonAr?: string;
}

export interface InAppNotification {
  id: string;
  userId: string;
  titleAr: string;
  messageAr: string;
  kind: 'enrollment' | 'certificate' | 'payment' | 'system' | 'reward' | 'fulfillment';
  isRead: boolean;
  createdAt: string;
}
