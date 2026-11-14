import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  computeProductPrices,
  convertEgpToSdg,
  filterAndSortProducts,
  formatSdg,
  isDuplicateTransactionRef,
  validateReceiptFile,
} from './pricing';
import { CatalogFilterState, Order, Product } from '../types/marketplace';

test('Mandatory Sudanese Pricing Conversion Table (SDG = EGP × 300)', () => {
  const cases: Array<[number, number]> = [
    [111, 33300],
    [195, 58500],
    [278, 83400],
    [444, 133200],
    [777, 233100],
    [1110, 333000],
    [1887, 566100],
    [3329, 998700],
  ];

  for (const [egp, expectedSdg] of cases) {
    assert.equal(convertEgpToSdg(egp, 300), expectedSdg, `${egp} EGP must equal ${expectedSdg} SDG`);
  }
});

test('computeProductPrices converts original and sale EGP prices separately and avoids double conversion', () => {
  // Example from prompt: original 555 EGP, sale 111 EGP -> 166,500 SDG and 33,300 SDG (80% off)
  const converted = computeProductPrices({
    sourceCurrency: 'EGP',
    originalEgpPrice: 555,
    saleEgpPrice: 111,
    multiplier: 300,
  });

  assert.equal(converted.originalSdgPrice, 166500);
  assert.equal(converted.saleSdgPrice, 33300);
  assert.equal(converted.effectiveSdgPrice, 33300);
  assert.equal(converted.discountPercentage, 80);
  assert.equal(converted.isConverted, true);

  // Passing already-converted values with isConverted: true must NOT double-multiply
  const secondPass = computeProductPrices({
    sourceCurrency: 'EGP',
    originalEgpPrice: converted.originalEgpPrice,
    saleEgpPrice: converted.saleEgpPrice,
    originalSdgPrice: converted.originalSdgPrice,
    saleSdgPrice: converted.saleSdgPrice,
    isConverted: true,
    multiplier: 300,
  });

  assert.equal(secondPass.originalSdgPrice, 166500);
  assert.equal(secondPass.saleSdgPrice, 33300);

  // Admin updating multiplier to 350 with forceRecalculateFromEgp: true recalculates cleanly from EGP source
  const repriced = computeProductPrices({
    sourceCurrency: 'EGP',
    originalEgpPrice: converted.originalEgpPrice,
    saleEgpPrice: converted.saleEgpPrice,
    originalSdgPrice: converted.originalSdgPrice,
    saleSdgPrice: converted.saleSdgPrice,
    isConverted: true,
    multiplier: 350,
    forceRecalculateFromEgp: true,
  });

  assert.equal(repriced.originalSdgPrice, 555 * 350);
  assert.equal(repriced.saleSdgPrice, 111 * 350);
});

test('computeProductPrices supports direct SDG pricing without fabricating EGP source price', () => {
  const directSdg = computeProductPrices({
    sourceCurrency: 'SDG',
    originalSdgPrice: 120000,
    saleSdgPrice: 90000,
  });

  assert.equal(directSdg.originalEgpPrice, null);
  assert.equal(directSdg.saleEgpPrice, null);
  assert.equal(directSdg.originalSdgPrice, 120000);
  assert.equal(directSdg.saleSdgPrice, 90000);
  assert.equal(directSdg.discountPercentage, 25);
});

test('formatSdg displays Sudanese currency label correctly', () => {
  assert.equal(formatSdg(33300, 'ar'), '33,300 ج.س');
  assert.equal(formatSdg(998700, 'en'), '998,700 SDG');
});

test('calculateCartTotals validates server prices and applies coupon discounts accurately', () => {
  const sampleProduct: Product = {
    id: 'canva-edu',
    name: 'Canva Pro EDU 3 Years',
    nameAr: 'كانفا برو التعليمي 3 سنوات',
    slug: 'canva-pro-edu-3y',
    brand: 'Canva',
    categoryId: 'design-creative',
    subcategory: 'Design',
    shortDescription: 'Canva Pro 3 years',
    fullDescription: 'Full description',
    imageUrl: '',
    productType: 'invite',
    duration: '3 سنوات',
    durationMonths: 36,
    includedFeatures: 'All Pro features',
    activationMethod: 'Invite to personal email',
    deliveryMethod: 'Email invitation',
    deliveryStatus: '1_3_hours',
    warrantyDuration: 'ضمان كامل',
    warrantyDays: 730,
    sourceCurrency: 'EGP',
    originalEgpPrice: 555,
    saleEgpPrice: 111,
    originalSdgPrice: 166500,
    saleSdgPrice: 33300,
    discountPercentage: 80,
    isConverted: true,
    stockCount: 5,
    requiredCustomerInfo: 'البريد الإلكتروني',
    productInstructions: '',
    refundEligibility: 'قابل للاسترداد قبل التفعيل',
    isFeatured: true,
    isPublished: true,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  };

  const map = new Map<string, Product>([[sampleProduct.id, sampleProduct]]);
  const result = calculateCartTotals(
    [{ productId: 'canva-edu', quantity: 2, activationEmail: 'user@example.com' }],
    map,
    'ZOLAK10'
  );

  assert.equal(result.totalQuantity, 2);
  assert.equal(result.subtotalSdg, 66600);
  assert.equal(result.couponDiscountSdg, 6660);
  assert.equal(result.totalSdg, 59940);
});

test('filterAndSortProducts filters by Arabic/English query, delivery status, and sorts by SDG price', () => {
  const p1: Product = {
    id: 'p1',
    name: 'Gemini AI Pro 18m',
    nameAr: 'جيميني برو 18 شهر',
    slug: 'gemini-ai-pro-18m',
    brand: 'Google',
    categoryId: 'ai-tools',
    subcategory: 'AI',
    shortDescription: 'Google AI Pro',
    fullDescription: 'Google AI Pro 18 months',
    imageUrl: '',
    productType: 'personal_account',
    duration: '18 شهر',
    durationMonths: 18,
    includedFeatures: '2TB + Gemini Advanced',
    activationMethod: 'على حسابك الشخصي',
    deliveryMethod: 'تفعيل مباشر',
    deliveryStatus: 'instant',
    warrantyDuration: '18 شهر',
    warrantyDays: 540,
    sourceCurrency: 'EGP',
    originalEgpPrice: 444,
    saleEgpPrice: null,
    originalSdgPrice: 133200,
    saleSdgPrice: 133200,
    discountPercentage: 0,
    isConverted: true,
    stockCount: 10,
    requiredCustomerInfo: 'بريد Gmail',
    productInstructions: '',
    refundEligibility: 'ضمان كامل',
    isFeatured: true,
    isPublished: true,
    createdAt: '2026-01-02T00:00:00Z',
    updatedAt: '2026-01-02T00:00:00Z',
  };

  const p2: Product = {
    ...p1,
    id: 'p2',
    name: 'Canva Pro EDU',
    nameAr: 'كانفا برو',
    slug: 'canva-pro',
    brand: 'Canva',
    categoryId: 'design-creative',
    deliveryStatus: '1_3_hours',
    originalSdgPrice: 166500,
    saleSdgPrice: 33300,
    discountPercentage: 80,
  };

  const defaultFilter: CatalogFilterState = {
    query: '',
    categoryId: 'all',
    minPriceSdg: null,
    maxPriceSdg: null,
    durationFilter: 'all',
    onlyImmediateDelivery: false,
    onlyManualActivation: false,
    onlyAvailable: false,
    onlyDiscounted: false,
    onlyWithWarranty: false,
    sortBy: 'price_asc',
  };

  const byPriceAsc = filterAndSortProducts([p1, p2], defaultFilter);
  assert.equal(byPriceAsc[0].id, 'p2');
  assert.equal(byPriceAsc[1].id, 'p1');

  const onlyInstant = filterAndSortProducts([p1, p2], {
    ...defaultFilter,
    onlyImmediateDelivery: true,
  });
  assert.equal(onlyInstant.length, 1);
  assert.equal(onlyInstant[0].id, 'p1');
});

test('validateReceiptFile and isDuplicateTransactionRef enforce Bankak receipt security rules', () => {
  assert.equal(
    validateReceiptFile({ name: 'receipt.jpg', type: 'image/jpeg', size: 250000 }).valid,
    true
  );
  assert.equal(
    validateReceiptFile({ name: 'malware.exe', type: 'application/x-msdownload', size: 1000 }).valid,
    false
  );
  assert.equal(
    validateReceiptFile({ name: 'huge.png', type: 'image/png', size: 9 * 1024 * 1024 }).valid,
    false
  );

  const existingOrders: Order[] = [
    {
      id: 'ord_1',
      orderNumber: 'ZLK-1001',
      userId: 'u1',
      customerName: 'أحمد',
      customerEmail: 'a@b.com',
      customerPhone: '',
      itemsSummary: 'Canva Pro',
      totalQuantity: 1,
      subtotalSdg: 33300,
      discountSdg: 0,
      totalSdg: 33300,
      couponCode: '',
      customerNotes: '',
      paymentStatus: 'confirmed',
      fulfillmentStatus: 'delivered',
      bankakTransactionRef: 'BNK-99887766',
      bankakPaymentDate: '2026-10-21',
      receiptFileName: 'r.png',
      receiptDataUrl: 'data:image/png;base64,iVBOR',
      deliveryContent: '',
      adminReviewNote: '',
      createdAt: '2026-10-21T00:00:00Z',
      updatedAt: '2026-10-21T00:00:00Z',
    },
  ];

  assert.equal(isDuplicateTransactionRef('bnk-99887766', existingOrders, 'ord_2'), true);
  assert.equal(isDuplicateTransactionRef('BNK-11223344', existingOrders, 'ord_2'), false);
});

test('SEED_PRODUCTS features ONLY Canva, Gemini, Microsoft, and CapCut (100% instant) with updated prices and Google AI Plus 3m FW deleted', async () => {
  const { SEED_PRODUCTS, SEED_PROFESSIONAL_SERVICES, DEFAULT_STORE_SETTINGS } = await import('../data/seedCatalog');
  assert.equal(SEED_PRODUCTS.length, 8, 'Catalog must contain the 8 verified products after deleting Google AI Plus 3m FW');
  assert.equal(SEED_PROFESSIONAL_SERVICES.length, 0, 'Manual non-instant professional services must be deleted');
  assert.equal(DEFAULT_STORE_SETTINGS.supportEmail, 'zolakacademy@gmail.com');
  assert.equal(DEFAULT_STORE_SETTINGS.supportWhatsapp, 'https://chat.whatsapp.com/HBdtUH1kWAoLCm6tSMLpSB');
  assert.equal(DEFAULT_STORE_SETTINGS.bankakBeneficiaryName, 'ياسر امير جابر البكرى');
  assert.equal(DEFAULT_STORE_SETTINGS.bankakAccountNumber, '1543736');
  assert.ok(DEFAULT_STORE_SETTINGS.bankakBranch.includes('سعد قشرة'));
  assert.ok(DEFAULT_STORE_SETTINGS.bankakInstructionsAr.includes('ياسر امير جابر البكرى'));
  assert.ok(DEFAULT_STORE_SETTINGS.bankakInstructionsAr.includes('+249999009924'));
  assert.ok(DEFAULT_STORE_SETTINGS.bankakInstructionsAr.includes('1 إلى 3 أيام'));
  assert.ok(DEFAULT_STORE_SETTINGS.paymentConfirmationGuidanceAr.includes('+249999009924'));

  // Verify Google AI Plus 3m FW is completely deleted
  assert.equal(
    SEED_PRODUCTS.some(
      (p) => p.id === '5589eeaa-d98a-4c43-9d49-0e08d88503a5' || p.slug === 'google-ai-plus-3m-fw'
    ),
    false,
    'Google AI Plus 3m FW must be deleted from SEED_PRODUCTS'
  );

  const allowedBrands = new Set(['Google', 'Canva', 'Microsoft', 'CapCut']);
  for (const prod of SEED_PRODUCTS) {
    assert.equal(
      allowedBrands.has(prod.brand),
      true,
      `Product ${prod.name} has unexpected brand ${prod.brand}`
    );
  }

  // 1. Gemini AI Pro 18m -> 285,300 SDG
  const gemini18m = SEED_PRODUCTS.find((p) => p.id === '3c08f77c-ee98-40d1-ac21-2b11fbd297e1')!;
  assert.ok(gemini18m);
  assert.equal(gemini18m.saleSdgPrice, 285300, 'Gemini AI Pro 18m price must be 285,300 SDG');
  assert.equal(gemini18m.durationMonths, 18);
  assert.equal(gemini18m.isBestSeller, true);

  // 2. Google AI Pro 12m -> 175,700 SDG
  const google12m = SEED_PRODUCTS.find((p) => p.id === '672d2612-ed1c-437e-b32c-a90355e1b3e8')!;
  assert.ok(google12m);
  assert.equal(google12m.saleSdgPrice, 175700, 'Google AI Pro 12m price must be 175,700 SDG');
  assert.equal(google12m.durationMonths, 12);

  // 3. Canva Pro EDU 1 Year -> 104,444 SDG (learner: 94,000 SDG) and 1 Year (12 months)
  const canva1y = SEED_PRODUCTS.find((p) => p.id === '94a6f44e-2fa1-4924-a9b0-fde046e79d90')!;
  assert.ok(canva1y);
  assert.equal(canva1y.name, 'Canva Pro EDU 1 Year');
  assert.equal(canva1y.nameAr, 'Canva Pro EDU 1 Year');
  assert.equal(canva1y.duration, 'سنة كاملة (12 شهراً)');
  assert.equal(canva1y.durationMonths, 12);
  assert.equal(canva1y.saleSdgPrice, 104444, 'Canva Pro EDU 1 Year price must be 104,444 SDG');

  for (const prod of SEED_PRODUCTS) {
    assert.equal(
      prod.deliveryStatus,
      'instant',
      `Service ${prod.name} must have instant deliveryStatus`
    );
    assert.ok(prod.stockCount > 0, `Service ${prod.name} must be in stock for immediate code/access`);
    assert.ok(
      prod.activationMethod.includes('فوري') || prod.deliveryMethod.includes('فوري'),
      `Service ${prod.name} must explicitly state immediate code/access in its condition`
    );

    assert.ok(
      prod.refundEligibility.includes('7 أيام فقط'),
      `Service ${prod.name} must enforce the 7-day refund policy (7 أيام فقط)`
    );

    const serialized = JSON.stringify(prod).toLowerCase();
    assert.equal(
      serialized.includes('proskill'),
      false,
      `Product ${prod.id} must not contain any ProSkill reference`
    );
  }
});

test('Zolak Academy LMS: 6 complete YouTube-backed courses (Canva 7-video playlist, Gemini, CapCut 26-chapter video, Excel 20-chapter video, English for Organizations 12-video playlist, CV Writing video), 100% free, quiz grading, and certificate eligibility', async () => {
  const { SEED_COURSES } = await import('../data/seedAcademy');
  const {
    calculateCourseProgressPercent,
    gradeQuizSubmission,
    canIssueCourseCertificate,
    buildCertificateRecord,
    canAccessCourseMaterial,
  } = await import('./lmsLogic');

  assert.equal(SEED_COURSES.length, 6, 'Should have the 6 complete YouTube-backed courses');
  const expectedCourseIds = [
    'course-canva-complete',
    'course-gemini-complete',
    'course-capcut-complete',
    'course-excel-complete',
    'course-english-organizations',
    'course-cv-writing',
  ];
  assert.deepEqual(
    SEED_COURSES.map((c) => c.id),
    expectedCourseIds
  );

  // Verify Canva course has all 7 playlist videos embedded
  const canvaCourse = SEED_COURSES.find((c) => c.id === 'course-canva-complete')!;
  const canvaVideoIds = canvaCourse.modules.flatMap((m) =>
    m.lessons.map((l) => l.videoConfig.videoId)
  );
  assert.deepEqual(canvaVideoIds, [
    'bc3T2a0PA3I',
    'fFiJigoicMc',
    'AjnSbwAQeTY',
    'wEzqqOA9luo',
    'HEDNNdIGaH8',
    'ZaW52HvYgnc',
    'x0wFIZiywZ8',
  ]);

  // Verify Gemini, CapCut, and Excel courses embed the exact requested YouTube video IDs
  const geminiCourseCheck = SEED_COURSES.find((c) => c.id === 'course-gemini-complete')!;
  assert.equal(geminiCourseCheck.modules[0].lessons[0].videoConfig.videoId, 'JxUaznXmn5w');
  assert.equal(
    geminiCourseCheck.relatedServiceIds.includes('5589eeaa-d98a-4c43-9d49-0e08d88503a5'),
    false,
    'Deleted Google AI Plus 3m FW must not be in Gemini course relatedServiceIds'
  );

  const capcutCourseCheck = SEED_COURSES.find((c) => c.id === 'course-capcut-complete')!;
  assert.equal(capcutCourseCheck.modules[0].lessons[0].videoConfig.videoId, 'bSiemfHdFtI');

  const excelCourseCheck = SEED_COURSES.find((c) => c.id === 'course-excel-complete')!;
  assert.equal(excelCourseCheck.modules[0].lessons[0].videoConfig.videoId, 'tBZ6LSil3-0');

  // Verify English for Organizations course uses playlist PLvBw4OilVA0oe3BSGnKyXv_TNGjJjQYlQ (12 videos) and connects to Gemini Pro Offer
  const englishOrgsCourse = SEED_COURSES.find((c) => c.id === 'course-english-organizations')!;
  const englishOrgsVideoIds = englishOrgsCourse.modules.flatMap((m) =>
    m.lessons.map((l) => l.videoConfig.videoId)
  );
  assert.deepEqual(englishOrgsVideoIds, [
    't4oEWix7_kc',
    'hyHvvJuR5i4',
    'TEBvu6KCAbY',
    'jfO00tII8jY',
    'leohutdA5Lc',
    '6HpLZjf5CPk',
    'mwSqrEyrTa4',
    'KmPNSKy5fbo',
    'oWP0K803_aE',
    'pwzzO6peVWY',
    'VNoBuKG0QIY',
    'C2CEQdEAMnU',
  ]);
  assert.equal(
    englishOrgsCourse.modules[0].lessons[0].videoConfig.playlistId,
    'PLvBw4OilVA0oe3BSGnKyXv_TNGjJjQYlQ'
  );
  assert.deepEqual(englishOrgsCourse.relatedServiceIds, [
    '3c08f77c-ee98-40d1-ac21-2b11fbd297e1',
    '672d2612-ed1c-437e-b32c-a90355e1b3e8',
  ]);

  // Verify CV Writing course uses video BrjR92J1TAE and connects to Canva Offer
  const cvWritingCourse = SEED_COURSES.find((c) => c.id === 'course-cv-writing')!;
  assert.equal(cvWritingCourse.modules[0].lessons[0].videoConfig.videoId, 'BrjR92J1TAE');
  assert.equal(
    cvWritingCourse.relatedServiceIds.includes('94a6f44e-2fa1-4924-a9b0-fde046e79d90'),
    true,
    'CV Writing course must connect to Canva Pro EDU 1 Year offer'
  );

  const freeCourses = SEED_COURSES.filter((c) => c.accessType === 'free' && c.priceSdg === 0);
  assert.equal(freeCourses.length, 6, 'All 6 courses in Zolak Academy must be 100% free (accessType = free, priceSdg = 0)');
  for (const c of SEED_COURSES) {
    assert.ok(c.relatedServiceIds.length > 0, `Course ${c.id} must be connected to at least 1 digital service`);
    assert.ok(c.sourceResearchRecord, `Course ${c.id} must have a verified sourceResearchRecord`);
    for (const m of c.modules) {
      for (const l of m.lessons) {
        assert.equal(l.videoConfig.provider, 'youtube_embed', `Lesson ${l.id} must use official youtube_embed`);
        assert.ok(l.articleContentAr.length > 80, `Lesson ${l.id} must have original Arabic explanation`);
        for (const mat of l.materials) {
          assert.equal(mat.isRestrictedToEnrolled, false, `Material ${mat.id} must be freely accessible`);
        }
      }
    }
  }

  const course = SEED_COURSES[0];
  const allLessonIds = course.modules.flatMap((m) => m.lessons.map((l) => l.id));
  assert.ok(allLessonIds.length >= 2);

  // 0% progress when no lessons completed
  assert.equal(calculateCourseProgressPercent(course, []), 0);
  // Partial progress
  assert.equal(
    calculateCourseProgressPercent(course, [allLessonIds[0]]),
    Math.round((1 / allLessonIds.length) * 100)
  );
  // 100% progress
  assert.equal(calculateCourseProgressPercent(course, allLessonIds), 100);

  // Test quiz grading with passing answers
  const passingAnswers: Record<string, string | number | number[]> = {};
  for (const q of course.finalQuiz.questions) {
    if (q.type === 'mcq' || q.type === 'true_false') {
      passingAnswers[q.id] = q.correctOptionIndex ?? 0;
    } else if (q.type === 'multi_select') {
      passingAnswers[q.id] = q.correctOptionIndices ?? [];
    } else if (q.type === 'fill_blank' || q.type === 'short_answer') {
      passingAnswers[q.id] = (q.acceptableAnswersAr && q.acceptableAnswersAr[0]) || '';
    }
  }

  const passAttempt = gradeQuizSubmission(course.finalQuiz, 'student_1', passingAnswers);
  assert.equal(passAttempt.scorePercent, 100);
  assert.equal(passAttempt.passed, true);

  // Failing quiz attempt
  const failAttempt = gradeQuizSubmission(course.finalQuiz, 'student_1', {});
  assert.equal(failAttempt.scorePercent, 0);
  assert.equal(failAttempt.passed, false);

  // Certificate cannot be issued before 100% lessons + quiz pass
  const partialEnrollment = {
    id: 'enr_1',
    userId: 'student_1',
    studentName: 'محمد عبدالله',
    studentEmail: 'mohamed@zolak.sd',
    courseId: course.id,
    status: 'active' as const,
    completedLessonIds: [allLessonIds[0]],
    lastAccessedLessonId: allLessonIds[0],
    videoResumeSeconds: {},
    progressPercent: 50,
    quizPassed: true,
    bestQuizScorePercent: 100,
    enrolledAt: '2026-03-01T00:00:00Z',
    updatedAt: '2026-03-01T00:00:00Z',
  };
  assert.equal(canIssueCourseCertificate(course, partialEnrollment), false);

  const completedEnrollment = {
    ...partialEnrollment,
    completedLessonIds: allLessonIds,
    progressPercent: 100,
    quizPassed: true,
  };
  assert.equal(canIssueCourseCertificate(course, completedEnrollment), true);

  const cert = buildCertificateRecord({ course, enrollment: completedEnrollment });
  assert.ok(cert.certificateNumber.startsWith('ZLK-CERT-'));
  assert.equal(cert.isRevoked, false);

  // Material access control (free course always allows access)
  assert.equal(
    canAccessCourseMaterial({
      course,
      isFreePreview: false,
      isRestrictedToEnrolled: true,
      enrollment: completedEnrollment,
      isAdmin: false,
    }),
    true
  );
});

test('Course Completion Rewards & Service Pricing (+15% uplift, idempotency, -10% learner discount, ownership & single-use validation)', async () => {
  const { SEED_PRODUCTS } = await import('../data/seedCatalog');
  const { SEED_COURSES } = await import('../data/seedAcademy');
  const {
    calculateServicePricing,
    applyOneTime15PercentUplift,
    validateRewardCodeForCart,
    calculateCartTotals,
  } = await import('./pricing');
  const { generateCourseRewardCode } = await import('./lmsLogic');

  const geminiService = SEED_PRODUCTS.find((p) => p.id === '3c08f77c-ee98-40d1-ac21-2b11fbd297e1')!; // Gemini AI Pro 18m (285,300 -> learner: 256,770)
  const google12mService = SEED_PRODUCTS.find((p) => p.id === '672d2612-ed1c-437e-b32c-a90355e1b3e8')!; // Google AI Pro 12m (175,700 -> learner: 158,130)
  const canvaService = SEED_PRODUCTS.find((p) => p.id === '94a6f44e-2fa1-4924-a9b0-fde046e79d90')!; // Canva Pro EDU 1 Year (104,444 -> learner: 94,000)
  const officeService = SEED_PRODUCTS.find((p) => p.id === 'ab5a1693-2bae-4e65-9b80-94ca568e213d')!; // Microsoft Office (base: 150,000 -> +15%: 172,500)

  // 1a. Reference pricing formula test: 84,700 -> 97,405 (+15%) -> 87,665 (-10%)
  const refBreakdown = calculateServicePricing({
    baseSdgPrice: 84700,
    globalMarkupPercent: 15,
    courseDiscountPercent: 10,
  });
  assert.equal(refBreakdown.baseSdgPrice, 84700);
  assert.equal(refBreakdown.markupAmountSdg, 12705);
  assert.equal(refBreakdown.sellingSdgPrice, 97405);
  assert.equal(refBreakdown.courseDiscountAmountSdg, 9740);
  assert.equal(refBreakdown.courseDiscountedSdgPrice, 87665);

  // 1b. Updated catalog prices and -10% learner completion discounts
  const geminiBreakdown = calculateServicePricing(geminiService, {
    serviceMarkupPercent: 15,
    courseCompletionDiscountPercent: 10,
  });
  assert.equal(geminiBreakdown.sellingSdgPrice, 285300);
  assert.equal(geminiBreakdown.courseDiscountAmountSdg, 28530);
  assert.equal(geminiBreakdown.courseDiscountedSdgPrice, 256770);

  const google12mBreakdown = calculateServicePricing(google12mService, {
    serviceMarkupPercent: 15,
    courseCompletionDiscountPercent: 10,
  });
  assert.equal(google12mBreakdown.sellingSdgPrice, 175700);
  assert.equal(google12mBreakdown.courseDiscountAmountSdg, 17570);
  assert.equal(google12mBreakdown.courseDiscountedSdgPrice, 158130);

  const canvaBreakdown = calculateServicePricing(canvaService, {
    serviceMarkupPercent: 15,
    courseCompletionDiscountPercent: 10,
  });
  assert.equal(canvaBreakdown.sellingSdgPrice, 104444);
  assert.equal(canvaBreakdown.courseDiscountAmountSdg, 10444);
  assert.equal(canvaBreakdown.courseDiscountedSdgPrice, 94000);

  // 2. Idempotency: applying the 15% uplift again never increases the price a second time
  const upliftedOnce = applyOneTime15PercentUplift(officeService, 15);
  const upliftedTwice = applyOneTime15PercentUplift(upliftedOnce, 15);
  assert.equal(upliftedOnce.saleSdgPrice, 172500);
  assert.equal(upliftedTwice.saleSdgPrice, 172500);
  assert.equal(upliftedTwice.baseSdgPrice, 150000);

  // 3. Non-completed course cannot generate a reward code
  const geminiCourse = SEED_COURSES.find((c) => c.id === 'course-gemini-complete')!;
  const allLessonIds = geminiCourse.modules.flatMap((m) => m.lessons.map((l) => l.id));
  const incompleteEnrollment = {
    id: 'enr_inc',
    userId: 'user_learner_1',
    studentName: 'أحمد السوداني',
    studentEmail: 'ahmed@zolak.sd',
    courseId: geminiCourse.id,
    status: 'active' as const,
    completedLessonIds: [allLessonIds[0]],
    lastAccessedLessonId: allLessonIds[0],
    videoResumeSeconds: {},
    progressPercent: 33,
    quizPassed: false,
    bestQuizScorePercent: 0,
    enrolledAt: '2026-10-01T00:00:00Z',
    updatedAt: '2026-10-01T00:00:00Z',
  };
  const blockedReward = generateCourseRewardCode({
    course: geminiCourse,
    enrollment: incompleteEnrollment,
    existingCodes: [],
    discountPercent: 10,
    expiryDays: 30,
  });
  assert.equal(blockedReward, null, 'Incomplete course must not generate a reward code');

  // 4. Completing a free course generates 1 unique reward code, and re-completing returns the same code idempotently
  const completedEnrollment = {
    ...incompleteEnrollment,
    status: 'completed' as const,
    completedLessonIds: allLessonIds,
    progressPercent: 100,
    quizPassed: true,
    bestQuizScorePercent: 100,
  };
  const issuedFirst = generateCourseRewardCode({
    course: geminiCourse,
    enrollment: completedEnrollment,
    existingCodes: [],
    discountPercent: 10,
    expiryDays: 30,
    nowIso: '2026-10-01T10:00:00.000Z',
  });
  assert.ok(issuedFirst, 'Completed course must generate a reward code');
  assert.equal(issuedFirst.isNew, true);
  assert.ok(issuedFirst.reward.code.startsWith('ZLK-RWD-'));
  assert.equal(issuedFirst.reward.discountPercent, 10);
  assert.equal(issuedFirst.reward.status, 'available');
  assert.ok(issuedFirst.reward.eligibleServiceIds.includes(geminiService.id));

  const issuedSecond = generateCourseRewardCode({
    course: geminiCourse,
    enrollment: completedEnrollment,
    existingCodes: [issuedFirst.reward],
    discountPercent: 10,
    expiryDays: 30,
    nowIso: '2026-10-02T10:00:00.000Z',
  });
  assert.ok(issuedSecond);
  assert.equal(issuedSecond.isNew, false, 'Completing the same course again must not create a duplicate code');
  assert.equal(issuedSecond.reward.code, issuedFirst.reward.code);

  // 5. Reward code applies 10% discount to the connected service (285,300 -> 256,770)
  const productsMap = new Map(SEED_PRODUCTS.map((p) => [p.id, p]));
  const cartTotalsValid = calculateCartTotals(
    [{ productId: geminiService.id, quantity: 1 }],
    productsMap,
    issuedFirst.reward.code,
    {
      rewardCodes: [issuedFirst.reward],
      currentUserId: 'user_learner_1',
      allowDiscountStacking: false,
      nowIso: '2026-10-05T10:00:00.000Z',
    }
  );
  assert.equal(cartTotalsValid.baseSubtotalSdg, 285300);
  assert.equal(cartTotalsValid.subtotalSdg, 285300);
  assert.equal(cartTotalsValid.couponDiscountSdg, 28530);
  assert.equal(cartTotalsValid.totalSdg, 256770);
  assert.equal(cartTotalsValid.appliedRewardCode?.code, issuedFirst.reward.code);
  assert.equal(cartTotalsValid.validItems[0].baseUnitSdgPrice, 285300);
  assert.equal(cartTotalsValid.validItems[0].unitSdgPrice, 285300);
  assert.equal(cartTotalsValid.validItems[0].itemDiscountSdg, 28530);
  assert.equal(cartTotalsValid.validItems[0].finalLineTotalSdg, 256770);

  // 6. Reward code is rejected for an unrelated service (e.g. Canva Pro with a Gemini reward code)
  const unrelatedValidation = validateRewardCodeForCart({
    codeInput: issuedFirst.reward.code,
    rewardCodes: [issuedFirst.reward],
    currentUserId: 'user_learner_1',
    cartItems: [{ productId: canvaService.id, quantity: 1 }],
    productsById: productsMap,
    nowIso: '2026-10-05T10:00:00.000Z',
  });
  assert.equal(unrelatedValidation.valid, false);
  assert.equal(unrelatedValidation.reasonCode, 'ineligible_service');

  // 7. Reward code is rejected for a different customer account
  const wrongUserValidation = validateRewardCodeForCart({
    codeInput: issuedFirst.reward.code,
    rewardCodes: [issuedFirst.reward],
    currentUserId: 'another_user_999',
    cartItems: [{ productId: geminiService.id, quantity: 1 }],
    productsById: productsMap,
    nowIso: '2026-10-05T10:00:00.000Z',
  });
  assert.equal(wrongUserValidation.valid, false);
  assert.equal(wrongUserValidation.reasonCode, 'wrong_user');

  // 8. Reward code cannot be redeemed more than once
  const redeemedCode = { ...issuedFirst.reward, status: 'redeemed' as const };
  const redeemedValidation = validateRewardCodeForCart({
    codeInput: redeemedCode.code,
    rewardCodes: [redeemedCode],
    currentUserId: 'user_learner_1',
    cartItems: [{ productId: geminiService.id, quantity: 1 }],
    productsById: productsMap,
    nowIso: '2026-10-05T10:00:00.000Z',
  });
  assert.equal(redeemedValidation.valid, false);
  assert.equal(redeemedValidation.reasonCode, 'already_used');

  // 9. One-button "Try Now with the Course" (COURSE10) applies immediate 10% discount on Canva 1 Year (104,444 -> 94,000)
  const tryNowCanva = calculateCartTotals(
    [{ productId: canvaService.id, quantity: 1 }],
    productsMap,
    'COURSE10'
  );
  assert.equal(tryNowCanva.subtotalSdg, 104444);
  assert.equal(tryNowCanva.couponDiscountSdg, 10444);
  assert.equal(tryNowCanva.totalSdg, 94000);
});



