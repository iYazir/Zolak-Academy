import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  Copy,
  Gift,
  Headphones,
  HelpCircle,
  KeyRound,
  LogOut,
  Mail,
  MessageSquare,
  PackageCheck,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  User as UserIcon,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  FULFILLMENT_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  REWARD_STATUS_LABELS,
  calculateServicePricing,
  formatSdg,
  validateReceiptFile,
} from '../utils/pricing';
import { Order } from '../types/marketplace';
import { ActiveRoute } from './HeaderAndFooter';

export function OrderTrackingView({
  initialOrderNumber = '',
}: {
  initialOrderNumber?: string;
}) {
  const { orders, findOrderByNumber, settings, submitBankakReceipt } = useMarketplace();
  const [searchNum, setSearchNum] = useState(initialOrderNumber);
  const [searchEmail, setSearchEmail] = useState('');
  const [foundOrder, setFoundOrder] = useState<Order | null>(() =>
    initialOrderNumber ? findOrderByNumber(initialOrderNumber) : orders[0] || null
  );
  const [searchAttempted, setSearchAttempted] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Inline receipt upload state for orders awaiting receipt
  const [bankakRef, setBankakRef] = useState('');
  const [bankakDate, setBankakDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [receiptFileName, setReceiptFileName] = useState('');
  const [receiptDataUrl, setReceiptDataUrl] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchAttempted(true);
    const match = findOrderByNumber(searchNum, searchEmail);
    setFoundOrder(match);
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateReceiptFile({
      name: file.name,
      type: file.type,
      size: file.size,
    });
    if (!check.valid) {
      setUploadError(check.errorAr || 'ملف غير صالح.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setReceiptFileName(file.name);
      setReceiptDataUrl(typeof reader.result === 'string' ? reader.result : '');
    };
    reader.readAsDataURL(file);
  };

  const handleInlineReceiptSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!foundOrder) return;
    if (!bankakRef.trim() || !receiptDataUrl) {
      setUploadError('يرجى إدخال رقم عملية بنكك وإرفاق صورة الإشعار.');
      return;
    }
    try {
      const updated = await submitBankakReceipt({
        orderId: foundOrder.id,
        bankakTransactionRef: bankakRef.trim(),
        bankakPaymentDate: bankakDate,
        receiptFileName,
        receiptDataUrl,
      });
      setFoundOrder(updated);
      setUploadSuccess(true);
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : 'تعذر رفع الإشعار.');
    }
  };

  return (
    <div className="wrap" style={{ paddingTop: '28px', paddingBottom: '72px' }}>
      <div className="sec-head" style={{ marginTop: 0 }}>
        <div>
          <h2>تتبع الطلبات وسجل المشتريات</h2>
          <p>
            تابع حالة مراجعة إشعار بنكك، حالة التفعيل، واستلم أكوادك الرقمية وملفاتك المهنية من
            مكان واحد.
          </p>
        </div>
      </div>

      {/* Order Lookup Box */}
      <form
        onSubmit={handleSearch}
        className="panel"
        style={{ padding: '20px', marginBottom: '26px' }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
            gap: '12px',
            alignItems: 'end',
          }}
        >
          <div>
            <label className="fl" htmlFor="track-order-num" style={{ marginTop: 0 }}>
              رقم الطلب (Order Number)
            </label>
            <input
              id="track-order-num"
              type="text"
              dir="ltr"
              className="fi"
              placeholder="مثال: ZLK-123456"
              value={searchNum}
              onChange={(e) => setSearchNum(e.target.value)}
            />
          </div>
          <div>
            <label className="fl" htmlFor="track-order-email" style={{ marginTop: 0 }}>
              البريد الإلكتروني أو رقم الهاتف (اختياري للتحقق)
            </label>
            <input
              id="track-order-email"
              type="text"
              dir="ltr"
              className="fi"
              placeholder="you@example.com"
              value={searchEmail}
              onChange={(e) => setSearchEmail(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="btn-primary"
            style={{ height: '46px', justifyContent: 'center' }}
          >
            <Search size={17} />
            <span>بحث عن الطلب</span>
          </button>
        </div>

        {searchAttempted && !foundOrder && (
          <div className="note-warn" style={{ marginTop: '14px' }}>
            لم يتم العثور على طلب مطابق لـ "{searchNum}". تأكد من كتابة رقم الطلب بشكل صحيح.
          </div>
        )}
      </form>

      {/* Active / Selected Order Detail Card */}
      {foundOrder && (
        <div className="panel" style={{ padding: '24px', marginBottom: '28px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: '12px',
              paddingBottom: '16px',
              borderBottom: '1px solid var(--line)',
            }}
          >
            <div>
              <span style={{ fontSize: '12px', color: 'var(--muted)', fontWeight: 700 }}>
                تفاصيل الطلب المرجعي
              </span>
              <h3 className="en tabular-nums" style={{ fontSize: '22px', fontWeight: 800, marginTop: '2px' }}>
                {foundOrder.orderNumber}
              </h3>
              <div style={{ fontSize: '12.5px', color: 'var(--muted)', marginTop: '4px' }}>
                تاريخ الطلب: {new Date(foundOrder.createdAt).toLocaleString('ar-EG')} · العميل:{' '}
                <b>{foundOrder.customerName}</b> ({foundOrder.customerEmail})
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <span
                className={`tag t-${PAYMENT_STATUS_LABELS[foundOrder.paymentStatus]?.tone || 'amber'}`}
              >
                الدفع: {PAYMENT_STATUS_LABELS[foundOrder.paymentStatus]?.ar}
              </span>
              <span
                className={`tag t-${
                  FULFILLMENT_STATUS_LABELS[foundOrder.fulfillmentStatus]?.tone || 'amber'
                }`}
              >
                التنفيذ: {FULFILLMENT_STATUS_LABELS[foundOrder.fulfillmentStatus]?.ar}
              </span>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
              gap: '16px',
              marginTop: '18px',
            }}
          >
            <div
              style={{
                padding: '14px',
                borderRadius: '12px',
                background: 'var(--bg)',
                border: '1px solid var(--line)',
              }}
            >
              <div style={{ fontSize: '12px', color: 'var(--muted)' }}>المنتجات والخدمات المطلوبة</div>
              <div style={{ fontWeight: 700, fontSize: '14px', marginTop: '4px' }}>
                {foundOrder.itemsSummary}
              </div>
              <div style={{ fontSize: '12.5px', color: 'var(--muted)', marginTop: '6px' }}>
                إجمالي الكمية: <b className="tabular-nums">{foundOrder.totalQuantity}</b> · التسليم:{' '}
                <b>من 1 إلى 3 أيام</b>
              </div>
            </div>

            <div
              style={{
                padding: '14px',
                borderRadius: '12px',
                background: 'var(--bg)',
                border: '1px solid var(--line)',
              }}
            >
              <div style={{ fontSize: '12px', color: 'var(--muted)' }}>المبلغ النهائي بالجنيه السوداني</div>
              <div
                className="tabular-nums"
                style={{ fontWeight: 800, fontSize: '20px', color: 'var(--brand)', marginTop: '4px' }}
              >
                {formatSdg(foundOrder.totalSdg)}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '4px' }}>
                حساب بنك الخرطوم: <b className="en">{settings.bankakAccountNumber || '1543736'}</b> باسم (<b>{settings.bankakBeneficiaryName || 'ياسر امير جابر البكرى'}</b> — فرع سعد قشرة)
              </div>
            </div>

            <div
              style={{
                padding: '14px',
                borderRadius: '12px',
                background: 'var(--bg)',
                border: '1px solid var(--line)',
              }}
            >
              <div style={{ fontSize: '12px', color: 'var(--muted)' }}>بيانات إشعار بنكك وتأكيد واتساب</div>
              {foundOrder.bankakTransactionRef ? (
                <>
                  <div style={{ fontWeight: 700, fontSize: '13.5px', marginTop: '4px' }}>
                    رقم العملية: <span className="en">{foundOrder.bankakTransactionRef}</span>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '4px' }}>
                    تاريخ التحويل: <span className="en">{foundOrder.bankakPaymentDate}</span> · الملف:{' '}
                    {foundOrder.receiptFileName || 'مرفق'}
                  </div>
                </>
              ) : (
                <div style={{ fontSize: '13px', color: 'var(--amber)', fontWeight: 700, marginTop: '4px' }}>
                  لم يتم رفع إشعار بنكك بعد
                </div>
              )}
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px' }}>
                <a
                  href={`https://wa.me/249999009924?text=${encodeURIComponent(
                    `السلام عليكم فريق زولك، أود إرسال لقطة شاشة تحويل بنكك (حساب 1543736 — فرع سعد قشرة) لتأمين طلبي رقم ${foundOrder.orderNumber} بمبلغ ${formatSdg(foundOrder.totalSdg)}.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontSize: '11.5px',
                    fontWeight: 900,
                    color: '#0D7A5F',
                    textDecoration: 'underline',
                  }}
                >
                  أرسل الإشعار لواتساب (+249999009924)
                </a>
                <span>·</span>
                <a
                  href={settings.supportWhatsapp || 'https://chat.whatsapp.com/HBdtUH1kWAoLCm6tSMLpSB'}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontSize: '11.5px',
                    fontWeight: 900,
                    color: '#0D7A5F',
                    textDecoration: 'underline',
                  }}
                >
                  انضم لعائلة زولك
                </a>
              </div>
            </div>
          </div>

          {foundOrder.adminReviewNote && (
            <div
              style={{
                marginTop: '14px',
                padding: '12px 14px',
                borderRadius: '12px',
                background: 'var(--amber-wash)',
                color: 'var(--amber)',
                fontSize: '13px',
              }}
            >
              <b>ملاحظة الإدارة على الطلب:</b> {foundOrder.adminReviewNote}
            </div>
          )}

          {/* Digital Entitlement / Code Delivery Box (only released after verified payment) */}
          {foundOrder.paymentStatus === 'confirmed' && foundOrder.deliveryContent && (
            <div style={{ marginTop: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 800, fontSize: '15px', color: 'var(--ok)' }}>
                <PackageCheck size={18} />
                <span>بيانات تسليم الخدمة / كود التفعيل الخاص بك:</span>
              </div>
              <div className="codebox" style={{ marginTop: '10px' }}>
                {foundOrder.deliveryContent}
              </div>
              <button
                type="button"
                className="copy"
                onClick={() => handleCopy(foundOrder.deliveryContent, 'code')}
              >
                {copiedId === 'code' ? <Check size={16} /> : <Copy size={16} />}
                <span style={{ marginInlineStart: '6px' }}>
                  {copiedId === 'code' ? 'تم نسخ بيانات التفعيل!' : 'نسخ الكود / بيانات الخدمة'}
                </span>
              </button>
            </div>
          )}

          {/* Allow uploading receipt if still awaiting_receipt or rejected */}
          {(foundOrder.paymentStatus === 'awaiting_receipt' ||
            foundOrder.paymentStatus === 'unpaid' ||
            foundOrder.paymentStatus === 'rejected') && (
            <form
              onSubmit={handleInlineReceiptSubmit}
              style={{
                marginTop: '20px',
                padding: '18px',
                borderRadius: '14px',
                border: '1px dashed var(--brand)',
                background: 'var(--brand-wash)',
              }}
            >
              <h4 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--brand-ink)' }}>
                رفع أو تحديث إشعار تحويل بنكك لهذا الطلب
              </h4>
              <p style={{ fontSize: '12.5px', color: 'var(--brand-ink)', marginTop: '4px' }}>
                حساب بنكك: <b className="en">{settings.bankakAccountNumber || '1543736'}</b> باسم (
                <b>{settings.bankakBeneficiaryName || 'ياسر امير جابر البكرى'}</b>) — المبلغ المطلوب:{' '}
                <b className="tabular-nums">{formatSdg(foundOrder.totalSdg)}</b>
              </p>

              {uploadError && <div className="note-warn">{uploadError}</div>}
              {uploadSuccess && (
                <div className="okbox" style={{ marginTop: '10px' }}>
                  تم إرسال إشعار الدفع بنجاح وتحديث حالة الطلب إلى "بانتظار مراجعة الدفع".
                </div>
              )}

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))',
                  gap: '10px',
                  marginTop: '12px',
                  alignItems: 'end',
                }}
              >
                <div>
                  <label className="fl" style={{ marginTop: 0 }}>
                    رقم عملية بنكك *
                  </label>
                  <input
                    type="text"
                    required
                    dir="ltr"
                    className="fi"
                    placeholder="مثال: 2610219988"
                    value={bankakRef}
                    onChange={(e) => setBankakRef(e.target.value)}
                  />
                </div>
                <div>
                  <label className="fl" style={{ marginTop: 0 }}>
                    تاريخ التحويل *
                  </label>
                  <input
                    type="date"
                    required
                    dir="ltr"
                    className="fi"
                    value={bankakDate}
                    onChange={(e) => setBankakDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="fl" style={{ marginTop: 0 }}>
                    ملف الإشعار (صورة/PDF) *
                  </label>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.pdf"
                    onChange={handleFileChange}
                    className="fi"
                    style={{ paddingTop: '9px' }}
                  />
                </div>
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ height: '46px', justifyContent: 'center' }}
                >
                  <Upload size={16} />
                  <span>إرسال الإشعار</span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* All Orders Table */}
      <div className="panel">
        <div className="p-head">
          <h3>سجل طلباتك في زولك ({orders.length})</h3>
        </div>
        {orders.length === 0 ? (
          <div style={{ padding: '32px', textAlign: 'center', color: 'var(--muted)' }}>
            لا توجد طلبات مسجلة في هذا الجهاز أو الحساب حتى الآن.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>رقم الطلب</th>
                  <th>الخدمة / المنتجات</th>
                  <th>المبلغ (ج.س)</th>
                  <th>حالة الدفع (بنكك)</th>
                  <th>حالة التنفيذ</th>
                  <th>التاريخ</th>
                  <th>إجراء</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((ord) => (
                  <tr key={ord.id}>
                    <td>
                      <code className="en tabular-nums">{ord.orderNumber}</code>
                    </td>
                    <td>
                      <b>{ord.itemsSummary}</b>
                      <div className="sub2">{ord.customerEmail}</div>
                    </td>
                    <td className="tabular-nums" style={{ fontWeight: 700 }}>
                      {formatSdg(ord.totalSdg)}
                    </td>
                    <td>
                      <span
                        className={`tag t-${PAYMENT_STATUS_LABELS[ord.paymentStatus]?.tone || 'amber'}`}
                      >
                        {PAYMENT_STATUS_LABELS[ord.paymentStatus]?.ar}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`tag t-${
                          FULFILLMENT_STATUS_LABELS[ord.fulfillmentStatus]?.tone || 'amber'
                        }`}
                      >
                        {FULFILLMENT_STATUS_LABELS[ord.fulfillmentStatus]?.ar}
                      </span>
                    </td>
                    <td className="tabular-nums" style={{ fontSize: '12px', color: 'var(--muted)' }}>
                      {new Date(ord.createdAt).toLocaleDateString('ar-EG')}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-ghost"
                        style={{ height: '34px', padding: '0 12px', fontSize: '12px' }}
                        onClick={() => setFoundOrder(ord)}
                      >
                        عرض التفاصيل
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Unified "تسجيل الدخول" Portal View
 * Combines:
 * 1. تسجيل الدخول وحسابي (Sign In, Register, Profile & Orders)
 * 2. المساعدة والدعم الفني (Quick Support Ticket, WhatsApp/Email, FAQ & Guides)
 * 3. لوحة الإدارة (Direct access to Store & Bankak Administration)
 */
export function AccountView({
  onNavigateToTrack,
  onOpenAdmin,
  onNavigate,
  onOpenCourse,
  onOpenCertificate,
  onSelectProduct,
}: {
  onNavigateToTrack: (orderNumber?: string) => void;
  onOpenAdmin?: () => void;
  onNavigate?: (route: ActiveRoute) => void;
  onOpenCourse?: (courseId: string) => void;
  onOpenCertificate?: (certNumber: string) => void;
  onSelectProduct?: (productId: string) => void;
}) {
  const {
    user,
    userProfile,
    authError,
    clearAuthError,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
    sendResetEmail,
    logout,
    saveUserProfile,
    deleteCustomerAccount,
    orders,
    products,
    settings,
    submitSupportTicket,
    courses,
    enrollments,
    certificates,
    myRewardCodes,
    setCouponCode,
    addToCart,
    setIsCartOpen,
    lessonNotes,
    bookmarkedLessonIds,
  } = useMarketplace();

  const [portalSection, setPortalSection] = useState<'learning' | 'rewards' | 'auth' | 'support' | 'admin'>('learning');
  const [copiedRewardId, setCopiedRewardId] = useState<string | null>(null);
  const [authTab, setAuthTab] = useState<'login' | 'register' | 'reset'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Profile edit state
  const [editName, setEditName] = useState(userProfile?.displayName || '');
  const [editPhone, setEditPhone] = useState(userProfile?.phone || '');
  const [editDeliveryEmail, setEditDeliveryEmail] = useState(
    userProfile?.savedDeliveryEmail || ''
  );
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Support ticket state inside unified portal
  const [supEmail, setSupEmail] = useState(userProfile?.email || user?.email || '');
  const [supSubject, setSupSubject] = useState('');
  const [supMessage, setSupMessage] = useState('');
  const [supSent, setSupSent] = useState(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAuthError();
    setStatusMessage(null);
    setBusy(true);
    try {
      if (authTab === 'login') {
        await loginWithEmail(email, password);
      } else if (authTab === 'register') {
        await registerWithEmail(name, email, password, phone);
        setStatusMessage('تم إنشاء حسابك بنجاح وإرسال رسالة تأكيد لبريدك الإلكتروني.');
      } else {
        await sendResetEmail(email);
        setStatusMessage('تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني.');
      }
    } catch {
      // Error handled by context
    } finally {
      setBusy(false);
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatusMessage(null);
    try {
      await saveUserProfile({
        displayName: editName.trim() || userProfile?.displayName || 'عميل زولك',
        phone: editPhone.trim(),
        savedDeliveryEmail: editDeliveryEmail.trim(),
      });
      setStatusMessage('تم حفظ التعديلات في ملفك الشخصي بنجاح.');
    } catch {
      setStatusMessage('تم حفظ التعديلات محلياً.');
    } finally {
      setBusy(false);
    }
  };

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supEmail.trim() || !supSubject.trim() || !supMessage.trim()) return;
    setBusy(true);
    try {
      await submitSupportTicket({
        email: supEmail.trim(),
        subject: supSubject.trim(),
        message: supMessage.trim(),
      });
      setSupSent(true);
      setSupSubject('');
      setSupMessage('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="wrap" style={{ padding: '36px 24px 72px', maxWidth: '940px' }}>
      {/* Unified Portal Header & CEO 5-Section Switcher (طلباتي، اشتراكاتي، دوراتي، شهاداتي، الدعم) */}
      <div
        className="panel"
        style={{
          padding: '22px 24px',
          marginBottom: '20px',
          background: 'linear-gradient(135deg, #0b1426 0%, #0f2922 100%)',
          color: '#fff',
          border: 'none',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
          }}
        >
          <div>
            <span
              style={{
                display: 'inline-block',
                fontSize: '11.5px',
                fontWeight: 800,
                padding: '4px 10px',
                borderRadius: '999px',
                background: 'rgba(16, 185, 129, 0.2)',
                color: '#6ee7b7',
                marginBottom: '8px',
              }}
            >
              حسابي الموحد في زولك · تعلم واشترك بضغطة واحدة.
            </span>
            <h1 style={{ fontSize: '24px', fontWeight: 900, margin: 0 }}>
              طلباتي، اشتراكاتي، دوراتي، شهاداتي، والدعم
            </h1>
            <p style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.78)', marginTop: '4px' }}>
              تابع طلباتك واشتراكاتك الرقمية، أكمل دوراتك المجانية، واستخرج شهاداتك من مكان واحد.
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              gap: '8px',
              flexWrap: 'wrap',
              background: 'rgba(255,255,255,0.08)',
              padding: '6px',
              borderRadius: '14px',
            }}
          >
            <button
              type="button"
              onClick={() => setPortalSection('learning')}
              style={{
                height: '40px',
                padding: '0 14px',
                borderRadius: '10px',
                border: 'none',
                fontWeight: 800,
                fontSize: '13px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                background: portalSection === 'learning' ? '#10b981' : 'transparent',
                color: '#fff',
              }}
            >
              <span>دوراتي وشهاداتي ({enrollments.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setPortalSection('rewards')}
              style={{
                height: '40px',
                padding: '0 14px',
                borderRadius: '10px',
                border: 'none',
                fontWeight: 800,
                fontSize: '13px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                background: portalSection === 'rewards' ? '#10b981' : 'transparent',
                color: '#fff',
              }}
            >
              <Gift size={16} />
              <span>مكافآتي ({myRewardCodes.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setPortalSection('auth')}
              style={{
                height: '40px',
                padding: '0 16px',
                borderRadius: '10px',
                border: 'none',
                fontWeight: 800,
                fontSize: '13px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                background: portalSection === 'auth' ? '#10b981' : 'transparent',
                color: '#fff',
              }}
            >
              <UserIcon size={16} />
              <span>{user ? `طلباتي واشتراكاتي (${orders.length})` : 'تسجيل الدخول وطلباتي'}</span>
            </button>

            <button
              type="button"
              onClick={() => setPortalSection('support')}
              style={{
                height: '40px',
                padding: '0 16px',
                borderRadius: '10px',
                border: 'none',
                fontWeight: 800,
                fontSize: '13px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                background: portalSection === 'support' ? '#10b981' : 'transparent',
                color: '#fff',
              }}
            >
              <Headphones size={16} />
              <span>الدعم</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (onOpenAdmin) {
                  onOpenAdmin();
                } else {
                  setPortalSection('admin');
                }
              }}
              style={{
                height: '40px',
                padding: '0 16px',
                borderRadius: '10px',
                border: 'none',
                fontWeight: 800,
                fontSize: '13px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                background: portalSection === 'admin' ? '#10b981' : 'rgba(255,255,255,0.12)',
                color: '#fff',
              }}
            >
              <Settings size={16} />
              <span>الإدارة</span>
            </button>
          </div>
        </div>
      </div>

      {/* CEO 1-CLICK ACTION BAR: LATEST ORDER + CONTINUE LAST COURSE */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
          gap: '14px',
          marginBottom: '22px',
        }}
      >
        <div
          className="panel"
          style={{
            padding: '16px 18px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <div>
            <div style={{ fontSize: '11.5px', fontWeight: 800, color: 'var(--brand)' }}>
              آخر طلب / اشتراك رقمي
            </div>
            <div style={{ fontSize: '14.5px', fontWeight: 800, color: 'var(--ink)', marginTop: '2px' }}>
              {orders[0] ? `${orders[0].itemsSummary} (${orders[0].orderNumber})` : 'لا توجد طلبات حالية بعد'}
            </div>
          </div>
          <button
            type="button"
            className="btn-primary"
            style={{ height: '38px', padding: '0 14px', fontSize: '12.5px', flexShrink: 0 }}
            onClick={() => {
              if (orders[0]) {
                onNavigateToTrack(orders[0].orderNumber);
              } else if (onNavigate) {
                onNavigate('home');
              }
            }}
          >
            {orders[0] ? 'متابعة الطلب ←' : 'اطلب خدمتك الآن'}
          </button>
        </div>

        <div
          className="panel"
          style={{
            padding: '16px 18px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <div>
            <div style={{ fontSize: '11.5px', fontWeight: 800, color: 'var(--brand)' }}>
              آخر دورة مجانية في أكاديمية زولك
            </div>
            <div style={{ fontSize: '14.5px', fontWeight: 800, color: 'var(--ink)', marginTop: '2px' }}>
              {enrollments[0]
                ? courses.find((c) => c.id === enrollments[0].courseId)?.titleAr || 'متابعة دورتك الحالية'
                : courses[0]?.titleAr || 'ابدأ دورتك المجانية الأولى'}
            </div>
          </div>
          <button
            type="button"
            className="btn-primary"
            style={{ height: '38px', padding: '0 14px', fontSize: '12.5px', flexShrink: 0 }}
            onClick={() => {
              const targetCourseId = enrollments[0]?.courseId || courses[0]?.id;
              if (targetCourseId && onOpenCourse) {
                onOpenCourse(targetCourseId);
              } else if (onNavigate) {
                onNavigate('academy');
              }
            }}
          >
            {enrollments[0] ? 'متابعة التعلم ←' : 'ابدأ التعلم مجاناً'}
          </button>
        </div>
      </div>

      {/* SECTION 0: STUDENT LEARNING DASHBOARD (MY COURSES, CERTIFICATES, NOTES) */}
      {portalSection === 'learning' && (
        <div style={{ display: 'grid', gap: '20px', marginBottom: '24px' }}>
          {/* KPI Summary Row */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 160px), 1fr))',
              gap: '12px',
            }}
          >
            <div className="panel" style={{ padding: '16px' }}>
              <div style={{ fontSize: '12px', color: 'var(--muted)' }}>الدورات المسجل بها</div>
              <div style={{ fontSize: '24px', fontWeight: 900, color: 'var(--brand)', marginTop: '4px' }}>
                {enrollments.length}
              </div>
            </div>
            <div className="panel" style={{ padding: '16px' }}>
              <div style={{ fontSize: '12px', color: 'var(--muted)' }}>الشهادات المعتمدة الصادرة</div>
              <div style={{ fontSize: '24px', fontWeight: 900, color: '#C89D28', marginTop: '4px' }}>
                {certificates.filter((c) => !c.isRevoked).length}
              </div>
            </div>
            <div className="panel" style={{ padding: '16px' }}>
              <div style={{ fontSize: '12px', color: 'var(--muted)' }}>الدروس المحفوظة والملاحظات</div>
              <div style={{ fontSize: '24px', fontWeight: 900, color: 'var(--ink)', marginTop: '4px' }}>
                {bookmarkedLessonIds.length + Object.keys(lessonNotes).length}
              </div>
            </div>
            <div className="panel" style={{ padding: '16px' }}>
              <div style={{ fontSize: '12px', color: 'var(--muted)' }}>طلبات المتجر الرقمي</div>
              <div style={{ fontSize: '24px', fontWeight: 900, color: 'var(--ink)', marginTop: '4px' }}>
                {orders.length}
              </div>
            </div>
          </div>

          {/* Enrolled Courses List */}
          <div className="panel" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ fontSize: '17px', fontWeight: 800, margin: 0 }}>
                دوراتي التدريبية وتقدمي الدراسي
              </h3>
              {onNavigate && (
                <button
                  type="button"
                  className="btn-ghost"
                  style={{ height: '34px', padding: '0 12px', fontSize: '12px' }}
                  onClick={() => onNavigate('academy')}
                >
                  تصفح جميع الدورات
                </button>
              )}
            </div>

            {enrollments.length === 0 ? (
              <div style={{ padding: '24px', textAlign: 'center', color: 'var(--muted)' }}>
                <p style={{ fontWeight: 700 }}>لم تسجل في أي دورة تدريبية بعد.</p>
                <p style={{ fontSize: '12.5px', marginTop: '4px' }}>
                  ابدأ مجاناً في دورات الذكاء الاصطناعي، كانفا، والعمل الحر في أكاديمية زولك.
                </p>
                {onNavigate && (
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ marginTop: '12px', height: '38px' }}
                    onClick={() => onNavigate('academy')}
                  >
                    استكشف دورات أكاديمية زولك
                  </button>
                )}
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '12px' }}>
                {enrollments.map((enr) => {
                  const course = courses.find((c) => c.id === enr.courseId);
                  if (!course) return null;
                  return (
                    <div
                      key={enr.id}
                      style={{
                        padding: '14px 16px',
                        borderRadius: '14px',
                        background: 'var(--bg)',
                        border: '1px solid var(--line)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '12px',
                      }}
                    >
                      <div style={{ flex: 1, minWidth: '220px' }}>
                        <div style={{ fontWeight: 800, fontSize: '15px', color: 'var(--ink)' }}>
                          {course.titleAr}
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '4px' }}>
                          نسبة الإنجاز: <b>{enr.progressPercent}%</b> ({enr.completedLessonIds.length} من{' '}
                          {course.lessonsCount} دروس) ·{' '}
                          {enr.quizPassed
                            ? `اجتاز الاختبار النهائي (${enr.bestQuizScorePercent}%) ✓`
                            : 'الاختبار التقييمي قيد الانتظار'}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn-primary"
                        style={{ height: '38px', padding: '0 14px', fontSize: '12.5px' }}
                        onClick={() => onOpenCourse && onOpenCourse(course.id)}
                      >
                        متابعة التعلّم ←
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Certificates List */}
          <div className="panel" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '17px', fontWeight: 800, marginBottom: '12px' }}>
              شهاداتي المعتمدة من أكاديمية زولك ({certificates.length})
            </h3>
            {certificates.length === 0 ? (
              <p style={{ fontSize: '13px', color: 'var(--muted)' }}>
                تصدر شهادتك المعتمدة تلقائياً برقم مرجعي خاص بك فور إتمام 100% من دروس الدورة واجتياز الاختبار النهائي.
              </p>
            ) : (
              <div style={{ display: 'grid', gap: '10px' }}>
                {certificates.map((cert) => (
                  <div
                    key={cert.id}
                    style={{
                      padding: '14px',
                      borderRadius: '12px',
                      background: 'var(--bg)',
                      border: '1px solid var(--line)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '10px',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '14.5px' }}>{cert.courseTitleAr}</div>
                      <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '2px' }}>
                        رقم الشهادة: <code className="en">{cert.certificateNumber}</code> · النتيجة:{' '}
                        <b>{cert.finalScorePercent}%</b>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenCertificate && onOpenCertificate(cert.certificateNumber)}
                      className="btn-ghost"
                      style={{ height: '36px', padding: '0 14px', fontSize: '12px' }}
                    >
                      عرض وطباعة الشهادة
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECTION: MY REWARDS (مكافآتي — أكواد خصم إتمام الدورات 10%) */}
      {(portalSection === 'rewards' || portalSection === 'learning') && (
        <div className="panel" style={{ padding: '22px', marginBottom: '24px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '14px',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Gift size={20} style={{ color: '#0D7A5F' }} />
                <h3 style={{ fontSize: '18px', fontWeight: 900, margin: 0 }}>
                  مكافآتي — أكواد خصم إتمام الدورات (خصم 10%)
                </h3>
              </div>
              <p style={{ fontSize: '12.5px', color: 'var(--muted)', marginTop: '4px' }}>
                عند إتمام أي دورة مجانية في أكاديمية زولك تحصل تلقائياً على كود خصم 10% مرتبط بالخدمة الرقمية الخاصة بالدورة.
              </p>
            </div>
          </div>

          {myRewardCodes.length === 0 ? (
            <div
              style={{
                padding: '22px',
                borderRadius: '14px',
                background: 'var(--bg)',
                border: '1px dashed var(--line-2)',
                textAlign: 'center',
              }}
            >
              <div style={{ fontWeight: 800, fontSize: '14.5px', color: 'var(--ink)' }}>
                لا توجد أكواد مكافآت في حسابك بعد
              </div>
              <p style={{ fontSize: '12.5px', color: 'var(--muted)', marginTop: '4px' }}>
                سجّل مجاناً في أي دورة من دورات أكاديمية زولك، أكمل دروسها واجتز الاختبار النهائي ليصدر لك فوراً كود خصم 10% على الخدمة المرتبطة!
              </p>
              {onNavigate && (
                <button
                  type="button"
                  className="btn-primary"
                  style={{ marginTop: '12px', height: '38px' }}
                  onClick={() => onNavigate('academy')}
                >
                  ابدأ دورة مجانية الآن واكسب خصم 10%
                </button>
              )}
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '14px' }}>
              {myRewardCodes.map((rwd) => {
                const statusMeta = REWARD_STATUS_LABELS[rwd.status] || REWARD_STATUS_LABELS.available;
                const eligibleProducts = products.filter((p) =>
                  rwd.eligibleServiceIds.includes(p.id)
                );

                return (
                  <div
                    key={rwd.id}
                    style={{
                      padding: '16px 18px',
                      borderRadius: '16px',
                      background:
                        rwd.status === 'available'
                          ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(200, 157, 40, 0.08) 100%)'
                          : 'var(--bg)',
                      border:
                        rwd.status === 'available'
                          ? '1.5px solid #10b981'
                          : '1px solid var(--line)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        flexWrap: 'wrap',
                        gap: '12px',
                      }}
                    >
                      <div>
                        <span className={`tag t-${statusMeta.tone}`}>
                          {statusMeta.ar} · خصم {rwd.discountPercent}%
                        </span>
                        <h4 style={{ fontSize: '15.5px', fontWeight: 900, marginTop: '6px' }}>
                          مكافأة إتمام: {rwd.courseTitleAr}
                        </h4>
                        <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '2px' }}>
                          تاريخ الإصدار: {new Date(rwd.issuedAt).toLocaleDateString('ar-EG')}
                          {rwd.expiresAt &&
                            ` · صالح حتى: ${new Date(rwd.expiresAt).toLocaleDateString('ar-EG')}`}
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          background: 'var(--surface)',
                          padding: '8px 12px',
                          borderRadius: '12px',
                          border: '1px solid var(--line)',
                        }}
                      >
                        <code
                          className="en"
                          style={{ fontSize: '15px', fontWeight: 900, color: 'var(--brand)' }}
                        >
                          {rwd.code}
                        </code>
                        <button
                          type="button"
                          className="btn-ghost"
                          style={{ height: '32px', padding: '0 10px', fontSize: '11.5px' }}
                          onClick={() => {
                            navigator.clipboard?.writeText(rwd.code).catch(() => {});
                            setCopiedRewardId(rwd.id);
                            setTimeout(() => setCopiedRewardId(null), 1800);
                          }}
                        >
                          {copiedRewardId === rwd.id ? <Check size={14} /> : <Copy size={14} />}
                          <span>{copiedRewardId === rwd.id ? 'تم النسخ' : 'نسخ الكود'}</span>
                        </button>
                      </div>
                    </div>

                    {eligibleProducts.length > 0 && (
                      <div
                        style={{
                          marginTop: '12px',
                          paddingTop: '12px',
                          borderTop: '1px dashed var(--line)',
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 230px), 1fr))',
                          gap: '10px',
                        }}
                      >
                        {eligibleProducts.map((srv) => {
                          const breakdown = calculateServicePricing({
                            baseSdgPrice: srv.baseSdgPrice ?? srv.saleSdgPrice,
                            globalMarkupPercent: settings.serviceMarkupPercent ?? 15,
                            customMarkupPercent: srv.customMarkupPercent,
                            isMarkupExempt: srv.isMarkupExempt,
                            courseDiscountPercent: rwd.discountPercent,
                          });
                          return (
                            <div
                              key={srv.id}
                              style={{
                                padding: '10px 12px',
                                borderRadius: '12px',
                                background: 'var(--surface)',
                                border: '1px solid var(--line)',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: '10px',
                              }}
                            >
                              <div>
                                <div style={{ fontSize: '12.5px', fontWeight: 800, color: 'var(--ink)' }}>
                                  {srv.nameAr}
                                </div>
                                <div style={{ fontSize: '12px', marginTop: '2px' }} className="tabular-nums">
                                  <span
                                    style={{
                                      textDecoration: 'line-through',
                                      textDecorationThickness: '2px',
                                      color: '#dc2626',
                                      marginInlineEnd: '6px',
                                    }}
                                  >
                                    {formatSdg(breakdown.sellingSdgPrice)}
                                  </span>
                                  <b style={{ color: '#0D7A5F' }}>
                                    {formatSdg(breakdown.courseDiscountedSdgPrice)}
                                  </b>
                                </div>
                              </div>

                              {rwd.status === 'available' && (
                                <button
                                  type="button"
                                  className="btn-primary"
                                  style={{ height: '34px', padding: '0 12px', fontSize: '11.5px', flexShrink: 0 }}
                                  onClick={() => {
                                    setCouponCode(rwd.code);
                                    if (onSelectProduct) {
                                      onSelectProduct(srv.id);
                                    } else {
                                      addToCart(srv.id, 1);
                                      setIsCartOpen(true);
                                    }
                                  }}
                                >
                                  اطلب بخصم 10%
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SECTION 1: LOGIN & ACCOUNT */}
      {portalSection === 'auth' && (
        <>
          {!user ? (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
                gap: '22px',
                alignItems: 'start',
              }}
            >
              <div className="panel" style={{ padding: '28px' }}>
                <div style={{ marginBottom: '20px' }}>
                  <h2 style={{ fontSize: '21px', fontWeight: 800 }}>تسجيل الدخول إلى زولك</h2>
                  <p style={{ fontSize: '13.5px', color: 'var(--muted)', marginTop: '4px' }}>
                    سجّل دخولك لحفظ طلباتك، استلام الأكواد الرقمية، ومتابعة إشعارات بنكك من أي جهاز.
                  </p>
                </div>

                <button
                  type="button"
                  className="btn-primary"
                  style={{ width: '100%', justifyContent: 'center', marginBottom: '16px' }}
                  onClick={() => loginWithGoogle().catch(() => {})}
                >
                  <ShieldCheck size={18} />
                  <span>تسجيل الدخول السريع باستخدام Google</span>
                </button>

                <div
                  style={{
                    display: 'flex',
                    gap: '6px',
                    padding: '4px',
                    borderRadius: '12px',
                    background: 'var(--bg)',
                    border: '1px solid var(--line)',
                    marginBottom: '16px',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab('login');
                      clearAuthError();
                    }}
                    style={{
                      flex: 1,
                      height: '36px',
                      borderRadius: '9px',
                      border: 'none',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: 'pointer',
                      background: authTab === 'login' ? 'var(--surface)' : 'transparent',
                      color: authTab === 'login' ? 'var(--ink)' : 'var(--muted)',
                    }}
                  >
                    دخول بالبريد
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab('register');
                      clearAuthError();
                    }}
                    style={{
                      flex: 1,
                      height: '36px',
                      borderRadius: '9px',
                      border: 'none',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: 'pointer',
                      background: authTab === 'register' ? 'var(--surface)' : 'transparent',
                      color: authTab === 'register' ? 'var(--ink)' : 'var(--muted)',
                    }}
                  >
                    حساب جديد
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab('reset');
                      clearAuthError();
                    }}
                    style={{
                      flex: 1,
                      height: '36px',
                      borderRadius: '9px',
                      border: 'none',
                      fontWeight: 700,
                      fontSize: '13px',
                      cursor: 'pointer',
                      background: authTab === 'reset' ? 'var(--surface)' : 'transparent',
                      color: authTab === 'reset' ? 'var(--ink)' : 'var(--muted)',
                    }}
                  >
                    نسيت كلمة المرور
                  </button>
                </div>

                {authError && (
                  <div
                    className="note-warn"
                    style={{
                      marginBottom: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    }}
                  >
                    <AlertCircle size={16} />
                    <span>{authError}</span>
                  </div>
                )}

                {statusMessage && (
                  <div className="okbox" style={{ marginBottom: '12px' }}>
                    {statusMessage}
                  </div>
                )}

                <form onSubmit={handleAuthSubmit}>
                  {authTab === 'register' && (
                    <>
                      <label className="fl" htmlFor="auth-name">
                        الاسم الكامل *
                      </label>
                      <input
                        id="auth-name"
                        type="text"
                        required
                        className="fi"
                        placeholder="الاسم الكامل"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </>
                  )}

                  <label className="fl" htmlFor="auth-email">
                    البريد الإلكتروني *
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    dir="ltr"
                    className="fi"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />

                  {authTab !== 'reset' && (
                    <>
                      <label className="fl" htmlFor="auth-pass">
                        كلمة المرور *
                      </label>
                      <input
                        id="auth-pass"
                        type="password"
                        required
                        dir="ltr"
                        className="fi"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </>
                  )}

                  {authTab === 'register' && (
                    <>
                      <label className="fl" htmlFor="auth-phone">
                        رقم الهاتف / واتساب (اختياري)
                      </label>
                      <input
                        id="auth-phone"
                        type="tel"
                        dir="ltr"
                        className="fi"
                        placeholder="+249 91 234 5678"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </>
                  )}

                  <button
                    type="submit"
                    className="btn-ghost"
                    disabled={busy}
                    style={{ width: '100%', justifyContent: 'center', marginTop: '18px' }}
                  >
                    {authTab === 'login' && (
                      <>
                        <KeyRound size={16} />
                        <span style={{ marginInlineStart: '6px' }}>تسجيل الدخول بالبريد</span>
                      </>
                    )}
                    {authTab === 'register' && (
                      <>
                        <Mail size={16} />
                        <span style={{ marginInlineStart: '6px' }}>إنشاء حساب في زولك</span>
                      </>
                    )}
                    {authTab === 'reset' && <span>إرسال رابط استعادة كلمة المرور</span>}
                  </button>
                </form>
              </div>

              {/* Quick Cards for Support & Admin right next to Login */}
              <div style={{ display: 'grid', gap: '16px' }}>
                <div className="panel" style={{ padding: '22px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                    <div
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '11px',
                        background: 'var(--brand-wash)',
                        color: 'var(--brand)',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      <Headphones size={20} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: '16px', fontWeight: 800 }}>المساعدة والدعم الفني</h3>
                      <p style={{ fontSize: '12.5px', color: 'var(--muted)' }}>
                        إجابات فورية، أدلة الدفع ببنكك، وتذاكر الدعم
                      </p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '12px' }}>
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ height: '38px', fontSize: '12.5px', flex: 1, justifyContent: 'center' }}
                      onClick={() => setPortalSection('support')}
                    >
                      فتح مركز المساعدة
                    </button>
                    {onNavigate && (
                      <button
                        type="button"
                        className="btn-ghost"
                        style={{ height: '38px', fontSize: '12.5px', flex: 1, justifyContent: 'center' }}
                        onClick={() => onNavigate('faq')}
                      >
                        الأسئلة الشائعة
                      </button>
                    )}
                  </div>
                </div>

                <div className="panel" style={{ padding: '22px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                    <div
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '11px',
                        background: 'var(--amber-wash)',
                        color: 'var(--amber)',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      <Settings size={20} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: '16px', fontWeight: 800 }}>لوحة إدارة المتجر (Admin)</h3>
                      <p style={{ fontSize: '12.5px', color: 'var(--muted)' }}>
                        إضافة المنتجات، تعديل أسعار الجنيه، ومراجعة إشعارات بنكك
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ width: '100%', height: '40px', fontSize: '13px', justifyContent: 'center', marginTop: '8px' }}
                    onClick={() => {
                      if (onOpenAdmin) onOpenAdmin();
                    }}
                  >
                    <Settings size={15} />
                    <span>الدخول إلى لوحة الإدارة</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <div
                className="panel"
                style={{
                  padding: '24px',
                  marginBottom: '24px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '14px',
                }}
              >
                <div>
                  <span className="tag t-ok">حساب نشط في زولك</span>
                  <h2 style={{ fontSize: '22px', fontWeight: 800, marginTop: '6px' }}>
                    مرحباً، {userProfile?.displayName || user.displayName || 'عميل زولك'}
                  </h2>
                  <div style={{ fontSize: '13px', color: 'var(--muted)' }}>
                    {user.email} · معرف الحساب: <code className="en">{user.uid.slice(0, 12)}…</code>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {onOpenAdmin && (
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ height: '42px', padding: '0 14px', display: 'flex', alignItems: 'center', gap: '6px' }}
                      onClick={onOpenAdmin}
                    >
                      <Settings size={16} />
                      <span>لوحة الإدارة</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ height: '42px', padding: '0 16px', display: 'flex', alignItems: 'center', gap: '6px' }}
                    onClick={() => logout()}
                  >
                    <LogOut size={16} />
                    <span>تسجيل الخروج</span>
                  </button>
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
                  gap: '20px',
                }}
              >
                <form onSubmit={handleProfileSave} className="panel" style={{ padding: '22px' }}>
                  <h3 style={{ fontSize: '17px', fontWeight: 800, marginBottom: '12px' }}>
                    بيانات الملف الشخصي والتسليم
                  </h3>
                  {statusMessage && (
                    <div className="okbox" style={{ marginBottom: '12px' }}>
                      {statusMessage}
                    </div>
                  )}

                  <label className="fl" htmlFor="prof-name">
                    الاسم الكامل
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    className="fi"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                  />

                  <label className="fl" htmlFor="prof-delivery-email">
                    البريد الإلكتروني المفضل لتفعيل الاشتراكات
                  </label>
                  <input
                    id="prof-delivery-email"
                    type="email"
                    dir="ltr"
                    className="fi"
                    value={editDeliveryEmail}
                    onChange={(e) => setEditDeliveryEmail(e.target.value)}
                  />

                  <label className="fl" htmlFor="prof-phone">
                    رقم الهاتف / واتساب (اختياري)
                  </label>
                  <input
                    id="prof-phone"
                    type="tel"
                    dir="ltr"
                    className="fi"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                  />

                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={busy}
                    style={{ width: '100%', justifyContent: 'center', marginTop: '16px' }}
                  >
                    حفظ التغييرات
                  </button>

                  <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid var(--line)', display: 'grid', gap: '10px' }}>
                    <button
                      type="button"
                      className="btn-ghost"
                      style={{ height: '38px', fontSize: '12.5px', width: '100%', justifyContent: 'center' }}
                      onClick={() => {
                        const exportPayload = {
                          exportedAt: new Date().toISOString(),
                          platform: 'Zolak | زولك',
                          profile: userProfile || { email: user.email, uid: user.uid },
                          orders,
                          enrollments,
                          certificates,
                        };
                        const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
                          type: 'application/json;charset=utf-8',
                        });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `zolak-personal-data-${user.uid.slice(0, 8)}.json`;
                        a.click();
                        URL.revokeObjectURL(url);
                      }}
                    >
                      تصدير نسخة من بياناتي الشخصية (JSON)
                    </button>

                    {!confirmDelete ? (
                      <button
                        type="button"
                        className="lnk"
                        style={{
                          color: 'var(--red)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                        }}
                        onClick={() => setConfirmDelete(true)}
                      >
                        <Trash2 size={14} />
                        <span>حذف الحساب نهائياً</span>
                      </button>
                    ) : (
                      <div className="note-warn">
                        <div style={{ fontWeight: 700, marginBottom: '8px' }}>
                          هل أنت متأكد من رغبتك في حذف حسابك وبياناتك الشخصية نهائياً؟
                        </div>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            type="button"
                            className="btn-ghost"
                            style={{ height: '36px', fontSize: '12px', color: 'var(--red)' }}
                            onClick={() => deleteCustomerAccount()}
                          >
                            تأكيد الحذف النهائي
                          </button>
                          <button
                            type="button"
                            className="btn-ghost"
                            style={{ height: '36px', fontSize: '12px' }}
                            onClick={() => setConfirmDelete(false)}
                          >
                            إلغاء
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </form>

                <div className="panel" style={{ padding: '22px' }}>
                  <h3 style={{ fontSize: '17px', fontWeight: 800, marginBottom: '12px' }}>
                    آخر طلباتك ({orders.length})
                  </h3>
                  {orders.length === 0 ? (
                    <p style={{ fontSize: '13.5px', color: 'var(--muted)' }}>
                      لم تقم بإجراء أي طلبات بعد.
                    </p>
                  ) : (
                    <div style={{ display: 'grid', gap: '10px' }}>
                      {orders.slice(0, 5).map((o) => (
                        <div
                          key={o.id}
                          style={{
                            padding: '12px',
                            borderRadius: '12px',
                            background: 'var(--bg)',
                            border: '1px solid var(--line)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '8px',
                          }}
                        >
                          <div>
                            <code className="en">{o.orderNumber}</code>
                            <div style={{ fontSize: '13px', fontWeight: 700, marginTop: '4px' }}>
                              {o.itemsSummary}
                            </div>
                            <div
                              className="tabular-nums"
                              style={{ fontSize: '12px', color: 'var(--brand)', fontWeight: 700 }}
                            >
                              {formatSdg(o.totalSdg)}
                            </div>
                          </div>
                          <button
                            type="button"
                            className="btn-ghost"
                            style={{ height: '34px', padding: '0 10px', fontSize: '12px' }}
                            onClick={() => onNavigateToTrack(o.orderNumber)}
                          >
                            تفاصيل الطلب
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* SECTION 2: HELP & SUPPORT INSIDE UNIFIED PORTAL */}
      {portalSection === 'support' && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
            gap: '20px',
          }}
        >
          <div className="panel" style={{ padding: '24px' }}>
            <span className="tag t-ok">الدعم الفني، تأكيد الدفع، وعائلة زولك</span>
            <h2 style={{ fontSize: '20px', fontWeight: 800, marginTop: '8px' }}>
              مركز المساعدة وخدمة عملاء زولك
            </h2>
            <p style={{ fontSize: '13.5px', color: 'var(--muted)', marginTop: '6px', lineHeight: 1.7 }}>
              لتأمين اشتراكك بعد التحويل إلى حساب بنك الخرطوم (<b>1543736 — باسم: {settings.bankakBeneficiaryName || 'ياسر امير جابر البكرى'} — فرع سعد قشرة</b>)، أرسل لقطة شاشة التحويل عبر واتساب إلى الرقم <b>+249999009924</b>. يصل التسليم والتفعيل خلال <b>1 إلى 3 أيام</b>.
            </p>

            <div style={{ display: 'grid', gap: '10px', marginTop: '16px' }}>
              <div
                style={{
                  padding: '14px',
                  borderRadius: '12px',
                  background: 'rgba(16, 185, 129, 0.10)',
                  border: '1.5px solid #10b981',
                }}
              >
                <div style={{ fontSize: '12px', fontWeight: 800, color: '#065f46' }}>
                  واتساب تأكيد الدفع وإرسال لقطة الشاشة (حساب 1543736 — سعد قشرة)
                </div>
                <a
                  href="https://wa.me/249999009924"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="en tabular-nums"
                  dir="ltr"
                  style={{
                    display: 'inline-block',
                    fontWeight: 900,
                    fontSize: '18px',
                    color: '#0D7A5F',
                    marginTop: '4px',
                  }}
                >
                  +249999009924
                </a>
                <div style={{ fontSize: '11.5px', color: 'var(--ink-2)', marginTop: '2px' }}>
                  مدة التسليم والتفعيل: من 1 إلى 3 أيام
                </div>
              </div>

              <div
                style={{
                  padding: '14px',
                  borderRadius: '12px',
                  background: 'var(--bg)',
                  border: '1px solid var(--line)',
                }}
              >
                <div style={{ fontSize: '12px', color: 'var(--muted)' }}>عائلة ومجتمع زولك على واتساب</div>
                <a
                  href={settings.supportWhatsapp || 'https://chat.whatsapp.com/HBdtUH1kWAoLCm6tSMLpSB'}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-block',
                    fontWeight: 900,
                    fontSize: '14px',
                    color: '#0D7A5F',
                    marginTop: '4px',
                  }}
                >
                  انضم إلى عائلة زولك على واتساب ←
                </a>
              </div>

              <div
                style={{
                  padding: '12px 14px',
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
                    marginTop: '2px',
                    wordBreak: 'break-all',
                  }}
                >
                  {settings.supportEmail || 'zolakacademy@gmail.com'}
                </a>
              </div>
            </div>

            {onNavigate && (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '16px' }}>
                <button
                  type="button"
                  className="btn-ghost"
                  style={{ height: '38px', fontSize: '12.5px' }}
                  onClick={() => onNavigate('faq')}
                >
                  <HelpCircle size={15} />
                  <span>الأسئلة الشائعة</span>
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  style={{ height: '38px', fontSize: '12.5px' }}
                  onClick={() => onNavigate('guides')}
                >
                  <BookOpen size={15} />
                  <span>أدلة الشراء والتفعيل</span>
                </button>
              </div>
            )}
          </div>

          <form onSubmit={handleSupportSubmit} className="panel" style={{ padding: '24px' }}>
            <h3
              style={{
                fontSize: '17px',
                fontWeight: 800,
                marginBottom: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <MessageSquare size={18} style={{ color: 'var(--brand)' }} />
              <span>إرسال تذكرة دعم مباشر</span>
            </h3>

            {supSent && (
              <div
                className="okbox"
                style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <CheckCircle2 size={16} />
                <span>تم استلام رسالتك بنجاح! سيتواصل معك فريق زولك قريباً.</span>
              </div>
            )}

            <label className="fl" htmlFor="portal-sup-email">
              بريدك الإلكتروني *
            </label>
            <input
              id="portal-sup-email"
              type="email"
              required
              dir="ltr"
              className="fi"
              placeholder="you@example.com"
              value={supEmail}
              onChange={(e) => setSupEmail(e.target.value)}
            />

            <label className="fl" htmlFor="portal-sup-subject">
              موضوع الرسالة أو رقم الطلب *
            </label>
            <input
              id="portal-sup-subject"
              type="text"
              required
              className="fi"
              placeholder="مثال: استفسار عن تفعيل Gemini Pro أو طلب ZLK-..."
              value={supSubject}
              onChange={(e) => setSupSubject(e.target.value)}
            />

            <label className="fl" htmlFor="portal-sup-msg">
              تفاصيل الاستفسار *
            </label>
            <textarea
              id="portal-sup-msg"
              rows={4}
              required
              className="ft"
              placeholder="اكتب رسالتك هنا..."
              value={supMessage}
              onChange={(e) => setSupMessage(e.target.value)}
            />

            <button
              type="submit"
              className="btn-primary"
              disabled={busy}
              style={{ width: '100%', justifyContent: 'center', marginTop: '14px' }}
            >
              <Send size={16} />
              <span>{busy ? 'جاري الإرسال...' : 'إرسال تذكرة الدعم'}</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
