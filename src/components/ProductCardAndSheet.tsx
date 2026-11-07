import React, { useState } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  Clock,
  Gift,
  GraduationCap,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Tag,
  X,
  Zap,
} from 'lucide-react';
import { Product } from '../types/marketplace';
import {
  DELIVERY_STATUS_LABELS,
  calculateServicePricing,
  formatSdg,
} from '../utils/pricing';
import { useMarketplace } from '../context/MarketplaceContext';

const CAPCUT_LOGO_SVG_URI =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'><rect width='120' height='120' rx='26' fill='%23000000'/><path d='M26 34 C26 28,31 24,37 24 L56 24 L56 34 L38 34 L38 46 L94 76 L94 88 L76 88 L26 60 Z' fill='%23ffffff'/><path d='M26 86 C26 92,31 96,37 96 L56 96 L56 86 L38 86 L38 74 L94 44 L94 32 L76 32 L26 60 Z' fill='%23ffffff'/><rect x='23' y='26' width='22' height='18' rx='4' fill='none' stroke='%23ffffff' stroke-width='7'/><rect x='23' y='76' width='22' height='18' rx='4' fill='none' stroke='%23ffffff' stroke-width='7'/></svg>";

export function ServiceBrandLogo({
  brand,
  imageUrl,
  size = 38,
}: {
  brand: string;
  imageUrl?: string;
  size?: number;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const b = (brand || '').toLowerCase();

  let bg = '#ffffff';
  let border = 'rgba(15, 23, 42, 0.1)';

  if (b.includes('canva')) {
    bg = 'linear-gradient(135deg, #00C4CC 0%, #7D2AE8 100%)';
    border = 'transparent';
  } else if (b.includes('capcut')) {
    bg = '#000000';
    border = 'rgba(15, 23, 42, 0.2)';
  }

  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: `${Math.round(size * 0.28)}px`,
        background: bg,
        border: `1px solid ${border}`,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        flexShrink: 0,
        boxShadow: '0 4px 10px rgba(15, 23, 42, 0.08)',
        padding: b.includes('canva') || b.includes('capcut') ? '0' : '6px',
      }}
      title={brand}
    >
      {b.includes('capcut') ? (
        <img
          src={CAPCUT_LOGO_SVG_URI}
          alt="CapCut"
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      ) : imageUrl && !imgFailed && !b.includes('canva') ? (
        <img
          src={imageUrl}
          alt={brand}
          onError={() => setImgFailed(true)}
          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
        />
      ) : b.includes('google') || b.includes('gemini') ? (
        <svg
          role="img"
          aria-label="Google Gemini"
          viewBox="0 0 24 24"
          width={size * 0.65}
          height={size * 0.65}
          fill="none"
        >
          <path
            d="M12 2C12.5 7.5 16.5 11.5 22 12C16.5 12.5 12.5 16.5 12 22C11.5 16.5 7.5 12.5 2 12C7.5 11.5 11.5 7.5 12 2Z"
            fill="url(#gemini_grad)"
          />
          <defs>
            <linearGradient id="gemini_grad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
              <stop stopColor="#1A73E8" />
              <stop offset="0.5" stopColor="#9334E6" />
              <stop offset="1" stopColor="#E8710A" />
            </linearGradient>
          </defs>
        </svg>
      ) : b.includes('canva') ? (
        <span
          className="en"
          style={{
            color: '#fff',
            fontWeight: 900,
            fontSize: `${Math.max(10, Math.round(size * 0.3))}px`,
            letterSpacing: '-0.03em',
            fontStyle: 'italic',
          }}
        >
          Canva
        </span>
      ) : b.includes('microsoft') || b.includes('office') || b.includes('windows') ? (
        <svg
          role="img"
          aria-label="Microsoft"
          viewBox="0 0 24 24"
          width={size * 0.62}
          height={size * 0.62}
        >
          <rect x="2" y="2" width="9.2" height="9.2" fill="#F25022" />
          <rect x="12.8" y="2" width="9.2" height="9.2" fill="#7FBA00" />
          <rect x="2" y="12.8" width="9.2" height="9.2" fill="#00A4EF" />
          <rect x="12.8" y="12.8" width="9.2" height="9.2" fill="#FFB900" />
        </svg>
      ) : (
        <span
          className="en"
          style={{
            fontWeight: 800,
            fontSize: `${Math.round(size * 0.36)}px`,
            color: '#0D7A5F',
          }}
        >
          {(brand || 'Z').slice(0, 2).toUpperCase()}
        </span>
      )}
    </div>
  );
}

export function ProductCard({
  product,
  onSelect,
  onQuickBuy,
  onOpenConnectedCourse,
}: {
  product: Product;
  onSelect: (p: Product) => void;
  onQuickBuy?: (p: Product) => void;
  onOpenConnectedCourse?: (courseId: string) => void;
}) {
  const {
    addToCart,
    setIsCartOpen,
    settings,
    courses,
    getEligibleRewardForProduct,
    setCouponCode,
  } = useMarketplace();

  const effectivePrice =
    product.saleSdgPrice > 0 && product.saleSdgPrice < product.originalSdgPrice
      ? product.saleSdgPrice
      : product.saleSdgPrice || product.originalSdgPrice;
  const hasDiscount = product.originalSdgPrice > effectivePrice;
  const isOut = product.stockCount <= 0 || product.deliveryStatus === 'unavailable';

  const pricingBreakdown = calculateServicePricing({
    baseSdgPrice: product.baseSdgPrice ?? effectivePrice,
    globalMarkupPercent: settings.serviceMarkupPercent ?? 15,
    customMarkupPercent: product.customMarkupPercent,
    isMarkupExempt: product.isMarkupExempt,
    courseDiscountPercent: settings.courseCompletionDiscountPercent ?? 10,
  });

  const eligibleReward = getEligibleRewardForProduct(product.id);
  const connectedCourse = courses.find(
    (c) => c.isPublished && c.relatedServiceIds.includes(product.id)
  );

  const handleOneClickOrder = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOut) return;
    if (eligibleReward) {
      setCouponCode(eligibleReward.code);
    }
    if (onQuickBuy) {
      onQuickBuy(product);
      return;
    }
    addToCart(product.id, 1);
    setIsCartOpen(true);
  };

  return (
    <article
      className="card"
      onClick={() => onSelect(product)}
      style={{
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '20px',
        borderRadius: '18px',
        border: eligibleReward
          ? '2px solid #10b981'
          : product.isBestSeller
          ? '2px solid var(--brand)'
          : '1px solid var(--line)',
        background: 'var(--surface)',
        boxShadow: product.isBestSeller
          ? '0 10px 26px rgba(13, 122, 95, 0.09)'
          : '0 4px 14px rgba(15, 23, 42, 0.04)',
        transition: 'transform 0.16s ease, box-shadow 0.16s ease',
      }}
    >
      <div>
        {/* Top Row: Brand Logo + Simple Status Badge */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            marginBottom: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ServiceBrandLogo brand={product.brand} imageUrl={product.imageUrl} size={42} />
            <div>
              <div
                className="en"
                style={{ fontSize: '11.5px', fontWeight: 800, color: 'var(--muted)' }}
              >
                {product.brand}
              </div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--brand)' }}>
                {product.duration}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
            {product.isBestSeller ? (
              <span
                style={{
                  background: '#FEF3C7',
                  color: '#92400E',
                  fontSize: '11px',
                  fontWeight: 900,
                  padding: '4px 10px',
                  borderRadius: '999px',
                }}
              >
                الأكثر طلباً ⭐
              </span>
            ) : (
              <span
                style={{
                  background: 'var(--brand-wash)',
                  color: 'var(--brand-ink)',
                  fontSize: '11px',
                  fontWeight: 800,
                  padding: '4px 10px',
                  borderRadius: '999px',
                }}
              >
                تفعيل فوري ⚡
              </span>
            )}
          </div>
        </div>

        {/* Service Name */}
        <h4
          style={{
            fontSize: '17px',
            fontWeight: 900,
            color: 'var(--ink)',
            margin: '0 0 6px 0',
            lineHeight: 1.35,
          }}
        >
          {product.nameAr}
        </h4>

        {/* Short Value Description */}
        <p
          style={{
            fontSize: '13px',
            color: 'var(--muted)',
            lineHeight: 1.55,
            margin: '0 0 12px 0',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {product.shortDescription}
        </p>

        {/* Course Completion 10% Reward Banner */}
        <div
          onClick={(e) => {
            if (connectedCourse && onOpenConnectedCourse && !eligibleReward) {
              e.stopPropagation();
              onOpenConnectedCourse(connectedCourse.id);
            }
          }}
          style={{
            padding: '10px 12px',
            borderRadius: '12px',
            background: eligibleReward
              ? 'rgba(16, 185, 129, 0.12)'
              : 'linear-gradient(135deg, rgba(13, 122, 95, 0.08) 0%, rgba(200, 157, 40, 0.10) 100%)',
            border: eligibleReward
              ? '1px solid rgba(16, 185, 129, 0.4)'
              : '1px dashed rgba(13, 122, 95, 0.35)',
            marginBottom: '12px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '6px',
              flexWrap: 'wrap',
            }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '11.5px',
                fontWeight: 900,
                color: eligibleReward ? '#065f46' : 'var(--brand-ink)',
              }}
            >
              <Gift size={14} />
              <span>
                {eligibleReward
                  ? `كود مكافأتك جاهز (${eligibleReward.code}) — خصم ${eligibleReward.discountPercent}%`
                  : `أكملت الدورة؟ استخدم كود الخصم واحصل على خصم ${pricingBreakdown.courseDiscountPercent}%`}
              </span>
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: '5px',
              fontSize: '12px',
            }}
          >
            <span style={{ color: 'var(--muted)', fontWeight: 700 }}>
              سعر المتعلم بعد إتمام الدورة:
            </span>
            <strong
              className="tabular-nums"
              style={{
                fontSize: '14px',
                fontWeight: 900,
                color: '#0D7A5F',
                background: 'rgba(16, 185, 129, 0.16)',
                padding: '2px 8px',
                borderRadius: '6px',
              }}
            >
              {formatSdg(pricingBreakdown.courseDiscountedSdgPrice)}
            </strong>
          </div>
        </div>
      </div>

      {/* Price + Single Obvious CTA: اطلب الآن */}
      <div
        style={{
          paddingTop: '12px',
          borderTop: '1px solid var(--line)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div>
          {hasDiscount && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px', flexWrap: 'wrap' }}>
              <span
                className="tabular-nums"
                style={{
                  fontSize: '13px',
                  fontWeight: 800,
                  color: '#dc2626',
                  textDecoration: 'line-through',
                  textDecorationThickness: '2px',
                  textDecorationColor: '#ef4444',
                }}
              >
                {formatSdg(product.originalSdgPrice)}
              </span>
              <span
                style={{
                  fontSize: '10.5px',
                  fontWeight: 900,
                  padding: '1px 6px',
                  borderRadius: '6px',
                  background: 'rgba(239, 68, 68, 0.12)',
                  color: '#dc2626',
                }}
              >
                وفر {product.discountPercentage}%
              </span>
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px', flexWrap: 'wrap' }}>
            <div
              className="tabular-nums"
              style={{
                fontSize: '20px',
                fontWeight: 900,
                color: eligibleReward ? 'var(--muted)' : 'var(--brand)',
                textDecoration: eligibleReward ? 'line-through' : 'none',
                textDecorationColor: '#ef4444',
                textDecorationThickness: eligibleReward ? '2px' : undefined,
              }}
            >
              {formatSdg(effectivePrice)}
            </div>
            {eligibleReward && (
              <div
                className="tabular-nums"
                style={{
                  fontSize: '20px',
                  fontWeight: 900,
                  color: '#0D7A5F',
                }}
              >
                {formatSdg(pricingBreakdown.courseDiscountedSdgPrice)}
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          className="btn-primary"
          disabled={isOut}
          onClick={handleOneClickOrder}
          style={{
            height: '44px',
            padding: '0 20px',
            borderRadius: '12px',
            fontWeight: 900,
            fontSize: '14px',
            flexShrink: 0,
          }}
        >
          <span>{isOut ? 'نفد المخزون' : eligibleReward ? 'اطلب بخصم 10%' : 'اطلب الآن'}</span>
        </button>
      </div>
    </article>
  );
}

export function ProductDetailModal({
  product,
  onClose,
  onDirectCheckout,
  onOpenConnectedCourse,
}: {
  product: Product | null;
  onClose: () => void;
  onDirectCheckout: (item: { productId: string; quantity: number; activationEmail: string; note: string }) => void;
  onOpenConnectedCourse?: (courseId: string) => void;
}) {
  const {
    addToCart,
    userProfile,
    settings,
    courses,
    getEligibleRewardForProduct,
    setCouponCode,
  } = useMarketplace();
  const [qty, setQty] = useState(1);
  const [activationEmail, setActivationEmail] = useState(userProfile?.savedDeliveryEmail || '');
  const [note, setNote] = useState('');
  const [addedFeedback, setAddedFeedback] = useState(false);

  if (!product) return null;

  const effectivePrice =
    product.saleSdgPrice > 0 && product.saleSdgPrice < product.originalSdgPrice
      ? product.saleSdgPrice
      : product.saleSdgPrice || product.originalSdgPrice;
  const hasDiscount = product.originalSdgPrice > effectivePrice;
  const statusMeta = DELIVERY_STATUS_LABELS[product.deliveryStatus] || DELIVERY_STATUS_LABELS.instant;
  const isOut = product.stockCount <= 0 || product.deliveryStatus === 'unavailable';
  const featuresList = product.includedFeatures
    .split('|')
    .map((s) => s.trim())
    .filter(Boolean);

  const pricingBreakdown = calculateServicePricing({
    baseSdgPrice: product.baseSdgPrice ?? effectivePrice,
    globalMarkupPercent: settings.serviceMarkupPercent ?? 15,
    customMarkupPercent: product.customMarkupPercent,
    isMarkupExempt: product.isMarkupExempt,
    courseDiscountPercent: settings.courseCompletionDiscountPercent ?? 10,
  });

  const eligibleReward = getEligibleRewardForProduct(product.id);
  const connectedCourses = courses.filter(
    (c) => c.isPublished && c.relatedServiceIds.includes(product.id)
  );

  const handleAddToCart = () => {
    if (eligibleReward) {
      setCouponCode(eligibleReward.code);
    }
    addToCart(product.id, qty, activationEmail, note);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  const handleOrderNow = () => {
    if (eligibleReward) {
      setCouponCode(eligibleReward.code);
    }
    onDirectCheckout({
      productId: product.id,
      quantity: qty,
      activationEmail,
      note,
    });
  };

  return (
    <div className="backdrop open" onClick={onClose}>
      <div
        className="sheet"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={product.nameAr}
      >
        <div className="sheet-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <ServiceBrandLogo brand={product.brand} imageUrl={product.imageUrl} size={42} />
            <div>
              <span className="btag">{product.brand}</span>
              <span className={`tag t-${statusMeta.tone}`} style={{ marginInlineStart: '8px' }}>
                {statusMeta.ar}
              </span>
            </div>
          </div>
          <button type="button" className="xbtn" onClick={onClose} aria-label="إغلاق">
            <X size={18} />
          </button>
        </div>

        <div className="sheet-body">
          <div className="d-hero">
            <span className="cat">
              {product.subcategory} · المدة: {product.duration}
            </span>
            <h3>{product.nameAr}</h3>
            <div style={{ fontSize: '13px', opacity: 0.85, marginTop: '4px' }} className="en">
              {product.name}
            </div>
            <div className="d-price-row">
              <div>
                {hasDiscount && (
                  <div
                    className="was tabular-nums"
                    style={{
                      textDecoration: 'line-through',
                      textDecorationThickness: '2px',
                      textDecorationColor: '#f87171',
                      color: '#fca5a5',
                      fontWeight: 800,
                    }}
                  >
                    السعر السابق: {formatSdg(product.originalSdgPrice)} (خصم {product.discountPercentage}%)
                  </div>
                )}
                <div className="now tabular-nums">{formatSdg(effectivePrice)}</div>
                <div
                  style={{
                    marginTop: '6px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '4px 10px',
                    borderRadius: '8px',
                    background: 'rgba(16, 185, 129, 0.22)',
                    color: '#a7f3d0',
                    fontSize: '12.5px',
                    fontWeight: 800,
                  }}
                >
                  <Gift size={14} />
                  <span>
                    سعر المتعلم بعد إتمام الدورة المجانية (خصم {pricingBreakdown.courseDiscountPercent}%):{' '}
                    <b className="tabular-nums" style={{ color: '#fff' }}>
                      {formatSdg(pricingBreakdown.courseDiscountedSdgPrice)}
                    </b>
                  </span>
                </div>
              </div>
              <div style={{ fontSize: '12px', opacity: 0.9 }}>
                <div>الضمان: {product.warrantyDuration}</div>
                <div>المتوفر بالمخزون: {product.stockCount} وحدة</div>
              </div>
            </div>
          </div>

          {/* COURSE COMPLETION REWARD CALLOUT IN DETAIL SHEET */}
          <div
            style={{
              margin: '16px 0',
              padding: '16px',
              borderRadius: '14px',
              background: eligibleReward
                ? 'rgba(16, 185, 129, 0.12)'
                : 'linear-gradient(135deg, rgba(13, 122, 95, 0.08) 0%, rgba(200, 157, 40, 0.12) 100%)',
              border: eligibleReward
                ? '1.5px solid #10b981'
                : '1px solid rgba(13, 122, 95, 0.28)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 900, fontSize: '14.5px', color: 'var(--ink)' }}>
                  <Award size={18} style={{ color: '#0D7A5F' }} />
                  <span>
                    {eligibleReward
                      ? `مبروك! لديك كود مكافأة جاهز (${eligibleReward.code}) بقيمة خصم ${eligibleReward.discountPercent}%`
                      : `أكملت الدورة؟ استخدم كود الخصم واحصل على خصم ${pricingBreakdown.courseDiscountPercent}%`}
                  </span>
                </div>
                <p style={{ fontSize: '12.5px', color: 'var(--muted)', margin: '4px 0 0 0' }}>
                  {eligibleReward
                    ? `سيتم تطبيق خصم ${formatSdg(pricingBreakdown.courseDiscountAmountSdg)} تلقائياً ليصبح المبلغ النهائي ${formatSdg(pricingBreakdown.courseDiscountedSdgPrice)} فقط بدلاً من ${formatSdg(effectivePrice)}.`
                    : `سجّل مجاناً في الدورة المرتبطة بهذه الخدمة في أكاديمية زولك وأكملها لتحصل فوراً على كود خصم ${pricingBreakdown.courseDiscountPercent}% يخفض السعر من ${formatSdg(effectivePrice)} إلى ${formatSdg(pricingBreakdown.courseDiscountedSdgPrice)}.`}
                </p>
              </div>

              {!eligibleReward && connectedCourses.length > 0 && onOpenConnectedCourse && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {connectedCourses.map((connCourse) => (
                    <button
                      key={connCourse.id}
                      type="button"
                      className="btn-ghost"
                      onClick={() => {
                        onClose();
                        onOpenConnectedCourse(connCourse.id);
                      }}
                      style={{
                        minHeight: '38px',
                        padding: '6px 14px',
                        fontSize: '12px',
                        fontWeight: 800,
                        borderColor: 'var(--brand)',
                        color: 'var(--brand)',
                      }}
                    >
                      <GraduationCap size={15} />
                      <span>دورة مجانية: {connCourse.titleAr} ←</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <p style={{ fontSize: '14px', color: 'var(--ink-2)', lineHeight: 1.7 }}>
            {product.fullDescription}
          </p>

          {/* Visual 4-Step Process Graphic */}
          <div
            style={{
              margin: '18px 0',
              padding: '16px',
              borderRadius: '14px',
              background: 'var(--brand-wash)',
              border: '1px solid rgba(13, 122, 95, 0.22)',
            }}
          >
            <div
              style={{
                fontSize: '13px',
                fontWeight: 800,
                color: 'var(--brand-ink)',
                marginBottom: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Zap size={16} />
              <span>خطوات طلب الخدمة وتأمين الاشتراك عبر بنكك:</span>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 140px), 1fr))',
                gap: '10px',
              }}
            >
              {[
                {
                  step: '1',
                  title: 'اطلب أو أضف للسلة',
                  desc: 'اختر الخدمة وأدخل إيميل التفعيل إن وجد',
                },
                {
                  step: '2',
                  title: 'حوّل عبر تطبيق بنكك',
                  desc: `حساب بنك الخرطوم ${settings.bankakAccountNumber || '1543736'} باسم (${settings.bankakBeneficiaryName || 'ياسر امير جابر البكرى'} — فرع سعد قشرة)`,
                },
                {
                  step: '3',
                  title: 'أرسل الإشعار لواتساب',
                  desc: 'ارفع الإشعار وأرسل لقطة الشاشة إلى +249999009924',
                },
                {
                  step: '4',
                  title: 'التسليم (1 - 3 أيام)',
                  desc: 'يصل التفعيل خلال 1 إلى 3 أيام وانضم لعائلة زولك',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  style={{
                    background: 'var(--surface)',
                    padding: '10px 12px',
                    borderRadius: '11px',
                    border: '1px solid var(--line)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                    <span
                      style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        background: 'var(--brand)',
                        color: '#fff',
                        fontSize: '11px',
                        fontWeight: 800,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {item.step}
                    </span>
                    <b style={{ fontSize: '12px', color: 'var(--ink)' }}>{item.title}</b>
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--muted)', lineHeight: 1.45 }}>
                    {item.desc}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="kv">
            <div className="cell">
              <div className="k">طريقة التفعيل</div>
              <div className="v">{product.activationMethod}</div>
            </div>
            <div className="cell">
              <div className="k">آلية التسليم</div>
              <div className="v">{product.deliveryMethod}</div>
            </div>
            <div className="cell">
              <div className="k">الضمان والاستبدال</div>
              <div className="v">{product.refundEligibility}</div>
            </div>
            <div className="cell">
              <div className="k">البيانات المطلوبة من العميل</div>
              <div className="v">{product.requiredCustomerInfo}</div>
            </div>
          </div>

          <h4 className="sub-h">ما الذي يشمله هذا الاشتراك؟</h4>
          <ul className="d-list">
            {featuresList.map((feat, idx) => (
              <li key={idx}>
                <CheckCircle2 size={16} style={{ color: 'var(--brand)', flexShrink: 0, marginTop: '3px' }} />
                <span>{feat}</span>
              </li>
            ))}
          </ul>

          {product.productInstructions && (
            <>
              <h4 className="sub-h">تعليمات التفعيل والاستخدام</h4>
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: '12px',
                  background: 'var(--bg)',
                  border: '1px solid var(--line)',
                  fontSize: '13px',
                  color: 'var(--ink-2)',
                }}
              >
                {product.productInstructions}
              </div>
            </>
          )}

          {/* Customer input for activation email / notes */}
          <div style={{ marginTop: '18px', paddingTop: '16px', borderTop: '1px solid var(--line)' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))',
                gap: '12px',
                alignItems: 'end',
              }}
            >
              <div>
                <label className="fl" htmlFor="prod-act-email" style={{ marginTop: 0 }}>
                  البريد الإلكتروني أو الحساب المراد التفعيل عليه (اختياري الآن)
                </label>
                <input
                  id="prod-act-email"
                  type="email"
                  dir="ltr"
                  className="fi"
                  placeholder="your.email@gmail.com"
                  value={activationEmail}
                  onChange={(e) => setActivationEmail(e.target.value)}
                />
              </div>
              <div>
                <label className="fl" htmlFor="prod-qty" style={{ marginTop: 0 }}>
                  الكمية
                </label>
                <input
                  id="prod-qty"
                  type="number"
                  min={1}
                  max={Math.min(10, product.stockCount || 1)}
                  className="fi tabular-nums"
                  value={qty}
                  onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                />
              </div>
            </div>

            <label className="fl" htmlFor="prod-note">
              ملاحظات إضافية للطلب (اختياري)
            </label>
            <input
              id="prod-note"
              type="text"
              className="fi"
              placeholder="أي تفاصيل تود إبلاغ فريق التفعيل بها..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <div
            style={{
              display: 'flex',
              gap: '10px',
              marginTop: '20px',
              flexWrap: 'wrap',
            }}
          >
            <button
              type="button"
              className="btn-primary"
              disabled={isOut}
              onClick={handleOrderNow}
              style={{ flex: 2, minWidth: '210px', minHeight: '48px', justifyContent: 'center' }}
            >
              <ShieldCheck size={18} />
              <span>
                {isOut
                  ? 'غير متوفر حالياً'
                  : eligibleReward
                  ? `اطلب الآن بخصم 10% (${formatSdg(pricingBreakdown.courseDiscountedSdgPrice * qty)})`
                  : `اطلب الآن وادفع عبر بنكك (${formatSdg(effectivePrice * qty)})`}
              </span>
            </button>

            <button
              type="button"
              className="btn-ghost"
              disabled={isOut}
              onClick={handleAddToCart}
              style={{ flex: 1, minWidth: '140px', minHeight: '48px', justifyContent: 'center' }}
            >
              {addedFeedback ? <Check size={17} /> : <ShoppingCart size={17} />}
              <span>{addedFeedback ? 'تمت الإضافة للسلة!' : 'أضف إلى السلة'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
