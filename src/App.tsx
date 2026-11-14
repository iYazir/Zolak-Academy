import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Gift,
  GraduationCap,
  MessageCircle,
  Play,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { MarketplaceProvider, useMarketplace } from './context/MarketplaceContext';
import { CartItem, Order, Product } from './types/marketplace';
import { ActiveRoute, Footer, Header, MobileBottomNav } from './components/HeaderAndFooter';
import { ProductCard, ServiceBrandLogo } from './components/ProductCardAndSheet';
import { calculateServicePricing, formatSdg } from './utils/pricing';

const ProductDetailModal = lazy(() =>
  import('./components/ProductCardAndSheet').then((m) => ({ default: m.ProductDetailModal }))
);
const CartDrawer = lazy(() =>
  import('./components/CartAndCheckoutModal').then((m) => ({ default: m.CartDrawer }))
);
const CheckoutModal = lazy(() =>
  import('./components/CartAndCheckoutModal').then((m) => ({ default: m.CheckoutModal }))
);
const AccountView = lazy(() =>
  import('./components/OrdersAndAccountViews').then((m) => ({ default: m.AccountView }))
);
const OrderTrackingView = lazy(() =>
  import('./components/OrdersAndAccountViews').then((m) => ({ default: m.OrderTrackingView }))
);
const InfoAndSupportPages = lazy(() =>
  import('./components/InfoAndSupportPages').then((m) => ({ default: m.InfoAndSupportPages }))
);
const AdminDashboard = lazy(() =>
  import('./components/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);
const AcademyCatalogView = lazy(() =>
  import('./components/AcademyViews').then((m) => ({ default: m.AcademyCatalogView }))
);
const CertificateVerificationView = lazy(() =>
  import('./components/AcademyViews').then((m) => ({ default: m.CertificateVerificationView }))
);
const ClassroomPlayerView = lazy(() =>
  import('./components/AcademyViews').then((m) => ({ default: m.ClassroomPlayerView }))
);
const CourseDetailView = lazy(() =>
  import('./components/AcademyViews').then((m) => ({ default: m.CourseDetailView }))
);
const EducationalLibraryView = lazy(() =>
  import('./components/AcademyViews').then((m) => ({ default: m.EducationalLibraryView }))
);

function RouteLoadingFallback() {
  return (
    <div className="wrap" style={{ padding: '48px 16px', textAlign: 'center' }}>
      <div className="panel" style={{ padding: '32px 20px', maxWidth: '420px', margin: '0 auto' }}>
        <div style={{ fontWeight: 900, fontSize: '15px', color: 'var(--brand)' }}>
          جاري التحميل...
        </div>
        <div style={{ fontSize: '12.5px', color: 'var(--muted)', marginTop: '6px' }}>
          زولك | تعلم واشترك بضغطة واحدة
        </div>
      </div>
    </div>
  );
}

function MarketplaceContent() {
  const {
    categories,
    products,
    courses,
    settings,
    enrollInFreeCourse,
    getEnrollmentForCourse,
    getRewardForCourse,
    setCouponCode,
  } = useMarketplace();

  const [activeRoute, setActiveRoute] = useState<ActiveRoute>('home');
  const [trackOrderNumber, setTrackOrderNumber] = useState<string>('');

  // Academy LMS navigation sub-state
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [classroomState, setClassroomState] = useState<{
    courseId: string;
    lessonId?: string;
  } | null>(null);
  const [certificateLookupNumber, setCertificateLookupNumber] = useState<string | undefined>(
    undefined
  );
  const [showLibraryInAcademy, setShowLibraryInAcademy] = useState<boolean>(false);
  const [showCertificateInAcademy, setShowCertificateInAcademy] = useState<boolean>(false);

  // Single-page search & category state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');

  const coursesSectionRef = useRef<HTMLElement | null>(null);
  const servicesSectionRef = useRef<HTMLElement | null>(null);

  // Modals state
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [directCheckoutItem, setDirectCheckoutItem] = useState<CartItem | null>(null);

  // WhatsApp Community Invitation Pop-Up state (persisted so it does not show repeatedly once dismissed or joined)
  const WHATSAPP_POPUP_STORAGE_KEY = 'zolak_whatsapp_community_popup_v1';
  const [showWhatsappPopup, setShowWhatsappPopup] = useState<boolean>(() => {
    try {
      const savedState = window.localStorage.getItem(WHATSAPP_POPUP_STORAGE_KEY);
      return savedState !== 'dismissed' && savedState !== 'joined';
    } catch {
      return true;
    }
  });

  const handleDismissWhatsappPopup = () => {
    try {
      window.localStorage.setItem(WHATSAPP_POPUP_STORAGE_KEY, 'dismissed');
    } catch {}
    setShowWhatsappPopup(false);
  };

  const handleJoinWhatsappCommunity = () => {
    try {
      window.localStorage.setItem(WHATSAPP_POPUP_STORAGE_KEY, 'joined');
    } catch {}
    setShowWhatsappPopup(false);
  };

  useEffect(() => {
    if (!showWhatsappPopup) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleDismissWhatsappPopup();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showWhatsappPopup]);

  const publishedCourses = useMemo(
    () => courses.filter((c) => c.isPublished),
    [courses]
  );

  // Filter Free Courses at the top by search query
  const homeCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return publishedCourses;
    return publishedCourses.filter((c) => {
      const hay = `${c.titleAr} ${c.subtitleAr} ${c.descriptionAr} ${c.instructor.nameAr}`.toLowerCase();
      return hay.includes(q);
    });
  }, [publishedCourses, searchQuery]);

  // Filter Paid Digital Services by category & search query
  const displayedProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (!p.isPublished) return false;
      if (selectedCategoryId !== 'all' && p.categoryId !== selectedCategoryId) {
        return false;
      }
      if (q) {
        const hay = `${p.name} ${p.nameAr} ${p.brand} ${p.shortDescription} ${p.subcategory}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, selectedCategoryId, searchQuery]);

  const handleNavigate = (route: ActiveRoute) => {
    setActiveRoute(route);
    if (route === 'academy') {
      setSelectedCourseId(null);
      setClassroomState(null);
      setShowLibraryInAcademy(false);
      setShowCertificateInAcademy(false);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCourseDetail = (courseId: string) => {
    setSelectedCourseId(courseId);
    setClassroomState(null);
    setShowLibraryInAcademy(false);
    setShowCertificateInAcademy(false);
    setActiveRoute('academy');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartClassroom = (courseId: string, lessonId?: string) => {
    setClassroomState({ courseId, lessonId });
    setSelectedCourseId(courseId);
    setShowLibraryInAcademy(false);
    setShowCertificateInAcademy(false);
    setActiveRoute('academy');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCertificate = (certNumber?: string) => {
    setCertificateLookupNumber(certNumber);
    setClassroomState(null);
    setSelectedCourseId(null);
    setShowLibraryInAcademy(false);
    setShowCertificateInAcademy(true);
    setActiveRoute('academy');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLibrary = () => {
    setClassroomState(null);
    setSelectedCourseId(null);
    setShowCertificateInAcademy(false);
    setShowLibraryInAcademy(true);
    setActiveRoute('academy');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProductById = (productId: string) => {
    const prod = products.find((p) => p.id === productId);
    if (prod) {
      setSelectedProduct(prod);
    }
  };

  // 1-Click Direct Order handler from any service card
  const handleQuickBuyProduct = (product: Product) => {
    setDirectCheckoutItem({
      productId: product.id,
      quantity: 1,
      activationEmail: '',
      customerRequirementNote: '',
    });
    setIsCheckoutOpen(true);
  };

  const handleDirectCheckout = (item: {
    productId: string;
    quantity: number;
    activationEmail: string;
    note: string;
  }) => {
    setSelectedProduct(null);
    setDirectCheckoutItem({
      productId: item.productId,
      quantity: item.quantity,
      activationEmail: item.activationEmail,
      customerRequirementNote: item.note,
    });
    setIsCheckoutOpen(true);
  };

  const handleOrderCompleted = (order: Order) => {
    setTrackOrderNumber(order.orderNumber);
    setActiveRoute('track');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (homeCourses.length > 0 && coursesSectionRef.current) {
      coursesSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (servicesSectionRef.current) {
      servicesSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (activeRoute === 'admin') {
    return (
      <Suspense fallback={<RouteLoadingFallback />}>
        <AdminDashboard onExitAdmin={() => handleNavigate('home')} />
      </Suspense>
    );
  }

  return (
    <div>
      <Header
        activeRoute={activeRoute}
        onNavigate={handleNavigate}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {activeRoute === 'home' && (
        <main>
          {/* 1. GOOGLE-STYLE SEARCH HERO + FREE ACADEMY REWARD PROPOSITION */}
          <section
            style={{
              padding: '32px 0 28px',
              background:
                'radial-gradient(900px 320px at 50% 0%, var(--brand-wash), transparent 72%)',
              borderBottom: '1px solid var(--line)',
            }}
          >
            <div className="wrap" style={{ maxWidth: '860px', textAlign: 'center' }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '8px 14px',
                  borderRadius: '14px',
                  background: 'var(--brand-wash)',
                  color: 'var(--brand-ink)',
                  fontSize: '12.5px',
                  fontWeight: 900,
                  marginBottom: '14px',
                  border: '1px solid rgba(13, 122, 95, 0.22)',
                  lineHeight: 1.5,
                  maxWidth: '100%',
                }}
              >
                <Gift size={15} style={{ flexShrink: 0 }} />
                <span>
                  أكمل أي دورة مجانية في أكاديمية زولك واحصل فوراً على خصم 10% على الخدمة المرتبطة!
                </span>
              </div>

              <h1
                style={{
                  fontSize: 'clamp(25px, 4.5vw, 44px)',
                  fontWeight: 900,
                  letterSpacing: '-0.02em',
                  color: 'var(--ink)',
                  margin: '0 0 10px 0',
                  lineHeight: 1.25,
                }}
              >
                زولك | تعلم واشترك بضغطة واحدة.
              </h1>

              <p
                style={{
                  fontSize: 'clamp(14px, 2vw, 17.5px)',
                  color: 'var(--muted)',
                  fontWeight: 600,
                  margin: '0 auto 20px',
                  maxWidth: '680px',
                  lineHeight: 1.6,
                }}
              >
                دوراتك التدريبية <strong style={{ fontWeight: 900, color: 'var(--ink)' }}>المجانية 100%</strong> واشتراكاتك الرقمية الرسمية في السودان بالدفع عبر <strong style={{ fontWeight: 900, color: 'var(--brand-ink)' }}>بنكك</strong> في مكان واحد.
              </p>

              {/* GOOGLE-STYLE ELEVATED PILL SEARCH BAR */}
              <form
                onSubmit={handleHeroSearchSubmit}
                className="hero-search-form"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'var(--surface)',
                  padding: '6px 8px 6px 14px',
                  borderRadius: '999px',
                  border: '1.5px solid var(--line-2)',
                  boxShadow: '0 10px 32px rgba(15, 23, 42, 0.08)',
                  maxWidth: '680px',
                  margin: '0 auto',
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    flex: 1,
                    minWidth: 0,
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <Search
                    size={19}
                    style={{
                      position: 'absolute',
                      insetInlineStart: '10px',
                      color: 'var(--brand)',
                      pointerEvents: 'none',
                    }}
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ابحث عن دورة مجانية أو اشتراك رقمي..."
                    aria-label="ابحث عن دورة مجانية أو خدمة رقمية"
                    style={{
                      width: '100%',
                      height: '44px',
                      paddingInlineStart: '36px',
                      paddingInlineEnd: searchQuery ? '32px' : '8px',
                      borderRadius: '999px',
                      border: 'none',
                      background: 'transparent',
                      color: 'var(--ink)',
                      fontSize: '15px',
                      fontWeight: 700,
                      outline: 'none',
                    }}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="مسح البحث"
                      style={{
                        position: 'absolute',
                        insetInlineEnd: '4px',
                        width: '26px',
                        height: '26px',
                        borderRadius: '50%',
                        border: 'none',
                        background: 'var(--bg)',
                        color: 'var(--muted)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                      }}
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn-primary hero-search-btn"
                  style={{
                    minHeight: '44px',
                    padding: '10px 22px',
                    borderRadius: '999px',
                    fontSize: '13.5px',
                    fontWeight: 900,
                    flexShrink: 0,
                  }}
                >
                  ابحث الآن
                </button>
              </form>

              {/* Google-Style Quick Filter Chips under Search Bar */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: '8px',
                  flexWrap: 'wrap',
                  marginTop: '14px',
                }}
              >
                <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--muted)' }}>
                  وصول سريع:
                </span>
                {[
                  { label: 'الكل', q: '' },
                  { label: 'Gemini AI Pro', q: 'Gemini' },
                  { label: 'Canva Pro', q: 'Canva' },
                  { label: 'Microsoft Office', q: 'Microsoft' },
                  { label: 'CapCut Pro', q: 'CapCut' },
                ].map((chip) => {
                  const active = searchQuery.toLowerCase() === chip.q.toLowerCase();
                  return (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => setSearchQuery(chip.q)}
                      style={{
                        minHeight: '32px',
                        padding: '4px 13px',
                        borderRadius: '999px',
                        border: active ? '1.5px solid var(--brand)' : '1px solid var(--line)',
                        background: active ? 'var(--brand-wash)' : 'var(--surface)',
                        color: active ? 'var(--brand-ink)' : 'var(--ink-2)',
                        fontSize: '12px',
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>

              {/* Conversion Action Buttons + Sudanese Trust & Value Strip */}
              <div className="zolak-hero-cta-row">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() =>
                    coursesSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                  style={{ borderRadius: '13px', padding: '11px 22px', fontSize: '14px', fontWeight: 900 }}
                >
                  <GraduationCap size={17} />
                  <span>ابدأ دورة مجانية واحصل على خصم 10%</span>
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() =>
                    servicesSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                  style={{ borderRadius: '13px', padding: '11px 20px', fontSize: '14px', fontWeight: 800 }}
                >
                  <Sparkles size={16} style={{ color: 'var(--brand)' }} />
                  <span>تصفح الاشتراكات ({products.length})</span>
                </button>
              </div>

              <div className="zolak-trust-strip" aria-label="مميزات وضمانات منصة زولك">
                <div className="zolak-trust-pill">
                  <Zap size={15} style={{ color: 'var(--brand)', flexShrink: 0 }} />
                  <span>تفعيل آمن بدون كلمة مرور</span>
                </div>
                <div className="zolak-trust-pill">
                  <ShieldCheck size={15} style={{ color: '#0D7A5F', flexShrink: 0 }} />
                  <span>ضمان استرداد 7 أيام كاملة</span>
                </div>
                <div className="zolak-trust-pill">
                  <GraduationCap size={15} style={{ color: '#C89D28', flexShrink: 0 }} />
                  <span>{publishedCourses.length} دورات مجانية + شهادة</span>
                </div>
                <div className="zolak-trust-pill">
                  <Clock size={15} style={{ color: 'var(--brand)', flexShrink: 0 }} />
                  <span>تسليم سريع 1–3 أيام عبر بنكك</span>
                </div>
              </div>
            </div>
          </section>

          {/* 2. TOP PRIORITY: 100% FREE ZOLAK ACADEMY COURSES + 10% REWARD ON CONNECTED SERVICES */}
          <section
            ref={coursesSectionRef}
            className="wrap"
            style={{ paddingTop: '30px', paddingBottom: '28px' }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                marginBottom: '18px',
              }}
            >
              <div style={{ minWidth: 0, flex: '1 1 280px' }}>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '12px',
                    fontWeight: 900,
                    color: '#0D7A5F',
                    marginBottom: '4px',
                    flexWrap: 'wrap',
                  }}
                >
                  <GraduationCap size={16} style={{ flexShrink: 0 }} />
                  <span>أكاديمية زولك المجانية · الدورات التدريبية في المقدمة</span>
                </div>
                <h2 style={{ fontSize: 'clamp(19px, 3vw, 23px)', fontWeight: 800, margin: 0, color: 'var(--ink)', lineHeight: 1.35 }}>
                  الدورات <strong style={{ fontWeight: 900, color: '#0D7A5F' }}>المجانية 100%</strong> — أكمل الدورة واحصل على كود خصم 10%
                </h2>
                <p style={{ fontSize: '13.5px', color: 'var(--muted)', margin: '4px 0 0 0', lineHeight: 1.6 }}>
                  تعلّم مجاناً بالفيديو والملفات العربية، وفور إتمام الدورة يصدر لك كود خصم 10% خاص بك لشراء الخدمة المرتبطة بها.
                </p>
              </div>

              <button
                type="button"
                className="btn-ghost"
                onClick={() => handleNavigate('academy')}
                style={{ minHeight: '42px', padding: '8px 16px', fontSize: '13px', fontWeight: 800 }}
              >
                <span>عرض أكاديمية زولك ({publishedCourses.length}) ←</span>
              </button>
            </div>

            {homeCourses.length === 0 ? (
              <div
                className="panel"
                style={{ padding: '28px', textAlign: 'center', marginBottom: '16px' }}
              >
                <p style={{ fontWeight: 800, color: 'var(--ink)', margin: 0 }}>
                  لا توجد دورات مطابقة لعبارة البحث "{searchQuery}"
                </p>
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 275px), 1fr))',
                  gap: '16px',
                }}
              >
                {homeCourses.map((course) => {
                  const enrollment = getEnrollmentForCourse(course.id);
                  const earnedReward = getRewardForCourse(course.id);
                  const primaryService = products.find((p) =>
                    course.relatedServiceIds.includes(p.id)
                  );
                  const serviceBreakdown = primaryService
                    ? calculateServicePricing({
                        baseSdgPrice: primaryService.baseSdgPrice ?? primaryService.saleSdgPrice,
                        globalMarkupPercent: settings.serviceMarkupPercent ?? 15,
                        customMarkupPercent: primaryService.customMarkupPercent,
                        isMarkupExempt: primaryService.isMarkupExempt,
                        courseDiscountPercent: settings.courseCompletionDiscountPercent ?? 10,
                      })
                    : null;

                  return (
                    <div
                      key={course.id}
                      className="panel"
                      style={{
                        padding: '18px',
                        borderRadius: '18px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: '12px',
                        border: earnedReward
                          ? '2px solid #10b981'
                          : '1px solid var(--line)',
                      }}
                    >
                      <div>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            justifyContent: 'space-between',
                            gap: '8px',
                            marginBottom: '10px',
                            flexWrap: 'wrap',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                            <ServiceBrandLogo
                              brand={
                                course.id.includes('gemini') || course.id.includes('english')
                                  ? 'Google'
                                  : course.id.includes('canva') || course.id.includes('cv')
                                  ? 'Canva'
                                  : course.id.includes('microsoft') || course.id.includes('excel')
                                  ? 'Microsoft'
                                  : 'CapCut'
                              }
                              size={38}
                            />
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', minWidth: 0 }}>
                              <span
                                className="en"
                                style={{ fontSize: '11.5px', fontWeight: 900, color: 'var(--ink)', lineHeight: 1.3 }}
                              >
                                {course.id.includes('english')
                                  ? 'English for Orgs · Gemini'
                                  : course.id.includes('gemini')
                                  ? 'Google Gemini'
                                  : course.id.includes('cv')
                                  ? 'CV Writing · Canva'
                                  : course.id.includes('canva')
                                  ? 'Canva'
                                  : course.id.includes('microsoft') || course.id.includes('excel')
                                  ? 'Microsoft Excel'
                                  : 'CapCut'}
                              </span>
                              <span
                                style={{
                                  padding: '2px 8px',
                                  borderRadius: '999px',
                                  background: 'rgba(16, 185, 129, 0.14)',
                                  color: '#065f46',
                                  fontSize: '11px',
                                  fontWeight: 900,
                                  width: 'fit-content',
                                }}
                              >
                                مجاناً 100%
                              </span>
                            </div>
                          </div>

                          <span
                            style={{
                              fontSize: '11.5px',
                              fontWeight: 800,
                              color: 'var(--muted)',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px',
                              flexShrink: 0,
                            }}
                          >
                            <Clock size={13} />
                            {course.durationHours} ساعات
                          </span>
                        </div>

                        <h3
                          onClick={() => handleOpenCourseDetail(course.id)}
                          style={{
                            fontSize: '15.5px',
                            fontWeight: 900,
                            color: 'var(--ink)',
                            margin: '0 0 6px 0',
                            lineHeight: 1.45,
                            cursor: 'pointer',
                          }}
                        >
                          {course.titleAr}
                        </h3>

                        <div style={{ fontSize: '12px', color: 'var(--muted)', fontWeight: 700, lineHeight: 1.45 }}>
                          المدرب: {course.instructor.nameAr}
                        </div>

                        {/* Connected Service 10% Discount Preview */}
                        {primaryService && serviceBreakdown && (
                          <div
                            style={{
                              marginTop: '10px',
                              padding: '9px 11px',
                              borderRadius: '11px',
                              background: earnedReward
                                ? 'rgba(16, 185, 129, 0.12)'
                                : 'var(--bg)',
                              border: '1px dashed var(--line-2)',
                              fontSize: '11.5px',
                            }}
                          >
                            <div
                              style={{
                                fontWeight: 800,
                                color: earnedReward ? '#065f46' : 'var(--brand-ink)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                lineHeight: 1.45,
                              }}
                            >
                              <ServiceBrandLogo
                                brand={primaryService.brand}
                                imageUrl={primaryService.imageUrl}
                                size={20}
                              />
                              <span style={{ minWidth: 0 }}>
                                {earnedReward
                                  ? `كود خصمك جاهز: ${earnedReward.code}`
                                  : `مكافأة الإتمام: خصم ${serviceBreakdown.courseDiscountPercent}% على ${primaryService.nameAr}`}
                              </span>
                            </div>
                            <div
                              className="tabular-nums"
                              style={{
                                marginTop: '5px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                flexWrap: 'wrap',
                              }}
                            >
                              <span style={{ color: 'var(--muted)' }}>السعر بالخصم:</span>
                              <span
                                style={{
                                  textDecoration: 'line-through',
                                  textDecorationThickness: '2px',
                                  color: '#dc2626',
                                  fontWeight: 700,
                                }}
                              >
                                {formatSdg(serviceBreakdown.sellingSdgPrice)}
                              </span>
                              <b style={{ color: '#0D7A5F', fontSize: '12.5px' }}>
                                {formatSdg(serviceBreakdown.courseDiscountedSdgPrice)}
                              </b>
                            </div>
                          </div>
                        )}
                      </div>

                      <div style={{ display: 'flex', gap: '8px', paddingTop: '6px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="btn-primary"
                          onClick={() => {
                            enrollInFreeCourse(course.id);
                            handleStartClassroom(course.id);
                          }}
                          style={{
                            flex: '1 1 160px',
                            minHeight: '42px',
                            padding: '8px 14px',
                            borderRadius: '11px',
                            justifyContent: 'center',
                            fontWeight: 900,
                            fontSize: '13px',
                          }}
                        >
                          <Play size={15} style={{ flexShrink: 0 }} />
                          <span>
                            {enrollment
                              ? `متابعة التعلم (${enrollment.progressPercent}%)`
                              : 'ابدأ التعلم مجاناً'}
                          </span>
                        </button>

                        {earnedReward && primaryService && (
                          <button
                            type="button"
                            className="btn-ghost"
                            onClick={() => {
                              setCouponCode(earnedReward.code);
                              setSelectedProduct(primaryService);
                            }}
                            style={{
                              minHeight: '42px',
                              padding: '8px 12px',
                              borderRadius: '11px',
                              fontSize: '12px',
                              fontWeight: 900,
                              borderColor: '#10b981',
                              color: '#0D7A5F',
                              flex: '1 1 auto',
                            }}
                          >
                            استخدم خصم 10%
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* 3. CONNECTED DIGITAL SERVICES & SUBSCRIPTIONS */}
          <section
            id="services-finder"
            ref={servicesSectionRef}
            className="wrap"
            style={{
              paddingTop: '24px',
              paddingBottom: '56px',
              borderTop: '1px solid var(--line)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                marginBottom: '16px',
              }}
            >
              <div style={{ minWidth: 0 }}>
                <h2 style={{ fontSize: 'clamp(19px, 3vw, 23px)', fontWeight: 900, margin: 0, color: 'var(--ink)', lineHeight: 1.35 }}>
                  الخدمات والاشتراكات الرقمية الفورية
                </h2>
                <p style={{ fontSize: '13.5px', color: 'var(--muted)', margin: '4px 0 0 0', lineHeight: 1.6 }}>
                  اختر اشتراكك الرسمي، طبّق كود مكافأة الدورة للحصول على خصم 10%، وادفع بسهولة عبر بنكك.
                </p>
              </div>

              <div className="category-chips-scroll">
                <button
                  type="button"
                  onClick={() => setSelectedCategoryId('all')}
                  style={{
                    minHeight: '40px',
                    padding: '6px 16px',
                    borderRadius: '999px',
                    border:
                      selectedCategoryId === 'all'
                        ? '2px solid var(--brand)'
                        : '1px solid var(--line)',
                    background:
                      selectedCategoryId === 'all' ? 'var(--brand)' : 'var(--surface)',
                    color: selectedCategoryId === 'all' ? '#fff' : 'var(--ink)',
                    fontWeight: 800,
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  الخدمات الأكثر طلباً ({products.length})
                </button>

                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategoryId(cat.id)}
                    style={{
                      minHeight: '40px',
                      padding: '6px 16px',
                      borderRadius: '999px',
                      border:
                        selectedCategoryId === cat.id
                          ? '2px solid var(--brand)'
                          : '1px solid var(--line)',
                      background:
                        selectedCategoryId === cat.id ? 'var(--brand)' : 'var(--surface)',
                      color: selectedCategoryId === cat.id ? '#fff' : 'var(--ink)',
                      fontWeight: 800,
                      fontSize: '13px',
                      cursor: 'pointer',
                    }}
                  >
                    {cat.nameAr}
                  </button>
                ))}
              </div>
            </div>

            {/* Bankak 1543736 (فرع سعد قشرة) + WhatsApp +249999009924 + Zolak Family Info Strip */}
            <div
              className="panel"
              style={{
                padding: '14px 16px',
                marginBottom: '18px',
                borderRadius: '16px',
                background: 'var(--brand-wash)',
                border: '1px solid rgba(13, 122, 95, 0.28)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: '8px 14px',
                  fontSize: '12.5px',
                  color: 'var(--ink)',
                  lineHeight: 1.6,
                  minWidth: 0,
                  flex: '1 1 280px',
                }}
              >
                <span style={{ fontWeight: 900, color: 'var(--brand-ink)' }}>
                  💳 الدفع عبر بنكك (بنك الخرطوم):
                </span>
                <span>
                  حساب <b className="en tabular-nums">1543736</b> — <b>{settings.bankakBeneficiaryName || 'ياسر امير جابر البكرى'}</b> (فرع سعد قشرة)
                </span>
                <span>
                  واتساب الإشعار:{' '}
                  <a
                    href="https://wa.me/249999009924"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="en tabular-nums"
                    dir="ltr"
                    style={{ fontWeight: 900, color: '#0D7A5F', textDecoration: 'underline' }}
                  >
                    +249999009924
                  </a>
                </span>
                <span>
                  التسليم: <b>1 إلى 3 أيام</b>
                </span>
              </div>

              <a
                href={settings.supportWhatsapp || 'https://chat.whatsapp.com/HBdtUH1kWAoLCm6tSMLpSB'}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  minHeight: '38px',
                  padding: '8px 14px',
                  borderRadius: '999px',
                  background: '#0D7A5F',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: 900,
                  textDecoration: 'none',
                  flexShrink: 0,
                }}
              >
                <span>انضم لعائلة زولك على واتساب ←</span>
              </a>
            </div>

            {displayedProducts.length === 0 ? (
              <div
                className="panel"
                style={{
                  padding: '44px 20px',
                  textAlign: 'center',
                }}
              >
                <h4 style={{ fontSize: '17px', fontWeight: 800, marginBottom: '8px' }}>
                  لم نجد خدمة مطابقة لبحثك "{searchQuery}"
                </h4>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategoryId('all');
                  }}
                >
                  عرض جميع الخدمات ({products.length})
                </button>
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))',
                  gap: '16px',
                }}
              >
                {displayedProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onSelect={setSelectedProduct}
                    onQuickBuy={handleQuickBuyProduct}
                    onOpenConnectedCourse={handleOpenCourseDetail}
                  />
                ))}
              </div>
            )}
          </section>
        </main>
      )}

      {activeRoute === 'academy' && (
        <main>
          <Suspense fallback={<RouteLoadingFallback />}>
            {showCertificateInAcademy ? (
              <CertificateVerificationView
                initialCertificateNumber={certificateLookupNumber}
                onBack={() => setShowCertificateInAcademy(false)}
              />
            ) : showLibraryInAcademy ? (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
                <button
                  type="button"
                  onClick={() => setShowLibraryInAcademy(false)}
                  className="mb-2 px-4 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-extrabold text-[var(--text-primary)]"
                >
                  ← العودة إلى الدورات المجانية
                </button>
                <EducationalLibraryView onSelectCourse={handleOpenCourseDetail} />
              </div>
            ) : classroomState ? (
              <ClassroomPlayerView
                courseId={classroomState.courseId}
                initialLessonId={classroomState.lessonId}
                onBackToCourse={() => {
                  setSelectedCourseId(classroomState.courseId);
                  setClassroomState(null);
                }}
                onOpenCertificate={(certNum) => handleOpenCertificate(certNum)}
                onSelectProduct={handleSelectProductById}
                onQuickBuyWithDiscount={(productId, code) => {
                  const prod = products.find((p) => p.id === productId);
                  if (prod) {
                    setCouponCode(code || 'COURSE10');
                    handleQuickBuyProduct(prod);
                  }
                }}
              />
            ) : selectedCourseId ? (
              <CourseDetailView
                courseId={selectedCourseId}
                onBack={() => setSelectedCourseId(null)}
                onStartClassroom={handleStartClassroom}
                onSelectProduct={handleSelectProductById}
                onQuickBuyWithDiscount={(productId, code) => {
                  const prod = products.find((p) => p.id === productId);
                  if (prod) {
                    setCouponCode(code || 'COURSE10');
                    handleQuickBuyProduct(prod);
                  }
                }}
              />
            ) : (
              <AcademyCatalogView
                onSelectCourse={handleOpenCourseDetail}
                onStartClassroom={(cId) => handleStartClassroom(cId)}
                onOpenLibrary={handleOpenLibrary}
                onOpenVerifyCertificate={handleOpenCertificate}
              />
            )}
          </Suspense>
        </main>
      )}

      {activeRoute === 'track' && (
        <main>
          <Suspense fallback={<RouteLoadingFallback />}>
            <OrderTrackingView initialOrderNumber={trackOrderNumber} />
          </Suspense>
        </main>
      )}

      {activeRoute === 'account' && (
        <main>
          <Suspense fallback={<RouteLoadingFallback />}>
            <AccountView
              onNavigateToTrack={(ordNum) => {
                if (ordNum) setTrackOrderNumber(ordNum);
                handleNavigate('track');
              }}
              onOpenAdmin={() => handleNavigate('admin')}
              onNavigate={handleNavigate}
              onOpenCourse={handleOpenCourseDetail}
              onOpenCertificate={(certNum) => handleOpenCertificate(certNum)}
              onSelectProduct={handleSelectProductById}
            />
          </Suspense>
        </main>
      )}

      {(activeRoute === 'faq' ||
        activeRoute === 'guides' ||
        activeRoute === 'about' ||
        activeRoute === 'privacy' ||
        activeRoute === 'terms' ||
        activeRoute === 'refund' ||
        activeRoute === 'contact') && (
        <main>
          <Suspense fallback={<RouteLoadingFallback />}>
            <InfoAndSupportPages route={activeRoute} onNavigate={handleNavigate} />
          </Suspense>
        </main>
      )}

      <Footer onNavigate={handleNavigate} />

      {/* Mobile-First 5-Destination Bottom Navigation Bar */}
      <MobileBottomNav activeRoute={activeRoute} onNavigate={handleNavigate} />

      {/* Product Detail Sheet */}
      {selectedProduct && (
        <Suspense fallback={null}>
          <ProductDetailModal
            product={selectedProduct}
            onClose={() => setSelectedProduct(null)}
            onDirectCheckout={handleDirectCheckout}
            onOpenConnectedCourse={handleOpenCourseDetail}
          />
        </Suspense>
      )}

      {/* Slide-Over Cart */}
      <Suspense fallback={null}>
        <CartDrawer
          onProceedToCheckout={() => {
            setDirectCheckoutItem(null);
            setIsCheckoutOpen(true);
          }}
        />
      </Suspense>

      {/* Bankak Checkout Modal */}
      {isCheckoutOpen && (
        <Suspense fallback={null}>
          <CheckoutModal
            isOpen={isCheckoutOpen}
            onClose={() => setIsCheckoutOpen(false)}
            directCheckoutItem={directCheckoutItem}
            onOrderCompleted={handleOrderCompleted}
          />
        </Suspense>
      )}

      {/* Attractive Mobile-First WhatsApp Community Invitation Pop-Up */}
      {showWhatsappPopup && !isCheckoutOpen && !selectedProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="whatsapp-community-popup-title"
          onClick={handleDismissWhatsappPopup}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 130,
            background: 'rgba(6, 15, 28, 0.62)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '430px',
              maxHeight: '90dvh',
              overflowY: 'auto',
              borderRadius: '24px',
              background: 'var(--surface)',
              border: '1.5px solid rgba(16, 185, 129, 0.35)',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.35)',
              position: 'relative',
            }}
          >
            {/* Rich Emerald & Gold Community Banner */}
            <div
              style={{
                background: 'linear-gradient(135deg, #062E22 0%, #0B533E 55%, #0D7A5F 100%)',
                color: '#ffffff',
                padding: '22px 20px 18px',
                position: 'relative',
              }}
            >
              <button
                type="button"
                onClick={handleDismissWhatsappPopup}
                aria-label="إغلاق نافذة مجتمع واتساب"
                style={{
                  position: 'absolute',
                  top: '14px',
                  insetInlineEnd: '14px',
                  width: '36px',
                  height: '36px',
                  borderRadius: '999px',
                  border: '1px solid rgba(255, 255, 255, 0.25)',
                  background: 'rgba(0, 0, 0, 0.25)',
                  color: '#ffffff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <X size={18} />
              </button>

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '4px 12px',
                  borderRadius: '999px',
                  background: 'rgba(251, 191, 36, 0.18)',
                  border: '1px solid rgba(251, 191, 36, 0.45)',
                  color: '#FBBF24',
                  fontSize: '12px',
                  fontWeight: 900,
                  marginBottom: '12px',
                }}
              >
                <Users size={14} />
                <span>عائلة ومجتمع زولك الرسمي 🎉</span>
              </div>

              <h2
                id="whatsapp-community-popup-title"
                style={{
                  fontSize: 'clamp(19px, 4.5vw, 22px)',
                  fontWeight: 900,
                  margin: '0 0 6px 0',
                  lineHeight: 1.35,
                  color: '#ffffff',
                }}
              >
                انضم إلى عائلة زولك على واتساب!
              </h2>
              <p
                className="en"
                style={{
                  fontSize: '12.5px',
                  fontWeight: 800,
                  color: 'rgba(255, 255, 255, 0.85)',
                  margin: 0,
                }}
              >
                Join Our WhatsApp Community & Family
              </p>
            </div>

            {/* Pop-Up Body */}
            <div style={{ padding: '20px' }}>
              <p
                style={{
                  fontSize: '14px',
                  color: 'var(--ink-2)',
                  lineHeight: 1.7,
                  margin: '0 0 14px 0',
                  fontWeight: 600,
                }}
              >
                كن جزءاً من عائلة <b>زولك | Zolak</b> على واتساب لتصلك أحدث العروض الحصرية، والدورات التدريبية المجانية 100%، والتحديثات الفورية أولاً بأول!
              </p>

              <div
                style={{
                  display: 'grid',
                  gap: '8px',
                  padding: '12px 14px',
                  borderRadius: '14px',
                  background: 'var(--brand-wash)',
                  border: '1px solid rgba(13, 122, 95, 0.2)',
                  marginBottom: '18px',
                  fontSize: '12.5px',
                  color: 'var(--ink)',
                  fontWeight: 700,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={15} style={{ color: '#0D7A5F', flexShrink: 0 }} />
                  <span>إشعارات فورية بأحدث العروض والخصومات الحصرية</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={15} style={{ color: '#0D7A5F', flexShrink: 0 }} />
                  <span>تنبيهات الدورات المجانية الجديدة والقوالب الجاهزة</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={15} style={{ color: '#0D7A5F', flexShrink: 0 }} />
                  <span>دعم ومجتمع تفاعلي للمتعلمين والمشتركين في السودان</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <a
                  href={settings.supportWhatsapp || 'https://chat.whatsapp.com/HBdtUH1kWAoLCm6tSMLpSB'}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleJoinWhatsappCommunity}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    width: '100%',
                    minHeight: '48px',
                    padding: '12px 14px',
                    borderRadius: '14px',
                    background: '#10b981',
                    color: '#04141a',
                    fontSize: '14px',
                    fontWeight: 900,
                    textDecoration: 'none',
                    textAlign: 'center',
                    lineHeight: 1.4,
                    boxShadow: '0 8px 20px rgba(16, 185, 129, 0.28)',
                  }}
                >
                  <MessageCircle size={19} style={{ flexShrink: 0 }} />
                  <span>انضم لمجتمع واتساب · Join WhatsApp Community</span>
                </a>

                <button
                  type="button"
                  onClick={handleDismissWhatsappPopup}
                  style={{
                    width: '100%',
                    minHeight: '42px',
                    padding: '8px 14px',
                    borderRadius: '12px',
                    border: '1px solid var(--line)',
                    background: 'transparent',
                    color: 'var(--muted)',
                    fontSize: '13px',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  ربما لاحقاً · إغلاق
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function App() {
  return (
    <MarketplaceProvider>
      <MarketplaceContent />
    </MarketplaceProvider>
  );
}

export default App;
