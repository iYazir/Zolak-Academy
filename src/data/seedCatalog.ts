import {
  Category,
  Product,
  ProfessionalService,
  StoreSettings,
} from '../types/marketplace';
import { applyOneTime15PercentUplift, computeProductPrices } from '../utils/pricing';

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  id: 'default',
  egpToSdgMultiplier: 166.5,
  bankakBeneficiaryName: 'ياسر امير جابر البكرى',
  bankakAccountNumber: '1543736',
  bankakBranch: 'فرع سعد قشرة — بنك الخرطوم (Bank of Khartoum)',
  bankakInstructionsAr:
    'قم بتحويل إجمالي المبلغ بالجنيه السوداني عبر تطبيق بنكك (Bankak) إلى حساب بنك الخرطوم رقم 1543736 باسم (ياسر امير جابر البكرى — فرع سعد قشرة)، ثم ارفع صورة الإشعار هنا وأرسل لقطة شاشة التحويل عبر واتساب إلى الرقم +249999009924 لتأمين اشتراكك. يتم تسليم وتفعيل الاشتراك خلال 1 إلى 3 أيام.',
  paymentConfirmationGuidanceAr:
    'لتأمين اشتراكك، أرسل صورة إشعار التحويل عبر واتساب إلى الرقم +249999009924. يصل التفعيل والتسليم خلال 1 إلى 3 أيام، ويسعدنا انضمامك إلى عائلة زولك على واتساب.',
  supportWhatsapp: 'https://chat.whatsapp.com/HBdtUH1kWAoLCm6tSMLpSB',
  supportEmail: 'zolakacademy@gmail.com',
  serviceMarkupPercent: 15,
  courseCompletionDiscountPercent: 10,
  rewardCodeExpiryDays: 30,
  allowDiscountStacking: false,
  updatedAt: '2026-11-06T08:00:00.000Z',
};

export const SEED_CATEGORIES: Category[] = [
  {
    id: 'ai-tools',
    nameAr: 'الذكاء الاصطناعي',
    nameEn: 'Google Gemini & AI',
    slug: 'ai-tools',
    descriptionAr:
      'اشتراكات Google Gemini AI Pro الرسمية وNotebookLM Plus مع سعة تخزين Google One وتفعيل فوري.',
    icon: 'Sparkles',
    sortOrder: 1,
    isActive: true,
    updatedAt: '2026-03-31T10:00:00.000Z',
  },
  {
    id: 'design-creative',
    nameAr: 'التصميم',
    nameEn: 'Canva & CapCut Pro',
    slug: 'design-creative',
    descriptionAr:
      'اشتراكات Canva Pro للتصميم الجرافيكي والخطوط العربية وCapCut Pro لمونتاج الفيديو وصناعة المحتوى.',
    icon: 'Palette',
    sortOrder: 2,
    isActive: true,
    updatedAt: '2026-03-31T10:00:00.000Z',
  },
  {
    id: 'productivity-business',
    nameAr: 'الإنتاجية',
    nameEn: 'Microsoft Office & Windows',
    slug: 'productivity-business',
    descriptionAr:
      'تفعيل رسمي مدى الحياة لحزمة Microsoft Office 2019/2021 وأنظمة Windows 10/11 Pro الأصلية.',
    icon: 'Briefcase',
    sortOrder: 3,
    isActive: true,
    updatedAt: '2026-03-31T10:00:00.000Z',
  },
];

interface RawSeedProduct {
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
  productType: Product['productType'];
  duration: string;
  durationMonths: number;
  includedFeatures: string;
  activationMethod: string;
  deliveryMethod: string;
  deliveryStatus: Product['deliveryStatus'];
  warrantyDuration: string;
  warrantyDays: number;
  sourceCurrency: 'EGP' | 'SDG';
  originalPriceInput: number | null;
  salePriceInput: number;
  stockCount: number;
  requiredCustomerInfo: string;
  productInstructions: string;
  refundEligibility: string;
  isFeatured: boolean;
  isBestSeller?: boolean;
  isMarkupExempt?: boolean;
  needsAdminReview?: boolean;
}

const RAW_SEED_PRODUCTS: RawSeedProduct[] = [
  // ===========================================================================
  // 1. GOOGLE GEMINI
  // ===========================================================================
  {
    id: '3c08f77c-ee98-40d1-ac21-2b11fbd297e1',
    name: 'Gemini AI Pro — اشتراك 18 شهراً',
    nameAr: 'Gemini AI Pro — اشتراك 18 شهراً',
    slug: 'gemini-ai-pro-18m',
    brand: 'Google',
    categoryId: 'ai-tools',
    subcategory: 'Assistants & LLMs',
    shortDescription:
      'الأكثر طلباً في السودان — اشتراك Google Gemini Advanced Pro لمدة 18 شهراً على إيميلك الشخصي مع مساحة 2TB + دورة احتراف Gemini الشاملة.',
    fullDescription:
      'احصل على أقوى نماذج الذكاء الاصطناعي من قوقل (Gemini 2.5 Pro وDeep Research وNotebookLM Plus) لمدة 18 شهراً كاملة على حساب Gmail الشخصي الخاص بك، مع مساحة تخزين سحابية 2 تيرابايت في Google One وتكامل مباشر مع Docs وGmail وSheets، بالإضافة إلى وصول كامل لدورة احتراف Gemini AI Pro الشاملة باللغة العربية.',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/8/8a/Google_Gemini_logo.svg',
    productType: 'personal_account',
    duration: '18 شهراً (سنة ونصف)',
    durationMonths: 18,
    includedFeatures:
      'نموذج Gemini 2.5 Pro المتقدم | ميزة البحث العميق Deep Research | تفعيل NotebookLM Plus | مساحة سحابية 2TB في Google One | شامل دورة احتراف Gemini بالعربية',
    activationMethod: 'تفعيل رسمي مباشر على حساب Gmail الشخصي الخاص بك عبر دعوة Google One AI Premium',
    deliveryMethod: 'إرسال رابط الدعوة والتفعيل الفوري في صفحة طلباتي وعبر البريد الإلكتروني',
    deliveryStatus: 'instant',
    warrantyDuration: 'ضمان كامل لمدة 18 شهراً',
    warrantyDays: 540,
    sourceCurrency: 'SDG',
    originalPriceInput: 432900,
    salePriceInput: 285300,
    isMarkupExempt: true,
    stockCount: 50,
    requiredCustomerInfo: 'أدخل بريدك الإلكتروني الشخصي (Gmail) المراد تفعيل اشتراك Gemini Pro عليه.',
    productInstructions:
      'بعد تأكيد الدفع ستصلك دعوة رسمية على بريدك Gmail، اضغط قبول الدعوة لتفعيل Gemini Advanced ومساحة 2TB فوراً.',
    refundEligibility: 'ضمان استرجاع أو استبدال خلال 7 أيام فقط من تاريخ الشراء في حال تعذر التفعيل أو وجود خلل فني.',
    isFeatured: true,
    isBestSeller: true,
  },
  {
    id: '672d2612-ed1c-437e-b32c-a90355e1b3e8',
    name: 'Google AI Pro 12m',
    nameAr: 'Google AI Pro 12m',
    slug: 'google-ai-pro-12m',
    brand: 'Google',
    categoryId: 'ai-tools',
    subcategory: 'Assistants & LLMs',
    shortDescription:
      'اشتراك Google Gemini AI Pro السنوي الفردي المستقل لمدة 12 شهراً للشركات والباحثين والمحترفين.',
    fullDescription:
      'اشتراك سنوي مستقل (12 شهراً) في Google One AI Premium يمنحك أولوية قصوى في نماذج Gemini 2.5 Pro وDeep Research ومساحة 2 تيرابايت قابلة للمشاركة العائلية.',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/8/8a/Google_Gemini_logo.svg',
    productType: 'personal_account',
    duration: 'سنة كاملة (12 شهراً)',
    durationMonths: 12,
    includedFeatures:
      'اشتراك سنوي فردي مستقل | مساحة 2TB قابلة للمشاركة | Gemini 2.5 Pro & Deep Research | دعم مخصص للأعمال',
    activationMethod: 'تفعيل رسمي مباشر على حساب Google الخاص بك',
    deliveryMethod: 'تسليم فوري في صفحة طلباتي',
    deliveryStatus: 'instant',
    warrantyDuration: 'ضمان رسمي لمدة 12 شهراً',
    warrantyDays: 365,
    sourceCurrency: 'SDG',
    originalPriceInput: 350000,
    salePriceInput: 175700,
    isMarkupExempt: true,
    stockCount: 20,
    requiredCustomerInfo: 'أدخل بريد Gmail الشخصي.',
    productInstructions: 'يتم التفعيل مباشرة على حسابك الشخصي دون الحاجة لتغيير كلمة المرور.',
    refundEligibility: 'ضمان استرجاع أو استبدال خلال 7 أيام فقط من تاريخ الشراء في حال تعذر التفعيل أو وجود خلل فني.',
    isFeatured: false,
    isBestSeller: false,
  },

  // ===========================================================================
  // 2. CANVA
  // ===========================================================================
  {
    id: '94a6f44e-2fa1-4924-a9b0-fde046e79d90',
    name: 'Canva Pro EDU 1 Year',
    nameAr: 'Canva Pro EDU 1 Year',
    slug: 'canva-pro-edu-1-year',
    brand: 'Canva',
    categoryId: 'design-creative',
    subcategory: 'Graphic Design',
    shortDescription:
      'اشتراك كانفا برو لمدة سنة كاملة على إيميلك الشخصي مع الخطوط العربية وأدوات الذكاء الاصطناعي + دورة التصميم الشاملة.',
    fullDescription:
      'افتح جميع القوالب الاحترافية، مكتبة الخطوط العربية الحصرية، وأدوات الذكاء الاصطناعي Magic Studio وإزالة الخلفية بضغطة زر لمدة سنة كاملة (12 شهراً) على حسابك الشخصي دون فقدان تصاميمك السابقة، شامل الدورة التدريبية الكاملة لاحتراف التصميم والهويات البصرية في Canva.',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/en/b/bb/Canva_Logo.svg',
    productType: 'invite',
    duration: 'سنة كاملة (12 شهراً)',
    durationMonths: 12,
    includedFeatures:
      'أكثر من 100 مليون قالب وصورة وعنصر مدفوع | دعم كامل للخطوط العربية ورفع الخطوط الخاصة | إزالة الخلفية للصور والفيديو | شامل دورة احتراف Canva بالعربية',
    activationMethod: 'دعوة انضمام رسمية فورية إلى بريدك الإلكتروني المسجل في Canva',
    deliveryMethod: 'إرسال الدعوة فوراً وتفعيل الحساب خلال دقائق',
    deliveryStatus: 'instant',
    warrantyDuration: 'ضمان كامل لمدة سنة (12 شهراً)',
    warrantyDays: 365,
    sourceCurrency: 'SDG',
    originalPriceInput: 166500,
    salePriceInput: 104444,
    isMarkupExempt: true,
    stockCount: 80,
    requiredCustomerInfo: 'أدخل البريد الإلكتروني المسجل في حسابك على موقع أو تطبيق Canva.',
    productInstructions:
      'افتح بريدك الإلكتروني واضغط على زر قبول الدعوة (Accept Invite) لتفعيل ميزات Canva Pro فوراً.',
    refundEligibility: 'ضمان استرجاع أو استبدال خلال 7 أيام فقط من تاريخ الشراء في حال تعذر التفعيل أو وجود خلل فني.',
    isFeatured: true,
    isBestSeller: true,
  },
  {
    id: '3487f505-e8be-4117-ae1e-cfb31898d5a8',
    name: 'Canva Business With Leonardo',
    nameAr: 'Canva Business With Leonardo',
    slug: 'canva-business-with-leonardo',
    brand: 'Canva',
    categoryId: 'design-creative',
    subcategory: 'Graphic Design',
    shortDescription:
      'باقة Canva للأعمال لمدة سنة كاملة مدمجة مع أدوات توليد الصور الاحترافية Leonardo AI للمصممين والوكالات.',
    fullDescription:
      'الحل المتكامل للوكالات الإعلانية والمصممين المحترفين: اشتراك Canva Business لإدارة الهويات البصرية (Brand Kits) مع تفعيل أدوات توليد الصور بالذكاء الاصطناعي عبر Leonardo AI.',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/en/b/bb/Canva_Logo.svg',
    productType: 'invite',
    duration: 'سنة كاملة (12 شهراً)',
    durationMonths: 12,
    includedFeatures:
      'إدارة الهويات البصرية Brand Kits | توليد الصور بالذكاء الاصطناعي Leonardo AI | مشاركة القوالب مع الفريق | ضمان سنة كاملة',
    activationMethod: 'تفعيل رسمي على بريدك الإلكتروني المسجل في Canva',
    deliveryMethod: 'تسليم فوري للدعوة والتفعيل في صفحة طلباتي',
    deliveryStatus: 'instant',
    warrantyDuration: 'ضمان كامل لمدة 12 شهراً',
    warrantyDays: 365,
    sourceCurrency: 'SDG',
    originalPriceInput: 499500,
    salePriceInput: 199800,
    stockCount: 25,
    requiredCustomerInfo: 'البريد الإلكتروني الخاص بحساب Canva.',
    productInstructions: 'اقبل دعوة الانضمام من بريدك الإلكتروني لتفعيل باقة الأعمال وLeonardo AI.',
    refundEligibility: 'ضمان استرجاع أو استبدال خلال 7 أيام فقط من تاريخ الشراء في حال تعذر التفعيل أو وجود خلل فني.',
    isFeatured: false,
    isBestSeller: false,
  },

  // ===========================================================================
  // 3. MICROSOFT
  // ===========================================================================
  {
    id: 'ab5a1693-2bae-4e65-9b80-94ca568e213d',
    name: 'Microsoft Office 2019 / 2021',
    nameAr: 'Microsoft Office 2019 / 2021',
    slug: 'microsoft-office-2019-2021',
    brand: 'Microsoft',
    categoryId: 'productivity-business',
    subcategory: 'Office Suites',
    shortDescription:
      'مفتاح تفعيل أصلي مدى الحياة لحزمة مايكروسوفت أوفيس (Excel, Word, PowerPoint) + دورة التحليل المالي والإكسل الشاملة.',
    fullDescription:
      'احصل على كود تفعيل رقمي أصلي (25 رمزاً) لحزمة Microsoft Office Professional Plus 2019 أو 2021 مدى الحياة على جهازك، يشمل Word وExcel وPowerPoint وOutlook وAccess مع دعم كامل للغة العربية، مرفقاً بالدورة التدريبية الشاملة للتحليل المالي وإتقان الأوفيس مع قوالب محاسبية جاهزة.',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg',
    productType: 'code',
    duration: 'ترخيص مدى الحياة (Lifetime)',
    durationMonths: 120,
    includedFeatures:
      'تفعيل رسمي لبرامج Excel وWord وPowerPoint وOutlook وAccess | كود أصلي مدى الحياة بدون اشتراك شهري | يدعم النواة 32 و64 بت واللغتين العربية والإنجليزية | شامل دورة المحاسبة والإكسل الشاملة',
    activationMethod: 'إدخال مفتاح المنتج المكون من 25 حرفاً مباشرة داخل أي برنامج من حزمة Office',
    deliveryMethod: 'تسليم فوري لكود التفعيل الرقمي ورابط التحميل الرسمي في صفحة طلباتي',
    deliveryStatus: 'instant',
    warrantyDuration: 'ضمان تفعيل مدى الحياة',
    warrantyDays: 3650,
    sourceCurrency: 'SDG',
    originalPriceInput: 499500,
    salePriceInput: 150000,
    stockCount: 60,
    requiredCustomerInfo: 'لا يتطلب بيانات خاصة — يظهر لك الكود الرقمي الأصلي فوراً بعد تأكيد الدفع.',
    productInstructions:
      'افتح برنامج Excel أو Word ثم اذهب إلى الحساب (Account) > تغيير مفتاح المنتج (Change Product Key) وأدخل الكود المكون من 25 رمزاً.',
    refundEligibility: 'ضمان استرجاع أو استبدال خلال 7 أيام فقط من تاريخ الشراء في حال تعذر التفعيل أو وجود خلل فني.',
    isFeatured: true,
    isBestSeller: true,
  },
  {
    id: 'a9d61255-b24d-4db9-89bf-696721cd1f2a',
    name: 'Windows 10/11 Pro Lifetime Activation',
    nameAr: 'Windows 10/11 Pro Lifetime Activation',
    slug: 'windows-10-11-pro-lifetime',
    brand: 'Microsoft',
    categoryId: 'productivity-business',
    subcategory: 'Operating Systems',
    shortDescription:
      'مفتاح تفعيل رقمي أصلي مدى الحياة لنظام التشغيل Windows 10 Pro أو Windows 11 Pro يقبل التحديثات والفورمات.',
    fullDescription:
      'فعّل نظام التشغيل Windows 10 Pro أو Windows 11 Pro بشكل رسمي ودائم عبر مفتاح Retail أصلي يرتبط بجهازك ويمنحك كافة تحديثات الأمان وميزات BitLocker وسطح المكتب البعيد.',
    imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg',
    productType: 'code',
    duration: 'مدى الحياة (Lifetime)',
    durationMonths: 120,
    includedFeatures:
      'مفتاح تفعيل Retail أصلي مدى الحياة | يعمل على Windows 10 Pro وWindows 11 Pro | يقبل إعادة التفعيل بعد الفورمات على نفس الجهاز',
    activationMethod: 'الإعدادات (Settings) > التحديث والأمان > التنشيط (Activation) > تغيير مفتاح المنتج',
    deliveryMethod: 'تسليم فوري للكود الرقمي (25 حرفاً) في صفحة طلباتي',
    deliveryStatus: 'instant',
    warrantyDuration: 'ضمان مدى الحياة',
    warrantyDays: 3650,
    sourceCurrency: 'SDG',
    originalPriceInput: 199800,
    salePriceInput: 133200,
    stockCount: 45,
    requiredCustomerInfo: 'لا يتطلب بيانات إضافية — يتم تسليم مفتاح التفعيل الرقمي مباشرة.',
    productInstructions:
      'انسخ الكود المكون من 25 حرفاً من صفحة طلباتي والصقه في إعدادات تنشيط الويندوز.',
    refundEligibility: 'ضمان استرجاع أو استبدال خلال 7 أيام فقط من تاريخ الشراء في حال تعذر التفعيل أو وجود خلل فني.',
    isFeatured: false,
    isBestSeller: false,
  },

  // ===========================================================================
  // 4. CAPCUT
  // ===========================================================================
  {
    id: '3f1743a3-7590-479a-97d7-484264e2e6bf',
    name: 'CapCut Pro 1m',
    nameAr: 'CapCut Pro 1m',
    slug: 'capcut-pro-1m',
    brand: 'CapCut',
    categoryId: 'design-creative',
    subcategory: 'Video Editing',
    shortDescription:
      'اشتراك كاب كات برو شهري لتصدير الفيديوهات بدقة 4K وتفعيل الترجمة التلقائية العربية + دورة المونتاج الاحترافي.',
    fullDescription:
      'اصنع فيديوهات ريلز وتيك توك ويوتيوب احترافية مع اشتراك CapCut Pro الأصلي الذي يفتح لك كافة المؤثرات البصرية، الفلاتر السينمائية، التسميات التوضيحية التلقائية بالعربية (Auto Captions)، وعزل الضوضاء والخلفية بالذكاء الاصطناعي على الموبايل والكمبيوتر، شامل دورة المونتاج المتقدمة.',
    imageUrl:
      "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' shape-rendering='geometricPrecision' fill-rule='evenodd' clip-rule='evenodd' viewBox='0 0 512 509.659'><rect width='512' height='509.659' rx='112' fill='%23ffffff'/><path fill='%23000000' fill-rule='nonzero' d='M109.095 181.505c2.223-19.532 18.316-34.578 37.955-35.483l167.194-.001a40.612 40.612 0 0130.095 17.427 42.152 42.152 0 016.39 14.915l49.135-24.364a2.185 2.185 0 013.141 1.674v27.628l.001.096a4.571 4.571 0 01-2.837 4.229l-135.63 67.336 135.324 66.948a4.695 4.695 0 013.142 4.08v27.685a2.266 2.266 0 01-3.613 1.821c-16.12-8.162-32.464-15.854-48.462-24.18a63.503 63.503 0 01-4.282 11.225 40.813 40.813 0 01-26.098 20.135 44.994 44.994 0 01-11.221.919l-155.833.003c-3.51 0-7.04 0-10.53-.266-18.089-2.705-32.049-17.363-33.869-35.565v-26.77a5.935 5.935 0 014.08-4.879c27.791-13.732 55.521-27.587 83.353-41.258l-84.17-41.748a5.41 5.41 0 01-3.223-4.918c-.042-8.876-.185-17.792-.042-26.689zm30.975.184c-1.674 3.367-.898 7.263-1.041 10.896 30.608 15.12 60.99 30.321 91.536 45.339 30.185-14.963 60.384-29.927 90.596-44.89 0-2.714.123-5.428 0-8.162a10.203 10.203 0 00-10.096-8.734h-.106l-161.565.001a10.082 10.082 0 00-9.345 5.55h.021zm-1.041 135.406c.142 3.673-.654 7.631 1.122 11.039a10.204 10.204 0 009.284 5.405l161.667.002.081-.001c3.618 0 6.961-1.94 8.754-5.081 2.04-3.57 1.102-7.855 1.305-11.773-30.26-14.936-60.48-30.118-90.801-44.89l-91.432 45.299h.02z'/></svg>",
    productType: 'account',
    duration: 'شهر كامل (30 يوماً)',
    durationMonths: 1,
    includedFeatures:
      'فتح جميع فلاتر ومؤثرات CapCut Pro بدون علامة مائية | الكتابة التلقائية للنصوص العربية Auto Captions | عزل الضوضاء الصوتية وتصدير 4K 60fps | شامل دورة احتراف المونتاج في CapCut',
    activationMethod: 'بيانات حساب CapCut Pro مفعل وجاهز لتسجيل الدخول على الهاتف والكمبيوتر',
    deliveryMethod: 'تسليم فوري لبيانات الحساب المفعل في صفحة طلباتي',
    deliveryStatus: 'instant',
    warrantyDuration: 'ضمان كامل لمدة 30 يوماً',
    warrantyDays: 30,
    sourceCurrency: 'SDG',
    originalPriceInput: 199800,
    salePriceInput: 58500,
    stockCount: 40,
    requiredCustomerInfo: 'يعمل مباشرة على تطبيق CapCut للاندرويد والايفون والكمبيوتر.',
    productInstructions:
      'سجّل الدخول بالبريد وكلمة المرور المرفقة في صفحة طلباتي للاستمتاع بكافة مزايا CapCut Pro فوراً.',
    refundEligibility: 'ضمان استرجاع أو استبدال خلال 7 أيام فقط من تاريخ الشراء في حال تعذر التفعيل أو وجود خلل فني.',
    isFeatured: true,
    isBestSeller: true,
  },
  {
    id: 'cba4ae23-c176-41af-8342-93d2f699093d',
    name: 'CapCut Pro – 6 Month Individual Plan',
    nameAr: 'CapCut Pro – 6 Month Individual Plan',
    slug: 'capcut-pro-6m-individual',
    brand: 'CapCut',
    categoryId: 'design-creative',
    subcategory: 'Video Editing',
    shortDescription:
      'خطة فردية لمدة 6 أشهر في CapCut Pro لمحرري الفيديو وصناع المحتوى المستمرين مع مساحة سحابية.',
    fullDescription:
      'وفّر أكثر مع الباقة نصف السنوية (6 أشهر) من CapCut Pro مع مساحة تخزين سحابية للمشاريع ومزامنة فورية بين الهاتف والكمبيوتر.',
    imageUrl:
      "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' shape-rendering='geometricPrecision' fill-rule='evenodd' clip-rule='evenodd' viewBox='0 0 512 509.659'><rect width='512' height='509.659' rx='112' fill='%23ffffff'/><path fill='%23000000' fill-rule='nonzero' d='M109.095 181.505c2.223-19.532 18.316-34.578 37.955-35.483l167.194-.001a40.612 40.612 0 0130.095 17.427 42.152 42.152 0 016.39 14.915l49.135-24.364a2.185 2.185 0 013.141 1.674v27.628l.001.096a4.571 4.571 0 01-2.837 4.229l-135.63 67.336 135.324 66.948a4.695 4.695 0 013.142 4.08v27.685a2.266 2.266 0 01-3.613 1.821c-16.12-8.162-32.464-15.854-48.462-24.18a63.503 63.503 0 01-4.282 11.225 40.813 40.813 0 01-26.098 20.135 44.994 44.994 0 01-11.221.919l-155.833.003c-3.51 0-7.04 0-10.53-.266-18.089-2.705-32.049-17.363-33.869-35.565v-26.77a5.935 5.935 0 014.08-4.879c27.791-13.732 55.521-27.587 83.353-41.258l-84.17-41.748a5.41 5.41 0 01-3.223-4.918c-.042-8.876-.185-17.792-.042-26.689zm30.975.184c-1.674 3.367-.898 7.263-1.041 10.896 30.608 15.12 60.99 30.321 91.536 45.339 30.185-14.963 60.384-29.927 90.596-44.89 0-2.714.123-5.428 0-8.162a10.203 10.203 0 00-10.096-8.734h-.106l-161.565.001a10.082 10.082 0 00-9.345 5.55h.021zm-1.041 135.406c.142 3.673-.654 7.631 1.122 11.039a10.204 10.204 0 009.284 5.405l161.667.002.081-.001c3.618 0 6.961-1.94 8.754-5.081 2.04-3.57 1.102-7.855 1.305-11.773-30.26-14.936-60.48-30.118-90.801-44.89l-91.432 45.299h.02z'/></svg>",
    productType: 'account',
    duration: '6 أشهر',
    durationMonths: 6,
    includedFeatures:
      'اشتراك 6 أشهر متصلة | مساحة سحابية لحفظ المشاريع | كافة أدوات الذكاء الاصطناعي للمونتاج | تصدير 4K HDR',
    activationMethod: 'حساب CapCut Pro فردي مفعل لمدة 6 أشهر',
    deliveryMethod: 'تسليم فوري في صفحة طلباتي',
    deliveryStatus: 'instant',
    warrantyDuration: 'ضمان كامل لمدة 6 أشهر',
    warrantyDays: 180,
    sourceCurrency: 'SDG',
    originalPriceInput: 666000,
    salePriceInput: 333000,
    stockCount: 20,
    requiredCustomerInfo: 'يعمل على كافة الأجهزة (موبايل وكمبيوتر).',
    productInstructions: 'سجل الدخول بالحساب المرسل إليك في تطبيق أو برنامج CapCut.',
    refundEligibility: 'ضمان استرجاع أو استبدال خلال 7 أيام فقط من تاريخ الشراء في حال تعذر التفعيل أو وجود خلل فني.',
    isFeatured: false,
    isBestSeller: false,
  },
];

export const SEED_PRODUCTS: Product[] = RAW_SEED_PRODUCTS.map((raw) => {
  const prices = computeProductPrices({
    sourceCurrency: raw.sourceCurrency,
    originalSdgPrice: raw.originalPriceInput,
    saleSdgPrice: raw.salePriceInput,
    multiplier: DEFAULT_STORE_SETTINGS.egpToSdgMultiplier,
  });

  const baseProduct: Product = {
    id: raw.id,
    name: raw.name,
    nameAr: raw.nameAr,
    slug: raw.slug,
    brand: raw.brand,
    categoryId: raw.categoryId,
    subcategory: raw.subcategory,
    shortDescription: raw.shortDescription,
    fullDescription: raw.fullDescription,
    imageUrl: raw.imageUrl,
    productType: raw.productType,
    duration: raw.duration,
    durationMonths: raw.durationMonths,
    includedFeatures: raw.includedFeatures,
    activationMethod: raw.activationMethod,
    deliveryMethod: raw.deliveryMethod,
    deliveryStatus: raw.deliveryStatus,
    warrantyDuration: raw.warrantyDuration,
    warrantyDays: raw.warrantyDays,
    sourceCurrency: raw.sourceCurrency,
    originalEgpPrice: prices.originalEgpPrice,
    saleEgpPrice: prices.saleEgpPrice,
    originalSdgPrice: prices.originalSdgPrice,
    baseSdgPrice: prices.saleSdgPrice,
    saleSdgPrice: prices.saleSdgPrice,
    isPriceUplifted15: false,
    isMarkupExempt: raw.isMarkupExempt ?? false,
    discountPercentage: prices.discountPercentage,
    isConverted: prices.isConverted,
    stockCount: raw.stockCount,
    requiredCustomerInfo: raw.requiredCustomerInfo,
    productInstructions: raw.productInstructions,
    refundEligibility: raw.refundEligibility,
    isFeatured: raw.isFeatured,
    isBestSeller: raw.isBestSeller ?? false,
    isPublished: true,
    needsAdminReview: raw.needsAdminReview ?? false,
    createdAt: '2026-03-31T10:00:00.000Z',
    updatedAt: '2026-03-31T10:00:00.000Z',
  };

  return applyOneTime15PercentUplift(
    baseProduct,
    DEFAULT_STORE_SETTINGS.serviceMarkupPercent ?? 15
  );
});

export const SEED_PROFESSIONAL_SERVICES: ProfessionalService[] = [];

