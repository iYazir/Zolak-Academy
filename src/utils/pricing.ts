import {
  CartItem,
  CatalogFilterState,
  DeliveryStatus,
  FulfillmentStatus,
  Order,
  PaymentStatus,
  Product,
} from '../types/marketplace';
import { CourseRewardCode, RewardCodeStatus } from '../types/academy';

export const DEFAULT_EGP_TO_SDG_MULTIPLIER = 300;
export const DEFAULT_SERVICE_MARKUP_PERCENT = 15;
export const DEFAULT_COURSE_COMPLETION_DISCOUNT_PERCENT = 10;

export interface ServicePricingBreakdown {
  baseSdgPrice: number;
  effectiveMarkupPercent: number;
  markupAmountSdg: number;
  sellingSdgPrice: number;
  courseDiscountPercent: number;
  courseDiscountAmountSdg: number;
  courseDiscountedSdgPrice: number;
}

/**
 * Authoritative Zolak Service Pricing Formula:
 * - Base price = existing service price before adjustment (e.g. 84,700 SDG)
 * - Selling price = round(base price × (1 + markupPercent / 100)) (e.g. 84,700 × 1.15 = 97,405 SDG)
 * - Course-completion price = round(selling price × (1 - discountPercent / 100)) (e.g. 97,405 × 0.90 = 87,665 SDG)
 */
export function calculateServicePricing(
  productOrParams:
    | Product
    | {
        baseSdgPrice: number;
        globalMarkupPercent?: number;
        customMarkupPercent?: number | null;
        isMarkupExempt?: boolean;
        courseDiscountPercent?: number;
      },
  settings?: {
    serviceMarkupPercent?: number;
    courseCompletionDiscountPercent?: number;
  }
): ServicePricingBreakdown {
  const isProduct = 'saleSdgPrice' in productOrParams;
  const baseSdgPrice = Math.max(
    0,
    Math.round(
      Number(
        isProduct
          ? productOrParams.baseSdgPrice ?? productOrParams.saleSdgPrice ?? 0
          : productOrParams.baseSdgPrice || 0
      )
    )
  );
  const isMarkupExempt = isProduct
    ? productOrParams.isMarkupExempt === true
    : productOrParams.isMarkupExempt === true;
  const customMarkupPercent = isProduct
    ? productOrParams.customMarkupPercent
    : productOrParams.customMarkupPercent;
  const globalMarkupPercent = isProduct
    ? settings?.serviceMarkupPercent
    : productOrParams.globalMarkupPercent ?? settings?.serviceMarkupPercent;

  const rawMarkup =
    isMarkupExempt
      ? 0
      : customMarkupPercent != null
      ? Number(customMarkupPercent)
      : Number(globalMarkupPercent ?? DEFAULT_SERVICE_MARKUP_PERCENT);
  const effectiveMarkupPercent = Math.max(
    0,
    Number.isFinite(rawMarkup) ? rawMarkup : DEFAULT_SERVICE_MARKUP_PERCENT
  );

  const sellingSdgPrice = Math.round(baseSdgPrice * (1 + effectiveMarkupPercent / 100));
  const markupAmountSdg = Math.max(0, sellingSdgPrice - baseSdgPrice);

  const rawDiscount = Number(
    (isProduct
      ? settings?.courseCompletionDiscountPercent
      : productOrParams.courseDiscountPercent ?? settings?.courseCompletionDiscountPercent) ??
      DEFAULT_COURSE_COMPLETION_DISCOUNT_PERCENT
  );
  const courseDiscountPercent = Math.max(
    0,
    Math.min(
      100,
      Number.isFinite(rawDiscount) ? rawDiscount : DEFAULT_COURSE_COMPLETION_DISCOUNT_PERCENT
    )
  );

  const courseDiscountedSdgPrice = Math.max(
    0,
    Math.round(sellingSdgPrice * (1 - courseDiscountPercent / 100))
  );
  const courseDiscountAmountSdg = Math.max(0, sellingSdgPrice - courseDiscountedSdgPrice);

  return {
    baseSdgPrice,
    effectiveMarkupPercent,
    markupAmountSdg,
    sellingSdgPrice,
    courseDiscountPercent,
    courseDiscountAmountSdg,
    courseDiscountedSdgPrice,
  };
}

/**
 * Applies the one-time +15% service price increase idempotently.
 * - Never applies the 15% increase twice on reload or repeated calls.
 * - Preserves `baseSdgPrice` so the original pre-markup price is always recorded.
 */
export function applyOneTime15PercentUplift(
  product: Product,
  globalMarkupPercent: number = DEFAULT_SERVICE_MARKUP_PERCENT
): Product {
  // Determine canonical base price before the 15% adjustment
  const canonicalBaseSdg =
    product.isPriceUplifted15 && product.baseSdgPrice != null && product.baseSdgPrice > 0
      ? Math.round(product.baseSdgPrice)
      : product.baseSdgPrice != null && product.baseSdgPrice > 0
      ? Math.round(product.baseSdgPrice)
      : Math.round(product.saleSdgPrice || product.originalSdgPrice || 0);

  const breakdown = calculateServicePricing({
    baseSdgPrice: canonicalBaseSdg,
    globalMarkupPercent,
    customMarkupPercent: product.customMarkupPercent,
    isMarkupExempt: product.isMarkupExempt,
  });

  const origSdg = Math.max(
    breakdown.sellingSdgPrice,
    Math.round(product.originalSdgPrice || breakdown.sellingSdgPrice)
  );
  const hasCatalogDiscount = origSdg > 0 && breakdown.sellingSdgPrice < origSdg;
  const discountPercentage = hasCatalogDiscount
    ? Math.round(((origSdg - breakdown.sellingSdgPrice) / origSdg) * 100)
    : 0;

  return {
    ...product,
    baseSdgPrice: canonicalBaseSdg,
    originalSdgPrice: origSdg,
    saleSdgPrice: breakdown.sellingSdgPrice,
    discountPercentage,
    isPriceUplifted15: true,
  };
}

/**
 * Mandatory Sudanese Pricing Conversion Rule:
 * SDG price = EGP price × 300 (or admin-configured multiplier)
 */
export function convertEgpToSdg(
  egpPrice: number,
  multiplier: number = DEFAULT_EGP_TO_SDG_MULTIPLIER
): number {
  if (!Number.isFinite(egpPrice) || egpPrice < 0) {
    throw new Error('Invalid EGP source price');
  }
  if (!Number.isFinite(multiplier) || multiplier <= 0) {
    throw new Error('Invalid EGP_TO_SDG_MULTIPLIER');
  }
  return Math.round(egpPrice) * Math.round(multiplier);
}

export interface PriceComputationInput {
  sourceCurrency: 'EGP' | 'SDG';
  originalEgpPrice?: number | null;
  saleEgpPrice?: number | null;
  originalSdgPrice?: number | null;
  saleSdgPrice?: number | null;
  isConverted?: boolean;
  multiplier?: number;
  forceRecalculateFromEgp?: boolean;
}

export interface PriceComputationResult {
  sourceCurrency: 'EGP' | 'SDG';
  originalEgpPrice: number | null;
  saleEgpPrice: number | null;
  originalSdgPrice: number;
  saleSdgPrice: number;
  effectiveSdgPrice: number;
  hasDiscount: boolean;
  discountPercentage: number;
  isConverted: boolean;
}

/**
 * Authoritative price computation engine:
 * - Converts original and sale EGP prices separately using multiplier.
 * - Prevents double conversion if already converted (unless forceRecalculateFromEgp is true).
 * - Supports direct SDG pricing for newly introduced Sudanese products without fabricating EGP prices.
 * - Recalculates discount percentage from converted SDG prices.
 */
export function computeProductPrices(input: PriceComputationInput): PriceComputationResult {
  const multiplier = input.multiplier ?? DEFAULT_EGP_TO_SDG_MULTIPLIER;

  if (input.sourceCurrency === 'SDG') {
    const origSdg = Math.max(0, Math.round(Number(input.originalSdgPrice || input.saleSdgPrice || 0)));
    const rawSaleSdg =
      input.saleSdgPrice != null && Number(input.saleSdgPrice) > 0
        ? Math.round(Number(input.saleSdgPrice))
        : origSdg;
    const saleSdg = rawSaleSdg < origSdg ? rawSaleSdg : origSdg;
    const hasDiscount = origSdg > 0 && saleSdg < origSdg;
    const discountPercentage = hasDiscount
      ? Math.round(((origSdg - saleSdg) / origSdg) * 100)
      : 0;

    return {
      sourceCurrency: 'SDG',
      originalEgpPrice: null,
      saleEgpPrice: null,
      originalSdgPrice: origSdg,
      saleSdgPrice: saleSdg,
      effectiveSdgPrice: saleSdg,
      hasDiscount,
      discountPercentage,
      isConverted: true,
    };
  }

  // Source currency is EGP
  if (
    input.isConverted &&
    !input.forceRecalculateFromEgp &&
    input.originalSdgPrice != null &&
    input.originalSdgPrice > 0
  ) {
    const origSdg = Math.round(input.originalSdgPrice);
    const saleSdg =
      input.saleSdgPrice != null && input.saleSdgPrice > 0 && input.saleSdgPrice < origSdg
        ? Math.round(input.saleSdgPrice)
        : origSdg;
    const hasDiscount = origSdg > 0 && saleSdg < origSdg;
    const discountPercentage = hasDiscount
      ? Math.round(((origSdg - saleSdg) / origSdg) * 100)
      : 0;

    return {
      sourceCurrency: 'EGP',
      originalEgpPrice: input.originalEgpPrice != null ? Math.round(input.originalEgpPrice) : null,
      saleEgpPrice: input.saleEgpPrice != null ? Math.round(input.saleEgpPrice) : null,
      originalSdgPrice: origSdg,
      saleSdgPrice: saleSdg,
      effectiveSdgPrice: saleSdg,
      hasDiscount,
      discountPercentage,
      isConverted: true,
    };
  }

  const origEgp = Math.max(0, Math.round(Number(input.originalEgpPrice || 0)));
  const hasSaleEgp =
    input.saleEgpPrice != null &&
    Number(input.saleEgpPrice) > 0 &&
    Number(input.saleEgpPrice) < origEgp;
  const saleEgp = hasSaleEgp ? Math.round(Number(input.saleEgpPrice)) : null;

  const origSdg = convertEgpToSdg(origEgp, multiplier);
  const saleSdg = saleEgp != null ? convertEgpToSdg(saleEgp, multiplier) : origSdg;
  const hasDiscount = origSdg > 0 && saleSdg < origSdg;
  const discountPercentage = hasDiscount
    ? Math.round(((origSdg - saleSdg) / origSdg) * 100)
    : 0;

  return {
    sourceCurrency: 'EGP',
    originalEgpPrice: origEgp,
    saleEgpPrice: saleEgp,
    originalSdgPrice: origSdg,
    saleSdgPrice: saleSdg,
    effectiveSdgPrice: saleSdg,
    hasDiscount,
    discountPercentage,
    isConverted: true,
  };
}

/**
 * Formats an integer SDG amount with Sudanese currency label (ج.س or SDG).
 */
export function formatSdg(amount: number, lang: 'ar' | 'en' = 'ar'): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const formatted = safe.toLocaleString('en-US');
  return lang === 'ar' ? `${formatted} ج.س` : `${formatted} SDG`;
}

export const COUPON_CODES: Record<string, { percent: number; maxDiscountSdg: number; labelAr: string }> = {
  COURSE10: { percent: 10, maxDiscountSdg: 10000000, labelAr: 'خصم باقة (جرّب الآن مع الدورة) — 10%' },
  ZOLAK10: { percent: 10, maxDiscountSdg: 10000000, labelAr: 'خصم زولك الترحيبي 10%' },
  SUDAN15: { percent: 15, maxDiscountSdg: 10000000, labelAr: 'خصم السودان الخاص 15%' },
  WELCOME5: { percent: 5, maxDiscountSdg: 10000000, labelAr: 'خصم أول طلب 5%' },
};

export type RewardValidationReasonCode =
  | 'valid'
  | 'not_found'
  | 'wrong_user'
  | 'already_used'
  | 'reserved'
  | 'expired'
  | 'revoked'
  | 'ineligible_service';

export interface RewardValidationResult {
  valid: boolean;
  reasonCode: RewardValidationReasonCode;
  errorAr: string | null;
  reward?: CourseRewardCode;
  eligibleProductIdsInCart: string[];
  discountSdg: number;
  itemDiscountsByProductId: Record<string, number>;
}

/**
 * Strictly validates a Course Completion Reward Code against:
 * 1. Existence
 * 2. Customer ownership (`userId` match)
 * 3. Status (`available` vs `reserved`, `redeemed`, `expired`, `revoked`)
 * 4. Expiration timestamp
 * 5. Connected service eligibility (`eligibleServiceIds` vs cart items)
 */
export function validateRewardCodeForCart(params: {
  codeInput: string;
  rewardCodes: CourseRewardCode[];
  currentUserId: string;
  cartItems: CartItem[];
  productsById: Map<string, Product>;
  nowIso?: string;
}): RewardValidationResult {
  const cleanCode = (params.codeInput || '').trim().toUpperCase();
  const emptyResult = (
    reasonCode: RewardValidationReasonCode,
    errorAr: string,
    reward?: CourseRewardCode
  ): RewardValidationResult => ({
    valid: false,
    reasonCode,
    errorAr,
    reward,
    eligibleProductIdsInCart: [],
    discountSdg: 0,
    itemDiscountsByProductId: {},
  });

  if (!cleanCode) {
    return emptyResult('not_found', 'يرجى إدخال كود الخصم.');
  }

  const reward = params.rewardCodes.find((r) => r.code.trim().toUpperCase() === cleanCode);
  if (!reward) {
    return emptyResult('not_found', 'كود الخصم غير موجود أو غير صحيح. تأكد من نسخ الكود بشكل سليم.');
  }

  // Ownership check: reward code belongs only to the learner who earned it
  if (reward.userId !== params.currentUserId) {
    return emptyResult(
      'wrong_user',
      'عذراً، كود المكافأة هذا خاص بمتعلم آخر ولا يمكن استخدامه من حساب مختلف.',
      reward
    );
  }

  // Status checks
  if (reward.status === 'redeemed') {
    return emptyResult(
      'already_used',
      'تم استخدام كود المكافأة هذا مسبقاً في طلب مؤكد ولا يمكن استخدامه مرة أخرى.',
      reward
    );
  }

  if (reward.status === 'reserved') {
    return emptyResult(
      'reserved',
      'هذا الكود محجوز حالياً في طلب قيد المراجعة. في حال إلغاء الطلب سيعود الكود متاحاً تلقائياً.',
      reward
    );
  }

  if (reward.status === 'revoked') {
    return emptyResult(
      'revoked',
      reward.revokedReasonAr
        ? `تم إيقاف كود الخصم هذا من الإدارة: ${reward.revokedReasonAr}`
        : 'تم إيقاف كود الخصم هذا من قِبل الإدارة.',
      reward
    );
  }

  const nowTime = new Date(params.nowIso || new Date().toISOString()).getTime();
  if (
    reward.status === 'expired' ||
    (reward.expiresAt && new Date(reward.expiresAt).getTime() < nowTime)
  ) {
    return emptyResult(
      'expired',
      'انتهت صلاحية كود الخصم هذا.',
      reward
    );
  }

  // Check eligible services in the cart
  const eligibleSet = new Set(reward.eligibleServiceIds);
  const eligibleProductIdsInCart: string[] = [];
  const itemDiscountsByProductId: Record<string, number> = {};
  let totalDiscountSdg = 0;

  for (const item of params.cartItems) {
    if (!eligibleSet.has(item.productId)) continue;
    const product = params.productsById.get(item.productId);
    if (!product || !product.isPublished || product.stockCount <= 0) continue;

    const maxAllowed = Math.min(product.stockCount, 10);
    const qty = Math.max(1, Math.min(Math.round(item.quantity || 1), maxAllowed));
    const unitSellingPrice =
      product.saleSdgPrice > 0 && product.saleSdgPrice < product.originalSdgPrice
        ? product.saleSdgPrice
        : product.saleSdgPrice || product.originalSdgPrice;

    // Formula: Course-completion price = round(sellingPrice * (1 - discountPercent / 100))
    const discountedUnitPrice = Math.max(
      0,
      Math.round(unitSellingPrice * (1 - reward.discountPercent / 100))
    );
    const unitDiscount = Math.max(0, unitSellingPrice - discountedUnitPrice);
    const lineDiscount = unitDiscount * qty;

    if (lineDiscount > 0) {
      eligibleProductIdsInCart.push(product.id);
      itemDiscountsByProductId[product.id] =
        (itemDiscountsByProductId[product.id] || 0) + lineDiscount;
      totalDiscountSdg += lineDiscount;
    }
  }

  if (eligibleProductIdsInCart.length === 0) {
    const eligibleNames = reward.eligibleServiceIds
      .map((id) => params.productsById.get(id)?.nameAr)
      .filter(Boolean)
      .join(' أو ');
    return emptyResult(
      'ineligible_service',
      eligibleNames
        ? `كود المكافأة هذا مرتبط بدورة «${reward.courseTitleAr}» ويعمل فقط عند طلب خدمة (${eligibleNames}) وليس للخدمة المختارة حالياً.`
        : `كود المكافأة هذا مخصص للخدمة المرتبطة بدورة «${reward.courseTitleAr}» فقط ولا ينطبق على الخدمة المختارة حالياً.`,
      reward
    );
  }

  return {
    valid: true,
    reasonCode: 'valid',
    errorAr: null,
    reward,
    eligibleProductIdsInCart,
    discountSdg: totalDiscountSdg,
    itemDiscountsByProductId,
  };
}

export interface CartCalculationOptions {
  rewardCodes?: CourseRewardCode[];
  currentUserId?: string;
  allowDiscountStacking?: boolean;
  nowIso?: string;
}

export interface CartCalculationResult {
  validItems: Array<{
    product: Product;
    quantity: number;
    baseUnitSdgPrice: number;
    unitSdgPrice: number;
    originalUnitSdgPrice: number;
    lineSubtotalSdg: number;
    itemDiscountSdg: number;
    finalLineTotalSdg: number;
    activationEmail: string;
    customerRequirementNote: string;
  }>;
  totalQuantity: number;
  baseSubtotalSdg: number;
  subtotalSdg: number;
  catalogSavingsSdg: number;
  couponDiscountSdg: number;
  totalSdg: number;
  appliedCoupon: string;
  couponLabelAr: string | null;
  appliedRewardCode?: CourseRewardCode;
  rewardValidationErrorAr?: string | null;
}

/**
 * Server-authoritative cart and checkout calculation.
 * Never trusts client-supplied prices; looks up canonical product records and validates course completion reward codes.
 */
export function calculateCartTotals(
  cartItems: CartItem[],
  productsById: Map<string, Product>,
  couponCode?: string,
  options?: CartCalculationOptions
): CartCalculationResult {
  const validItems: CartCalculationResult['validItems'] = [];
  let totalQuantity = 0;
  let baseSubtotalSdg = 0;
  let subtotalSdg = 0;
  let catalogSavingsSdg = 0;

  for (const item of cartItems) {
    const product = productsById.get(item.productId);
    if (!product || !product.isPublished || product.stockCount <= 0) {
      continue;
    }
    const maxAllowed = Math.min(product.stockCount, 10);
    const qty = Math.max(1, Math.min(Math.round(item.quantity || 1), maxAllowed));
    const unitSdgPrice =
      product.saleSdgPrice > 0 && product.saleSdgPrice < product.originalSdgPrice
        ? product.saleSdgPrice
        : product.saleSdgPrice || product.originalSdgPrice;
    const baseUnitSdgPrice =
      product.baseSdgPrice != null && product.baseSdgPrice > 0
        ? product.baseSdgPrice
        : unitSdgPrice;
    const lineSubtotalSdg = unitSdgPrice * qty;
    const itemSavings = Math.max(0, (product.originalSdgPrice - unitSdgPrice) * qty);

    validItems.push({
      product,
      quantity: qty,
      baseUnitSdgPrice,
      unitSdgPrice,
      originalUnitSdgPrice: product.originalSdgPrice,
      lineSubtotalSdg,
      itemDiscountSdg: 0,
      finalLineTotalSdg: lineSubtotalSdg,
      activationEmail: (item.activationEmail || '').trim(),
      customerRequirementNote: (item.customerRequirementNote || '').trim(),
    });

    totalQuantity += qty;
    baseSubtotalSdg += baseUnitSdgPrice * qty;
    subtotalSdg += lineSubtotalSdg;
    catalogSavingsSdg += itemSavings;
  }

  const normalizedCoupon = (couponCode || '').trim().toUpperCase();
  let couponDiscountSdg = 0;
  let appliedCoupon = '';
  let couponLabelAr: string | null = null;
  let appliedRewardCode: CourseRewardCode | undefined;
  let rewardValidationErrorAr: string | null = null;

  if (normalizedCoupon && subtotalSdg > 0) {
    // 1. Check if the code is a Course Completion Reward Code (or exists in rewardCodes)
    const isRewardFormat =
      normalizedCoupon.startsWith('ZLK-RWD-') ||
      (options?.rewardCodes || []).some((r) => r.code.toUpperCase() === normalizedCoupon);

    if (isRewardFormat && options?.rewardCodes) {
      const check = validateRewardCodeForCart({
        codeInput: normalizedCoupon,
        rewardCodes: options.rewardCodes,
        currentUserId: options.currentUserId || 'local_student',
        cartItems,
        productsById,
        nowIso: options.nowIso,
      });

      if (check.valid && check.reward) {
        couponDiscountSdg = Math.min(check.discountSdg, subtotalSdg);
        appliedCoupon = check.reward.code;
        couponLabelAr = `مكافأة إتمام دورة «${check.reward.courseTitleAr}» (خصم ${check.reward.discountPercent}%)`;
        appliedRewardCode = check.reward;

        for (const vi of validItems) {
          const itemDisc = check.itemDiscountsByProductId[vi.product.id] || 0;
          vi.itemDiscountSdg = itemDisc;
          vi.finalLineTotalSdg = Math.max(0, vi.lineSubtotalSdg - itemDisc);
        }
      } else {
        rewardValidationErrorAr = check.errorAr;
      }
    } else {
      // 2. Check standard promo coupon codes
      const couponRule = COUPON_CODES[normalizedCoupon];
      if (couponRule) {
        const rawDiscount = Math.round((subtotalSdg * couponRule.percent) / 100);
        couponDiscountSdg = Math.min(rawDiscount, couponRule.maxDiscountSdg, subtotalSdg);
        appliedCoupon = normalizedCoupon;
        couponLabelAr = couponRule.labelAr;

        for (const vi of validItems) {
          const itemDisc = Math.min(
            vi.lineSubtotalSdg,
            Math.round((vi.lineSubtotalSdg * couponRule.percent) / 100)
          );
          vi.itemDiscountSdg = itemDisc;
          vi.finalLineTotalSdg = Math.max(0, vi.lineSubtotalSdg - itemDisc);
        }
      } else if (options?.rewardCodes) {
        rewardValidationErrorAr = 'كود الخصم غير صحيح أو منتهي الصلاحية.';
      }
    }
  }

  const totalSdg = Math.max(0, subtotalSdg - couponDiscountSdg);

  return {
    validItems,
    totalQuantity,
    baseSubtotalSdg,
    subtotalSdg,
    catalogSavingsSdg,
    couponDiscountSdg,
    totalSdg,
    appliedCoupon,
    couponLabelAr,
    appliedRewardCode,
    rewardValidationErrorAr,
  };
}

export const REWARD_STATUS_LABELS: Record<
  RewardCodeStatus,
  { ar: string; tone: 'ok' | 'amber' | 'red' | 'brand' }
> = {
  available: { ar: 'متاح للاستخدام', tone: 'ok' },
  reserved: { ar: 'محجوز في طلب قيد المراجعة', tone: 'amber' },
  redeemed: { ar: 'تم الاستخدام', tone: 'brand' },
  expired: { ar: 'منتهي الصلاحية', tone: 'red' },
  revoked: { ar: 'ملغى من الإدارة', tone: 'red' },
};

/**
 * Bilingual Arabic + English search, filtering, and sorting for the product catalog.
 */
export function filterAndSortProducts(
  products: Product[],
  filters: CatalogFilterState,
  orderCountsByProductId: Record<string, number> = {}
): Product[] {
  const q = (filters.query || filters.searchQuery || '').trim().toLowerCase();

  const filtered = products.filter((p) => {
    if (!p.isPublished) return false;

    if (filters.categoryId && filters.categoryId !== 'all' && p.categoryId !== filters.categoryId) {
      return false;
    }

    const effectivePrice =
      p.saleSdgPrice > 0 && p.saleSdgPrice < p.originalSdgPrice ? p.saleSdgPrice : p.originalSdgPrice;

    if (filters.minPriceSdg != null && effectivePrice < filters.minPriceSdg) {
      return false;
    }
    if (filters.maxPriceSdg != null && effectivePrice > filters.maxPriceSdg) {
      return false;
    }

    if (filters.durationFilter && filters.durationFilter !== 'all') {
      if (filters.durationFilter === '1m' && p.durationMonths !== 1) return false;
      if (filters.durationFilter === '3m' && p.durationMonths !== 3) return false;
      if (filters.durationFilter === '12m' && p.durationMonths !== 12) return false;
      if (filters.durationFilter === 'multi' && p.durationMonths <= 12) return false;
    }

    if ((filters.onlyImmediateDelivery || filters.deliveryFilter === 'instant') && p.deliveryStatus !== 'instant') {
      return false;
    }

    if (
      (filters.onlyManualActivation || filters.deliveryFilter === 'manual') &&
      p.deliveryStatus !== '1_3_hours' &&
      p.deliveryStatus !== '24_hours' &&
      p.deliveryStatus !== 'manual_review'
    ) {
      return false;
    }

    if (filters.onlyAvailable && (p.stockCount <= 0 || p.deliveryStatus === 'unavailable')) {
      return false;
    }

    if (filters.onlyDiscounted && p.discountPercentage <= 0) {
      return false;
    }

    if (filters.onlyWithWarranty && p.warrantyDays <= 0) {
      return false;
    }

    if (q) {
      const haystack = [
        p.name,
        p.nameAr,
        p.brand,
        p.subcategory,
        p.duration,
        p.shortDescription,
        p.fullDescription,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) {
        return false;
      }
    }

    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    const priceA = a.saleSdgPrice > 0 && a.saleSdgPrice < a.originalSdgPrice ? a.saleSdgPrice : a.originalSdgPrice;
    const priceB = b.saleSdgPrice > 0 && b.saleSdgPrice < b.originalSdgPrice ? b.saleSdgPrice : b.originalSdgPrice;

    const inStockA = a.stockCount > 0 ? 1 : 0;
    const inStockB = b.stockCount > 0 ? 1 : 0;

    switch (filters.sortBy) {
      case 'price_asc':
        return priceA - priceB;
      case 'price_desc':
        return priceB - priceA;
      case 'newest':
        return b.createdAt.localeCompare(a.createdAt);
      case 'bestselling': {
        const countA = orderCountsByProductId[a.id] || 0;
        const countB = orderCountsByProductId[b.id] || 0;
        if (countB !== countA) return countB - countA;
        if (inStockB !== inStockA) return inStockB - inStockA;
        return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
      }
      case 'recommended':
      default: {
        if (inStockB !== inStockA) return inStockB - inStockA;
        if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
        return b.discountPercentage - a.discountPercentage;
      }
    }
  });

  return sorted;
}

const ALLOWED_RECEIPT_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

const MAX_RECEIPT_FILE_BYTES = 4 * 1024 * 1024; // 4 MB

export function validateReceiptFile(file: {
  name: string;
  type: string;
  size: number;
}): { valid: boolean; errorAr?: string } {
  if (!file || !file.name) {
    return { valid: false, errorAr: 'يرجى اختيار ملف إشعار بنكك (صورة أو PDF).' };
  }
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  const validExt = ['jpg', 'jpeg', 'png', 'webp', 'pdf'].includes(ext);
  if (!ALLOWED_RECEIPT_MIME_TYPES.has(file.type) && !validExt) {
    return {
      valid: false,
      errorAr: 'صيغة الملف غير مدعومة. يرجى رفع صورة (JPG, PNG, WEBP) أو ملف PDF فقط.',
    };
  }
  if (file.size <= 0 || file.size > MAX_RECEIPT_FILE_BYTES) {
    return {
      valid: false,
      errorAr: 'حجم الملف كبير جداً. الحد الأقصى المسموح به هو 4 ميجابايت.',
    };
  }
  return { valid: true };
}

export function isDuplicateTransactionRef(
  transactionRef: string,
  existingOrders: Order[],
  currentOrderId?: string
): boolean {
  const normalized = (transactionRef || '').trim().toUpperCase();
  if (!normalized || normalized.length < 4) return false;
  return existingOrders.some(
    (o) =>
      o.id !== currentOrderId &&
      (o.bankakTransactionRef || '').trim().toUpperCase() === normalized
  );
}

export const DELIVERY_STATUS_LABELS: Record<
  DeliveryStatus,
  { ar: string; shortAr: string; tone: 'ok' | 'amber' | 'red' }
> = {
  instant: { ar: 'فوري', shortAr: 'تسليم فوري', tone: 'ok' },
  '1_3_hours': { ar: 'التفعيل خلال 1–3 ساعات', shortAr: 'خلال 1–3 ساعات', tone: 'amber' },
  '24_hours': { ar: 'التسليم خلال 24 ساعة', shortAr: 'خلال 24 ساعة', tone: 'amber' },
  manual_review: { ar: 'يتطلب مراجعة يدوية', shortAr: 'مراجعة يدوية', tone: 'amber' },
  unavailable: { ar: 'غير متوفر حالياً', shortAr: 'غير متوفر', tone: 'red' },
};

export const PAYMENT_STATUS_LABELS: Record<
  PaymentStatus,
  { ar: string; tone: 'ok' | 'amber' | 'red' | 'brand' }
> = {
  unpaid: { ar: 'لم يتم الدفع', tone: 'amber' },
  awaiting_receipt: { ar: 'بانتظار إثبات الدفع', tone: 'amber' },
  pending_review: { ar: 'بانتظار مراجعة الدفع', tone: 'brand' },
  confirmed: { ar: 'تم تأكيد الدفع', tone: 'ok' },
  rejected: { ar: 'مرفوض — يرجى المراجعة', tone: 'red' },
  refunded: { ar: 'تم رد المبلغ', tone: 'amber' },
  cancelled: { ar: 'أُلغي الطلب', tone: 'red' },
};

export const FULFILLMENT_STATUS_LABELS: Record<
  FulfillmentStatus,
  { ar: string; tone: 'ok' | 'amber' | 'red' | 'brand' }
> = {
  received: { ar: 'تم استلام الطلب', tone: 'amber' },
  awaiting_payment: { ar: 'بانتظار تأكيد الدفع', tone: 'amber' },
  payment_confirmed: { ar: 'الدفع مؤكد', tone: 'ok' },
  preparing: { ar: 'جارٍ تجهيز الخدمة', tone: 'brand' },
  activating: { ar: 'جارٍ التفعيل', tone: 'brand' },
  delivered: { ar: 'تم التسليم', tone: 'ok' },
  support_needed: { ar: 'يحتاج تدخل الدعم', tone: 'red' },
  cancelled: { ar: 'تم الإلغاء', tone: 'red' },
};
