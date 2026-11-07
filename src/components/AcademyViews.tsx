import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Filter,
  Gift,
  GraduationCap,
  Layers,
  ListVideo,
  Lock,
  Play,
  PlayCircle,
  Printer,
  Search,
  ShieldCheck,
  Sparkles,
  Subtitles,
  Wifi,
  XCircle,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  Certificate,
  Course,
  CourseLesson,
  CourseRewardCode,
  LessonMaterial,
  QuizAttempt,
} from '../types/academy';
import { canAccessCourseMaterial } from '../utils/lmsLogic';
import { calculateServicePricing, formatSdg } from '../utils/pricing';
import { ServiceBrandLogo } from './ProductCardAndSheet';

export function downloadTextMaterialFile(
  filename: string,
  titleAr: string,
  bodyAr: string,
  fileType: string = 'PDF'
) {
  const safeName = filename.replace(/[^\u0600-\u06FFa-zA-Z0-9_-]/g, '_');

  if (fileType === 'XLSX') {
    const csvContent = `\uFEFFالعنوان,${titleAr}\nالمنصة,أكاديمية زولك الرقمية (Zolak Academy)\n\n${bodyAr}\n`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${safeName}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    return;
  }

  const content = `============================================================
أكاديمية زولك | Zolak Academy — المرجع التعليمي والقالب الرسمي
نوع الملف: ${fileType}
العنوان: ${titleAr}
التاريخ: ${new Date().toLocaleDateString('ar-SD')}
============================================================

${bodyAr}

------------------------------------------------------------
جميع الحقوق محفوظة لمنصة زولك الرقمية — السودان (zolak.sd)
`;
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeName}-${fileType.toLowerCase()}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function CourseCoverArtwork({
  course,
  className = 'h-48',
}: {
  course: Course;
  className?: string;
}) {
  const isCapcut = course.id.includes('capcut') || course.titleEn.toLowerCase().includes('capcut');
  const isCv = course.id.includes('cv') || course.titleEn.toLowerCase().includes('cv writing');
  const isCanva =
    isCv || course.id.includes('canva') || course.titleEn.toLowerCase().includes('canva');
  const isEnglishOrgs =
    course.id.includes('english') || course.titleEn.toLowerCase().includes('organizations');
  const isGemini =
    isEnglishOrgs ||
    course.id.includes('gemini') ||
    course.titleEn.toLowerCase().includes('gemini');
  const isExcel =
    course.id.includes('excel') ||
    course.id.includes('microsoft') ||
    course.titleEn.toLowerCase().includes('excel');

  const brandName = isCapcut
    ? 'CapCut'
    : isCanva
    ? 'Canva'
    : isGemini
    ? 'Google'
    : isExcel
    ? 'Microsoft'
    : 'Google';

  const style = isCapcut
    ? {
        bg: 'from-[#090D16] via-[#111827] to-[#1E293B]',
        accent: '#38BDF8',
        badge: 'مونتاج وصناعة الفيديو · CapCut',
      }
    : isCv
    ? {
        bg: 'from-[#1F1638] via-[#312259] to-[#4A3285]',
        accent: '#F59E0B',
        badge: 'كتابة السيرة الذاتية · Canva',
      }
    : isCanva
    ? {
        bg: 'from-[#1F1638] via-[#312259] to-[#4A3285]',
        accent: '#F59E0B',
        badge: 'التصميم الجرافيكي · Canva',
      }
    : isExcel
    ? {
        bg: 'from-[#0F243C] via-[#163A5F] to-[#1E4E7F]',
        accent: '#38BDF8',
        badge: 'الجداول والإنتاجية · Microsoft Excel',
      }
    : isEnglishOrgs
    ? {
        bg: 'from-[#062E22] via-[#0B533E] to-[#117A5B]',
        accent: '#C89D28',
        badge: 'إنجليزية المنظمات الدولية · Gemini Pro',
      }
    : {
        bg: 'from-[#062E22] via-[#0B533E] to-[#117A5B]',
        accent: '#C89D28',
        badge: 'الذكاء الاصطناعي · Google Gemini',
      };

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${style.bg} text-white p-5 flex flex-col justify-between ${className}`}
    >
      <svg
        className="absolute inset-0 w-full h-full opacity-15 pointer-events-none"
        viewBox="0 0 400 220"
        fill="none"
      >
        <circle cx="350" cy="30" r="95" stroke={style.accent} strokeWidth="2" />
        <circle cx="350" cy="30" r="60" stroke="#ffffff" strokeWidth="1" strokeDasharray="4 4" />
        <path
          d="M0 180 L60 140 L120 180 L180 130 L240 180 L300 135 L360 180 L400 155"
          stroke={style.accent}
          strokeWidth="2"
        />
      </svg>

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md text-[11px] font-bold bg-black/35 backdrop-blur-xs border border-white/15">
          <ServiceBrandLogo brand={brandName} size={22} />
          <span>{style.badge}</span>
        </span>
        <span
          className={`px-2.5 py-1 rounded-md text-xs font-extrabold ${
            course.accessType === 'free'
              ? 'bg-emerald-500 text-white'
              : 'bg-[#C89D28] text-slate-950'
          }`}
        >
          {course.accessType === 'free' ? 'دورة مجانية 100%' : formatSdg(course.priceSdg)}
        </span>
      </div>

      <div className="relative z-10 my-auto py-2">
        <span className="text-[11px] font-semibold text-white/80 block mb-1">
          المستوى: {course.level} • {course.modules.length} وحدات • {course.lessonsCount} دروس فيديو
        </span>
        <h3 className="text-base sm:text-lg font-extrabold leading-snug line-clamp-2">
          {course.titleAr}
        </h3>
      </div>

      <div className="relative z-10 flex items-center justify-between text-xs text-white/85 pt-2 border-t border-white/15 gap-2">
        <span className="truncate">{course.instructor.nameAr}</span>
        {course.certificateAvailable && (
          <span className="inline-flex items-center gap-1 text-[#FBBF24] font-bold shrink-0">
            <Award className="w-3.5 h-3.5" />
            شهادة + خصم 10%
          </span>
        )}
      </div>
    </div>
  );
}

interface AcademyCatalogProps {
  initialCategoryId?: string;
  onSelectCourse: (courseId: string) => void;
  onStartClassroom: (courseId: string) => void;
  onOpenLibrary: () => void;
  onOpenVerifyCertificate: (certNumber?: string) => void;
}

export function AcademyCatalogView({
  initialCategoryId = 'all',
  onSelectCourse,
  onStartClassroom,
  onOpenLibrary,
  onOpenVerifyCertificate,
}: AcademyCatalogProps) {
  const {
    courses,
    learningCategories,
    enrollments,
    getEnrollmentForCourse,
    enrollInFreeCourse,
  } = useMarketplace();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategoryId);
  const [onlyMyCourses, setOnlyMyCourses] = useState(false);

  useEffect(() => {
    setSelectedCategory(initialCategoryId);
  }, [initialCategoryId]);

  const publishedCourses = useMemo(
    () => courses.filter((c) => c.isPublished),
    [courses]
  );

  const latestEnrollment = useMemo(() => {
    if (enrollments.length === 0) return null;
    const sorted = [...enrollments].sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt)
    );
    return sorted[0];
  }, [enrollments]);

  const latestCourse = useMemo(
    () =>
      latestEnrollment
        ? publishedCourses.find((c) => c.id === latestEnrollment.courseId) || null
        : null,
    [latestEnrollment, publishedCourses]
  );

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publishedCourses.filter((c) => {
      if (onlyMyCourses && !getEnrollmentForCourse(c.id)) return false;
      if (selectedCategory !== 'all' && c.categoryId !== selectedCategory) return false;
      if (q) {
        const hay = `${c.titleAr} ${c.titleEn} ${c.subtitleAr} ${c.descriptionAr} ${c.instructor.nameAr}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [getEnrollmentForCourse, onlyMyCourses, publishedCourses, searchQuery, selectedCategory]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Compact Free Academy Header */}
      <div className="rounded-3xl bg-gradient-to-l from-[#062E22] via-[#0B533E] to-[#0F6E52] text-white p-6 sm:p-9 shadow-lg relative overflow-hidden">
        <div className="max-w-3xl space-y-3 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-white/15 border border-white/20 text-xs font-bold text-[#FBBF24]">
            <GraduationCap className="w-4 h-4" />
            أكاديمية زولك · {publishedCourses.length} دورات عملية كاملة ومجانية 100%
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
            تعلّم Canva وGoogle Gemini وCapCut وExcel وإنجليزية المنظمات وكتابة الـ CV مجاناً
          </h1>
          <p className="text-sm sm:text-base text-emerald-50/90 leading-relaxed">
            دورات عملية متكاملة باللغة العربية تضم فيديوهات تعليمية مضمنة، شروحات مكتوبة خطوة بخطوة، ملفات عمل وقوالب قابلة للتحميل، واختبارات تمنحك شهادة إتمام وكود خصم 10% على الخدمة المرتبطة.
          </p>
        </div>
      </div>

      {/* Continue Learning 1-Click Banner */}
      {latestCourse && latestEnrollment && (
        <div className="p-5 rounded-2xl bg-emerald-500/10 border-2 border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1.5">
              <PlayCircle className="w-4 h-4" />
              متابعة التعلّم من حيث توقفت ({latestEnrollment.progressPercent}%)
            </span>
            <h2 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
              {latestCourse.titleAr}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onStartClassroom(latestCourse.id)}
            className="px-5 py-3 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 shrink-0 transition"
          >
            <Play className="w-4 h-4" />
            متابعة الدرس الآن
          </button>
        </div>
      )}

      {/* Search + Category Filter */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-xs space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث عن دورة مجانية (Canva، Gemini، CapCut، Excel، English، CV)..."
            className="w-full pr-10 pl-4 py-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm font-bold text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-primary)]"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => {
              setOnlyMyCourses(false);
              setSelectedCategory('all');
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition ${
              !onlyMyCourses && selectedCategory === 'all'
                ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-primary)]'
                : 'bg-[var(--bg-primary)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
            }`}
          >
            جميع الدورات المعتمدة ({publishedCourses.length})
          </button>

          <button
            type="button"
            onClick={() => setOnlyMyCourses((v) => !v)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition ${
              onlyMyCourses
                ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-primary)]'
                : 'bg-[var(--bg-primary)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
            }`}
          >
            دوراتي المسجلة ({enrollments.length})
          </button>

          {learningCategories.map((cat) => {
            const count = publishedCourses.filter((c) => c.categoryId === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setOnlyMyCourses(false);
                  setSelectedCategory(cat.id);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap border transition ${
                  !onlyMyCourses && selectedCategory === cat.id
                    ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-primary)]'
                    : 'bg-[var(--bg-primary)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                }`}
              >
                {cat.nameAr} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Course Cards Grid */}
      {filteredCourses.length === 0 ? (
        <div className="p-10 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-center space-y-3">
          <Filter className="w-9 h-9 text-[var(--text-muted)] mx-auto" />
          <h3 className="text-base font-extrabold text-[var(--text-primary)]">
            لا توجد دورات مطابقة لبحثك الحالي
          </h3>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setOnlyMyCourses(false);
            }}
            className="px-4 py-2 rounded-xl bg-[var(--brand-primary)] text-white text-xs font-bold"
          >
            عرض جميع الدورات المجانية ({publishedCourses.length})
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredCourses.map((course) => {
            const enrollment = getEnrollmentForCourse(course.id);

            return (
              <div
                key={course.id}
                className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div
                    onClick={() => onSelectCourse(course.id)}
                    className="cursor-pointer"
                  >
                    <CourseCoverArtwork course={course} className="h-44" />
                  </div>

                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold text-[var(--text-muted)] gap-2">
                      <span className="truncate">
                        المصدر: {course.sourceResearchRecord?.creatorName || course.instructor.nameAr}
                      </span>
                      <span className="inline-flex items-center gap-1 shrink-0">
                        <Clock className="w-3.5 h-3.5 text-[var(--brand-primary)]" />
                        {course.durationHours} ساعات • {course.lessonsCount} دروس
                      </span>
                    </div>

                    <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                      {course.subtitleAr}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-[var(--border-subtle)] space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/25 px-3 py-1.5 rounded-xl">
                    <span className="inline-flex items-center gap-1.5">
                      <Gift className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      مكافأة إتمام الدورة: كود خصم 10% على الخدمة المرتبطة
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectCourse(course.id)}
                      className="px-3.5 py-2 rounded-xl bg-[var(--bg-primary)] hover:bg-[var(--border-subtle)] text-[var(--text-primary)] text-xs font-bold transition"
                    >
                      تفاصيل المنهج ({course.modules.length} وحدات)
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        enrollInFreeCourse(course.id);
                        onStartClassroom(course.id);
                      }}
                      className="py-2.5 px-5 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-extrabold text-xs inline-flex items-center justify-center gap-1.5 transition"
                    >
                      <Play className="w-3.5 h-3.5" />
                      {enrollment
                        ? `متابعة التعلم (${enrollment.progressPercent}%)`
                        : 'ابدأ التعلم'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface CourseDetailViewProps {
  courseId: string;
  onBack: () => void;
  onStartClassroom: (courseId: string, lessonId?: string) => void;
  onSelectProduct: (productId: string) => void;
  onQuickBuyWithDiscount?: (productId: string, discountCode?: string) => void;
}

export function CourseDetailView({
  courseId,
  onBack,
  onStartClassroom,
  onSelectProduct,
  onQuickBuyWithDiscount,
}: CourseDetailViewProps) {
  const {
    user,
    loginWithGoogle,
    courses,
    products,
    settings,
    getEnrollmentForCourse,
    getRewardForCourse,
    enrollInFreeCourse,
    completeLessonAutomatically,
    addCourseToCart,
    addToCart,
    setIsCartOpen,
    setCouponCode,
  } = useMarketplace();

  const course = courses.find((c) => c.id === courseId);
  const enrollment = course ? getEnrollmentForCourse(course.id) : undefined;
  const existingReward = course ? getRewardForCourse(course.id) : undefined;

  const allCourseLessons = useMemo(
    () => (course ? course.modules.flatMap((m) => m.lessons) : []),
    [course]
  );
  const lessonSharePercent = useMemo(
    () => Math.max(1, Math.round(100 / Math.max(1, allCourseLessons.length))),
    [allCourseLessons.length]
  );

  // Allow pressing a lesson directly on the course page to start a 10-second completion timer
  const [selectedLessonTimerId, setSelectedLessonTimerId] = useState<string | null>(null);
  const [selectedLessonSeconds, setSelectedLessonSeconds] = useState<number>(0);

  useEffect(() => {
    if (!course || !selectedLessonTimerId) return;
    const alreadyDone = Boolean(enrollment?.completedLessonIds.includes(selectedLessonTimerId));
    if (alreadyDone) {
      setSelectedLessonSeconds(10);
      return;
    }

    const timer = window.setInterval(() => {
      setSelectedLessonSeconds((prev) => {
        const next = prev + 1;
        if (next >= 10) {
          window.clearInterval(timer);
          return 10;
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [course, selectedLessonTimerId, enrollment?.completedLessonIds]);

  useEffect(() => {
    if (!course || !selectedLessonTimerId) return;
    const alreadyDone = Boolean(enrollment?.completedLessonIds.includes(selectedLessonTimerId));
    if (selectedLessonSeconds >= 10 && !alreadyDone) {
      completeLessonAutomatically(course.id, selectedLessonTimerId);
    }
  }, [course, selectedLessonTimerId, selectedLessonSeconds, enrollment?.completedLessonIds, completeLessonAutomatically]);

  if (!course) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center space-y-4">
        <p className="text-base font-bold">لم يتم العثور على الدورة المطلوبة.</p>
        <button
          type="button"
          onClick={onBack}
          className="px-4 py-2 rounded-xl bg-[var(--brand-primary)] text-white text-xs font-bold"
        >
          العودة إلى قائمة الدورات
        </button>
      </div>
    );
  }

  const relatedTools = course.relatedServiceIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const primaryTool = relatedTools[0];
  const primaryToolBreakdown = primaryTool
    ? calculateServicePricing({
        baseSdgPrice: primaryTool.baseSdgPrice ?? primaryTool.saleSdgPrice,
        globalMarkupPercent: settings.serviceMarkupPercent ?? 15,
        customMarkupPercent: primaryTool.customMarkupPercent,
        isMarkupExempt: primaryTool.isMarkupExempt,
        courseDiscountPercent: settings.courseCompletionDiscountPercent ?? 10,
      })
    : null;

  const handleTryNowWithDiscount = (productId: string) => {
    const codeToUse = existingReward?.code || 'COURSE10';
    setCouponCode(codeToUse);
    if (onQuickBuyWithDiscount) {
      onQuickBuyWithDiscount(productId, codeToUse);
      return;
    }
    addToCart(productId, 1);
    setIsCartOpen(true);
  };

  const allMaterials = course.modules.flatMap((m) =>
    m.lessons.flatMap((l) =>
      l.materials.map((mat) => ({ ...mat, lessonTitleAr: l.titleAr }))
    )
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--brand-primary)]"
      >
        <ChevronRight className="w-4 h-4" />
        العودة إلى الدورات التدريبية
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-md bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] text-xs font-extrabold">
              المستوى: {course.level}
            </span>
            <span className="px-2.5 py-1 rounded-md bg-[var(--bg-primary)] text-[var(--text-secondary)] text-xs font-bold">
              اللغة: {course.languageAr}
            </span>
            <span className="px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold">
              دورة مجانية 100%
            </span>
            {course.certificateAvailable && (
              <span className="px-2.5 py-1 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-extrabold inline-flex items-center gap-1">
                <Award className="w-3.5 h-3.5" />
                شهادة إتمام + كود خصم 10%
              </span>
            )}
          </div>

          <div className="space-y-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)] leading-snug">
              {course.titleAr}
            </h1>
            <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              {course.descriptionAr}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)]">
              <span className="text-[11px] text-[var(--text-muted)] block">المدة التدريبية</span>
              <span className="text-sm font-extrabold text-[var(--text-primary)]">
                {course.durationHours} ساعات تطبيقية
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)]">
              <span className="text-[11px] text-[var(--text-muted)] block">محتويات الدورة</span>
              <span className="text-sm font-extrabold text-[var(--text-primary)]">
                {course.modules.length} وحدات • {course.lessonsCount} دروس
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)]">
              <span className="text-[11px] text-[var(--text-muted)] block">المواد المرفقة</span>
              <span className="text-sm font-extrabold text-[var(--text-primary)]">
                {allMaterials.length} ملفات عمل وقوالب
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)]">
              <span className="text-[11px] text-[var(--text-muted)] block">نسبة إكمال الدورة</span>
              <span className="text-sm font-extrabold text-emerald-600">
                {enrollment ? `${enrollment.progressPercent}% مكتمل` : '0% مكتمل'}
              </span>
            </div>
          </div>

          {/* Google Sign-In Recommendation for Saving Progress & Future Offers */}
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <span className="text-xs font-extrabold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                {user
                  ? `حساب Google مرتبط (${user.email}) — نسبة إكمال الدورة (${enrollment ? enrollment.progressPercent : 0}% مكتمل) محفوظة تلقائياً`
                  : 'نوصيك بتسجيل الدخول عبر حساب Google لحفظ تقدمك والعروض القادمة'}
              </span>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {user
                  ? 'جميع دروسك المكتملة، شهاداتك، والوصول إلى الدورات القادمة والعروض والخصومات الحصرية محفوظة في حسابك.'
                  : 'سجّل الدخول بحساب Google لضمان حفظ نسبة إكمال الدورة تلقائياً، والوصول الفوري إلى الدورات المستقبلية والعروض والخصومات الحصرية.'}
              </p>
            </div>
            {!user && (
              <button
                type="button"
                onClick={() => {
                  loginWithGoogle().catch(() => {});
                }}
                className="px-4 py-2.5 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs font-extrabold shrink-0 transition"
              >
                تسجيل الدخول عبر Google لحفظ التقدم
              </button>
            )}
          </div>

          {/* What you will learn */}
          <div className="space-y-3 pt-2">
            <h2 className="text-base font-extrabold text-[var(--text-primary)] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[var(--brand-primary)]" />
              ماذا ستتعلم؟
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {course.whatYouWillLearnAr.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-[var(--bg-primary)] flex items-start gap-2.5 text-xs text-[var(--text-primary)] font-semibold"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Curriculum Modules & Lessons */}
          <div className="space-y-3 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-[var(--text-primary)] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[var(--brand-primary)]" />
                محتويات الدورة ({course.modules.length} وحدات • {course.lessonsCount} دروس)
              </h2>
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 px-3 py-1 rounded-lg">
                كل درس يضيف +{lessonSharePercent}% لنسبة إكمال الدورة بعد 10 ثوانٍ من فتحه
              </span>
            </div>

            {selectedLessonTimerId && (
              <div className="p-3.5 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-between gap-3 text-xs font-extrabold text-amber-900 dark:text-amber-200">
                <span>
                  {selectedLessonSeconds < 10
                    ? `⏱️ جارٍ احتساب تقدم الدرس (${selectedLessonSeconds}/10 ثوانٍ)... انتظر ${10 - selectedLessonSeconds} ثوانٍ لإضافة +${lessonSharePercent}% إلى نسبة إكمال الدورة`
                    : `✓ تم احتساب نسبة الدرس (+${lessonSharePercent}%) بنجاح! نسبة إكمال الدورة الآن: ${enrollment ? enrollment.progressPercent : lessonSharePercent}% مكتمل`}
                </span>
                <span className="tabular-nums font-black">
                  {enrollment ? `${enrollment.progressPercent}% مكتمل` : '0% مكتمل'}
                </span>
              </div>
            )}

            <div className="space-y-3">
              {course.modules.map((mod, mIdx) => (
                <div
                  key={mod.id}
                  className="rounded-2xl border border-[var(--border-subtle)] overflow-hidden bg-[var(--bg-primary)]"
                >
                  <div className="p-4 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold text-[var(--brand-primary)] block">
                        الوحدة {mIdx + 1}
                      </span>
                      <h3 className="text-sm font-extrabold text-[var(--text-primary)]">
                        {mod.titleAr}
                      </h3>
                      <p className="text-xs text-[var(--text-secondary)]">{mod.descriptionAr}</p>
                    </div>
                    <span className="text-xs font-bold text-[var(--text-muted)] shrink-0">
                      {mod.lessons.length} دروس
                    </span>
                  </div>

                  <div className="divide-y divide-[var(--border-subtle)]">
                    {mod.lessons.map((lesson) => {
                      const isDone = Boolean(enrollment?.completedLessonIds.includes(lesson.id));
                      const isTimingThis = selectedLessonTimerId === lesson.id && !isDone;
                      return (
                        <div
                          key={lesson.id}
                          onClick={() => {
                            if (!enrollment && course.accessType === 'free') {
                              enrollInFreeCourse(course.id);
                            }
                            setSelectedLessonTimerId(lesson.id);
                            setSelectedLessonSeconds(0);
                          }}
                          className="p-3.5 flex items-center justify-between gap-3 hover:bg-[var(--bg-surface)] transition cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {isDone ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                            ) : (
                              <PlayCircle className="w-4 h-4 text-[var(--brand-primary)] shrink-0" />
                            )}
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[var(--text-primary)] truncate">
                                {lesson.titleAr}
                              </p>
                              <span className="text-[11px] text-[var(--text-muted)]">
                                {lesson.durationMinutes} دقيقة • وزن الدرس: +{lessonSharePercent}% •{' '}
                                {isTimingThis
                                  ? `جارٍ الاحتساب (${selectedLessonSeconds}/10 ثوانٍ)...`
                                  : isDone
                                  ? `تم احتساب +${lessonSharePercent}% ✓`
                                  : 'اضغط على الدرس لبدء المشاهدة واحتساب النسبة'}
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!enrollment && course.accessType === 'free') {
                                enrollInFreeCourse(course.id);
                              }
                              onStartClassroom(course.id, lesson.id);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] hover:bg-[var(--brand-primary)] hover:text-white text-xs font-bold shrink-0 transition"
                          >
                            {isDone ? 'مراجعة الدرس ✓' : 'فتح الدرس'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Target Audience & Prerequisites */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] space-y-2">
              <h3 className="text-xs font-extrabold text-[var(--text-primary)]">
                لمن هذه الدورة؟
              </h3>
              <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
                {course.targetAudienceAr.map((aud, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span>•</span>
                    <span>{aud}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] space-y-2">
              <h3 className="text-xs font-extrabold text-[var(--text-primary)]">
                المتطلبات الأساسية وشروط المكافأة
              </h3>
              <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
                {course.prerequisitesAr.map((pre, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <span>•</span>
                    <span>{pre}</span>
                  </li>
                ))}
                <li className="flex items-start gap-1.5 text-emerald-700 dark:text-emerald-300 font-semibold pt-1">
                  <Award className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{course.certificateConditionsAr}</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Practical Course Assignment */}
          {course.practicalAssignmentAr && (
            <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 space-y-2.5">
              <h3 className="text-sm font-extrabold text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                <Layers className="w-4 h-4" />
                {course.practicalAssignmentAr.titleAr}
              </h3>
              <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                {course.practicalAssignmentAr.descriptionAr}
              </p>
              <div className="space-y-1 text-xs text-[var(--text-secondary)]">
                <span className="font-extrabold text-[var(--text-primary)] block">
                  المطلوب تنفيذه عملياً:
                </span>
                {course.practicalAssignmentAr.deliverablesAr.map((d, idx) => (
                  <p key={idx}>{d}</p>
                ))}
              </div>
            </div>
          )}

          {/* Honest Creator & Source Attribution Record */}
          {course.sourceResearchRecord && (
            <div className="p-5 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-extrabold text-[var(--text-primary)] flex items-center gap-1.5">
                  <ListVideo className="w-4 h-4 text-[var(--brand-primary)]" />
                  المصدر المرئي الأصلي ونسبة حقوق المحتوى (Source Attribution)
                </h3>
                <a
                  href={course.sourceResearchRecord.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-[var(--brand-primary)] hover:underline"
                >
                  <span>فتح المصدر الأصلي على يوتيوب</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                <b>عنوان المصدر الأصلي:</b> {course.sourceResearchRecord.originalTitle} —{' '}
                <b>صانع المحتوى:</b> {course.sourceResearchRecord.creatorName} (عدد الفيديوهات المضمنة:{' '}
                {course.sourceResearchRecord.totalVideosEmbedded} من أصل{' '}
                {course.sourceResearchRecord.totalVideosFound}).
              </p>
              {course.instructor.attributionNoteAr && (
                <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                  {course.instructor.attributionNoteAr}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Sticky Enrollment & Connected Service Reward Sidebar */}
        <div className="lg:col-span-4 space-y-5">
          <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden shadow-sm">
            <CourseCoverArtwork course={course} className="h-44" />
            <div className="p-6 space-y-4">
              <div>
                <span className="text-xs text-[var(--text-muted)] block">رسوم التسجيل في الدورة</span>
                {course.accessType === 'free' ? (
                  <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                    مجاناً 100% — وصول فوري
                  </p>
                ) : (
                  <span className="text-2xl font-extrabold text-[var(--text-primary)]">
                    {formatSdg(course.priceSdg)}
                  </span>
                )}
              </div>

              {enrollment ? (
                <button
                  type="button"
                  onClick={() => onStartClassroom(course.id, enrollment.lastAccessedLessonId)}
                  className="w-full py-3.5 px-4 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-extrabold text-sm flex items-center justify-center gap-2 transition"
                >
                  <PlayCircle className="w-5 h-5" />
                  متابعة التعلّم ({enrollment.progressPercent}%)
                </button>
              ) : course.accessType === 'free' ? (
                <button
                  type="button"
                  onClick={() => {
                    enrollInFreeCourse(course.id);
                    onStartClassroom(course.id);
                  }}
                  className="w-full py-3.5 px-4 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-extrabold text-sm flex items-center justify-center gap-2 transition"
                >
                  <Play className="w-5 h-5" />
                  ابدأ التعلم الآن مجاناً
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => addCourseToCart(course.id)}
                  className="w-full py-3.5 px-4 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-extrabold text-sm flex items-center justify-center gap-2 transition"
                >
                  اشترك الآن وادفع عبر بنكك
                </button>
              )}

              {/* ONE-BUTTON IMMEDIATE BUY WITH DISCOUNT ("Try Now with the Course") */}
              {primaryTool && primaryToolBreakdown && (
                <div className="p-3.5 rounded-2xl bg-amber-500/10 border-2 border-[#C89D28] space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-extrabold text-amber-800 dark:text-amber-300">
                    <span>جرّب الآن مع الدورة (Try Now with the Course)</span>
                    <span className="px-2 py-0.5 rounded bg-[#C89D28] text-slate-950">خصم فوري 10%</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTryNowWithDiscount(primaryTool.id)}
                    className="w-full py-3 px-4 rounded-xl bg-[#C89D28] hover:bg-[#eab308] text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition"
                  >
                    <Gift className="w-4 h-4 shrink-0" />
                    <span>
                      جرّب الآن مع الدورة — اشترِ {primaryTool.nameAr} بخصم 10% ({formatSdg(primaryToolBreakdown.courseDiscountedSdgPrice)})
                    </span>
                  </button>
                </div>
              )}

              {/* Instructor & Creator Attribution */}
              <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2">
                <span className="text-[11px] font-bold text-[var(--text-muted)] block">
                  إعداد ومصدر المادة التعليمية
                </span>
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-extrabold text-sm shrink-0"
                    style={{ backgroundColor: course.instructor.avatarColor }}
                  >
                    {course.instructor.nameAr.slice(0, 2)}
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-[var(--text-primary)]">
                      {course.instructor.nameAr}
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      {course.instructor.titleAr}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed pt-1">
                  {course.instructor.bioAr}
                </p>
              </div>
            </div>
          </div>

          {/* Connected Paid Digital Services with 10% Completion Discount Preview */}
          {relatedTools.length > 0 && (
            <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-3">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[11px] font-extrabold">
                <Gift className="w-3.5 h-3.5" />
                جرّب الآن مع الدورة: خصم فوري 10%
              </div>
              <h3 className="text-sm font-extrabold text-[var(--text-primary)]">
                الاشتراكات الرقمية المرتبطة بهذه الدورة
              </h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                يمكنك شراء الخدمة المرتبطة بخصم 10% فوراً بضغطة زر واحدة للتطبيق العملي أثناء الدورة:
              </p>
              <div className="space-y-2.5">
                {relatedTools.map((tool) => {
                  const breakdown = calculateServicePricing({
                    baseSdgPrice: tool.baseSdgPrice ?? tool.saleSdgPrice,
                    globalMarkupPercent: settings.serviceMarkupPercent ?? 15,
                    customMarkupPercent: tool.customMarkupPercent,
                    isMarkupExempt: tool.isMarkupExempt,
                    courseDiscountPercent: settings.courseCompletionDiscountPercent ?? 10,
                  });
                  return (
                    <div
                      key={tool.id}
                      className="p-3.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(tool.id)}
                          className="text-xs font-extrabold text-[var(--text-primary)] hover:text-[var(--brand-primary)] truncate block text-right"
                        >
                          {tool.nameAr}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleTryNowWithDiscount(tool.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#C89D28] hover:bg-[#eab308] text-slate-950 text-[11px] font-black shrink-0 transition"
                        >
                          جرّب الآن مع الدورة (-10%)
                        </button>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[var(--text-muted)]">
                          السعر الحالي: <b>{formatSdg(breakdown.sellingSdgPrice)}</b>
                        </span>
                        <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                          مع الدورة (-10%): {formatSdg(breakdown.courseDiscountedSdgPrice)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface ClassroomPlayerViewProps {
  courseId: string;
  initialLessonId?: string;
  onBackToCourse: () => void;
  onOpenCertificate: (certNumber: string) => void;
  onSelectProduct?: (productId: string) => void;
  onQuickBuyWithDiscount?: (productId: string, discountCode?: string) => void;
}

export function ClassroomPlayerView({
  courseId,
  initialLessonId,
  onBackToCourse,
  onOpenCertificate,
  onSelectProduct,
  onQuickBuyWithDiscount,
}: ClassroomPlayerViewProps) {
  const {
    user,
    loginWithGoogle,
    courses,
    products,
    settings,
    isAdmin,
    getEnrollmentForCourse,
    getRewardForCourse,
    enrollInFreeCourse,
    addCourseToCart,
    addToCart,
    setIsCartOpen,
    setCouponCode,
    toggleLessonCompletion,
    completeLessonAutomatically,
    saveLessonVideoProgress,
    lessonNotes,
    saveLessonNote,
    bookmarkedLessonIds,
    toggleBookmarkLesson,
    submitCourseQuiz,
    certificates,
  } = useMarketplace();

  const course = courses.find((c) => c.id === courseId);
  const enrollment = course ? getEnrollmentForCourse(course.id) : undefined;
  const existingReward = course ? getRewardForCourse(course.id) : undefined;

  const allLessons = useMemo(
    () => (course ? course.modules.flatMap((m) => m.lessons) : []),
    [course]
  );

  const [activeLessonId, setActiveLessonId] = useState<string>(() => {
    if (initialLessonId) return initialLessonId;
    if (enrollment?.lastAccessedLessonId) return enrollment.lastAccessedLessonId;
    return allLessons[0]?.id || '';
  });

  const [activeTab, setActiveTab] = useState<
    'article' | 'interactive' | 'materials' | 'notes' | 'quiz'
  >('article');

  // Video Player Controls State
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [lowBandwidthMode, setLowBandwidthMode] = useState<boolean>(false);
  const [subtitlesLang, setSubtitlesLang] = useState<'ar' | 'en' | 'off'>('ar');
  const [chapterOverrideSeconds, setChapterOverrideSeconds] = useState<number | null>(null);
  const [usePlaylistEmbedMode, setUsePlaylistEmbedMode] = useState<boolean>(false);
  const [flippedCards, setFlippedCards] = useState<Record<number, boolean>>({});
  const [lessonWatchSeconds, setLessonWatchSeconds] = useState<number>(0);

  // Quiz & Reward state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string | number | number[]>>({});
  const [lastQuizResult, setLastQuizResult] = useState<QuizAttempt | null>(null);
  const [newlyIssuedCert, setNewlyIssuedCert] = useState<Certificate | null>(null);
  const [newlyIssuedReward, setNewlyIssuedReward] = useState<CourseRewardCode | null>(null);
  const [copiedRewardCode, setCopiedRewardCode] = useState(false);
  const [mobileCurriculumOpen, setMobileCurriculumOpen] = useState(false);

  const lessonSharePercent = useMemo(
    () => Math.max(1, Math.round(100 / Math.max(1, allLessons.length))),
    [allLessons.length]
  );

  useEffect(() => {
    setChapterOverrideSeconds(null);
    setLessonWatchSeconds(0);
  }, [activeLessonId]);

  useEffect(() => {
    if (course && !enrollment && course.accessType === 'free') {
      enrollInFreeCourse(course.id);
    }
  }, [course, enrollment, enrollInFreeCourse]);

  useEffect(() => {
    if (!course || !activeLessonId) return;
    const alreadyDone = Boolean(enrollment?.completedLessonIds.includes(activeLessonId));
    if (alreadyDone) {
      setLessonWatchSeconds(10);
      return;
    }

    const timer = window.setInterval(() => {
      setLessonWatchSeconds((prev) => {
        const next = prev + 1;
        if (next >= 10) {
          window.clearInterval(timer);
          return 10;
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [course, activeLessonId, enrollment?.completedLessonIds]);

  useEffect(() => {
    if (!course || !activeLessonId) return;
    const alreadyDone = Boolean(enrollment?.completedLessonIds.includes(activeLessonId));
    if (lessonWatchSeconds >= 10 && !alreadyDone) {
      completeLessonAutomatically(course.id, activeLessonId);
    }
  }, [course, activeLessonId, lessonWatchSeconds, enrollment?.completedLessonIds, completeLessonAutomatically]);

  if (!course) {
    return null;
  }

  const activeLesson: CourseLesson | undefined =
    allLessons.find((l) => l.id === activeLessonId) || allLessons[0];

  const isLessonUnlocked = activeLesson
    ? canAccessCourseMaterial({
        course,
        isFreePreview: activeLesson.isFreePreview,
        isRestrictedToEnrolled: course.accessType === 'paid' && !activeLesson.isFreePreview,
        enrollment,
        isAdmin,
      })
    : false;

  const isCompleted = Boolean(
    activeLesson && enrollment?.completedLessonIds.includes(activeLesson.id)
  );
  const isBookmarked = Boolean(
    activeLesson && bookmarkedLessonIds.includes(activeLesson.id)
  );

  const currentLessonIndex = allLessons.findIndex((l) => l.id === activeLesson?.id);
  const prevLesson = currentLessonIndex > 0 ? allLessons[currentLessonIndex - 1] : undefined;
  const nextLesson =
    currentLessonIndex >= 0 && currentLessonIndex < allLessons.length - 1
      ? allLessons[currentLessonIndex + 1]
      : undefined;

  const existingCertificate = certificates.find(
    (c) => c.courseId === course.id && !c.isRevoked
  );

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  const handleQuizAnswerChange = (qId: string, val: string | number | number[]) => {
    setQuizAnswers((prev) => ({
      ...prev,
      [qId]: val,
    }));
  };

  const handleMultiSelectToggle = (qId: string, optionIdx: number) => {
    const current = Array.isArray(quizAnswers[qId]) ? (quizAnswers[qId] as number[]) : [];
    const next = current.includes(optionIdx)
      ? current.filter((i) => i !== optionIdx)
      : [...current, optionIdx];
    handleQuizAnswerChange(qId, next);
  };

  const handleRunQuizGrading = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitCourseQuiz(course.id, quizAnswers);
    setLastQuizResult(res.attempt);
    if (res.certificate) {
      setNewlyIssuedCert(res.certificate);
    }
    if (res.reward) {
      setNewlyIssuedReward(res.reward);
    }
  };

  const activeReward = newlyIssuedReward || existingReward;
  const connectedServices = products.filter((p) =>
    course.relatedServiceIds.includes(p.id)
  );

  const handleCopyReward = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedRewardCode(true);
    setTimeout(() => setCopiedRewardCode(false), 1800);
  };

  const handleRedeemRewardOnService = (productId: string, rewardCodeStr: string) => {
    setCouponCode(rewardCodeStr);
    if (onSelectProduct) {
      onSelectProduct(productId);
    } else {
      addToCart(productId, 1);
      setIsCartOpen(true);
    }
  };

  // Build Official YouTube Iframe URL dynamically
  const computedYouTubeEmbedUrl = useMemo(() => {
    const vc = activeLesson?.videoConfig;
    if (!vc || vc.provider !== 'youtube_embed') return '';
    const videoId = vc.videoId || '';
    const startSec =
      chapterOverrideSeconds !== null ? chapterOverrideSeconds : vc.startSeconds || 0;
    const params = new URLSearchParams({
      rel: '0',
      modestbranding: '1',
      hl: 'ar',
    });
    if (startSec > 0) {
      params.set('start', String(startSec));
    }
    if (vc.endSeconds && chapterOverrideSeconds === null) {
      params.set('end', String(vc.endSeconds));
    }
    if (usePlaylistEmbedMode && vc.playlistId) {
      params.set('listType', 'playlist');
      params.set('list', vc.playlistId);
    }
    if (chapterOverrideSeconds !== null) {
      params.set('autoplay', '1');
    }
    return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
  }, [activeLesson, chapterOverrideSeconds, usePlaylistEmbedMode]);

  const computedYouTubeSourceLink = useMemo(() => {
    const vc = activeLesson?.videoConfig;
    if (!vc) return 'https://www.youtube.com';
    const startSec =
      chapterOverrideSeconds !== null ? chapterOverrideSeconds : vc.startSeconds || 0;
    if (vc.videoId) {
      const listParam = vc.playlistId ? `&list=${vc.playlistId}` : '';
      const timeParam = startSec > 0 ? `&t=${startSec}s` : '';
      return `https://www.youtube.com/watch?v=${vc.videoId}${listParam}${timeParam}`;
    }
    return vc.sourceUrl || vc.streamUrl;
  }, [activeLesson, chapterOverrideSeconds]);

  const handleTryNowFromClassroom = (productId: string) => {
    const codeToUse = activeReward?.code || 'COURSE10';
    setCouponCode(codeToUse);
    if (onQuickBuyWithDiscount) {
      onQuickBuyWithDiscount(productId, codeToUse);
      return;
    }
    if (onSelectProduct) {
      onSelectProduct(productId);
      return;
    }
    addToCart(productId, 1);
    setIsCartOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Top Classroom Bar */}
      <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToCourse}
            className="px-3 py-1.5 rounded-xl bg-[var(--bg-primary)] hover:bg-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1"
          >
            <ChevronRight className="w-4 h-4" />
            صفحة الدورة
          </button>
          <div>
            <h1 className="text-sm sm:text-base font-extrabold text-[var(--text-primary)]">
              {course.titleAr}
            </h1>
            <span className="text-xs text-[var(--text-secondary)]">
              الدرس {currentLessonIndex + 1} من {allLessons.length}: {activeLesson?.titleAr} (وزن الدرس: +{lessonSharePercent}%)
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {connectedServices[0] && (
            <button
              type="button"
              onClick={() => handleTryNowFromClassroom(connectedServices[0].id)}
              className="px-3.5 py-2 rounded-xl bg-[#C89D28] hover:bg-[#eab308] text-slate-950 text-xs font-black inline-flex items-center gap-1.5 shadow-xs transition"
            >
              <Gift className="w-4 h-4" />
              <span>جرّب الآن مع الدورة — اطلب {connectedServices[0].nameAr} بخصم 10%</span>
            </button>
          )}

          <div className="flex items-center gap-3 flex-wrap">
            <div className="text-left">
              <span className="text-[11px] font-bold text-[var(--text-muted)] block">
                نسبة إكمال الدورة
              </span>
              <span className="text-xs font-extrabold text-emerald-600">
                {enrollment ? `${enrollment.progressPercent}% مكتمل` : '0% مكتمل'}
              </span>
            </div>
            {existingCertificate && (
              <button
                type="button"
                onClick={() => onOpenCertificate(existingCertificate.certificateNumber)}
                className="px-3 py-2 rounded-xl bg-[#C89D28] text-slate-950 text-xs font-extrabold inline-flex items-center gap-1.5"
              >
                <Award className="w-4 h-4" />
                عرض الشهادة المعتمدة
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 10-Second Auto-Progress Tracker + Google Sign-In Recommendation Banner */}
      <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5 flex-1">
          <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
            <span className={isCompleted ? 'text-emerald-600' : 'text-[var(--brand-primary)]'}>
              {isCompleted
                ? `✓ تم احتساب نسبة هذا الدرس (+${lessonSharePercent}%) ضمن نسبة إكمال الدورة (${enrollment ? enrollment.progressPercent : lessonSharePercent}% مكتمل)`
                : `⏱️ جارٍ احتساب تقدم هذا الدرس تلقائياً (${lessonWatchSeconds}/10 ثوانٍ) — سيُضاف +${lessonSharePercent}% لنسبة إكمال الدورة`}
            </span>
            <span className="tabular-nums font-black text-emerald-600">
              {enrollment ? `${enrollment.progressPercent}% مكتمل` : '0% مكتمل'}
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-[var(--bg-primary)] overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${isCompleted ? 100 : Math.min(100, lessonWatchSeconds * 10)}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0 pt-2 md:pt-0 md:border-r md:pr-4 border-[var(--border-subtle)]">
          {user ? (
            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              تقدمك وعروضك محفوظة في حساب Google ({user.email})
            </span>
          ) : (
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="text-xs font-bold text-[var(--text-secondary)]">
                نوصيك بتسجيل الدخول عبر Google لحفظ تقدمك والدورات والعروض القادمة:
              </span>
              <button
                type="button"
                onClick={() => {
                  loginWithGoogle().catch(() => {});
                }}
                className="px-3.5 py-2 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs font-extrabold transition"
              >
                تسجيل الدخول عبر Google
              </button>
            </div>
          )}
        </div>
      </div>

      {/* COURSE COMPLETION 10% REWARD CODE BANNER */}
      {activeReward && (
        <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-l from-[#062E22] via-[#0B533E] to-[#0D7A5F] text-white border-2 border-[#C89D28] shadow-lg space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C89D28] text-slate-950 text-xs font-extrabold">
                <Gift className="w-4 h-4" />
                مكافأة إتمام الدورة التدريبية · خصم {activeReward.discountPercent}%
              </span>
              <h2 className="text-lg sm:text-xl font-extrabold">
                تهانينا يا {activeReward.studentName}! حصلت على كود خصم {activeReward.discountPercent}% على الخدمة المرتبطة 🎉
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed">
                لأنك أتممت دورة «{course.titleAr}» بنجاح، أصدرنا لك كود خصم خاص بحسابك يمكنك استخدامه لمرة واحدة عند طلب الخدمة الرقمية المرتبطة بهذه الدورة.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-black/35 border border-white/20 flex flex-col items-center gap-2 shrink-0 w-full md:w-auto md:min-w-[235px]">
              <span className="text-[11px] font-bold text-emerald-200">
                كود الخصم الخاص بك ({activeReward.discountPercent}%):
              </span>
              <code
                className="en text-sm sm:text-lg font-black tracking-wider break-all text-center"
                style={{
                  background: '#04141a',
                  color: '#FBBF24',
                  padding: '6px 14px',
                  borderRadius: '10px',
                  border: '1px solid rgba(251, 191, 36, 0.4)',
                }}
              >
                {activeReward.code}
              </code>
              <button
                type="button"
                onClick={() => handleCopyReward(activeReward.code)}
                className="w-full py-2 px-3 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition"
              >
                {copiedRewardCode ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                {copiedRewardCode ? 'تم نسخ الكود بنجاح!' : 'نسخ كود الخصم'}
              </button>
            </div>
          </div>

          {connectedServices.length > 0 && (
            <div className="pt-3 border-t border-white/15 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {connectedServices.map((srv) => {
                const breakdown = calculateServicePricing({
                  baseSdgPrice: srv.baseSdgPrice ?? srv.saleSdgPrice,
                  globalMarkupPercent: settings.serviceMarkupPercent ?? 15,
                  customMarkupPercent: srv.customMarkupPercent,
                  isMarkupExempt: srv.isMarkupExempt,
                  courseDiscountPercent: activeReward.discountPercent,
                });
                return (
                  <div
                    key={srv.id}
                    className="p-3.5 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-white truncate">
                        {srv.nameAr}
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-xs flex-wrap">
                        <span
                          className="text-rose-300 font-bold tabular-nums"
                          style={{
                            whiteSpace: 'nowrap',
                            textDecoration: 'line-through',
                            textDecorationColor: '#fda4af',
                            textDecorationThickness: '2px',
                          }}
                        >
                          {formatSdg(breakdown.sellingSdgPrice)}
                        </span>
                        <span
                          className="text-[#FBBF24] font-black tabular-nums"
                          style={{ whiteSpace: 'nowrap' }}
                        >
                          {formatSdg(breakdown.courseDiscountedSdgPrice)}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRedeemRewardOnService(srv.id, activeReward.code)}
                      className="px-3 py-2 rounded-xl bg-[#C89D28] hover:bg-[#eab308] text-slate-950 font-extrabold text-xs shrink-0 transition"
                    >
                      اطلب بخصم 10%
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Player & Structured Lesson Content Column */}
        <div className="lg:col-span-8 space-y-5">
          {!isLessonUnlocked ? (
            <div className="rounded-3xl bg-slate-900 text-white p-8 sm:p-12 text-center space-y-4 border border-white/10">
              <Lock className="w-12 h-12 text-[#FBBF24] mx-auto" />
              <h2 className="text-xl font-extrabold">
                هذا الدرس مخصص للمشتركين في الدورة التدريبية
              </h2>
              <button
                type="button"
                onClick={() => addCourseToCart(course.id)}
                className="px-6 py-3 rounded-xl bg-[#C89D28] hover:bg-[#d8ad34] text-slate-950 font-extrabold text-sm inline-flex items-center gap-2"
              >
                اشترك في الدورة ({formatSdg(course.priceSdg)})
              </button>
            </div>
          ) : (
            <>
              {/* Official YouTube Embed or HTML5 Video Player Card */}
              {activeLesson?.videoConfig && (
                <div className="rounded-3xl overflow-hidden bg-slate-950 text-white border border-slate-800 shadow-md">
                  {/* Top Bar: Creator Attribution + Playlist Toggle + Open on YouTube Fallback */}
                  <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-1 rounded-md bg-red-600/20 text-red-300 border border-red-500/30 font-extrabold inline-flex items-center gap-1.5">
                        <Play className="w-3.5 h-3.5 fill-current" />
                        {activeLesson.videoConfig.provider === 'youtube_embed'
                          ? 'مشغل يوتيوب الرسمي المضمن'
                          : `المشغل القياسي: ${activeLesson.videoConfig.provider}`}
                      </span>
                      {activeLesson.videoConfig.creatorName && (
                        <span className="text-slate-300 font-bold">
                          المصدر: {activeLesson.videoConfig.creatorName}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {activeLesson.videoConfig.playlistId && (
                        <button
                          type="button"
                          onClick={() => setUsePlaylistEmbedMode((v) => !v)}
                          className={`px-2.5 py-1 rounded-lg font-bold inline-flex items-center gap-1 transition ${
                            usePlaylistEmbedMode
                              ? 'bg-amber-500 text-slate-950'
                              : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                          }`}
                        >
                          <ListVideo className="w-3.5 h-3.5" />
                          {usePlaylistEmbedMode
                            ? 'وضع قائمة التشغيل الكاملة مفعّل'
                            : 'عرض قائمة التشغيل الكاملة'}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setLowBandwidthMode((v) => !v)}
                        className={`px-2.5 py-1 rounded-lg font-bold inline-flex items-center gap-1 transition ${
                          lowBandwidthMode
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        <Wifi className="w-3.5 h-3.5" />
                        {lowBandwidthMode ? 'وضع القراءة النصية مفعّل' : 'وضع توفير البيانات'}
                      </button>

                      <a
                        href={computedYouTubeSourceLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-extrabold inline-flex items-center gap-1 transition"
                      >
                        <span>فتح في يوتيوب</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  {lowBandwidthMode ? (
                    <div className="p-8 sm:p-10 bg-gradient-to-b from-slate-900 to-slate-950 text-center space-y-4">
                      <Wifi className="w-10 h-10 text-emerald-400 mx-auto" />
                      <h3 className="text-lg font-extrabold text-white">
                        وضع توفير البيانات نشط — الشرح العربي المكتوب والخطوات متاحة بالكامل أدناه
                      </h3>
                      <p className="text-xs text-slate-300 max-w-xl mx-auto leading-relaxed">
                        تم إيقاف تحميل الفيديو لتوفير باقة الإنترنت. يمكنك دراسة الشرح العربي التفصيلي والخطوات والتمارين بالأسفل، أو إعادة تفعيل مشغل الفيديو في أي وقت.
                      </p>
                      <div className="flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() => setLowBandwidthMode(false)}
                          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-extrabold text-white"
                        >
                          تشغيل الفيديو المضمن الآن
                        </button>
                        <a
                          href={computedYouTubeSourceLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 inline-flex items-center gap-1.5"
                        >
                          <span>فتح على تطبيق يوتيوب</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  ) : activeLesson.videoConfig.provider === 'youtube_embed' ? (
                    <div className="relative bg-black aspect-video w-full">
                      <iframe
                        key={computedYouTubeEmbedUrl}
                        src={computedYouTubeEmbedUrl}
                        title={activeLesson.titleAr}
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <div className="relative bg-black aspect-video">
                      <video
                        ref={videoRef}
                        key={activeLesson.videoConfig.streamUrl}
                        controls
                        preload="metadata"
                        className="w-full h-full object-contain"
                        onLoadedMetadata={(e) => {
                          const savedSec =
                            enrollment?.videoResumeSeconds?.[activeLesson.id] || 0;
                          if (savedSec > 5 && e.currentTarget.duration > savedSec) {
                            e.currentTarget.currentTime = savedSec;
                          }
                          e.currentTarget.playbackRate = playbackSpeed;
                        }}
                        onTimeUpdate={(e) => {
                          if (Math.floor(e.currentTarget.currentTime) % 5 === 0) {
                            saveLessonVideoProgress(
                              course.id,
                              activeLesson.id,
                              e.currentTarget.currentTime
                            );
                          }
                        }}
                      >
                        <source src={activeLesson.videoConfig.streamUrl} type="video/mp4" />
                        متصفحك لا يدعم تشغيل الفيديو المباشر.
                      </video>
                    </div>
                  )}

                  {/* Interactive Chapter Timestamps Bar (when lesson has YouTube chapters) */}
                  {activeLesson.videoConfig.chapters &&
                    activeLesson.videoConfig.chapters.length > 0 && (
                      <div className="p-3.5 bg-slate-900/95 border-t border-slate-800 space-y-2">
                        <div className="flex items-center justify-between text-[11px] text-slate-300 font-bold">
                          <span>الفصول الزمنية داخل هذا الدرس (اضغط للانتقال المباشر):</span>
                          {chapterOverrideSeconds !== null && (
                            <button
                              type="button"
                              onClick={() => setChapterOverrideSeconds(null)}
                              className="text-amber-400 hover:underline"
                            >
                              العودة لبداية مقطع الدرس
                            </button>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {activeLesson.videoConfig.chapters.map((ch, idx) => {
                            const isActiveChapter = chapterOverrideSeconds === ch.startSeconds;
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => setChapterOverrideSeconds(ch.startSeconds)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1.5 transition ${
                                  isActiveChapter
                                    ? 'bg-[#C89D28] text-slate-950'
                                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                                }`}
                              >
                                <span className="font-mono text-[10px] opacity-85">
                                  {ch.timeLabel}
                                </span>
                                <span>{ch.titleAr}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                  {/* Bottom Attribution & Playback Fallback Notice */}
                  <div className="p-3 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
                    {activeLesson.videoConfig.provider === 'youtube_embed' ? (
                      <div className="flex items-center gap-2 flex-wrap">
                        <span>
                          الفيديو الأصلي: <b>{activeLesson.videoConfig.originalVideoTitle}</b>
                        </span>
                        {activeLesson.isSupplementaryZolakContent && (
                          <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                            + مادة تكميلية مشروحة من أكاديمية زولك
                          </span>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-slate-400 font-semibold">سرعة التشغيل:</span>
                        {[0.75, 1, 1.25, 1.5, 2].map((spd) => (
                          <button
                            key={spd}
                            type="button"
                            onClick={() => handleSpeedChange(spd)}
                            className={`px-2 py-1 rounded font-bold ${
                              playbackSpeed === spd
                                ? 'bg-[var(--brand-primary)] text-white'
                                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                            }`}
                          >
                            {spd}x
                          </button>
                        ))}
                      </div>
                    )}

                    <a
                      href={computedYouTubeSourceLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-amber-300 hover:underline font-bold inline-flex items-center gap-1"
                    >
                      <span>إذا واجهت قيود تشغيل في متصفحك، افتح الفيديو مباشرة في يوتيوب</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              )}

              {/* Lesson Action Bar (Complete, Bookmark, Next/Prev) */}
              {activeLesson && (
                <div className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => toggleLessonCompletion(course.id, activeLesson.id)}
                      className={`px-4 py-2.5 min-h-[44px] rounded-xl font-extrabold text-xs inline-flex items-center gap-2 transition ${
                        isCompleted
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {isCompleted ? 'مكتمل ✓ (اضغط لإلغاء الإكمال)' : 'تحديد الدرس كمكتمل'}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleBookmarkLesson(activeLesson.id)}
                      className={`px-3 py-2.5 min-h-[44px] rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition ${
                        isBookmarked
                          ? 'bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300'
                          : 'bg-[var(--bg-primary)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                      }`}
                    >
                      <Bookmark className="w-4 h-4" />
                      {isBookmarked ? 'محفوظ في المفضلة' : 'حفظ الدرس'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setMobileCurriculumOpen((v) => !v)}
                      className="lg:hidden px-3 py-2.5 min-h-[44px] rounded-xl border border-[var(--brand-primary)] bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] text-xs font-extrabold inline-flex items-center gap-1.5"
                    >
                      <ListVideo className="w-4 h-4" />
                      <span>
                        {mobileCurriculumOpen
                          ? 'إخفاء قائمة الدروس'
                          : `قائمة الدروس (${allLessons.length})`}
                      </span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {prevLesson && (
                      <button
                        type="button"
                        onClick={() => setActiveLessonId(prevLesson.id)}
                        className="px-3 py-2 rounded-xl bg-[var(--bg-primary)] hover:bg-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1"
                      >
                        <ChevronRight className="w-4 h-4" />
                        الدرس السابق
                      </button>
                    )}
                    {nextLesson ? (
                      <button
                        type="button"
                        onClick={() => setActiveLessonId(nextLesson.id)}
                        className="px-3 py-2 rounded-xl bg-[var(--bg-primary)] hover:bg-[var(--border-subtle)] text-xs font-bold text-[var(--text-primary)] inline-flex items-center gap-1"
                      >
                        الدرس التالي
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActiveTab('quiz')}
                        className="px-3.5 py-2 rounded-xl bg-[#C89D28] text-slate-950 text-xs font-extrabold inline-flex items-center gap-1"
                      >
                        <Award className="w-4 h-4" />
                        الانتقال للاختبار النهائي
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Lesson Multi-Modal Content Tabs */}
              <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden">
                <div className="flex items-center gap-1 p-2 bg-[var(--bg-primary)] border-b border-[var(--border-subtle)] overflow-x-auto">
                  <button
                    type="button"
                    onClick={() => setActiveTab('article')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition ${
                      activeTab === 'article'
                        ? 'bg-[var(--brand-primary)] text-white'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]'
                    }`}
                  >
                    شرح الدرس والخطوات والتمرين
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('materials')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition ${
                      activeTab === 'materials'
                        ? 'bg-[var(--brand-primary)] text-white'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]'
                    }`}
                  >
                    الملفات والقوالب المرفقة ({activeLesson?.materials.length || 0})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('interactive')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition ${
                      activeTab === 'interactive'
                        ? 'bg-[var(--brand-primary)] text-white'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]'
                    }`}
                  >
                    بطاقات المراجعة التفاعلية
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('notes')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition ${
                      activeTab === 'notes'
                        ? 'bg-[var(--brand-primary)] text-white'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]'
                    }`}
                  >
                    ملاحظاتي المحفوظة
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('quiz')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition ${
                      activeTab === 'quiz'
                        ? 'bg-[#C89D28] text-slate-950'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]'
                    }`}
                  >
                    الاختبار التقييمي والمكافأة ({course.finalQuiz.questions.length})
                  </button>
                </div>

                <div className="p-6">
                  {activeTab === 'article' && activeLesson && (
                    <div className="space-y-5">
                      <div className="space-y-2">
                        <h2 className="text-lg font-extrabold text-[var(--text-primary)]">
                          {activeLesson.titleAr}
                        </h2>
                        <p className="text-xs text-[var(--text-secondary)]">
                          {activeLesson.descriptionAr}
                        </p>
                      </div>

                      {activeLesson.learningObjectiveAr && (
                        <div className="p-4 rounded-2xl bg-[var(--brand-primary)]/10 border border-[var(--brand-primary)]/25 space-y-1">
                          <span className="text-xs font-extrabold text-[var(--brand-primary)] block">
                            الهدف التعليمي من هذا الدرس:
                          </span>
                          <p className="text-xs sm:text-sm font-bold text-[var(--text-primary)] leading-relaxed">
                            {activeLesson.learningObjectiveAr}
                          </p>
                        </div>
                      )}

                      {/* Detailed Arabic Explanation */}
                      <div className="p-5 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] space-y-2">
                        <span className="text-xs font-extrabold text-[var(--brand-primary)] block">
                          الشرح العربي التفصيلي (إعداد أكاديمية زولك):
                        </span>
                        <div className="whitespace-pre-line text-sm text-[var(--text-primary)] leading-relaxed">
                          {activeLesson.articleContentAr}
                        </div>
                      </div>

                      {/* Key Takeaways */}
                      {activeLesson.keyTakeawaysAr && activeLesson.keyTakeawaysAr.length > 0 && (
                        <div className="p-5 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] space-y-2.5">
                          <h3 className="text-xs font-extrabold text-[var(--text-primary)] flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            أهم المفاهيم والنقاط الرئيسية في الدرس:
                          </h3>
                          <ul className="space-y-2 text-xs text-[var(--text-primary)]">
                            {activeLesson.keyTakeawaysAr.map((pt, idx) => (
                              <li key={idx} className="flex items-start gap-2 leading-relaxed">
                                <span className="font-extrabold text-emerald-600">•</span>
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Step-by-Step Practical Instructions */}
                      {activeLesson.stepByStepInstructionsAr &&
                        activeLesson.stepByStepInstructionsAr.length > 0 && (
                          <div className="p-5 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] space-y-2.5">
                            <h3 className="text-xs font-extrabold text-[var(--text-primary)] flex items-center gap-1.5">
                              <Layers className="w-4 h-4 text-[var(--brand-primary)]" />
                              خطوات التطبيق العملي خطوة بخطوة:
                            </h3>
                            <ol className="space-y-2 text-xs text-[var(--text-primary)]">
                              {activeLesson.stepByStepInstructionsAr.map((step, idx) => (
                                <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                                  <span className="w-5 h-5 rounded-full bg-[var(--brand-primary)] text-white text-[11px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                                    {idx + 1}
                                  </span>
                                  <span>{step}</span>
                                </li>
                              ))}
                            </ol>
                          </div>
                        )}

                      {/* Practical Examples & Common Mistakes Grid */}
                      {((activeLesson.practicalExamplesAr &&
                        activeLesson.practicalExamplesAr.length > 0) ||
                        (activeLesson.commonMistakesAr &&
                          activeLesson.commonMistakesAr.length > 0)) && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {activeLesson.practicalExamplesAr &&
                            activeLesson.practicalExamplesAr.length > 0 && (
                              <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/25 space-y-2">
                                <h4 className="text-xs font-extrabold text-sky-800 dark:text-sky-300">
                                  أمثلة تطبيقية من الواقع:
                                </h4>
                                <ul className="space-y-1.5 text-xs text-[var(--text-primary)]">
                                  {activeLesson.practicalExamplesAr.map((ex, i) => (
                                    <li key={i} className="leading-relaxed">
                                      • {ex}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                          {activeLesson.commonMistakesAr &&
                            activeLesson.commonMistakesAr.length > 0 && (
                              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 space-y-2">
                                <h4 className="text-xs font-extrabold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                                  <AlertTriangle className="w-3.5 h-3.5" />
                                  أخطاء شائعة وكيف تتجنبها:
                                </h4>
                                <ul className="space-y-1.5 text-xs text-[var(--text-primary)]">
                                  {activeLesson.commonMistakesAr.map((err, i) => (
                                    <li key={i} className="leading-relaxed">
                                      • {err}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                        </div>
                      )}

                      {/* Practical Exercise */}
                      {activeLesson.practicalExerciseAr && (
                        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 space-y-1.5">
                          <h3 className="text-xs font-extrabold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4" />
                            التمرين التطبيقي لهذا الدرس:
                          </h3>
                          <p className="text-xs text-[var(--text-primary)] leading-relaxed">
                            {activeLesson.practicalExerciseAr}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'interactive' && activeLesson && (
                    <div className="space-y-5">
                      {activeLesson.interactiveActivity ? (
                        <>
                          <div>
                            <h3 className="text-base font-extrabold text-[var(--text-primary)]">
                              {activeLesson.interactiveActivity.titleAr}
                            </h3>
                            <p className="text-xs text-[var(--text-secondary)]">
                              اضغط على أي بطاقة لقلبها ومراجعة الإجابة أو القاعدة التطبيقية:
                            </p>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {activeLesson.interactiveActivity.items.map((item, idx) => {
                              const isFlipped = Boolean(flippedCards[idx]);
                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() =>
                                    setFlippedCards((prev) => ({
                                      ...prev,
                                      [idx]: !prev[idx],
                                    }))
                                  }
                                  className={`p-5 rounded-2xl border text-right transition min-h-[130px] flex flex-col justify-between ${
                                    isFlipped
                                      ? 'bg-emerald-950 text-white border-emerald-600'
                                      : 'bg-[var(--bg-primary)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--brand-primary)]'
                                  }`}
                                >
                                  <span className="text-[11px] font-bold opacity-75">
                                    {isFlipped ? 'الإجابة والتطبيق العملي:' : `بطاقة تفاعلية #${idx + 1} (اضغط للقلب)`}
                                  </span>
                                  <p className="text-sm font-extrabold leading-relaxed my-2">
                                    {isFlipped ? item.backAr : item.frontAr}
                                  </p>
                                  <span className="text-[10px] font-semibold underline opacity-75">
                                    {isFlipped ? 'العودة للسؤال' : 'إظهار الشرح'}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </>
                      ) : (
                        <div className="p-6 rounded-2xl bg-[var(--bg-primary)] space-y-3">
                          <h4 className="text-sm font-extrabold text-[var(--text-primary)]">
                            ملخص المراجعة السريعة للدرس: {activeLesson.titleAr}
                          </h4>
                          {activeLesson.keyTakeawaysAr && (
                            <ul className="space-y-2 text-xs text-[var(--text-secondary)]">
                              {activeLesson.keyTakeawaysAr.map((k, i) => (
                                <li key={i}>• {k}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'materials' && activeLesson && (
                    <div className="space-y-4">
                      <h3 className="text-base font-extrabold text-[var(--text-primary)]">
                        الملفات والمراجع القابلة للتحميل
                      </h3>
                      {activeLesson.materials.length === 0 ? (
                        <div className="p-5 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] space-y-2">
                          <p className="text-xs text-[var(--text-secondary)]">
                            جميع خطوات هذا الدرس مشروحة بالتفصيل في تبويب «شرح الدرس والخطوات والتمرين»، كما يمكنك تحميل ملخص الدرس الكامل كملف نصي جاهز للمراجعة:
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              downloadTextMaterialFile(
                                activeLesson.id,
                                activeLesson.titleAr,
                                `${activeLesson.articleContentAr}\n\nالتمرين العملي:\n${activeLesson.practicalExerciseAr || ''}`,
                                'PDF'
                              )
                            }
                            className="px-4 py-2 rounded-xl bg-[var(--brand-primary)] text-white text-xs font-bold inline-flex items-center gap-1.5"
                          >
                            <Download className="w-4 h-4" />
                            تحميل ملخص هذا الدرس
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {activeLesson.materials.map((mat: LessonMaterial) => {
                            const allowed = canAccessCourseMaterial({
                              course,
                              isFreePreview: activeLesson.isFreePreview,
                              isRestrictedToEnrolled: mat.isRestrictedToEnrolled,
                              enrollment,
                              isAdmin,
                            });

                            return (
                              <div
                                key={mat.id}
                                className="p-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] space-y-3"
                              >
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                      <span className="px-2.5 py-0.5 rounded-md bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] text-[11px] font-extrabold">
                                        {mat.fileType === 'PDF'
                                          ? 'ملف مرجعي PDF'
                                          : mat.fileType === 'XLSX'
                                          ? 'جدول Excel / CSV'
                                          : mat.fileType === 'PROMPT_SHEET'
                                          ? 'ورقة أوامر Prompts'
                                          : mat.fileType === 'CHECKLIST'
                                          ? 'قائمة فحص Checklist'
                                          : 'قالب جاهز Template'}
                                      </span>
                                      <h4 className="text-sm font-extrabold text-[var(--text-primary)]">
                                        {mat.titleAr}
                                      </h4>
                                    </div>
                                    <p className="text-xs text-[var(--text-secondary)]">
                                      {mat.descriptionAr} • الحجم: {mat.fileSizeLabel} • الإصدار {mat.version}
                                    </p>
                                  </div>

                                  {allowed ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        downloadTextMaterialFile(
                                          `${mat.id}-${mat.titleAr}`,
                                          mat.titleAr,
                                          mat.contentPreviewAr,
                                          mat.fileType
                                        )
                                      }
                                      className="px-4 py-2 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition"
                                    >
                                      <Download className="w-4 h-4" />
                                      تحميل ({mat.fileType === 'XLSX' ? 'CSV/Excel' : mat.fileType})
                                    </button>
                                  ) : (
                                    <span className="text-xs font-bold text-amber-600 inline-flex items-center gap-1">
                                      <Lock className="w-3.5 h-3.5" />
                                      يتطلب التسجيل في الدورة
                                    </span>
                                  )}
                                </div>

                                {allowed && mat.contentPreviewAr && (
                                  <div className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] whitespace-pre-line leading-relaxed">
                                    <span className="text-[11px] font-extrabold text-[var(--brand-primary)] block mb-1">
                                      معاينة محتوى الملف / القالب:
                                    </span>
                                    {mat.contentPreviewAr}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'notes' && activeLesson && (
                    <div className="space-y-3">
                      <h3 className="text-base font-extrabold text-[var(--text-primary)]">
                        دفتر ملاحظاتي الشخصي — {activeLesson.titleAr}
                      </h3>
                      <p className="text-xs text-[var(--text-secondary)]">
                        تُحفظ ملاحظاتك تلقائياً في حسابك أثناء مشاهدة الدرس وتطبيق التمرين.
                      </p>
                      <textarea
                        rows={6}
                        value={lessonNotes[activeLesson.id] || ''}
                        onChange={(e) => saveLessonNote(activeLesson.id, e.target.value)}
                        placeholder="اكتب أهم النقاط، المعادلات، الأوامر، أو إجابتك على تمرين الدرس..."
                        className="w-full p-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--brand-primary)]"
                      />
                    </div>
                  )}

                  {activeTab === 'quiz' && (
                    <form onSubmit={handleRunQuizGrading} className="space-y-6">
                      <div className="p-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-base font-extrabold text-[var(--text-primary)]">
                            {course.finalQuiz.titleAr}
                          </h3>
                          <span className="px-2.5 py-1 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-extrabold">
                            درجة الاجتياز المطلوبة: {course.finalQuiz.passScorePercent}%
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-secondary)]">
                          {course.finalQuiz.descriptionAr}
                        </p>
                        <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                          ملاحظة: لإصدار الشهادة المعتمدة وكود خصم 10% تلقائياً، تأكد من إكمال جميع دروس الدورة (100%) واجتياز هذا الاختبار.
                        </p>
                      </div>

                      {lastQuizResult && (
                        <div
                          className={`p-5 rounded-2xl border space-y-3 ${
                            lastQuizResult.passed
                              ? 'bg-emerald-500/10 border-emerald-500/30'
                              : 'bg-rose-500/10 border-rose-500/30'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <h4 className="text-sm font-extrabold text-[var(--text-primary)]">
                              نتيجة المحاولة: {lastQuizResult.scorePercent}% (
                              {lastQuizResult.passed ? 'ناجح ✓' : 'لم يتم الاجتياز بعد'})
                            </h4>
                            <span className="text-xs font-bold">
                              النقاط: {lastQuizResult.earnedPoints} / {lastQuizResult.totalPoints}
                            </span>
                          </div>
                          <p className="text-xs whitespace-pre-line leading-relaxed text-[var(--text-primary)]">
                            {lastQuizResult.feedbackSummaryAr}
                          </p>
                          {(newlyIssuedCert || existingCertificate) && (
                            <div className="pt-2">
                              <button
                                type="button"
                                onClick={() =>
                                  onOpenCertificate(
                                    (newlyIssuedCert || existingCertificate)!.certificateNumber
                                  )
                                }
                                className="px-4 py-2.5 rounded-xl bg-[#C89D28] text-slate-950 font-extrabold text-xs inline-flex items-center gap-2"
                              >
                                <Award className="w-4 h-4" />
                                استعراض وطباعة شهادتك المعتمدة (
                                {(newlyIssuedCert || existingCertificate)!.certificateNumber})
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="space-y-5">
                        {course.finalQuiz.questions.map((q, qIdx) => (
                          <div
                            key={q.id}
                            className="p-4 rounded-2xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] space-y-3"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm font-extrabold text-[var(--text-primary)]">
                                {qIdx + 1}. {q.questionAr}
                              </p>
                              <span className="text-[11px] font-bold text-[var(--text-muted)] shrink-0">
                                ({q.points} نقطة)
                              </span>
                            </div>

                            {(q.type === 'mcq' || q.type === 'true_false') && q.optionsAr && (
                              <div className="space-y-2">
                                {q.optionsAr.map((opt, optIdx) => (
                                  <label
                                    key={optIdx}
                                    className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] cursor-pointer text-xs font-semibold text-[var(--text-primary)]"
                                  >
                                    <input
                                      type="radio"
                                      name={q.id}
                                      checked={quizAnswers[q.id] === optIdx}
                                      onChange={() => handleQuizAnswerChange(q.id, optIdx)}
                                    />
                                    <span>{opt}</span>
                                  </label>
                                ))}
                              </div>
                            )}

                            {q.type === 'multi_select' && q.optionsAr && (
                              <div className="space-y-2">
                                <span className="text-[11px] text-[var(--text-muted)] block">
                                  اختر جميع الإجابات الصحيحة:
                                </span>
                                {q.optionsAr.map((opt, optIdx) => {
                                  const selectedArr = Array.isArray(quizAnswers[q.id])
                                    ? (quizAnswers[q.id] as number[])
                                    : [];
                                  return (
                                    <label
                                      key={optIdx}
                                      className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] cursor-pointer text-xs font-semibold text-[var(--text-primary)]"
                                    >
                                      <input
                                        type="checkbox"
                                        checked={selectedArr.includes(optIdx)}
                                        onChange={() => handleMultiSelectToggle(q.id, optIdx)}
                                      />
                                      <span>{opt}</span>
                                    </label>
                                  );
                                })}
                              </div>
                            )}

                            {(q.type === 'fill_blank' || q.type === 'short_answer') && (
                              <input
                                type="text"
                                value={
                                  typeof quizAnswers[q.id] === 'string'
                                    ? (quizAnswers[q.id] as string)
                                    : ''
                                }
                                onChange={(e) => handleQuizAnswerChange(q.id, e.target.value)}
                                placeholder="اكتب إجابتك هنا..."
                                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
                              />
                            )}
                          </div>
                        ))}
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3.5 px-6 rounded-xl bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-extrabold text-sm transition"
                      >
                        تصحيح الاختبار التقييمي وإصدار النتيجة والمكافأة
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Curriculum Sidebar (Collapsible on mobile, always expanded on desktop) */}
        <div className="lg:col-span-4 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden">
          <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setMobileCurriculumOpen((v) => !v)}
              className="text-sm font-extrabold text-[var(--text-primary)] inline-flex items-center gap-2 lg:cursor-default"
            >
              <ListVideo className="w-4 h-4 text-[var(--brand-primary)]" />
              <span>محتويات الدورة ({allLessons.length} دروس)</span>
              <span className="lg:hidden text-[11px] font-bold text-[var(--brand-primary)]">
                ({mobileCurriculumOpen ? 'إخفاء ▲' : 'عرض الدروس ▼'})
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                toggleLessonCompletion(course.id, '__ALL__');
              }}
              className="text-[11px] font-bold text-[var(--brand-primary)] hover:underline"
            >
              إكمال جميع الدروس
            </button>
          </div>

          <div
            className={`${
              mobileCurriculumOpen ? 'block' : 'hidden lg:block'
            } divide-y divide-[var(--border-subtle)] max-h-[620px] overflow-y-auto`}
          >
            {course.modules.map((mod, mIdx) => (
              <div key={mod.id}>
                <div className="px-4 py-2.5 bg-[var(--bg-primary)] text-xs font-extrabold text-[var(--text-secondary)]">
                  الوحدة {mIdx + 1}: {mod.titleAr}
                </div>
                <div className="divide-y divide-[var(--border-subtle)]">
                  {mod.lessons.map((lesson) => {
                    const done = Boolean(enrollment?.completedLessonIds.includes(lesson.id));
                    const isCurrent = lesson.id === activeLesson?.id;

                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => setActiveLessonId(lesson.id)}
                        className={`w-full text-right p-3.5 flex items-center justify-between gap-2 transition ${
                          isCurrent
                            ? 'bg-[var(--brand-primary)]/10 border-r-4 border-[var(--brand-primary)]'
                            : 'hover:bg-[var(--bg-primary)]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] shrink-0 ${
                              done
                                ? 'bg-emerald-600 text-white'
                                : 'border border-[var(--border-subtle)] text-[var(--text-muted)]'
                            }`}
                          >
                            {done ? <Check className="w-3 h-3" /> : lesson.orderIndex}
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[var(--text-primary)] truncate">
                              {lesson.titleAr}
                            </p>
                            <span className="text-[10px] text-[var(--text-muted)]">
                              {lesson.durationMinutes} د •{' '}
                              {lesson.videoConfig.videoId
                                ? `YouTube (${lesson.videoConfig.videoId})`
                                : 'فيديو'}
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function EducationalLibraryView({
  onSelectCourse,
}: {
  onSelectCourse: (courseId: string) => void;
}) {
  const { libraryResources, learningCategories } = useMarketplace();
  const [queryText, setQueryText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [previewResourceId, setPreviewResourceId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return libraryResources.filter((r) => {
      if (selectedCategory !== 'all' && r.categoryId !== selectedCategory) return false;
      if (q) {
        const hay = `${r.titleAr} ${r.descriptionAr} ${r.contentBodyAr}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [libraryResources, queryText, selectedCategory]);

  const previewItem = libraryResources.find((r) => r.id === previewResourceId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="rounded-3xl bg-gradient-to-l from-[#12263A] to-[#1D3E5E] text-white p-6 sm:p-10 space-y-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/10 text-xs font-bold text-amber-300">
          <BookOpen className="w-4 h-4" />
          المكتبة التعليمية المفتوحة — Zolak Educational Library
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold">
          أدلة تطبيقية، قوالب Excel جاهزة، وأوامر Gemini باللغة العربية
        </h1>
        <p className="text-xs sm:text-sm text-slate-200 max-w-2xl leading-relaxed">
          حمل الأدلة المرجعية وقوالب الجداول التدريبية وأوراق العمل الخاصة بدورات Canva وGemini وCapCut وExcel مجاناً.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="ابحث في المكتبة التعليمية (مثال: أوامر Gemini، كانفا، Excel، CapCut)..."
            className="w-full pr-10 pl-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm"
          />
        </div>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          aria-label="تصنيف المكتبة"
          className="px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-sm font-bold"
        >
          <option value="all">جميع التصنيفات ({libraryResources.length})</option>
          {learningCategories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nameAr}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((res) => (
          <div
            key={res.id}
            className="p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-md bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] text-xs font-extrabold">
                  {res.fileType} • {res.fileSizeLabel}
                </span>
                <span className="text-xs font-bold text-emerald-600">
                  متاح للتحميل المجاني
                </span>
              </div>
              <h3 className="text-base font-extrabold text-[var(--text-primary)]">
                {res.titleAr}
              </h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {res.descriptionAr}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() =>
                  downloadTextMaterialFile(res.id, res.titleAr, res.contentBodyAr, res.fileType)
                }
                className="px-4 py-2 rounded-xl bg-[var(--brand-primary)] text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                تحميل المرجع ({res.fileType === 'XLSX' ? 'CSV/Excel' : res.fileType})
              </button>
              <button
                type="button"
                onClick={() =>
                  setPreviewResourceId(previewResourceId === res.id ? null : res.id)
                }
                className="px-3.5 py-2 rounded-xl bg-[var(--bg-primary)] text-[var(--text-primary)] text-xs font-bold"
              >
                {previewResourceId === res.id ? 'إخفاء المعاينة' : 'قراءة الملخص مباشرة'}
              </button>
              {res.linkedCourseId && (
                <button
                  type="button"
                  onClick={() => onSelectCourse(res.linkedCourseId!)}
                  className="text-xs font-bold text-[var(--brand-primary)] hover:underline mr-auto"
                >
                  الانتقال للدورة المرتبطة ←
                </button>
              )}
            </div>

            {previewResourceId === res.id && previewItem && (
              <div className="p-4 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-xs whitespace-pre-line leading-relaxed text-[var(--text-primary)]">
                {previewItem.contentBodyAr}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CertificateVerificationView({
  initialCertificateNumber = '',
  onBack,
}: {
  initialCertificateNumber?: string;
  onBack: () => void;
}) {
  const { certificates, verifyCertificateByNumber } = useMarketplace();
  const [certInput, setCertInput] = useState(initialCertificateNumber);
  const [searchedCert, setSearchedCert] = useState<Certificate | null>(() =>
    initialCertificateNumber ? verifyCertificateByNumber(initialCertificateNumber) : null
  );
  const [hasSearched, setHasSearched] = useState(Boolean(initialCertificateNumber));

  useEffect(() => {
    if (initialCertificateNumber) {
      setCertInput(initialCertificateNumber);
      setSearchedCert(verifyCertificateByNumber(initialCertificateNumber));
      setHasSearched(true);
    }
  }, [initialCertificateNumber, verifyCertificateByNumber]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearched(true);
    setSearchedCert(verifyCertificateByNumber(certInput));
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--brand-primary)]"
        >
          <ChevronRight className="w-4 h-4" />
          العودة للأكاديمية
        </button>
      </div>

      <div className="p-6 sm:p-8 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-[var(--text-primary)]">
              نظام التحقق الرسمي من شهادات أكاديمية زولك
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              أدخل الرقم المرجعي للشهادة (مثال: ZLK-CERT-...) للتأكد من صحتها وسجل إتمام الطالب.
            </p>
          </div>
        </div>

        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={certInput}
            onChange={(e) => setCertInput(e.target.value)}
            placeholder="أدخل رقم الشهادة هنا (مثال: ZLK-CERT-COUR-12345)"
            className="flex-1 px-4 py-3 rounded-xl bg-[var(--bg-primary)] border border-[var(--border-subtle)] text-sm font-mono"
          />
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-[var(--brand-primary)] text-white font-extrabold text-sm"
          >
            تحقق الآن
          </button>
        </form>

        {certificates.length > 0 && (
          <div className="pt-2 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[var(--text-muted)] font-semibold">شهاداتك الصادرة مؤخراً:</span>
            {certificates.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setCertInput(c.certificateNumber);
                  setSearchedCert(c);
                  setHasSearched(true);
                }}
                className="px-2.5 py-1 rounded-md bg-[var(--bg-primary)] border border-[var(--border-subtle)] font-mono text-xs font-bold text-[var(--brand-primary)]"
              >
                {c.certificateNumber}
              </button>
            ))}
          </div>
        )}
      </div>

      {hasSearched && !searchedCert && (
        <div className="p-6 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-3 text-rose-700 dark:text-rose-300">
          <XCircle className="w-6 h-6 shrink-0" />
          <div className="text-xs space-y-1">
            <p className="font-extrabold">لم يتم العثور على شهادة مطابقة لهذا الرقم.</p>
            <p>تأكد من كتابة الرمز كاملاً كما يظهر أسفل الشهادة (ZLK-CERT-...).</p>
          </div>
        </div>
      )}

      {searchedCert && (
        <div className="space-y-4">
          {searchedCert.isRevoked ? (
            <div className="p-6 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-700 dark:text-rose-300 space-y-1">
              <p className="text-sm font-extrabold">⚠️ هذه الشهادة ملغاة وغير سارية المفعول</p>
              <p className="text-xs">السبب المسجل: {searchedCert.revokedReasonAr}</p>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold">
                <CheckCircle2 className="w-5 h-5" />
                <span>شهادة صحيحة وموثقة في السجل الرسمي لأكاديمية زولك</span>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3.5 py-1.5 rounded-xl bg-[var(--brand-primary)] text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                طباعة / حفظ PDF
              </button>
            </div>
          )}

          {/* Printable Certificate Visual */}
          <div className="p-8 sm:p-12 rounded-3xl bg-[#FCFBF7] text-slate-900 border-4 border-double border-[#C89D28] shadow-xl relative overflow-hidden">
            <div className="flex items-center justify-between border-b-2 border-[#C89D28]/30 pb-6">
              <div>
                <span className="text-xs font-bold text-[#0B533E] tracking-wider block">
                  ZOLAK ACADEMY • أكاديمية زولك الرقمية
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                  شهادة إتمام دورة تدريبية معتمدة
                </h2>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-[#0B533E] text-[#FBBF24] flex items-center justify-center font-extrabold text-xl">
                زولك
              </div>
            </div>

            <div className="py-8 text-center space-y-4">
              <p className="text-sm text-slate-600 font-semibold">
                تشهد إدارة أكاديمية زولك بأن المتدرب / المتدربة:
              </p>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0B533E]">
                {searchedCert.studentName}
              </h3>
              <p className="text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
                قد أتمّ بنجاح جميع الوحدات الدراسية والتطبيقات العملية واجتاز الاختبار التقييمي النهائي لدورة:
              </p>
              <h4 className="text-xl font-extrabold text-slate-900 bg-[#C89D28]/15 inline-block px-6 py-2 rounded-xl border border-[#C89D28]/40">
                {searchedCert.courseTitleAr}
              </h4>
              <p className="text-xs font-bold text-slate-700">
                بنتيجة تقييم نهائية: {searchedCert.finalScorePercent}%
              </p>
            </div>

            <div className="pt-6 border-t border-[#C89D28]/30 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center text-xs">
              <div>
                <span className="text-slate-500 block">مدرب ومصدر الدورة:</span>
                <span className="font-extrabold text-slate-900">
                  {searchedCert.instructorNameAr}
                </span>
              </div>
              <div className="text-center">
                <span className="text-slate-500 block">رقم التحقق المرجعي:</span>
                <span className="font-mono font-extrabold text-[#0B533E]">
                  {searchedCert.certificateNumber}
                </span>
              </div>
              <div className="sm:text-left">
                <span className="text-slate-500 block">تاريخ الإصدار:</span>
                <span className="font-extrabold text-slate-900">
                  {new Date(searchedCert.issuedAt).toLocaleDateString('ar-SD')}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
