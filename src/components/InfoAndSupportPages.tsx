import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Cookie,
  FileCheck2,
  FileText,
  GraduationCap,
  HelpCircle,
  Lock,
  MessageSquare,
  RefreshCw,
  Scale,
  Send,
  Shield,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { ActiveRoute } from './HeaderAndFooter';

interface InfoAndSupportPagesProps {
  route: ActiveRoute;
  onNavigate: (route: ActiveRoute) => void;
}

type LegalDocId =
  | 'refund_7d'
  | 'privacy'
  | 'terms'
  | 'payment'
  | 'cookies'
  | 'acceptable_use'
  | 'ip'
  | 'disclaimer'
  | 'delivery'
  | 'disputes'
  | 'student_policy'
  | 'instructor_policy';

const FAQ_ITEMS = [
  {
    q: 'كيف يتم طلب الخدمة والدفع عبر تطبيق بنكك (Bankak) في زولك؟',
    a: 'بضغطة واحدة على زر «اطلب الآن» في أي بطاقة خدمة، تنتقل مباشرة لنافذة إتمام الطلب. حوّل المبلغ بالجنيه السوداني (ج.س) إلى حساب بنك الخرطوم رقم 1543736 باسم (ياسر امير جابر البكرى — فرع سعد قشرة)، ثم ارفع صورة إشعار التحويل وأرسل لقطة الشاشة عبر واتساب إلى الرقم +249999009924 لتأمين اشتراكك.',
  },
  {
    q: 'ما هي سياسة الاسترجاع والاستبدال في زولك؟',
    a: 'تطبق زولك سياسة ضمان واسترجاع واضحة لمدة 7 أيام فقط من تاريخ الشراء: يحق لك طلب استرداد كامل المبلغ أو استبدال فوري خلال 7 أيام فقط في حال عدم تسليم الخدمة، أو تعذر التفعيل، أو وجود خلل تقني في الكود أو الدعوة المرسلة من طرفنا.',
  },
  {
    q: 'هل دورات أكاديمية زولك مجانية بالكامل؟',
    a: 'نعم! جميع الدورات التدريبية في أكاديمية زولك (بما في ذلك دورات Gemini AI، وCanva، وMicrosoft 365، وCapCut، وإنجليزية المنظمات الدولية، وكتابة السيرة الذاتية CV) مجانية 100% ومفتوحة بالكامل مع الدروس المرئية باللغة العربية، المواد التدريبية (PDF)، القوالب الجاهزة، والاختبارات والشهادات دون أي رسوم.',
  },
  {
    q: 'هل تطلبون كلمة مرور حسابي الشخصي أو رمز التحقق الثنائي (2FA)؟',
    a: 'لا، مطلقاً. في زولك لا نطلب كلمة مرور حسابك الشخصي في Google أو Microsoft أو Canva ولا نطلب رموز التحقق الثنائي. التفعيل يتم عبر دعوة رسمية لبريدك الإلكتروني أو كود تفعيل رقمي رسمي.',
  },
  {
    q: 'متى يتم تسليم وتفعيل الاشتراك بعد تحويل بنكك وإرسال الإشعار؟',
    a: 'يصل التسليم والتفعيل خلال 1 إلى 3 أيام من إرسال إشعار تحويل بنكك (حساب 1543736 باسم ياسر امير جابر البكرى — فرع سعد قشرة) ولقطة الشاشة إلى واتساب تأكيد الدفع (+249999009924).',
  },
];

const BUYING_GUIDES = [
  {
    title: 'رحلة الشراء المبسطة في 4 خطوات عبر بنكك (Bankak — حساب 1543736 فرع سعد قشرة)',
    badge: 'الدفع والتحقق',
    steps: [
      'اضغط على زر «اطلب الآن» في بطاقة الخدمة المطلوبة (Gemini أو Canva أو Microsoft 365 أو CapCut).',
      'أدخل اسمك وبريدك الإلكتروني المخصص للتفعيل ورقم الواتساب.',
      'انسخ رقم حساب بنك الخرطوم (1543736 — باسم: ياسر امير جابر البكرى — فرع سعد قشرة) وحوّل المبلغ المحدد بالجنيه السوداني (ج.س).',
      'ارفع صورة إشعار بنكك في الموقع وأرسل لقطة الشاشة عبر واتساب إلى الرقم +249999009924 لتأمين اشتراكك (التسليم خلال 1 إلى 3 أيام)، وانضم لعائلة زولك على واتساب.',
    ],
  },
  {
    title: 'كيف تبدأ التعلم المجاني في أكاديمية زولك وتحصل على شهادتك؟',
    badge: 'أكاديمية زولك — مجاناً',
    steps: [
      'افتح قسم «أكاديمية زولك» من القائمة العلوية أو الصفحة الرئيسية.',
      'اضغط على زر «ابدأ التعلم» في أي دورة مجانية للدخول الفوري إلى قاعة الدرس.',
      'شاهد الدروس العربية، حمّل ملخصات PDF والقوالب الجاهزة، وأكمل الاختبار النهائي لإصدار شهادتك وكود خصم 10% مجاناً.',
    ],
  },
];

export function InfoAndSupportPages({ route, onNavigate }: InfoAndSupportPagesProps) {
  const { settings, submitSupportTicket, userProfile, user } = useMarketplace();
  const [email, setEmail] = useState(userProfile?.email || user?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  // Determine active legal policy tab when inside legal routes
  const initialLegalTab: LegalDocId =
    route === 'refund' ? 'refund_7d' : route === 'terms' ? 'terms' : 'privacy';
  const [activeLegalDoc, setActiveLegalDoc] = useState<LegalDocId>(initialLegalTab);

  // Sync when top-level route changes between refund / terms / privacy
  React.useEffect(() => {
    if (route === 'refund') setActiveLegalDoc('refund_7d');
    else if (route === 'terms') setActiveLegalDoc('terms');
    else if (route === 'privacy') setActiveLegalDoc('privacy');
  }, [route]);

  // Interactive Cookie & Local Storage preferences state
  const [analyticsConsent, setAnalyticsConsent] = useState<boolean>(() => {
    try {
      return localStorage.getItem('zolak_cookie_analytics_v1') === 'true';
    } catch {
      return false;
    }
  });
  const [preferencesSavedMsg, setPreferencesSavedMsg] = useState<string | null>(null);

  const handleSaveCookiePrefs = (allowAnalytics: boolean) => {
    setAnalyticsConsent(allowAnalytics);
    try {
      localStorage.setItem('zolak_cookie_analytics_v1', allowAnalytics ? 'true' : 'false');
    } catch {
      // ignore storage errors
    }
    setPreferencesSavedMsg('تم حفظ تفضيلات ملفات تعريف الارتباط والتخزين المحلي بنجاح.');
    setTimeout(() => setPreferencesSavedMsg(null), 4000);
  };

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !subject.trim() || !message.trim()) return;
    setBusy(true);
    try {
      await submitSupportTicket({
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setSent(true);
      setSubject('');
      setMessage('');
    } finally {
      setBusy(false);
    }
  };

  const isLegalRoute = route === 'refund' || route === 'terms' || route === 'privacy';

  const LEGAL_DOCS: { id: LegalDocId; number: string; title: string; badge: string }[] = [
    { id: 'refund_7d', number: '01', title: 'سياسة الاسترجاع والاستبدال (7 أيام فقط)', badge: '7 أيام فقط' },
    { id: 'privacy', number: '02', title: 'سياسة الخصوصية وحماية البيانات', badge: 'حماية البيانات' },
    { id: 'terms', number: '03', title: 'الشروط والأحكام العامة', badge: 'العقد القانوني' },
    { id: 'payment', number: '04', title: 'سياسة الدفع والتحقق عبر بنكك', badge: 'الدفع المالي' },
    { id: 'delivery', number: '05', title: 'سياسة التوصيل والتنفيذ الرقمي', badge: 'التسليم الفوري' },
    { id: 'cookies', number: '06', title: 'سياسة ملفات تعريف الارتباط (Cookies)', badge: 'تفضيلات المتصفح' },
    { id: 'acceptable_use', number: '07', title: 'سياسة الاستخدام المقبول والأمان', badge: 'الأمان الرقمي' },
    { id: 'ip', number: '08', title: 'سياسة حقوق الملكية الفكرية', badge: 'حقوق النشر' },
    { id: 'disclaimer', number: '09', title: 'إخلاء المسؤولية القانونية', badge: 'حدود المسؤولية' },
    { id: 'disputes', number: '10', title: 'سياسة الشكاوى وحل النزاعات', badge: 'حماية المستهلك' },
    { id: 'student_policy', number: '11', title: 'سياسة حقوق المتعلمين (أكاديمية زولك)', badge: 'التعليم المجاني' },
    { id: 'instructor_policy', number: '12', title: 'سياسة المحتوى التعليمي والمدربين', badge: 'معايير الجودة' },
  ];

  return (
    <div className="wrap" style={{ paddingTop: '28px', paddingBottom: '72px', maxWidth: '1020px' }}>
      {/* Top Sub-navigation tabs */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          flexWrap: 'wrap',
          marginBottom: '24px',
          paddingBottom: '16px',
          borderBottom: '1px solid var(--line)',
        }}
      >
        {(
          [
            { id: 'refund', label: 'سياسة الاسترداد (7 أيام فقط)' },
            { id: 'privacy', label: 'مركز السياسات والخصوصية (12 سياسة)' },
            { id: 'terms', label: 'الشروط والأحكام' },
            { id: 'faq', label: 'الأسئلة الشائعة' },
            { id: 'guides', label: 'أدلة الشراء والتعلم' },
            { id: 'contact', label: 'تواصل معنا والدعم' },
            { id: 'about', label: 'من نحن' },
          ] as { id: ActiveRoute; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onNavigate(tab.id)}
            style={{
              minHeight: '38px',
              padding: '6px 14px',
              borderRadius: '10px',
              border: '1px solid',
              borderColor: route === tab.id ? 'var(--brand)' : 'var(--line)',
              background: route === tab.id ? 'var(--brand)' : 'var(--surface)',
              color: route === tab.id ? '#fff' : 'var(--ink-2)',
              fontWeight: 700,
              fontSize: '13px',
              cursor: 'pointer',
              lineHeight: 1.35,
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* COMPREHENSIVE 12-POLICY LEGAL, PRIVACY & SECURITY CENTER */}
      {isLegalRoute && (
        <div>
          {/* Legal Center Header Banner */}
          <div
            className="panel"
            style={{
              padding: '24px 28px',
              marginBottom: '22px',
              background: 'linear-gradient(135deg, #0b1426 0%, #0f2922 100%)',
              color: '#fff',
              border: 'none',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
              <div>
                <span
                  style={{
                    display: 'inline-block',
                    padding: '4px 12px',
                    borderRadius: '999px',
                    background: 'rgba(16, 185, 129, 0.2)',
                    color: '#6ee7b7',
                    fontSize: '12px',
                    fontWeight: 800,
                    marginBottom: '8px',
                  }}
                >
                  مركز السياسات والأمان وحوكمة البيانات في زولك
                </span>
                <h1 style={{ fontSize: '24px', fontWeight: 900, margin: 0 }}>
                  السياسات القانونية، الخصوصية، وضمان الـ 7 أيام فقط
                </h1>
                <p style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.8)', marginTop: '6px', maxWidth: '680px', lineHeight: 1.65 }}>
                  نلتزم بالشفافية الكاملة وحماية بيانات العملاء والمتعلمين في السودان ومصر والمنطقة العربية، مع ضمان استرجاع واستبدال واضح لمدة 7 أيام فقط من تاريخ الشراء.
                </p>
              </div>
              <div
                style={{
                  padding: '10px 14px',
                  borderRadius: '12px',
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.14)',
                  fontSize: '12px',
                  lineHeight: 1.6,
                }}
              >
                <div><b>تاريخ السريان:</b> 1 نوفمبر 2026</div>
                <div><b>آخر مراجعة:</b> 5 نوفمبر 2026 (الإصدار 2.1)</div>
                <div><b>نطاق التطبيق:</b> السودان ومصر والمنطقة العربية</div>
              </div>
            </div>
          </div>

          {/* 12-Policy Grid Selector */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 220px), 1fr))',
              gap: '8px',
              marginBottom: '22px',
            }}
          >
            {LEGAL_DOCS.map((doc) => {
              const isSelected = activeLegalDoc === doc.id;
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setActiveLegalDoc(doc.id)}
                  style={{
                    padding: '11px 13px',
                    borderRadius: '12px',
                    border: '1.5px solid',
                    borderColor: isSelected ? 'var(--brand)' : 'var(--line)',
                    background: isSelected ? 'var(--brand-wash)' : 'var(--surface)',
                    color: 'var(--ink)',
                    textAlign: 'right',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span
                    className="en"
                    style={{
                      width: '26px',
                      height: '26px',
                      borderRadius: '8px',
                      background: isSelected ? 'var(--brand)' : 'var(--bg)',
                      color: isSelected ? '#fff' : 'var(--muted)',
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: '11.5px',
                      fontWeight: 800,
                      flexShrink: 0,
                    }}
                  >
                    {doc.number}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '12.5px', fontWeight: 800, lineHeight: 1.35 }}>
                      {doc.title}
                    </div>
                    <div style={{ fontSize: '10.5px', color: isSelected ? 'var(--brand)' : 'var(--muted)', fontWeight: 700, marginTop: '2px' }}>
                      {doc.badge}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Legal Document Content */}
          <div className="panel" style={{ padding: '30px' }}>
            {/* 01. REFUND & CANCELLATION POLICY (STRICTLY 7 DAYS ONLY) */}
            {activeLegalDoc === 'refund_7d' && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <RefreshCw size={20} style={{ color: 'var(--brand)' }} />
                  <span className="tag t-amber">الوثيقة 01 · ضمان 7 أيام فقط</span>
                </div>
                <h2 style={{ fontSize: '24px', fontWeight: 900, marginBottom: '12px' }}>
                  سياسة الاسترجاع والاستبدال والإلغاء (7 أيام فقط)
                </h2>
                <div
                  style={{
                    padding: '16px 18px',
                    borderRadius: '14px',
                    background: 'var(--brand-wash)',
                    border: '1.5px solid var(--brand)',
                    marginBottom: '20px',
                    fontSize: '14px',
                    lineHeight: 1.75,
                    fontWeight: 700,
                    color: 'var(--ink)',
                  }}
                >
                  قاعدة زولك الأساسية للاسترداد: تسري سياسة الاسترجاع أو الاستبدال لمدة سبعة (7) أيام تقويمية فقط من تاريخ شراء الخدمة أو الاشتراك. لا تُقبل طلبات الاسترداد المالي بعد انقضاء مدة الـ 7 أيام من تاريخ الشراء.
                </div>

                <div style={{ display: 'grid', gap: '18px', fontSize: '14px', lineHeight: 1.8, color: 'var(--ink-2)' }}>
                  <div>
                    <h3 style={{ fontWeight: 800, color: 'var(--ink)', fontSize: '16px' }}>
                      1. الحالات المشمولة بالاسترداد الكامل أو الاستبدال الفوري (خلال 7 أيام فقط)
                    </h3>
                    <ul style={{ paddingInlineStart: '20px', marginTop: '6px', display: 'grid', gap: '6px' }}>
                      <li>عدم تسليم كود التفعيل أو دعوة الاشتراك خلال المهلة المحددة بعد تأكيد إشعار بنكك.</li>
                      <li>وجود خلل تقني في الكود أو الدعوة المرسلة من زولك يمنع تفعيل الاشتراك على حساب العميل، وتعذر إصلاحه أو توفير بديل فوري خلال 48 ساعة من إبلاغ الدعم الفني.</li>
                      <li>نفاد المخزون للخدمة المطلوبة بعد قيام العميل بتحويل المبلغ عبر بنكك.</li>
                      <li>خصم أو تحويل مبلغ مكرر بالخطأ لنفس الطلب مع إثبات ذلك بإشعار بنكك الأصلي.</li>
                    </ul>
                  </div>

                  <div>
                    <h3 style={{ fontWeight: 800, color: 'var(--ink)', fontSize: '16px' }}>
                      2. الحالات غير القابلة للاسترداد
                    </h3>
                    <ul style={{ paddingInlineStart: '20px', marginTop: '6px', display: 'grid', gap: '6px' }}>
                      <li>مرور أكثر من <b>7 أيام تقويمية</b> على تاريخ الشراء وتأكيد الطلب.</li>
                      <li>الأكواد الرقمية ومفاتيح التفعيل التي تم كشفها واستخدامها وتفعيلها بنجاح على حساب العميل دون وجود عيب تقني.</li>
                      <li>تغيير العميل لرأيه بعد إتمام التفعيل الفعلي للاشتراك أو قبول دعوة الفريق (Canva / Microsoft 365 / Gemini / CapCut).</li>
                      <li>إدخال العميل لبريد إلكتروني خاطئ أدى إلى قبول الدعوة من طرف آخر غير العميل، أو مخالفة شروط الاستخدام الخاصة بالمنصة المشغلة للخدمة.</li>
                    </ul>
                  </div>

                  <div>
                    <h3 style={{ fontWeight: 800, color: 'var(--ink)', fontSize: '16px' }}>
                      3. الدورات التدريبية في أكاديمية زولك (مجانية 100%)
                    </h3>
                    <p>
                      جميع الدورات والمواد التعليمية في أكاديمية زولك متاحة <b>مجاناً بالكامل (0 ج.س)</b> لجميع المستخدمين، وبالتالي لا تترتب عليها أي رسوم مالية أو مطالبات استرداد نقدي.
                    </p>
                  </div>

                  <div>
                    <h3 style={{ fontWeight: 800, color: 'var(--ink)', fontSize: '16px' }}>
                      4. إجراءات تقديم طلب الاسترداد وطريقة إعادة المبلغ
                    </h3>
                    <p>
                      يُقدّم طلب الاسترداد خلال مهلة الـ 7 أيام عبر قسم «تواصل معنا والدعم» أو عبر البريد الإلكتروني الرسمي (<code className="en">{settings.supportEmail || 'zolakacademy@gmail.com'}</code>) أو مجتمع واتساب مع تزويدنا برقم الطلب (<code className="en">ZLK-...</code>)، وصورة إشعار بنكك، ورقم حساب بنك الخرطوم المراد استرداد المبلغ إليه. تتم مراجعة الطلب خلال 24 إلى 48 ساعة عمل، ويُعاد المبلغ المستحق بالجنيه السوداني (ج.س) عبر تحويل بنكك إلى حساب العميل.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 02. PRIVACY POLICY (SUDAN & EGYPT LAW 151/2020 + EXEC REG 816/2025 + GDPR PRINCIPLES) */}
            {activeLegalDoc === 'privacy' && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <Lock size={20} style={{ color: 'var(--brand)' }} />
                  <span className="tag t-ok">الوثيقة 02 · حماية البيانات الشخصية</span>
                </div>
                <h2 style={{ fontSize: '24px', fontWeight: 900, marginBottom: '12px' }}>
                  سياسة الخصوصية وحماية البيانات الشخصية
                </h2>
                <p style={{ fontSize: '14px', color: 'var(--ink-2)', lineHeight: 1.8, marginBottom: '18px' }}>
                  صُممت سياسة الخصوصية في منصة <b>زولك (Zolak)</b> وفق مبادئ تقليل البيانات، الشفافية، والأمان بالتصميم، وبما ينسجم مع متطلبات حماية البيانات في السودان، وأحكام <b>قانون حماية البيانات الشخصية المصري رقم 151 لسنة 2020 ولائحته التنفيذية الصادرة بالقرار رقم 816 لسنة 2025</b>، والمبادئ الدولية لحماية الخصوصية (GDPR).
                </p>

                <div style={{ display: 'grid', gap: '18px', fontSize: '14px', lineHeight: 1.8, color: 'var(--ink-2)' }}>
                  <div>
                    <h3 style={{ fontWeight: 800, color: 'var(--ink)', fontSize: '16px' }}>
                      1. هوية المتحكم في البيانات ومسؤول حماية البيانات (DPO)
                    </h3>
                    <p>
                      تُدار المنصة بواسطة إدارة <b>متجر وأكاديمية زولك للخدمات الرقمية (Zolak Digital Marketplace)</b>. للتواصل مع مسؤول حماية البيانات والخصوصية: البريد الإلكتروني <code className="en">{settings.supportEmail || 'zolakacademy@gmail.com'}</code> أو مجتمع زولك على واتساب <a href={settings.supportWhatsapp || 'https://chat.whatsapp.com/HBdtUH1kWAoLCm6tSMLpSB'} target="_blank" rel="noopener noreferrer" className="en" style={{ color: 'var(--brand)', fontWeight: 800 }}>انضم للمجتمع</a>.
                      <br />
                      <span style={{ fontSize: '12.5px', color: 'var(--muted)' }}>
                        [ملاحظة تنظيمية: يُستكمل رقم السجل التجاري والعنوان القانوني الرسمي من قِبل الإدارة القانونية قبل الإطلاق التجاري النهائي].
                      </span>
                    </p>
                  </div>

                  <div>
                    <h3 style={{ fontWeight: 800, color: 'var(--ink)', fontSize: '16px', marginBottom: '8px' }}>
                      2. جرد البيانات التي نجمعها، الغرض منها، وفترات الاحتفاظ بها
                    </h3>
                    <div style={{ overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                        <thead>
                          <tr style={{ background: 'var(--bg)', borderBottom: '1.5px solid var(--line)' }}>
                            <th style={{ padding: '10px', textAlign: 'right' }}>فئة البيانات</th>
                            <th style={{ padding: '10px', textAlign: 'right' }}>البيانات المحددة</th>
                            <th style={{ padding: '10px', textAlign: 'right' }}>الغرض والأساس القانوني</th>
                            <th style={{ padding: '10px', textAlign: 'right' }}>فترة الاحتفاظ</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr style={{ borderBottom: '1px solid var(--line)' }}>
                            <td style={{ padding: '10px', fontWeight: 700 }}>بيانات الحساب</td>
                            <td style={{ padding: '10px' }}>الاسم، البريد الإلكتروني، رقم الهاتف (اختياري)، معرف Google UID</td>
                            <td style={{ padding: '10px' }}>تنفيذ العقد، حفظ الطلبات، وتوثيق الشهادات التعليمية</td>
                            <td style={{ padding: '10px' }}>طوال بقاء الحساب نشطاً أو حتى طلب الحذف</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid var(--line)' }}>
                            <td style={{ padding: '10px', fontWeight: 700 }}>بيانات الطلبات وإشعارات بنكك</td>
                            <td style={{ padding: '10px' }}>رقم العملية المرجعي، تاريخ الدفع، صورة إشعار التحويل، بريد التفعيل</td>
                            <td style={{ padding: '10px' }}>التحقق المالي من الدفع، منع التكرار والاحتيال، وتفعيل الخدمة</td>
                            <td style={{ padding: '10px' }}>90 يوماً لصورة الإشعار بعد التأكيد؛ وسجل الطلب للمحاسبة والضمان</td>
                          </tr>
                          <tr style={{ borderBottom: '1px solid var(--line)' }}>
                            <td style={{ padding: '10px', fontWeight: 700 }}>بيانات التعلم (أكاديمية زولك)</td>
                            <td style={{ padding: '10px' }}>تقدم الدروس، نتائج الاختبارات، الملاحظات، الشهادات الصادرة</td>
                            <td style={{ padding: '10px' }}>تمكين متابعة التعلم والتحقق من صحة الشهادات الصادرة</td>
                            <td style={{ padding: '10px' }}>حتى يطلب المتعلم حذف حسابه أو سجلاته</td>
                          </tr>
                          <tr>
                            <td style={{ padding: '10px', fontWeight: 700 }}>تذاكر الدعم الفني</td>
                            <td style={{ padding: '10px' }}>البريد الإلكتروني، موضوع الطلب، ومحتوى الرسالة</td>
                            <td style={{ padding: '10px' }}>الرد على الاستفسارات وحل المشكلات الفنية</td>
                            <td style={{ padding: '10px' }}>12 شهراً من تاريخ إغلاق التذكرة</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div>
                    <h3 style={{ fontWeight: 800, color: 'var(--ink)', fontSize: '16px' }}>
                      3. معالجو البيانات من الأطراف الثالثة والنقل عبر الحدود
                    </h3>
                    <p>
                      لا نبيع بياناتك الشخصية لأي جهة إعلانية أو تجارية. نعتمد فقط على خدمات البنية التحتية السحابية الموثوقة لتشغيل المنصة:
                    </p>
                    <ul style={{ paddingInlineStart: '20px', marginTop: '6px', display: 'grid', gap: '6px' }}>
                      <li><b>Google Firebase Authentication:</b> لتسجيل الدخول الآمن عبر حساب Google أو البريد الإلكتروني.</li>
                      <li><b>Google Cloud Firestore:</b> لتخزين الطلبات، التقدم الدراسي، وإعدادات الحساب ضمن قواعد أمان مقيدة الصلاحيات (Security Rules).</li>
                    </ul>
                  </div>

                  <div>
                    <h3 style={{ fontWeight: 800, color: 'var(--ink)', fontSize: '16px' }}>
                      4. حقوقك القانونية وكيفية ممارستها (الوصول، التصحيح، التصدير، والحذف)
                    </h3>
                    <p>
                      يكفل لك القانون وحوكمة زولك الحق في: (1) الاطلاع على بياناتك الشخصية وتصدير نسخة كاملة منها بصيغة JSON مباشرة من صفحة «حسابي»، (2) تعديل وتصحيح بياناتك في أي وقت، (3) سحب الموافقة، (4) حذف حسابك وبياناتك الشخصية نهائياً بزر مباشر في صفحة «حسابي» أو بطلب رسمي يُنفذ خلال 7 أيام عمل كحد أقصى.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 03. TERMS & CONDITIONS */}
            {activeLegalDoc === 'terms' && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <Scale size={20} style={{ color: 'var(--brand)' }} />
                  <span className="tag t-ok">الوثيقة 03 · الشروط التنظيمية</span>
                </div>
                <h2 style={{ fontSize: '24px', fontWeight: 900, marginBottom: '12px' }}>
                  الشروط والأحكام العامة لمنصة زولك | Zolak
                </h2>
                <div style={{ display: 'grid', gap: '16px', fontSize: '14px', lineHeight: 1.8, color: 'var(--ink-2)' }}>
                  <p>
                    تمثل هذه الشروط والأحكام اتفاقاً قانونياً ملزماً بينك («العميل» أو «المتعلم») وبين منصة <b>زولك (Zolak)</b> عند تصفح الموقع أو طلب أي خدمة رقمية أو التسجيل في الدورات المجانية.
                  </p>
                  <div>
                    <h3 style={{ fontWeight: 800, color: 'var(--ink)', fontSize: '16px' }}>1. الأهلية وإنشاء الحساب</h3>
                    <p>
                      يمكنك تصفح جميع الخدمات والدورات دون تسجيل مسبق. عند إتمام طلب شراء أو حفظ تقدمك الدراسي، تلتزم بتقديم بريد إلكتروني صحيح وفعال لاستلام دعوات التفعيل والأكواد الرقمية، وتتحمل مسؤولية المحافظة على سرية بيانات دخولك.
                    </p>
                  </div>
                  <div>
                    <h3 style={{ fontWeight: 800, color: 'var(--ink)', fontSize: '16px' }}>2. طبيعة الخدمات الرقمية المعروضة</h3>
                    <p>
                      توفر زولك اشتراكات وخدمات وصول رقمية لأدوات عالمية (تشمل Google Gemini AI، وCanva، وMicrosoft 365، وCapCut) إما عبر دعوات رسمية للبريد الشخصي أو أكواد تفعيل أو حسابات مخصصة وفق ما هو موضح بدقة في بطاقة كل خدمة.
                    </p>
                  </div>
                  <div>
                    <h3 style={{ fontWeight: 800, color: 'var(--ink)', fontSize: '16px' }}>3. التسعير بالجنيه السوداني (ج.س)</h3>
                    <p>
                      جميع أسعار الخدمات في المتجر محددة بالجنيه السوداني (ج.س / SDG) وتشمل السعر النهائي الواضح دون أي رسوم خفية. تحتفظ زولك بحق تحديث الأسعار للطلبات الجديدة تبعاً لتغيرات أسعار الصرف، مع ثبات السعر للطلبات التي تم دفعها وتأكيدها.
                    </p>
                  </div>
                  <div>
                    <h3 style={{ fontWeight: 800, color: 'var(--ink)', fontSize: '16px' }}>4. الإحالة إلى سياسة الاسترداد (7 أيام فقط)</h3>
                    <p>
                      تخضع كافة المشتريات لسياسة الاسترجاع والاستبدال المحددة بـ <b>7 أيام فقط من تاريخ الشراء</b> والمفصلة في الوثيقة رقم (01) من هذا المركز.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 04. PAYMENT POLICY (BANKAK VERIFICATION) */}
            {activeLegalDoc === 'payment' && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <FileCheck2 size={20} style={{ color: 'var(--brand)' }} />
                  <span className="tag t-amber">الوثيقة 04 · الدفع عبر بنكك</span>
                </div>
                <h2 style={{ fontSize: '24px', fontWeight: 900, marginBottom: '12px' }}>
                  سياسة الدفع والتحقق المالي عبر بنكك (Bankak)
                </h2>
                <div style={{ display: 'grid', gap: '16px', fontSize: '14px', lineHeight: 1.8, color: 'var(--ink-2)' }}>
                  <div>
                    <h3 style={{ fontWeight: 800, color: 'var(--ink)', fontSize: '16px' }}>1. وسيلة الدفع المعتمدة</h3>
                    <p>
                      تعتمد منصة زولك التحويل المصرفي المباشر بالجنيه السوداني (ج.س) عبر تطبيق <b>بنكك (Bankak — بنك الخرطوم)</b> إلى رقم الحساب الرسمي <b>1543736</b> — <b>فرع سعد قشرة</b> ({settings.bankakBeneficiaryName}). لتأمين الاشتراك، يُرجى أيضاً إرسال لقطة شاشة التحويل عبر واتساب إلى الرقم <b className="en" dir="ltr">+249999009924</b>.
                    </p>
                  </div>
                  <div>
                    <h3 style={{ fontWeight: 800, color: 'var(--ink)', fontSize: '16px' }}>2. ضوابط التحقق من إشعار التحويل ومنع التكرار</h3>
                    <ul style={{ paddingInlineStart: '20px', marginTop: '6px', display: 'grid', gap: '6px' }}>
                      <li>يجب رفع صورة واضحة وأصلية لإشعار التحويل بصيغة معتمدة (JPG، PNG، WEBP، أو PDF) وإرسال لقطة الشاشة إلى واتساب <b className="en" dir="ltr">+249999009924</b>.</li>
                      <li>يجب إدخال رقم العملية المرجعي الصحيح (Transaction ID). يرفض النظام تلقائياً أي رقم عملية سبق استخدامه في طلب آخر.</li>
                      <li>يُعد رفع إشعار تحويل مزور أو معدل سبباً لإلغاء الطلب فوراً وحظر الحساب نهائياً.</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* 05. DELIVERY & FULFILLMENT POLICY */}
            {activeLegalDoc === 'delivery' && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <Truck size={20} style={{ color: 'var(--brand)' }} />
                  <span className="tag t-ok">الوثيقة 05 · التسليم والتنفيذ</span>
                </div>
                <h2 style={{ fontSize: '24px', fontWeight: 900, marginBottom: '12px' }}>
                  سياسة التوصيل والتنفيذ الرقمي (من 1 إلى 3 أيام)
                </h2>
                <div style={{ display: 'grid', gap: '16px', fontSize: '14px', lineHeight: 1.8, color: 'var(--ink-2)' }}>
                  <p>
                    جميع منتجات زولك هي خدمات واشتراكات رقمية تُسلّم إلكترونياً دون شحن مادي:
                  </p>
                  <ul style={{ paddingInlineStart: '20px', display: 'grid', gap: '8px' }}>
                    <li><b>قنوات التسليم:</b> يتم إرسال كود التفعيل أو رابط الدعوة إلى البريد الإلكتروني الذي حدده العميل أثناء الطلب، كما يظهر محتوى التسليم مباشرة في صفحة «تتبع الطلب» و«حسابي».</li>
                    <li><b>الإطار الزمني للتسليم:</b> يتم تسليم وتفعيل الاشتراك خلال <b>1 إلى 3 أيام</b> من تاريخ التحويل لحساب بنك الخرطوم (1543736 — فرع سعد قشرة) وإرسال لقطة الشاشة إلى واتساب (+249999009924).</li>
                    <li><b>فشل التسليم:</b> في حال تعذر التسليم بسبب خطأ في البريد الإلكتروني المدخل من العميل، يقوم فريق الدعم بالتواصل عبر رقم الواتساب المسجل لتصحيح البريد وإعادة الإرسال مجاناً.</li>
                  </ul>
                </div>
              </div>
            )}

            {/* 06. COOKIE & LOCAL STORAGE POLICY */}
            {activeLegalDoc === 'cookies' && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <Cookie size={20} style={{ color: 'var(--brand)' }} />
                  <span className="tag t-ok">الوثيقة 06 · ملفات الارتباط والتخزين المحلي</span>
                </div>
                <h2 style={{ fontSize: '24px', fontWeight: 900, marginBottom: '12px' }}>
                  سياسة ملفات تعريف الارتباط والتخزين المحلي (Cookies & LocalStorage)
                </h2>
                <div style={{ display: 'grid', gap: '16px', fontSize: '14px', lineHeight: 1.8, color: 'var(--ink-2)' }}>
                  <p>
                    تستخدم منصة زولك التخزين المحلي للمتصفح (<code className="en">localStorage</code>) وملفات تعريف الارتباط الأساسية لتشغيل جلسة تسجيل الدخول، حفظ سلة المشتريات، وحفظ تقدمك في الدورات التدريبية المجانية.
                  </p>
                  <ul style={{ paddingInlineStart: '20px', display: 'grid', gap: '6px' }}>
                    <li><b>ملفات ضرورية للغاية (مفعلة دائماً):</b> تشمل جلسة المصادقة (Firebase Auth)، وحفظ سلة الطلبات، وحفظ تقدم الدروس والملاحظات في أكاديمية زولك.</li>
                    <li><b>ملفات قياس الأداء الاختيارية:</b> تساعدنا على تحسين سرعة الموقع وتجربة المستخدم دون تتبع إعلاني خارجي.</li>
                  </ul>

                  {/* Interactive Cookie Preference Control */}
                  <div
                    style={{
                      padding: '18px',
                      borderRadius: '14px',
                      background: 'var(--bg)',
                      border: '1px solid var(--line)',
                      marginTop: '8px',
                    }}
                  >
                    <div style={{ fontWeight: 800, color: 'var(--ink)', marginBottom: '10px' }}>
                      إدارة تفضيلات ملفات تعريف الارتباط الخاصة بك:
                    </div>
                    {preferencesSavedMsg && (
                      <div className="okbox" style={{ marginBottom: '10px', fontSize: '13px' }}>
                        {preferencesSavedMsg}
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className={analyticsConsent ? 'btn-primary' : 'btn-ghost'}
                        style={{ height: '38px', fontSize: '13px' }}
                        onClick={() => handleSaveCookiePrefs(true)}
                      >
                        قبول جميع ملفات تحسين الأداء
                      </button>
                      <button
                        type="button"
                        className={!analyticsConsent ? 'btn-primary' : 'btn-ghost'}
                        style={{ height: '38px', fontSize: '13px' }}
                        onClick={() => handleSaveCookiePrefs(false)}
                      >
                        الاقتصار على الملفات الضرورية فقط
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 07. ACCEPTABLE USE POLICY */}
            {activeLegalDoc === 'acceptable_use' && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <Shield size={20} style={{ color: 'var(--brand)' }} />
                  <span className="tag t-ok">الوثيقة 07 · الاستخدام المقبول والأمان</span>
                </div>
                <h2 style={{ fontSize: '24px', fontWeight: 900, marginBottom: '12px' }}>
                  سياسة الاستخدام المقبول والأمان السيبراني
                </h2>
                <div style={{ display: 'grid', gap: '14px', fontSize: '14px', lineHeight: 1.8, color: 'var(--ink-2)' }}>
                  <p>يلتزم جميع مستخدمي زولك بالضوابط الأمنية التالية:</p>
                  <ul style={{ paddingInlineStart: '20px', display: 'grid', gap: '8px' }}>
                    <li>يُحظر رفع إشعارات دفع مزورة أو معدلة أو استخدام أرقام عمليات بنكية تخص الغير.</li>
                    <li>يُحظر محاولة اختراق حسابات المستخدمين الآخرين، أو التلاعب بأسعار المنتجات من جهة العميل، أو إساءة استخدام واجهات البرمجة.</li>
                    <li>في الاشتراكات المشتركة أو دعوات الفرق، يلتزم العميل بعدم محاولة تغيير الإعدادات الإدارية للفريق أو إزالة الأعضاء الآخرين.</li>
                    <li>للإبلاغ عن أي ثغرة أمنية بشكل مسؤول، يرجى مراسلتنا على <code className="en">{settings.supportEmail}</code>.</li>
                  </ul>
                </div>
              </div>
            )}

            {/* 08. INTELLECTUAL PROPERTY POLICY */}
            {activeLegalDoc === 'ip' && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <FileText size={20} style={{ color: 'var(--brand)' }} />
                  <span className="tag t-ok">الوثيقة 08 · الملكية الفكرية</span>
                </div>
                <h2 style={{ fontSize: '24px', fontWeight: 900, marginBottom: '12px' }}>
                  سياسة حقوق الملكية الفكرية والعلامات التجارية
                </h2>
                <div style={{ display: 'grid', gap: '14px', fontSize: '14px', lineHeight: 1.8, color: 'var(--ink-2)' }}>
                  <p>
                    1. <b>علامة زولك ومحتوى الأكاديمية:</b> اسم وشعار «زولك | Zolak» وتصميم المنصة والمواد التدريبية العربية والملخصات والقوالب في أكاديمية زولك محمية بموجب قوانين الملكية الفكرية، وتُمنح للمتعلم رخصة استخدام شخصي وتعليمي مجاني غير قابلة لإعادة البيع التجاري.
                  </p>
                  <p>
                    2. <b>العلامات التجارية للجهات الخارجية:</b> الأسماء والشعارات الخاصة بـ Google Gemini، وCanva، وMicrosoft 365، وCapCut هي علامات تجارية مسجلة لمالكيها الأصليين، وتُستخدم في زولك حصراً لوصف الاشتراكات والدورات التدريبية المرتبطة بها.
                  </p>
                </div>
              </div>
            )}

            {/* 09. DISCLAIMER */}
            {activeLegalDoc === 'disclaimer' && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <AlertTriangle size={20} style={{ color: 'var(--brand)' }} />
                  <span className="tag t-amber">الوثيقة 09 · إخلاء المسؤولية</span>
                </div>
                <h2 style={{ fontSize: '24px', fontWeight: 900, marginBottom: '12px' }}>
                  إخلاء المسؤولية وحدود الالتزام القانوني
                </h2>
                <div style={{ display: 'grid', gap: '14px', fontSize: '14px', lineHeight: 1.8, color: 'var(--ink-2)' }}>
                  <ul style={{ paddingInlineStart: '20px', display: 'grid', gap: '8px' }}>
                    <li>تعمل زولك كمنصة وساطة وتوفير للاشتراكات الرقمية وتقديم المحتوى التعليمي التطبيقي، ولا تتحمل مسؤولية التغييرات الجوهرية التي قد تجريها الشركات العالمية المالكة للأدوات (مثل تغيير واجهات الاستخدام أو حدود الاستخدام اليومية للذكاء الاصطناعي).</li>
                    <li>المحتوى التعليمي في أكاديمية زولك مخصص لتطوير المهارات العملية، ولا يضمن تحقيق دخل مالي محدد دون بذل الجهد والتطبيق العملي من المتعلم.</li>
                    <li>في جميع الأحوال، لا تتجاوز المسؤولية المالية القصوى لمنصة زولك تجاه أي طلب قيمة المبلغ الفعلي المدفوع من العميل لذلك الطلب بالجنيه السوداني خلال فترة ضمان الـ 7 أيام.</li>
                  </ul>
                </div>
              </div>
            )}

            {/* 10. COMPLAINTS & DISPUTE RESOLUTION */}
            {activeLegalDoc === 'disputes' && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <MessageSquare size={20} style={{ color: 'var(--brand)' }} />
                  <span className="tag t-ok">الوثيقة 10 · الشكاوى وحل النزاعات</span>
                </div>
                <h2 style={{ fontSize: '24px', fontWeight: 900, marginBottom: '12px' }}>
                  سياسة الشكاوى وحل النزاعات
                </h2>
                <div style={{ display: 'grid', gap: '14px', fontSize: '14px', lineHeight: 1.8, color: 'var(--ink-2)' }}>
                  <p>
                    نحرص في زولك على حل أي إشكالية ودياً وبأسرع وقت ممكن وفق الخطوات التالية:
                  </p>
                  <ol style={{ paddingInlineStart: '20px', display: 'grid', gap: '8px' }}>
                    <li><b>التقديم الفوري:</b> يمكن للعميل تقديم شكوى أو طلب مراجعة عبر نموذج «تواصل معنا والدعم» أو عبر واتساب خدمة العملاء مع ذكر رقم الطلب (<code className="en">ZLK-...</code>).</li>
                    <li><b>مهلة الاستجابة والمعالجة:</b> يتم تأكيد استلام الشكوى خلال 12 ساعة، والفصل فيها وتقديم الحل (تفعيل فوري، استبدال، أو استرداد ضمن مهلة الـ 7 أيام) خلال 24 إلى 48 ساعة عمل.</li>
                    <li><b>التصعيد الإداري:</b> في حال عدم الرضا عن الحل المقدم، يحق للعميل طلب تصعيد الشكوى لإدارة زولك لمراجعتها بشكل نهائي وعادل.</li>
                  </ol>
                </div>
              </div>
            )}

            {/* 11. STUDENT & LEARNING POLICY */}
            {activeLegalDoc === 'student_policy' && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <GraduationCap size={20} style={{ color: 'var(--brand)' }} />
                  <span className="tag t-ok">الوثيقة 11 · حقوق المتعلمين</span>
                </div>
                <h2 style={{ fontSize: '24px', fontWeight: 900, marginBottom: '12px' }}>
                  سياسة حقوق المتعلمين والشهادات في أكاديمية زولك
                </h2>
                <div style={{ display: 'grid', gap: '14px', fontSize: '14px', lineHeight: 1.8, color: 'var(--ink-2)' }}>
                  <ul style={{ paddingInlineStart: '20px', display: 'grid', gap: '8px' }}>
                    <li><b>مجانية التعليم بالكامل:</b> جميع الدورات التدريبية في أكاديمية زولك مجانية 100% (0 ج.س) وتشمل الدروس المرئية، الملخصات (PDF)، القوالب، والاختبارات.</li>
                    <li><b>معايير إصدار الشهادة:</b> تصدر شهادة إتمام الدورة مجاناً وبرقم تحقق فريد (<code className="en">ZLK-CERT-...</code>) فور إكمال المتعلم 100% من دروس الدورة واجتياز الاختبار النهائي بنسبة النجاح المحددة.</li>
                    <li><b>النزاهة الأكاديمية:</b> يلتزم المتعلم بإجراء الاختبارات بنفسه، وتحتفظ الأكاديمية بحق إلغاء الشهادة في حال ثبوت التلاعب التقني بسجلات الإنجاز.</li>
                  </ul>
                </div>
              </div>
            )}

            {/* 12. INSTRUCTOR & CONTENT POLICY */}
            {activeLegalDoc === 'instructor_policy' && (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <BookOpen size={20} style={{ color: 'var(--brand)' }} />
                  <span className="tag t-ok">الوثيقة 12 · جودة المحتوى التعليمي</span>
                </div>
                <h2 style={{ fontSize: '24px', fontWeight: 900, marginBottom: '12px' }}>
                  سياسة المحتوى التعليمي والمدربين
                </h2>
                <div style={{ display: 'grid', gap: '14px', fontSize: '14px', lineHeight: 1.8, color: 'var(--ink-2)' }}>
                  <ul style={{ paddingInlineStart: '20px', display: 'grid', gap: '8px' }}>
                    <li>تخضع جميع الدورات المنشورة في أكاديمية زولك لمراجعة علمية وفنية للتأكد من دقة الشرح باللغة العربية وملاءمته لسوق العمل السوداني والعربي.</li>
                    <li>يُمنع تضمين أي محتوى ينتهك حقوق الملكية الفكرية للغير أو يخالف القيم المهنية والأخلاقية.</li>
                    <li>تتم مراجعة وتحديث المواد التعليمية والقوالب دورياً لمواكبة أحدث إصدارات الأدوات الرقمية (Gemini، Canva، Microsoft 365، CapCut).</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {route === 'faq' && (
        <div>
          <div style={{ marginBottom: '24px' }}>
            <span className="tag t-ok">مركز المساعدة</span>
            <h1 style={{ fontSize: '28px', fontWeight: 800, marginTop: '8px' }}>
              الأسئلة الشائعة حول زولك | Zolak
            </h1>
            <p style={{ color: 'var(--muted)', fontSize: '14.5px', marginTop: '6px' }}>
              إجابات واضحة حول الطلب بضغطة واحدة، الدفع عبر بنكك، ضمان الـ 7 أيام، ودورات أكاديمية زولك المجانية.
            </p>
          </div>

          <div style={{ display: 'grid', gap: '14px' }}>
            {FAQ_ITEMS.map((item, idx) => (
              <div key={idx} className="panel" style={{ padding: '20px 22px' }}>
                <h3
                  style={{
                    fontSize: '16px',
                    fontWeight: 800,
                    color: 'var(--ink)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <HelpCircle size={18} style={{ color: 'var(--brand)', flexShrink: 0 }} />
                  <span>{item.q}</span>
                </h3>
                <p
                  style={{
                    marginTop: '10px',
                    fontSize: '14px',
                    color: 'var(--ink-2)',
                    lineHeight: 1.75,
                  }}
                >
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {route === 'guides' && (
        <div>
          <div style={{ marginBottom: '24px' }}>
            <span className="tag t-ok">أدلة الاستخدام</span>
            <h1 style={{ fontSize: '28px', fontWeight: 800, marginTop: '8px' }}>
              أدلة الشراء، الدفع ببنكك، والتعلم المجاني
            </h1>
            <p style={{ color: 'var(--muted)', fontSize: '14.5px', marginTop: '6px' }}>
              خطوات مبسّطة لمساعدتك على طلب خدمتك الرقمية أو بدء دورتك المجانية بضغطة واحدة.
            </p>
          </div>

          <div style={{ display: 'grid', gap: '18px' }}>
            {BUYING_GUIDES.map((guide, i) => (
              <div key={i} className="panel" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <BookOpen size={18} style={{ color: 'var(--brand)' }} />
                  <span className="tag t-amber">{guide.badge}</span>
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '14px' }}>
                  {guide.title}
                </h3>
                <ol style={{ margin: 0, paddingInlineStart: '20px', display: 'grid', gap: '10px' }}>
                  {guide.steps.map((step, sIdx) => (
                    <li
                      key={sIdx}
                      style={{ fontSize: '14px', color: 'var(--ink-2)', lineHeight: 1.7 }}
                    >
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      )}

      {route === 'about' && (
        <div className="panel" style={{ padding: '32px' }}>
          <span className="tag t-ok">زولك | تعلم واشترك بضغطة واحدة.</span>
          <h1 style={{ fontSize: '28px', fontWeight: 800, marginTop: '10px' }}>
            من نحن — زولك | Zolak
          </h1>
          <p
            style={{
              fontSize: '15.5px',
              lineHeight: 1.85,
              color: 'var(--ink-2)',
              marginTop: '14px',
            }}
          >
            <b>زولك (Zolak)</b> هي منصة سودانية تجمع بين الاشتراكات الرقمية الفورية (Gemini، Canva، Microsoft، CapCut و غيرها) وبين <b>أكاديمية زولك المجانية 100%</b> لتطوير المهارات الرقمية باللغة العربية.
          </p>
          <p
            style={{
              fontSize: '15px',
              lineHeight: 1.85,
              color: 'var(--ink-2)',
              marginTop: '12px',
            }}
          >
            فلسفتنا بسيطة: لا نريدك أن تضيع وقتك في قوائم معقدة. افتح زولك، اعثر على خدمتك أو دورتك المجانية بضغطة واحدة، ادفع محلياً بالجنيه السوداني عبر <b>بنكك (Bankak)</b>، واستمتع بضمان استرجاع واستبدال واضح لمدة <b>7 أيام فقط</b> من تاريخ الشراء.
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
              gap: '16px',
              marginTop: '24px',
            }}
          >
            <div style={{ padding: '18px', borderRadius: '14px', background: 'var(--bg)', border: '1px solid var(--line)' }}>
              <ShieldCheck size={22} style={{ color: 'var(--brand)', marginBottom: '8px' }} />
              <div style={{ fontWeight: 800, fontSize: '15px' }}>ضمان استرداد 7 أيام فقط</div>
              <p style={{ fontSize: '13px', color: 'var(--muted)', marginTop: '4px', lineHeight: 1.6 }}>
                ضمان واضح لاسترجاع أو استبدال الخدمة خلال 7 أيام فقط من تاريخ الشراء في حال وجود أي خلل فني.
              </p>
            </div>
            <div style={{ padding: '18px', borderRadius: '14px', background: 'var(--bg)', border: '1px solid var(--line)' }}>
              <Sparkles size={22} style={{ color: 'var(--brand)', marginBottom: '8px' }} />
              <div style={{ fontWeight: 800, fontSize: '15px' }}>أكاديمية مجانية 100%</div>
              <p style={{ fontSize: '13px', color: 'var(--muted)', marginTop: '4px', lineHeight: 1.6 }}>
                جميع الدورات، الفيديوهات العربية، ملخصات PDF، والقوالب متاحة مجاناً بالكامل لجميع المستخدمين.
              </p>
            </div>
            <div style={{ padding: '18px', borderRadius: '14px', background: 'var(--bg)', border: '1px solid var(--line)' }}>
              <RefreshCw size={22} style={{ color: 'var(--brand)', marginBottom: '8px' }} />
              <div style={{ fontWeight: 800, fontSize: '15px' }}>دفع محلي ميسّر ببنكك</div>
              <p style={{ fontSize: '13px', color: 'var(--muted)', marginTop: '4px', lineHeight: 1.6 }}>
                أسعار نهائية بالجنيه السوداني (ج.س) مع تحقق سريع من إشعار بنكك وتسليم فوري.
              </p>
            </div>
          </div>
        </div>
      )}

      {route === 'contact' && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
            gap: '22px',
          }}
        >
          <div className="panel" style={{ padding: '24px' }}>
            <span className="tag t-ok">الدعم الفني، تأكيد الدفع، ومجتمع زولك</span>
            <h1 style={{ fontSize: '24px', fontWeight: 800, marginTop: '10px' }}>
              تواصل مع فريق زولك
            </h1>
            <p style={{ fontSize: '14px', color: 'var(--muted)', marginTop: '6px', lineHeight: 1.7 }}>
              لتأمين وتفعيل اشتراكك بعد التحويل عبر بنكك، أرسل لقطة شاشة التحويل عبر واتساب إلى الرقم المخصص أدناه، وانضم إلى عائلة زولك على واتساب!
            </p>

            <div style={{ display: 'grid', gap: '12px', marginTop: '20px' }}>
              {/* 1. Payment Screenshot WhatsApp Number +249999009924 */}
              <div
                style={{
                  padding: '16px',
                  borderRadius: '14px',
                  background: 'rgba(16, 185, 129, 0.10)',
                  border: '1.5px solid #10b981',
                }}
              >
                <div style={{ fontSize: '12px', fontWeight: 800, color: '#065f46' }}>
                  واتساب تأكيد الدفع وإرسال لقطة شاشة بنكك (لتأمين الاشتراك)
                </div>
                <div
                  className="en tabular-nums"
                  dir="ltr"
                  style={{
                    fontSize: '20px',
                    fontWeight: 900,
                    color: '#0D7A5F',
                    marginTop: '4px',
                  }}
                >
                  +249999009924
                </div>
                <div style={{ fontSize: '12px', color: 'var(--ink-2)', marginTop: '4px' }}>
                  حساب بنك الخرطوم: <b className="en">1543736</b> — باسم: <b>{settings.bankakBeneficiaryName || 'ياسر امير جابر البكرى'}</b> — <b>فرع سعد قشرة</b> · التسليم خلال <b>1 إلى 3 أيام</b>
                </div>
                <a
                  href="https://wa.me/249999009924?text=%D8%A7%D9%84%D8%B3%D9%84%D8%A7%D9%85%20%D8%B9%D9%84%D9%8A%D9%83%D9%85%20%D9%81%D8%B1%D9%8A%D9%82%20%D8%B2%D9%88%D9%84%D9%83%D8%8C%20%D8%A3%D9%88%D8%AF%20%D8%A5%D8%B1%D8%B3%D8%A7%D9%84%20%D9%84%D9%82%D8%B7%D8%A9%20%D8%B4%D8%A7%D8%B4%D8%A9%20%D8%AA%D8%AD%D9%88%D9%8A%D9%84%20%D8%A8%D9%86%D9%83%D9%83%20%D9%84%D8%AA%D8%A3%D9%85%D9%8A%D9%86%20%D8%A7%D8%B4%D8%AA%D8%B1%D8%A7%D9%83%D9%8A."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                  style={{
                    marginTop: '10px',
                    width: '100%',
                    justifyContent: 'center',
                    textDecoration: 'none',
                    background: '#0D7A5F',
                  }}
                >
                  <span>إرسال لقطة شاشة الدفع عبر واتساب (+249999009924)</span>
                </a>
              </div>

              {/* 2. Zolak Family WhatsApp Community */}
              <div
                style={{
                  padding: '16px',
                  borderRadius: '14px',
                  background: 'linear-gradient(135deg, #0b1426 0%, #0f2922 100%)',
                  color: '#fff',
                  border: '1px solid rgba(16, 185, 129, 0.35)',
                }}
              >
                <div style={{ fontSize: '12px', color: '#6ee7b7', fontWeight: 800 }}>
                  عائلة ومجتمع زولك على واتساب 🎉
                </div>
                <div style={{ fontSize: '15px', fontWeight: 900, marginTop: '4px' }}>
                  انضم إلى عائلة زولك على واتساب
                </div>
                <p style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.8)', margin: '4px 0 10px 0', lineHeight: 1.55 }}>
                  كن جزءاً من مجتمع المتعلمين والمشتركين في زولك للحصول على آخر الدورات المجانية والعروض الحصرية.
                </p>
                <a
                  href={settings.supportWhatsapp || 'https://chat.whatsapp.com/HBdtUH1kWAoLCm6tSMLpSB'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                  style={{
                    width: '100%',
                    justifyContent: 'center',
                    textDecoration: 'none',
                    background: '#10b981',
                    color: '#04141a',
                    fontWeight: 900,
                  }}
                >
                  <span>انضم إلى عائلة زولك على واتساب ←</span>
                </a>
              </div>

              {/* 3. Official Email */}
              <div
                style={{
                  padding: '14px',
                  borderRadius: '12px',
                  background: 'var(--bg)',
                  border: '1px solid var(--line)',
                }}
              >
                <div style={{ fontSize: '12px', color: 'var(--muted)' }}>البريد الإلكتروني الرسمي للتواصل</div>
                <a
                  href={`mailto:${settings.supportEmail || 'zolakacademy@gmail.com'}`}
                  className="en"
                  dir="ltr"
                  style={{
                    display: 'inline-block',
                    fontWeight: 800,
                    fontSize: '15px',
                    color: 'var(--ink)',
                    marginTop: '4px',
                    wordBreak: 'break-all',
                  }}
                >
                  {settings.supportEmail || 'zolakacademy@gmail.com'}
                </a>
              </div>
            </div>
          </div>

          <form onSubmit={handleSupportSubmit} className="panel" style={{ padding: '26px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MessageSquare size={18} style={{ color: 'var(--brand)' }} />
              <span>إرسال تذكرة دعم فني</span>
            </h3>

            {sent && (
              <div className="okbox" style={{ marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={16} />
                <span>تم استلام رسالتك بنجاح! سيرد عليك فريق زولك عبر البريد الإلكتروني قريباً.</span>
              </div>
            )}

            <label className="fl" htmlFor="sup-email">
              بريدك الإلكتروني *
            </label>
            <input
              id="sup-email"
              type="email"
              required
              dir="ltr"
              className="fi"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <label className="fl" htmlFor="sup-subject">
              موضوع الرسالة / رقم الطلب *
            </label>
            <input
              id="sup-subject"
              type="text"
              required
              className="fi"
              placeholder="مثال: استفسار عن تفعيل اشتراك أو طلب ZLK-..."
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />

            <label className="fl" htmlFor="sup-msg">
              تفاصيل الاستفسار *
            </label>
            <textarea
              id="sup-msg"
              rows={4}
              required
              className="ft"
              placeholder="اكتب رسالتك هنا بالتفصيل..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />

            <button
              type="submit"
              className="btn-primary"
              disabled={busy}
              style={{ width: '100%', justifyContent: 'center', marginTop: '16px' }}
            >
              <Send size={16} />
              <span>{busy ? 'جاري الإرسال...' : 'إرسال الرسالة'}</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
