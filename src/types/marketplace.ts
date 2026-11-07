export type DeliveryStatus =
  | 'instant'
  | '1_3_hours'
  | '24_hours'
  | 'manual_review'
  | 'unavailable';

export type ProductType =
  | 'personal_account'
  | 'invite'
  | 'code'
  | 'account'
  | 'manual_service';

export type PaymentStatus =
  | 'unpaid'
  | 'awaiting_receipt'
  | 'pending_review'
  | 'confirmed'
  | 'rejected'
  | 'refunded'
  | 'cancelled';

export type FulfillmentStatus =
  | 'received'
  | 'awaiting_payment'
  | 'payment_confirmed'
  | 'preparing'
  | 'activating'
  | 'delivered'
  | 'support_needed'
  | 'cancelled';

export interface Category {
  id: string;
  nameAr: string;
  nameEn: string;
  slug: string;
  descriptionAr: string;
  icon: string;
  sortOrder: number;
  isActive: boolean;
  updatedAt: string;
}

export interface Product {
  id: string;
  name: string;
  nameAr: string;
  slug: string;
  brand: string;
  categoryId: string;
  subcategory: string;
  shortDescription: string;
  fullDescription: string;
  imageUrl: string;
  productType: ProductType;
  duration: string;
  durationMonths: number;
  includedFeatures: string;
  activationMethod: string;
  deliveryMethod: string;
  deliveryStatus: DeliveryStatus;
  warrantyDuration: string;
  warrantyDays: number;
  sourceCurrency: 'EGP' | 'SDG';
  originalEgpPrice: number | null;
  saleEgpPrice: number | null;
  /**
   * Crossed-out market comparison price in SDG
   */
  originalSdgPrice: number;
  /**
   * Base service price in SDG before the one-time +15% markup (e.g., 84,700 SDG for Gemini AI Pro 18m)
   */
  baseSdgPrice?: number;
  /**
   * Active selling price in SDG after the +15% markup (e.g., 97,405 SDG for Gemini AI Pro 18m)
   */
  saleSdgPrice: number;
  /**
   * Whether the one-time 15% uplift has already been applied so it is never applied twice
   */
  isPriceUplifted15?: boolean;
  /**
   * Optional per-product markup override (null/undefined uses StoreSettings.serviceMarkupPercent)
   */
  customMarkupPercent?: number | null;
  /**
   * If true, this service is exempt from the +15% markup and sells at baseSdgPrice
   */
  isMarkupExempt?: boolean;
  discountPercentage: number;
  isConverted: boolean;
  stockCount: number;
  requiredCustomerInfo: string;
  productInstructions: string;
  refundEligibility: string;
  isFeatured: boolean;
  isBestSeller?: boolean;
  isPublished: boolean;
  needsAdminReview?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProfessionalService {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  startingSdgPrice: number;
  deliveryTimeAr: string;
  badgeAr: string;
  featuresAr: string[];
}

export interface CartItem {
  productId: string;
  quantity: number;
  activationEmail?: string;
  customerRequirementNote?: string;
}

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  nameAr: string;
  duration: string;
  quantity: number;
  /**
   * Base price per unit before the +15% markup
   */
  baseUnitSdgPrice?: number;
  /**
   * Selling price per unit at the time of order (after +15% markup)
   */
  unitSdgPrice: number;
  /**
   * Discount applied to this line item (e.g. 10% course completion reward)
   */
  itemDiscountSdg?: number;
  /**
   * Line total before discount (unitSdgPrice * quantity)
   */
  lineTotalSdg: number;
  /**
   * Final line total after discount
   */
  finalLineTotalSdg?: number;
  deliveryStatus: DeliveryStatus;
  productType: ProductType;
  activationEmail: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  itemsSummary: string;
  items?: OrderItemSnapshot[];
  totalQuantity: number;
  /**
   * Historical base price total before the +15% markup
   */
  baseSubtotalSdg?: number;
  /**
   * Selling price total before discount (after +15% markup)
   */
  subtotalSdg: number;
  /**
   * Discount amount in SDG (from course reward code or promo coupon)
   */
  discountSdg: number;
  /**
   * Final payable amount in SDG
   */
  totalSdg: number;
  couponCode: string;
  /**
   * Course Completion Reward Code metadata recorded with the order
   */
  rewardCodeId?: string;
  rewardCode?: string;
  rewardCourseId?: string;
  rewardCourseTitleAr?: string;
  customerNotes: string;
  paymentStatus: PaymentStatus;
  fulfillmentStatus: FulfillmentStatus;
  bankakTransactionRef: string;
  bankakPaymentDate: string;
  receiptFileName: string;
  receiptDataUrl: string;
  deliveryContent: string;
  adminReviewNote: string;
  isDuplicateRefFlagged?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StoreSettings {
  id: string;
  egpToSdgMultiplier: number;
  bankakBeneficiaryName: string;
  bankakAccountNumber: string;
  bankakBranch: string;
  bankakInstructionsAr: string;
  paymentConfirmationGuidanceAr: string;
  supportWhatsapp: string;
  supportEmail: string;
  /**
   * Global percentage increase applied to base service prices (default 15%)
   */
  serviceMarkupPercent?: number;
  /**
   * Discount percentage granted to learners who complete a connected free course (default 10%)
   */
  courseCompletionDiscountPercent?: number;
  /**
   * Number of days before a generated course reward code expires (null = never expires, default 30)
   */
  rewardCodeExpiryDays?: number | null;
  /**
   * Whether course completion reward codes can stack with other promotional coupons (default false)
   */
  allowDiscountStacking?: boolean;
  updatedAt: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  preferredLanguage: 'ar' | 'en';
  savedDeliveryEmail: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  targetId: string;
  details: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  userId: string;
  email: string;
  subject: string;
  message: string;
  status: 'open' | 'resolved';
  createdAt: string;
  updatedAt: string;
}

export interface CatalogFilterState {
  query?: string;
  searchQuery?: string;
  categoryId: string;
  minPriceSdg: number | null;
  maxPriceSdg: number | null;
  durationFilter: 'all' | '1m' | '3m' | '12m' | 'multi';
  deliveryFilter?: 'all' | 'instant' | 'manual';
  onlyImmediateDelivery?: boolean;
  onlyManualActivation?: boolean;
  onlyAvailable?: boolean;
  onlyDiscounted?: boolean;
  onlyWithWarranty?: boolean;
  sortBy: 'recommended' | 'price_asc' | 'price_desc' | 'newest' | 'bestselling';
}
