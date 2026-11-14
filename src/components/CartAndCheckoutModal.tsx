import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Award,
  Check,
  CheckCircle2,
  Copy,
  FileCheck2,
  Gift,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  calculateCartTotals,
  formatSdg,
  validateReceiptFile,
} from '../utils/pricing';
import { CartItem, Order } from '../types/marketplace';
import { ServiceBrandLogo } from './ProductCardAndSheet';

export function CartDrawer({
  onProceedToCheckout,
}: {
  onProceedToCheckout: () => void;
}) {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    cartTotals,
    updateCartQty,
    updateCartItemEmail,
    removeFromCart,
    couponCode,
    setCouponCode,
    myRewardCodes,
  } = useMarketplace();
  const [couponInput, setCouponInput] = useState(couponCode);

  useEffect(() => {
    setCouponInput(couponCode);
  }, [couponCode]);

  if (!isCartOpen) return null;

  // Check if user has an available course completion reward code for any item in the cart
  const availableRewardsForCart = myRewardCodes.filter(
    (r) =>
      r.status === 'available' &&
      cart.some((item) => r.eligibleServiceIds.includes(item.productId))
  );

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponCode(couponInput.trim().toUpperCase());
  };

  return (
    <div className="backdrop open" onClick={() => setIsCartOpen(false)}>
      <div
        className="sheet"
        style={{ maxWidth: '640px' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="سلة المشتريات"
      >
        <div className="sheet-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ShoppingBag size={20} style={{ color: 'var(--brand)' }} />
            <b style={{ fontSize: '16px' }}>
              سلة المشتريات ({cartTotals.totalQuantity})
            </b>
          </div>
          <button
            type="button"
            className="xbtn"
            onClick={() => setIsCartOpen(false)}
            aria-label="إغلاق"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sheet-body">
          {cartTotals.validItems.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '44px 16px' }}>
              <ShoppingBag
                size={44}
                style={{ color: 'var(--muted)', margin: '0 auto 12px', opacity: 0.5 }}
              />
              <h4 style={{ fontSize: '17px', fontWeight: 800, marginBottom: '6px' }}>
                سلة المشتريات فارغة حالياً
              </h4>
              <p style={{ fontSize: '13.5px', color: 'var(--muted)', marginBottom: '18px' }}>
                تصفح اشتراكات الذكاء الاصطناعي، التصميم، والإنتاجية وأضف ما تحتاجه بسهولة.
              </p>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setIsCartOpen(false)}
              >
                تصفح الخدمات والمنتجات
              </button>
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {cartTotals.validItems.map((item) => (
                  <div
                    key={item.product.id}
                    style={{
                      padding: '14px',
                      borderRadius: '14px',
                      border: '1px solid var(--line)',
                      background: 'var(--bg)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: '10px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                        <ServiceBrandLogo
                          brand={item.product.brand}
                          imageUrl={item.product.imageUrl}
                          size={38}
                        />
                        <div>
                          <span className="btag" style={{ marginBottom: '4px' }}>
                            {item.product.brand} · {item.product.duration}
                          </span>
                          <h5 style={{ fontSize: '15px', fontWeight: 800 }}>
                            {item.product.nameAr}
                          </h5>
                          <div
                            className="tabular-nums"
                            style={{
                              fontSize: '13.5px',
                              color: 'var(--brand)',
                              fontWeight: 700,
                              marginTop: '3px',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '8px',
                              flexWrap: 'wrap',
                            }}
                          >
                            {item.itemDiscountSdg > 0 ? (
                              <>
                                <span
                                  style={{
                                    color: '#dc2626',
                                    textDecoration: 'line-through',
                                    textDecorationThickness: '2px',
                                  }}
                                >
                                  {formatSdg(item.lineSubtotalSdg)}
                                </span>
                                <span style={{ color: '#0D7A5F', fontWeight: 900 }}>
                                  {formatSdg(item.finalLineTotalSdg)} (شامل خصم 10%)
                                </span>
                              </>
                            ) : (
                              <span>
                                {formatSdg(item.unitSdgPrice)} × {item.quantity} ={' '}
                                {formatSdg(item.lineSubtotalSdg)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ width: '32px', height: '32px' }}
                          onClick={() => updateCartQty(item.product.id, item.quantity - 1)}
                          aria-label="إنقاص الكمية"
                        >
                          -
                        </button>
                        <span
                          className="tabular-nums"
                          style={{ minWidth: '24px', textAlign: 'center', fontWeight: 800 }}
                        >
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ width: '32px', height: '32px' }}
                          onClick={() => updateCartQty(item.product.id, item.quantity + 1)}
                          aria-label="زيادة الكمية"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{
                            width: '32px',
                            height: '32px',
                            color: 'var(--red)',
                          }}
                          onClick={() => removeFromCart(item.product.id)}
                          aria-label="حذف المنتج"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    <div style={{ marginTop: '10px' }}>
                      <input
                        type="email"
                        dir="ltr"
                        className="fi"
                        style={{ height: '38px', fontSize: '12.5px' }}
                        placeholder="البريد الإلكتروني المراد التفعيل عليه لهذا المنتج (اختياري)"
                        value={item.activationEmail}
                        onChange={(e) => updateCartItemEmail(item.product.id, e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Eligible Course Reward Quick-Apply Banner */}
              {availableRewardsForCart.length > 0 && !cartTotals.appliedRewardCode && (
                <div
                  style={{
                    marginTop: '14px',
                    padding: '12px 14px',
                    borderRadius: '12px',
                    background: 'rgba(16, 185, 129, 0.12)',
                    border: '1.5px solid #10b981',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ fontSize: '12.5px', fontWeight: 800, color: '#065f46' }}>
                    <Gift size={15} style={{ display: 'inline', marginInlineEnd: '6px' }} />
                    لديك كود مكافأة إتمام دورة متاح ({availableRewardsForCart[0].code}) يمنحك خصم{' '}
                    {availableRewardsForCart[0].discountPercent}%!
                  </div>
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ height: '34px', padding: '0 12px', fontSize: '12px' }}
                    onClick={() => {
                      setCouponInput(availableRewardsForCart[0].code);
                      setCouponCode(availableRewardsForCart[0].code);
                    }}
                  >
                    تطبيق خصم 10% تلقائياً
                  </button>
                </div>
              )}

              {/* Coupon & Reward Code Form */}
              <form
                onSubmit={handleApplyCoupon}
                style={{
                  display: 'flex',
                  gap: '8px',
                  marginTop: '16px',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ position: 'relative', flex: '1 1 200px', minWidth: 0 }}>
                  <input
                    type="text"
                    dir="ltr"
                    className="fi"
                    placeholder="أدخل كود مكافأة الدورة (مثال: ZLK-RWD-...) أو كوبون خصم"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn-ghost" style={{ minHeight: '46px', padding: '10px 16px' }}>
                  <Tag size={16} />
                  <span>تطبيق الكود</span>
                </button>
              </form>

              {cartTotals.appliedCoupon && (
                <div
                  style={{
                    marginTop: '8px',
                    padding: '8px 12px',
                    borderRadius: '10px',
                    background: 'var(--ok-wash)',
                    color: 'var(--ok)',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span>
                    تم تطبيق الكود ({cartTotals.appliedCoupon}): {cartTotals.couponLabelAr} — خصم{' '}
                    {formatSdg(cartTotals.couponDiscountSdg)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setCouponCode('');
                      setCouponInput('');
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--red)',
                      cursor: 'pointer',
                      fontWeight: 800,
                      fontSize: '12px',
                    }}
                  >
                    إزالة
                  </button>
                </div>
              )}

              {cartTotals.rewardValidationErrorAr && (
                <div className="note-warn" style={{ marginTop: '8px', fontSize: '12.5px' }}>
                  {cartTotals.rewardValidationErrorAr}
                </div>
              )}

              {/* Totals Box */}
              <div
                style={{
                  marginTop: '16px',
                  padding: '16px',
                  borderRadius: '14px',
                  background: 'var(--bg)',
                  border: '1px solid var(--line)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '13.5px',
                    marginBottom: '6px',
                  }}
                >
                  <span style={{ color: 'var(--muted)' }}>سعر البيع قبل الخصم:</span>
                  <b
                    className="tabular-nums"
                    style={{
                      textDecoration: cartTotals.couponDiscountSdg > 0 ? 'line-through' : 'none',
                      color: cartTotals.couponDiscountSdg > 0 ? '#dc2626' : 'var(--ink)',
                    }}
                  >
                    {formatSdg(cartTotals.subtotalSdg)}
                  </b>
                </div>

                {cartTotals.couponDiscountSdg > 0 && (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '13.5px',
                      color: 'var(--ok)',
                      marginBottom: '6px',
                    }}
                  >
                    <span>خصم مكافأة إتمام الدورة / الكوبون (10%):</span>
                    <b className="tabular-nums">- {formatSdg(cartTotals.couponDiscountSdg)}</b>
                  </div>
                )}

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '17px',
                    fontWeight: 800,
                    paddingTop: '10px',
                    borderTop: '1px solid var(--line)',
                    marginTop: '6px',
                  }}
                >
                  <span>الإجمالي المطلوب دفعه (بنكك):</span>
                  <span className="tabular-nums" style={{ color: 'var(--brand)' }}>
                    {formatSdg(cartTotals.totalSdg)}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '18px' }}>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => {
                    setIsCartOpen(false);
                    onProceedToCheckout();
                  }}
                >
                  <ShieldCheck size={18} />
                  <span>المتابعة لإتمام الطلب والدفع عبر بنكك</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function CheckoutModal({
  isOpen,
  onClose,
  directCheckoutItem,
  onOrderCompleted,
}: {
  isOpen: boolean;
  onClose: () => void;
  directCheckoutItem: CartItem | null;
  onOrderCompleted: (order: Order) => void;
}) {
  const {
    user,
    userProfile,
    settings,
    products,
    cart,
    couponCode,
    setCouponCode,
    rewardCodes,
    myRewardCodes,
    createOrder,
    submitBankakReceipt,
  } = useMarketplace();

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');
  const [rewardInput, setRewardInput] = useState(couponCode);

  // Bankak fields
  const [bankakRef, setBankakRef] = useState('');
  const [bankakDate, setBankakDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [receiptFileName, setReceiptFileName] = useState('');
  const [receiptDataUrl, setReceiptDataUrl] = useState('');
  const [fileReading, setFileReading] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [copiedWhatsapp, setCopiedWhatsapp] = useState(false);

  const [step, setStep] = useState<'form' | 'done'>('form');
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState(() => `chk_${Date.now()}`);

  const paymentWhatsappNumber = '+249999009924';
  const zolakFamilyWhatsappUrl =
    settings.supportWhatsapp || 'https://chat.whatsapp.com/HBdtUH1kWAoLCm6tSMLpSB';

  useEffect(() => {
    if (isOpen) {
      setStep('form');
      setCompletedOrder(null);
      setErrorMsg(null);
      setFileError(null);
      setIdempotencyKey(`chk_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
      setCustomerName(userProfile?.displayName || user?.displayName || '');
      setCustomerEmail(
        directCheckoutItem?.activationEmail ||
          userProfile?.savedDeliveryEmail ||
          user?.email ||
          ''
      );
      setCustomerPhone(userProfile?.phone || '');
      setCustomerNotes(directCheckoutItem?.customerRequirementNote || '');
      setRewardInput(couponCode);
    }
  }, [isOpen, directCheckoutItem, userProfile, user, couponCode]);

  if (!isOpen) return null;

  const productsMap = new Map(products.map((p) => [p.id, p]));
  const itemsToCheckout = directCheckoutItem ? [directCheckoutItem] : cart;

  const currentStudentId = user?.uid || 'local_student';
  const activeTotals = calculateCartTotals(itemsToCheckout, productsMap, couponCode, {
    rewardCodes,
    currentUserId: currentStudentId,
    allowDiscountStacking: settings.allowDiscountStacking ?? false,
  });

  // Find any available reward code belonging to this student that matches the items in checkout
  const matchingAvailableReward = myRewardCodes.find(
    (r) =>
      r.status === 'available' &&
      itemsToCheckout.some((i) => r.eligibleServiceIds.includes(i.productId))
  );

  const handleCopyAccount = () => {
    navigator.clipboard?.writeText(settings.bankakAccountNumber || '1543736').catch(() => {});
    setCopiedAccount(true);
    setTimeout(() => setCopiedAccount(false), 1800);
  };

  const handleCopyWhatsapp = () => {
    navigator.clipboard?.writeText(paymentWhatsappNumber).catch(() => {});
    setCopiedWhatsapp(true);
    setTimeout(() => setCopiedWhatsapp(false), 1800);
  };

  const handleReceiptFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    setFileError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const validation = validateReceiptFile({
      name: file.name,
      type: file.type,
      size: file.size,
    });
    if (!validation.valid) {
      const msg = validation.errorAr || 'ملف غير صالح. يرجى اختيار صورة (JPG/PNG/WEBP) أو PDF بحجم أقل من 4MB.';
      setFileError(msg);
      setErrorMsg(msg);
      e.target.value = '';
      return;
    }

    setFileReading(true);
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      setReceiptFileName(file.name);
      setReceiptDataUrl(result);
      setFileReading(false);
    };
    reader.onerror = () => {
      setFileReading(false);
      setFileError('تعذر قراءة الملف. يرجى المحاولة مرة أخرى.');
    };
    reader.readAsDataURL(file);
  };

  const handleApplyRewardOrCoupon = () => {
    setErrorMsg(null);
    setCouponCode(rewardInput.trim().toUpperCase());
  };

  const handleSubmitCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!customerName.trim() || !customerEmail.trim()) {
      setErrorMsg('يرجى إدخال الاسم الكامل والبريد الإلكتروني لاستلام بيانات التفعيل.');
      return;
    }
    if (!bankakRef.trim() || bankakRef.trim().length < 4) {
      setErrorMsg('يرجى إدخال رقم عملية تحويل بنكك المرجعي (Transaction Reference).');
      return;
    }
    if (!receiptDataUrl) {
      setErrorMsg('يرجى إرفاق صورة إشعار تحويل بنكك (لقطة شاشة أو ملف PDF) لتأكيد الطلب.');
      return;
    }

    if (couponCode.trim() && activeTotals.rewardValidationErrorAr) {
      setErrorMsg(activeTotals.rewardValidationErrorAr);
      return;
    }

    setSubmitting(true);
    try {
      const created = await createOrder({
        customerName,
        customerEmail,
        customerPhone,
        customerNotes,
        idempotencyKey,
        overrideItems: directCheckoutItem ? [directCheckoutItem] : undefined,
      });

      const updatedWithReceipt = await submitBankakReceipt({
        orderId: created.id,
        bankakTransactionRef: bankakRef,
        bankakPaymentDate: bankakDate,
        receiptFileName,
        receiptDataUrl,
        customerNotes,
      });

      setCompletedOrder(updatedWithReceipt);
      setStep('done');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'حدث خطأ أثناء إرسال الطلب.');
    } finally {
      setSubmitting(false);
    }
  };

  const itemsTitleSummary = activeTotals.validItems
    .map((vi) => `${vi.product.nameAr} (${vi.product.duration})`)
    .join(' + ');

  const whatsappPreFilledHref = `https://wa.me/249999009924?text=${encodeURIComponent(
    completedOrder
      ? `السلام عليكم فريق زولك، قمت بتحويل مبلغ ${formatSdg(completedOrder.totalSdg)} عبر بنكك إلى الحساب ${settings.bankakAccountNumber} (فرع سعد قشرة) لطلب الاشتراك: ${completedOrder.itemsSummary}.\nرقم الطلب: ${completedOrder.orderNumber}\nرقم العملية المرجعي: ${completedOrder.bankakTransactionRef}\nالبريد الإلكتروني للتفعيل: ${completedOrder.customerEmail}\nمرفق لكم لقطة شاشة التحويل لتأمين وتفعيل الاشتراك.`
      : `السلام عليكم فريق زولك، أود إرسال لقطة شاشة تحويل بنكك (حساب ${settings.bankakAccountNumber} — فرع سعد قشرة) بمبلغ ${formatSdg(activeTotals.totalSdg)} لتأمين اشتراكي في: ${itemsTitleSummary}.`
  )}`;

  return (
    <div className="backdrop open" onClick={onClose}>
      <div
        className="sheet"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="إتمام الطلب والدفع عبر بنكك"
      >
        <div className="sheet-head">
          <div>
            <b style={{ fontSize: '16px' }}>
              {step === 'done'
                ? 'تم استلام طلبك وإشعار بنكك بنجاح'
                : 'إتمام الطلب والدفع عبر بنكك (Bankak)'}
            </b>
          </div>
          <button type="button" className="xbtn" onClick={onClose} aria-label="إغلاق">
            <X size={18} />
          </button>
        </div>

        {step === 'done' && completedOrder ? (
          <div className="sheet-body">
            <div className="okbox">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <CheckCircle2 size={22} />
                <b style={{ fontSize: '16px' }}>
                  شكراً لك يا {completedOrder.customerName}! تم تسجيل طلبك بنجاح.
                </b>
              </div>
              <p style={{ marginTop: '6px', fontSize: '13.5px', lineHeight: 1.65 }}>
                لتأمين اشتراكك فوراً، يرجى إرسال لقطة شاشة التحويل (Screenshot) عبر واتساب إلى الرقم{' '}
                <b className="en" dir="ltr">
                  {paymentWhatsappNumber}
                </b>
                . يصل تسليم وتفعيل الاشتراك خلال <b>1 إلى 3 أيام</b>.
              </p>
              <div className="ord-num en tabular-nums">{completedOrder.orderNumber}</div>
            </div>

            {/* Step 1 after order: Send Screenshot to WhatsApp +249999009924 */}
            <div
              style={{
                marginTop: '14px',
                padding: '16px',
                borderRadius: '14px',
                background: 'rgba(16, 185, 129, 0.12)',
                border: '1.5px solid #10b981',
                display: 'grid',
                gap: '10px',
              }}
            >
              <div style={{ fontWeight: 900, fontSize: '14.5px', color: '#065f46' }}>
                الخطوة الأهم لتأمين اشتراكك: أرسل إشعار بنكك عبر واتساب
              </div>
              <div style={{ fontSize: '13px', color: 'var(--ink-2)', lineHeight: 1.6 }}>
                أرسل صورة إشعار التحويل مع رقم الطلب (<code className="en">{completedOrder.orderNumber}</code>) إلى رقم تأكيد الدفع على واتساب:{' '}
                <strong className="en" dir="ltr" style={{ color: '#0D7A5F', fontSize: '14.5px' }}>
                  {paymentWhatsappNumber}
                </strong>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <a
                  href={whatsappPreFilledHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                  style={{
                    flex: 1,
                    minWidth: 'min(100%, 210px)',
                    justifyContent: 'center',
                    textDecoration: 'none',
                    background: '#0D7A5F',
                    padding: '10px 16px',
                  }}
                >
                  <span>إرسال إشعار الدفع لواتساب ({paymentWhatsappNumber})</span>
                </a>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={handleCopyWhatsapp}
                  style={{ minHeight: '44px' }}
                >
                  {copiedWhatsapp ? <Check size={15} /> : <Copy size={15} />}
                  <span style={{ marginInlineStart: '6px' }}>
                    {copiedWhatsapp ? 'تم نسخ الرقم!' : 'نسخ الرقم'}
                  </span>
                </button>
              </div>
            </div>

            {/* Step 2 after order: Join Zolak Family on WhatsApp */}
            <div
              style={{
                marginTop: '12px',
                padding: '16px',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, #0b1426 0%, #0f2922 100%)',
                color: '#fff',
                border: '1px solid rgba(16, 185, 129, 0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ flex: 1, minWidth: 'min(100%, 200px)' }}>
                <span
                  style={{
                    display: 'inline-block',
                    padding: '2px 10px',
                    borderRadius: '999px',
                    background: 'rgba(16, 185, 129, 0.25)',
                    color: '#6ee7b7',
                    fontSize: '11.5px',
                    fontWeight: 800,
                    marginBottom: '4px',
                  }}
                >
                  مجتمع وعائلة زولك 🎉
                </span>
                <div style={{ fontWeight: 900, fontSize: '15px' }}>
                  انضم الآن إلى عائلة زولك على واتساب!
                </div>
                <p style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.82)', margin: '4px 0 0 0', lineHeight: 1.55 }}>
                  تابع العروض الحصرية، الدورات المجانية الجديدة، وتحديثات الاشتراكات مع عائلة زولك.
                </p>
              </div>
              <a
                href={zolakFamilyWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
                style={{
                  background: '#10b981',
                  color: '#04141a',
                  fontWeight: 900,
                  textDecoration: 'none',
                  justifyContent: 'center',
                  width: '100%',
                  maxWidth: '240px',
                }}
              >
                <span>انضم لعائلة زولك على واتساب ←</span>
              </a>
            </div>

            <div className="kv" style={{ marginTop: '16px' }}>
              <div className="cell">
                <div className="k">المنتجات المطلوبة</div>
                <div className="v">{completedOrder.itemsSummary}</div>
              </div>
              <div className="cell">
                <div className="k">تفاصيل السعر والخصم</div>
                <div className="v tabular-nums">
                  {completedOrder.discountSdg > 0 ? (
                    <>
                      <span
                        style={{
                          textDecoration: 'line-through',
                          color: '#dc2626',
                          marginInlineEnd: '6px',
                        }}
                      >
                        {formatSdg(completedOrder.subtotalSdg)}
                      </span>
                      <b style={{ color: '#0D7A5F' }}>{formatSdg(completedOrder.totalSdg)}</b>
                      <div style={{ fontSize: '11.5px', color: 'var(--ok)', marginTop: '2px' }}>
                        تم توفير {formatSdg(completedOrder.discountSdg)} بكود (
                        {completedOrder.rewardCode || completedOrder.couponCode})
                      </div>
                    </>
                  ) : (
                    <b>{formatSdg(completedOrder.totalSdg)}</b>
                  )}
                </div>
              </div>
              <div className="cell">
                <div className="k">رقم عملية بنكك والمستفيد والفرع</div>
                <div className="v">
                  <span className="en">{completedOrder.bankakTransactionRef}</span> · حساب{' '}
                  <span className="en">1543736</span> (باسم: {settings.bankakBeneficiaryName || 'ياسر امير جابر البكرى'} — فرع سعد قشرة)
                </div>
              </div>
              <div className="cell">
                <div className="k">موعد التسليم والتفعيل</div>
                <div className="v" style={{ color: 'var(--brand)', fontWeight: 900 }}>
                  خلال 1 إلى 3 أيام
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '20px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-primary"
                style={{ flex: 1, minWidth: 'min(100%, 200px)', padding: '10px 16px', justifyContent: 'center' }}
                onClick={() => {
                  onOrderCompleted(completedOrder);
                  onClose();
                }}
              >
                متابعة حالة الطلب في صفحة طلباتي
              </button>
              <button type="button" className="btn-ghost" onClick={onClose}>
                العودة للمتجر
              </button>
            </div>
          </div>
        ) : (
          <form className="sheet-body" onSubmit={handleSubmitCheckout}>
            {/* Visual 3-Step Checkout Progress Bar */}
            <div
              className="checkout-steps-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))',
                gap: '8px',
                marginBottom: '16px',
              }}
            >
              {[
                { num: '1', label: 'مراجعة السعر والخصم', active: true },
                { num: '2', label: 'تحويل لبنك الخرطوم (1543736)', active: true },
                { num: '3', label: 'إرفاق الإشعار وتأمين الاشتراك', active: Boolean(receiptDataUrl) },
              ].map((s) => (
                <div
                  key={s.num}
                  style={{
                    padding: '10px',
                    borderRadius: '12px',
                    background: s.active ? 'var(--brand-wash)' : 'var(--bg)',
                    border: `1px solid ${s.active ? 'var(--brand)' : 'var(--line)'}`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <span
                    style={{
                      width: '22px',
                      height: '22px',
                      borderRadius: '50%',
                      background: s.active ? 'var(--brand)' : 'var(--muted)',
                      color: '#fff',
                      fontSize: '11.5px',
                      fontWeight: 800,
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {s.num}
                  </span>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink)' }}>
                    {s.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Order Summary & Pricing Breakdown Banner */}
            <div
              style={{
                padding: '16px',
                borderRadius: '14px',
                background: 'var(--bg)',
                border: '1px solid var(--line)',
                marginBottom: '16px',
              }}
            >
              <div style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '6px' }}>
                ملخص الخدمات المطلوبة والتسعير:
              </div>
              {activeTotals.validItems.map((vi) => (
                <div
                  key={vi.product.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '6px',
                    fontSize: '13.5px',
                    fontWeight: 700,
                    padding: '6px 0',
                    borderBottom: '1px dashed var(--line)',
                  }}
                >
                  <span>
                    {vi.product.nameAr} ({vi.product.duration}) × {vi.quantity}
                  </span>
                  <span className="tabular-nums">
                    {vi.itemDiscountSdg > 0 ? (
                      <>
                        <span
                          style={{
                            textDecoration: 'line-through',
                            textDecorationThickness: '2px',
                            color: '#dc2626',
                            marginInlineEnd: '8px',
                            fontSize: '12.5px',
                          }}
                        >
                          {formatSdg(vi.lineSubtotalSdg)}
                        </span>
                        <b style={{ color: '#0D7A5F' }}>{formatSdg(vi.finalLineTotalSdg)}</b>
                      </>
                    ) : (
                      formatSdg(vi.lineSubtotalSdg)
                    )}
                  </span>
                </div>
              ))}

              {/* Course Completion Reward Code Section inside Checkout */}
              <div style={{ marginTop: '12px', paddingTop: '10px' }}>
                {matchingAvailableReward && !activeTotals.appliedRewardCode && (
                  <div
                    style={{
                      padding: '10px 12px',
                      borderRadius: '10px',
                      background: 'rgba(16, 185, 129, 0.12)',
                      border: '1px solid #10b981',
                      marginBottom: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ fontSize: '12px', fontWeight: 800, color: '#065f46' }}>
                      <Gift size={14} style={{ display: 'inline', marginInlineEnd: '5px' }} />
                      أكملت دورة «{matchingAvailableReward.courseTitleAr}»! كود مكافأتك جاهز (
                      <code className="en">{matchingAvailableReward.code}</code>) لخصم{' '}
                      {matchingAvailableReward.discountPercent}%.
                    </div>
                    <button
                      type="button"
                      className="btn-primary"
                      style={{ height: '36px', padding: '0 12px', fontSize: '12px' }}
                      onClick={() => {
                        setRewardInput(matchingAvailableReward.code);
                        setCouponCode(matchingAvailableReward.code);
                      }}
                    >
                      تطبيق خصم 10% الآن
                    </button>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <input
                    type="text"
                    dir="ltr"
                    className="fi"
                    style={{ flex: '1 1 170px', minWidth: 0, height: '44px', fontSize: '14px' }}
                    placeholder="كود خصم الدورة (ZLK-RWD-...)"
                    value={rewardInput}
                    onChange={(e) => setRewardInput(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn-ghost"
                    style={{ minHeight: '44px', padding: '8px 14px', fontSize: '13px', flexShrink: 0 }}
                    onClick={handleApplyRewardOrCoupon}
                  >
                    <Tag size={14} />
                    <span>تطبيق الكود</span>
                  </button>
                </div>

                {activeTotals.appliedCoupon && (
                  <div
                    style={{
                      marginTop: '8px',
                      padding: '8px 12px',
                      borderRadius: '10px',
                      background: 'var(--ok-wash)',
                      color: 'var(--ok)',
                      fontSize: '12px',
                      fontWeight: 800,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '6px',
                    }}
                  >
                    <span>
                      ✓ {activeTotals.couponLabelAr} — خصم {formatSdg(activeTotals.couponDiscountSdg)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setCouponCode('');
                        setRewardInput('');
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--red)',
                        cursor: 'pointer',
                        fontWeight: 800,
                        fontSize: '11.5px',
                      }}
                    >
                      إلغاء الكود
                    </button>
                  </div>
                )}

                {activeTotals.rewardValidationErrorAr && (
                  <div className="note-warn" style={{ marginTop: '8px', fontSize: '12px' }}>
                    {activeTotals.rewardValidationErrorAr}
                  </div>
                )}
              </div>

              {/* Explicit Original Selling Price, Discount, and Final Amount */}
              <div
                style={{
                  marginTop: '12px',
                  paddingTop: '10px',
                  borderTop: '1px solid var(--line)',
                  display: 'grid',
                  gap: '4px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', flexWrap: 'wrap', gap: '4px' }}>
                  <span style={{ color: 'var(--muted)' }}>سعر الخدمة قبل الخصم:</span>
                  <span
                    className="tabular-nums"
                    style={{
                      fontWeight: 700,
                      textDecoration: activeTotals.couponDiscountSdg > 0 ? 'line-through' : 'none',
                      textDecorationThickness: '2px',
                      color: activeTotals.couponDiscountSdg > 0 ? '#dc2626' : 'var(--ink)',
                    }}
                  >
                    {formatSdg(activeTotals.subtotalSdg)}
                  </span>
                </div>

                {activeTotals.couponDiscountSdg > 0 && (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '13px',
                      color: 'var(--ok)',
                      fontWeight: 800,
                      flexWrap: 'wrap',
                      gap: '4px',
                    }}
                  >
                    <span>قيمة خصم إتمام الدورة (10%):</span>
                    <span className="tabular-nums">- {formatSdg(activeTotals.couponDiscountSdg)}</span>
                  </div>
                )}

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '6px',
                    marginTop: '6px',
                    paddingTop: '8px',
                    borderTop: '1px dashed var(--line)',
                    fontWeight: 900,
                    fontSize: '16px',
                  }}
                >
                  <span>المبلغ النهائي المطلوب تحويله:</span>
                  <span className="tabular-nums" style={{ color: 'var(--brand)', fontSize: '19px' }}>
                    {formatSdg(activeTotals.totalSdg)}
                  </span>
                </div>
              </div>
            </div>

            {/* Bankak Transfer Box — Bank of Khartoum 1543736 (فرع سعد قشرة) + WhatsApp +249999009924 + 1-3 Days Delivery */}
            <div className="bankak-box">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '8px',
                }}
              >
                <b>بيانات التحويل عبر تطبيق بنكك (Bankak — بنك الخرطوم)</b>
                <span className="tag t-ok">التسليم والتفعيل: من 1 إلى 3 أيام</span>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))',
                  gap: '10px',
                  marginTop: '10px',
                  padding: '12px',
                  borderRadius: '12px',
                  background: 'rgba(255, 255, 255, 0.65)',
                  border: '1px solid rgba(13, 122, 95, 0.22)',
                }}
              >
                <div>
                  <div style={{ fontSize: '11.5px', fontWeight: 800, opacity: 0.85 }}>
                    رقم حساب بنك الخرطوم (بنكك):
                  </div>
                  <div className="acct tabular-nums" style={{ margin: '2px 0' }}>
                    {settings.bankakAccountNumber || '1543736'}
                  </div>
                  <div style={{ fontSize: '12.5px', fontWeight: 800 }}>
                    الفرع: فرع سعد قشرة — بنك الخرطوم
                  </div>
                  <div style={{ fontSize: '12.5px', fontWeight: 900, color: '#065f46', marginTop: '3px' }}>
                    اسم المستفيد: {settings.bankakBeneficiaryName || 'ياسر امير جابر البكرى'}
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '6px',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '11.5px', fontWeight: 800, opacity: 0.85 }}>
                      أرسل لقطة شاشة التحويل عبر واتساب لتأمين اشتراكك:
                    </div>
                    <div
                      className="en tabular-nums"
                      dir="ltr"
                      style={{
                        fontSize: '18px',
                        fontWeight: 900,
                        color: '#065f46',
                        marginTop: '2px',
                      }}
                    >
                      {paymentWhatsappNumber}
                    </div>
                    <div style={{ fontSize: '11.5px', fontWeight: 800, color: '#065f46' }}>
                      مدة التسليم والتفعيل: من 1 إلى 3 أيام
                    </div>
                  </div>
                </div>
              </div>

              <p style={{ fontSize: '12.5px', marginTop: '10px', lineHeight: 1.65 }}>
                {settings.bankakInstructionsAr}
              </p>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '10px' }}>
                <button
                  type="button"
                  className="copy"
                  style={{ marginTop: 0, minHeight: '42px' }}
                  onClick={handleCopyAccount}
                >
                  {copiedAccount ? <Check size={15} /> : <Copy size={15} />}
                  <span style={{ marginInlineStart: '6px' }}>
                    {copiedAccount
                      ? 'تم نسخ رقم الحساب (1543736)!'
                      : 'نسخ رقم الحساب (1543736)'}
                  </span>
                </button>

                <a
                  href={whatsappPreFilledHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="copy"
                  style={{
                    marginTop: 0,
                    minHeight: '42px',
                    textDecoration: 'none',
                    background: '#0D7A5F',
                    color: '#fff',
                    borderColor: '#0D7A5F',
                  }}
                >
                  <span>إرسال الإشعار لواتساب ({paymentWhatsappNumber})</span>
                </a>

                <a
                  href={zolakFamilyWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="copy"
                  style={{
                    marginTop: 0,
                    minHeight: '42px',
                    textDecoration: 'none',
                    background: 'var(--surface)',
                    color: '#0D7A5F',
                    borderColor: '#10b981',
                  }}
                >
                  <span>انضم لعائلة زولك على واتساب</span>
                </a>
              </div>
            </div>

            {errorMsg && (
              <div className="note-warn" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertCircle size={18} style={{ flexShrink: 0 }} />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Customer Details */}
            <h4 className="sub-h">1. بيانات العميل واستلام الخدمة</h4>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
                gap: '12px',
              }}
            >
              <div>
                <label className="fl" htmlFor="chk-name" style={{ marginTop: 0 }}>
                  الاسم الكامل *
                </label>
                <input
                  id="chk-name"
                  type="text"
                  required
                  className="fi"
                  placeholder="مثال: محمد أحمد علي"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>

              <div>
                <label className="fl" htmlFor="chk-phone" style={{ marginTop: 0 }}>
                  رقم الهاتف / واتساب السودان
                </label>
                <input
                  id="chk-phone"
                  type="tel"
                  dir="ltr"
                  className="fi"
                  placeholder="+249 91 234 5678"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
              </div>
            </div>

            <label className="fl" htmlFor="chk-email">
              البريد الإلكتروني لاستلام الكود أو تفعيل الاشتراك *
            </label>
            <input
              id="chk-email"
              type="email"
              required
              dir="ltr"
              className="fi"
              placeholder="name@gmail.com"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
            />

            {/* Bankak Receipt Proof */}
            <h4 className="sub-h">2. بيانات إشعار تحويل بنكك (فرع سعد قشرة — 1543736)</h4>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
                gap: '12px',
              }}
            >
              <div>
                <label className="fl" htmlFor="chk-ref" style={{ marginTop: 0 }}>
                  رقم العملية المرجعي في بنكك (Transaction ID) *
                </label>
                <input
                  id="chk-ref"
                  type="text"
                  required
                  dir="ltr"
                  className="fi tabular-nums"
                  placeholder="مثال: 261021998877"
                  value={bankakRef}
                  onChange={(e) => setBankakRef(e.target.value)}
                />
              </div>

              <div>
                <label className="fl" htmlFor="chk-date" style={{ marginTop: 0 }}>
                  تاريخ التحويل *
                </label>
                <input
                  id="chk-date"
                  type="date"
                  required
                  dir="ltr"
                  className="fi"
                  value={bankakDate}
                  onChange={(e) => setBankakDate(e.target.value)}
                />
              </div>
            </div>

            <label className="fl" htmlFor="chk-file">
              إرفاق صورة إشعار بنكك (JPG, PNG, WEBP أو PDF — بحد أقصى 4MB) *
            </label>
            <label
              htmlFor="chk-file"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '10px',
                padding: '14px 16px',
                borderRadius: '12px',
                border: fileError
                  ? '1.5px dashed var(--red)'
                  : receiptDataUrl
                  ? '1.5px solid var(--ok)'
                  : '1.5px dashed var(--line-2)',
                background: fileError
                  ? 'var(--red-wash)'
                  : receiptDataUrl
                  ? 'var(--ok-wash)'
                  : 'var(--bg)',
                cursor: 'pointer',
                marginTop: '6px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, flex: 1 }}>
                {receiptDataUrl ? (
                  <FileCheck2 size={22} style={{ color: 'var(--ok)', flexShrink: 0 }} />
                ) : (
                  <Upload size={22} style={{ color: 'var(--brand)', flexShrink: 0 }} />
                )}
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 800, fontSize: '13.5px', wordBreak: 'break-word' }}>
                    {fileReading
                      ? 'جارٍ قراءة وتجهيز ملف الإشعار...'
                      : receiptFileName
                      ? `تم إرفاق الإشعار بنجاح: ${receiptFileName}`
                      : fileError
                      ? 'تعذر إرفاق الملف — اضغط لإعادة المحاولة'
                      : 'اضغط هنا لالتقاط صورة أو اختيار لقطة شاشة إشعار بنكك'}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '2px' }}>
                    تأكد من وضوح رقم العملية والمبلغ المحول ({formatSdg(activeTotals.totalSdg)}) إلى حساب 1543736
                  </div>
                </div>
              </div>
              <span className="tag t-brand" style={{ flexShrink: 0 }}>
                {fileReading ? 'جارٍ الرفع...' : receiptDataUrl ? 'تغيير الملف' : 'اختيار ملف'}
              </span>
              <input
                id="chk-file"
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.pdf"
                onChange={handleReceiptFileChange}
                style={{ display: 'none' }}
              />
            </label>

            {receiptDataUrl && receiptDataUrl.startsWith('data:image/') && (
              <div
                style={{
                  marginTop: '8px',
                  padding: '8px 12px',
                  borderRadius: '10px',
                  background: 'var(--surface)',
                  border: '1px solid var(--line)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                  <img
                    src={receiptDataUrl}
                    alt="معاينة إشعار بنكك"
                    style={{
                      width: '42px',
                      height: '42px',
                      objectFit: 'cover',
                      borderRadius: '8px',
                      border: '1px solid var(--line)',
                      flexShrink: 0,
                    }}
                  />
                  <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ok)' }}>
                    معاينة صورة الإشعار جاهزة للإرسال ✓
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setReceiptDataUrl('');
                    setReceiptFileName('');
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--red)',
                    fontSize: '12px',
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  حذف
                </button>
              </div>
            )}

            <label className="fl" htmlFor="chk-notes">
              ملاحظات إضافية (اختياري)
            </label>
            <textarea
              id="chk-notes"
              className="ft"
              placeholder="اكتب أي تفاصيل إضافية تخص الحساب المراد تفعيله..."
              value={customerNotes}
              onChange={(e) => setCustomerNotes(e.target.value)}
            />

            <div style={{ display: 'flex', gap: '10px', marginTop: '20px', flexWrap: 'wrap' }}>
              <button
                type="submit"
                className="btn-primary"
                disabled={submitting}
                style={{ flex: 1, minWidth: 'min(100%, 220px)', minHeight: '48px', padding: '10px 18px', justifyContent: 'center' }}
              >
                <ShieldCheck size={18} style={{ flexShrink: 0 }} />
                <span>
                  {submitting
                    ? 'جارٍ تسجيل الطلب ورفع إشعار بنكك...'
                    : `تأكيد الطلب وإرسال إشعار بنكك (${formatSdg(activeTotals.totalSdg)})`}
                </span>
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={onClose}
                style={{ minHeight: '48px', padding: '10px 18px' }}
              >
                إلغاء
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
