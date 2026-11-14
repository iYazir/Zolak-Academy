import React, { useState } from 'react';
import {
  GraduationCap,
  LayoutGrid,
  LogIn,
  Menu,
  Moon,
  PackageCheck,
  Search,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import { ZolakLogo } from './BrandVisuals';
import { useMarketplace } from '../context/MarketplaceContext';

export type ActiveRoute =
  | 'home'
  | 'academy'
  | 'course_detail'
  | 'classroom'
  | 'library'
  | 'certificates'
  | 'services'
  | 'track'
  | 'account'
  | 'admin'
  | 'faq'
  | 'guides'
  | 'about'
  | 'privacy'
  | 'terms'
  | 'refund'
  | 'contact';

interface HeaderProps {
  activeRoute: ActiveRoute;
  onNavigate: (route: ActiveRoute, categorySlug?: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

export function Header({
  activeRoute,
  onNavigate,
  searchQuery,
  onSearchChange,
}: HeaderProps) {
  const {
    theme,
    toggleTheme,
    cartTotals,
    setIsCartOpen,
    user,
    userProfile,
    loginWithGoogle,
  } = useMarketplace();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [googleSigningIn, setGoogleSigningIn] = useState(false);

  const handleNav = (route: ActiveRoute) => {
    onNavigate(route);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleServicesJump = () => {
    setMobileMenuOpen(false);
    if (activeRoute !== 'home') {
      onNavigate('home');
      setTimeout(() => {
        document.getElementById('services-finder')?.scrollIntoView({ behavior: 'smooth' });
      }, 90);
    } else {
      document.getElementById('services-finder')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleDirectGoogleLogin = async () => {
    setGoogleSigningIn(true);
    try {
      await loginWithGoogle();
      handleNav('account');
    } catch {
      handleNav('account');
    } finally {
      setGoogleSigningIn(false);
    }
  };

  const isHubActive = ['account', 'faq', 'guides', 'contact', 'admin'].includes(
    activeRoute
  );
  const isAcademyActive = [
    'academy',
    'course_detail',
    'classroom',
    'library',
    'certificates',
  ].includes(activeRoute);

  return (
    <>
      <div className="announce">
        <b>زولك | تعلم واشترك بضغطة واحدة.</b> · خدماتك الرقمية ودوراتك <b style={{ fontWeight: 900 }}>المجانية 100%</b> في مكان واحد · استرداد مضمون خلال <b>7 أيام فقط</b>
      </div>
      <header>
        <div className="wrap nav">
          <a
            href="#home"
            className="logo"
            onClick={(e) => {
              e.preventDefault();
              handleNav('home');
            }}
          >
            <ZolakLogo size={36} />
            <div>
              زولك | Zolak
              <small>تعلم واشترك بضغطة واحدة.</small>
            </div>
          </a>

          <div className="search">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (activeRoute !== 'home') {
                  onNavigate('home');
                }
              }}
              placeholder="ابحث في زولك..."
              aria-label="ابحث عن خدمة أو اشتراك أو دورة"
            />
          </div>

          <nav className="zolak-nav-links desktop-nav-links" aria-label="التنقل الرئيسي">
            <button
              type="button"
              className={`zolak-nav-link ${activeRoute === 'home' ? 'active' : ''}`}
              onClick={() => handleNav('home')}
            >
              الرئيسية
            </button>
            <button
              type="button"
              className="zolak-nav-link"
              onClick={handleServicesJump}
            >
              الخدمات
            </button>
            <button
              type="button"
              className={`zolak-nav-link ${isAcademyActive ? 'active' : ''}`}
              onClick={() => handleNav('academy')}
            >
              أكاديمية زولك
            </button>
            <button
              type="button"
              className={`zolak-nav-link ${activeRoute === 'track' ? 'active' : ''}`}
              onClick={() => handleNav('track')}
            >
              طلباتي
            </button>
            <button
              type="button"
              className={`zolak-nav-link ${activeRoute === 'contact' ? 'active' : ''}`}
              onClick={() => handleNav('contact')}
            >
              تواصل معنا
            </button>
          </nav>

          <div className="sp" />

          <div
            className="switches"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', position: 'relative' }}
          >
            <button
              type="button"
              className="icobtn"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'}
              aria-label={theme === 'dark' ? 'تفعيل الوضع النهاري' : 'تفعيل الوضع الليلي'}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {cartTotals.totalQuantity > 0 && (
              <button
                type="button"
                className="icobtn"
                onClick={() => setIsCartOpen(true)}
                aria-label={`سلة المشتريات (${cartTotals.totalQuantity})`}
                style={{ position: 'relative' }}
              >
                <ShoppingCart size={18} />
                <span
                  className="en"
                  style={{
                    position: 'absolute',
                    top: '-5px',
                    left: '-5px',
                    background: 'var(--sale)',
                    color: '#fff',
                    fontSize: '11px',
                    fontWeight: 800,
                    minWidth: '20px',
                    height: '20px',
                    borderRadius: '999px',
                    display: 'grid',
                    placeItems: 'center',
                    padding: '0 5px',
                  }}
                >
                  {cartTotals.totalQuantity}
                </span>
              </button>
            )}

            {!user && (
              <button
                type="button"
                className="pill header-google-btn"
                onClick={handleDirectGoogleLogin}
                disabled={googleSigningIn}
                aria-label="تسجيل الدخول بحساب Google"
                style={{
                  background: 'var(--surface)',
                  color: 'var(--ink)',
                  border: '1.5px solid var(--line)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <svg width="15" height="15" viewBox="0 0 48 48" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
                <span className="whitespace-nowrap header-google-label">
                  {googleSigningIn ? 'جاري الدخول...' : 'دخول بـ Google'}
                </span>
              </button>
            )}

            <button
              type="button"
              className="pill header-account-btn"
              onClick={() => handleNav('account')}
              aria-label="حسابي"
              style={{
                background: isHubActive ? 'var(--brand)' : 'var(--navy)',
                color: '#fff',
              }}
            >
              {user ? <UserIcon size={16} /> : <LogIn size={16} />}
              <span className="whitespace-nowrap">
                {user ? userProfile?.displayName?.split(' ')[0] || 'حسابي' : 'حسابي'}
              </span>
            </button>

            <button
              type="button"
              className="icobtn zolak-mobile-menu-btn"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            className="wrap"
            style={{
              paddingTop: '10px',
              paddingBottom: '16px',
              borderTop: '1px solid var(--line)',
              background: 'var(--surface)',
            }}
          >
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 140px), 1fr))', gap: '8px' }}>
              <button
                type="button"
                className="btn-ghost"
                style={{
                  minHeight: '44px',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                }}
                onClick={() => handleNav('home')}
              >
                <LayoutGrid size={16} />
                الرئيسية
              </button>
              <button
                type="button"
                className="btn-ghost"
                style={{
                  minHeight: '44px',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                }}
                onClick={handleServicesJump}
              >
                <Sparkles size={16} />
                الخدمات الرقمية
              </button>
              <button
                type="button"
                className="btn-ghost"
                style={{
                  minHeight: '44px',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                }}
                onClick={() => handleNav('academy')}
              >
                <GraduationCap size={16} />
                أكاديمية زولك (مجاناً)
              </button>
              <button
                type="button"
                className="btn-ghost"
                style={{
                  minHeight: '44px',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                }}
                onClick={() => handleNav('track')}
              >
                <PackageCheck size={16} />
                طلباتي وتتبع الدفع
              </button>
              <button
                type="button"
                className="btn-ghost"
                style={{
                  minHeight: '44px',
                  padding: '8px 12px',
                  fontSize: '13px',
                  gridColumn: '1 / -1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexWrap: 'wrap',
                  gap: '6px',
                  textAlign: 'center',
                  lineHeight: 1.45,
                }}
                onClick={() => handleNav('contact')}
              >
                تواصل معنا · واتساب الدفع (+249999009924) · عائلة زولك
              </button>
              {!user && (
                <button
                  type="button"
                  className="btn-ghost"
                  style={{
                    minHeight: '44px',
                    fontSize: '13.5px',
                    gridColumn: '1 / -1',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                  }}
                  onClick={handleDirectGoogleLogin}
                >
                  <span>تسجيل الدخول السريع بـ Google</span>
                </button>
              )}
              <button
                type="button"
                className="btn-primary"
                style={{
                  minHeight: '44px',
                  fontSize: '13.5px',
                  gridColumn: '1 / -1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                }}
                onClick={() => handleNav('account')}
              >
                <UserIcon size={16} />
                حسابي وطلباتي ودوراتي
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
}

export function MobileBottomNav({
  activeRoute,
  onNavigate,
}: {
  activeRoute: ActiveRoute;
  onNavigate: (route: ActiveRoute) => void;
}) {
  const isAcademyActive = [
    'academy',
    'course_detail',
    'classroom',
    'library',
    'certificates',
  ].includes(activeRoute);

  const handleServicesTap = () => {
    if (activeRoute !== 'home') {
      onNavigate('home');
      setTimeout(() => {
        document.getElementById('services-finder')?.scrollIntoView({ behavior: 'smooth' });
      }, 90);
    } else {
      document.getElementById('services-finder')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav
      className="mobile-bottom-nav"
      data-testid="mobile-bottom-nav"
      aria-label="التنقل السفلي السريع للجوال"
    >
      <button
        type="button"
        data-testid="mobile-nav-home"
        className={`mobile-nav-item ${activeRoute === 'home' ? 'active' : ''}`}
        onClick={() => {
          onNavigate('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      >
        <LayoutGrid size={20} />
        <span>الرئيسية</span>
      </button>

      <button
        type="button"
        data-testid="mobile-nav-academy"
        className={`mobile-nav-item ${isAcademyActive ? 'active' : ''}`}
        onClick={() => {
          onNavigate('academy');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      >
        <GraduationCap size={20} />
        <span>الأكاديمية</span>
      </button>

      <button
        type="button"
        data-testid="mobile-nav-services"
        className={`mobile-nav-item ${activeRoute === 'services' ? 'active' : ''}`}
        onClick={handleServicesTap}
      >
        <Sparkles size={20} />
        <span>الخدمات</span>
      </button>

      <button
        type="button"
        data-testid="mobile-nav-track"
        className={`mobile-nav-item ${activeRoute === 'track' ? 'active' : ''}`}
        onClick={() => {
          onNavigate('track');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      >
        <PackageCheck size={20} />
        <span>طلباتي</span>
      </button>

      <button
        type="button"
        data-testid="mobile-nav-account"
        className={`mobile-nav-item ${activeRoute === 'account' ? 'active' : ''}`}
        onClick={() => {
          onNavigate('account');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      >
        <UserIcon size={20} />
        <span>حسابي</span>
      </button>
    </nav>
  );
}

export function Footer({ onNavigate }: { onNavigate: (route: ActiveRoute) => void }) {
  const { settings } = useMarketplace();

  const go = (route: ActiveRoute) => {
    onNavigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer>
      <div className="wrap">
        <div className="fgrid">
          <div>
            <div className="logo">
              <ZolakLogo size={38} />
              <div>
                زولك | Zolak
                <small>تعلم واشترك بضغطة واحدة.</small>
              </div>
            </div>
            <p className="about" style={{ marginTop: '12px' }}>
              <b>زولك — خدماتك الرقمية أقرب ليك.</b> اشتراكات رقمية فورية (Gemini، Canva، Microsoft، CapCut و غيرها) بالدفع عبر تطبيق بنكك (حساب بنك الخرطوم <b>1543736</b> باسم <b>{settings.bankakBeneficiaryName || 'ياسر امير جابر البكرى'}</b> — فرع سعد قشرة)، مع دورات تدريبية عملية <b style={{ fontWeight: 900 }}>مجانية 100%</b> باللغة العربية.
            </p>
            <p style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '8px' }}>
              منصة زولك متجر وأكاديمية سودانية مستقلة للتعليم الرقمي والاشتراكات، وليست وكيلاً
              حصرياً للشركات المالكة للعلامات التجارية؛ تُذكر الأسماء للتعريف بالخدمة فقط.
            </p>
          </div>

          <div>
            <h5>الخدمات والأكاديمية</h5>
            <a
              href="#services-finder"
              onClick={(e) => {
                e.preventDefault();
                go('home');
                setTimeout(() => {
                  document.getElementById('services-finder')?.scrollIntoView({ behavior: 'smooth' });
                }, 80);
              }}
            >
              جميع الخدمات والاشتراكات
            </a>
            <a
              href="#academy"
              onClick={(e) => {
                e.preventDefault();
                go('academy');
              }}
            >
              أكاديمية زولك (دورات <b>مجانية 100%</b>)
            </a>
            <a
              href={settings.supportWhatsapp || 'https://chat.whatsapp.com/HBdtUH1kWAoLCm6tSMLpSB'}
              target="_blank"
              rel="noopener noreferrer"
              style={{ fontWeight: 800, color: '#10b981' }}
            >
              انضم لعائلة زولك على واتساب 🎉
            </a>
          </div>

          <div>
            <h5>حسابي والدعم وتأكيد الدفع</h5>
            <a
              href="#account"
              onClick={(e) => {
                e.preventDefault();
                go('account');
              }}
            >
              حسابي (طلباتي · اشتراكاتي · دوراتي)
            </a>
            <a
              href="#track"
              onClick={(e) => {
                e.preventDefault();
                go('track');
              }}
            >
              تتبع الطلب الفوري (التسليم 1 - 3 أيام)
            </a>
            <a
              href="https://wa.me/249999009924"
              target="_blank"
              rel="noopener noreferrer"
              style={{ fontWeight: 800, color: 'var(--brand)' }}
            >
              واتساب إشعار بنكك: <span className="en" dir="ltr">+249999009924</span>
            </a>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                go('contact');
              }}
            >
              تواصل معنا والدعم الفني
            </a>
          </div>

          <div>
            <h5>مركز السياسات والأمان</h5>
            <a
              href="#refund"
              onClick={(e) => {
                e.preventDefault();
                go('refund');
              }}
              style={{ fontWeight: 800, color: 'var(--brand)' }}
            >
              سياسة الاسترداد (7 أيام فقط)
            </a>
            <a
              href="#privacy"
              onClick={(e) => {
                e.preventDefault();
                go('privacy');
              }}
            >
              سياسة الخصوصية وحماية البيانات
            </a>
            <a
              href="#terms"
              onClick={(e) => {
                e.preventDefault();
                go('terms');
              }}
            >
              الشروط والأحكام وسياسة الدفع
            </a>
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                go('about');
              }}
            >
              جميع السياسات القانونية والأمان (12 سياسة)
            </a>
            <a
              href={`mailto:${settings.supportEmail || 'zolakacademy@gmail.com'}`}
              style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: 800,
                color: 'var(--brand)',
                marginTop: '8px',
                wordBreak: 'break-all',
              }}
            >
              البريد للتواصل: {settings.supportEmail || 'zolakacademy@gmail.com'}
            </a>
          </div>
        </div>

        <div className="fbar">
          <div style={{ lineHeight: 1.6 }}>
            © {new Date().getFullYear()} زولك | تعلم واشترك بضغطة واحدة. · سياسة استرداد خلال 7 أيام فقط
          </div>
          <div className="pay-ico" style={{ lineHeight: 1.4 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <ShieldCheck size={13} />
              <span>ضمان 7 أيام</span>
            </span>
            <span>بنكك: 1543736 ({settings.bankakBeneficiaryName || 'ياسر امير جابر البكرى'} — سعد قشرة)</span>
            <span>دورات مجانية 100%</span>
            <span>التسليم: 1 - 3 أيام</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
