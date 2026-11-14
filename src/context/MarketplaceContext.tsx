import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  User,
  deleteUser,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  createUserWithEmailAndPassword,
  db,
  googleProvider,
  handleFirestoreError,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from '../lib/firebase';
import {
  AuditLog,
  CartItem,
  Category,
  FulfillmentStatus,
  Order,
  OrderItemSnapshot,
  PaymentStatus,
  Product,
  ProfessionalService,
  StoreSettings,
  SupportTicket,
  UserProfile,
} from '../types/marketplace';
import {
  Certificate,
  Course,
  CourseRewardCode,
  Enrollment,
  InAppNotification,
  LearningCategory,
  LearningPathway,
  LibraryResource,
  QuizAttempt,
} from '../types/academy';
import {
  DEFAULT_STORE_SETTINGS,
  SEED_CATEGORIES,
  SEED_PRODUCTS,
  SEED_PROFESSIONAL_SERVICES,
} from '../data/seedCatalog';
import {
  SEED_COURSES,
  SEED_LEARNING_CATEGORIES,
  SEED_LEARNING_PATHWAYS,
  SEED_LIBRARY_RESOURCES,
} from '../data/seedAcademy';
import {
  CartCalculationResult,
  applyOneTime15PercentUplift,
  calculateCartTotals,
  computeProductPrices,
  isDuplicateTransactionRef,
} from '../utils/pricing';
import {
  buildCertificateRecord,
  calculateCourseProgressPercent,
  canIssueCourseCertificate,
  generateCourseRewardCode,
  gradeQuizSubmission,
} from '../utils/lmsLogic';

const BOOTSTRAP_ADMIN_EMAIL = 'yasir.a.elbakri@gmail.com';

interface CreateOrderInput {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerNotes: string;
  idempotencyKey: string;
  overrideItems?: CartItem[];
}

interface UploadReceiptInput {
  orderId: string;
  bankakTransactionRef: string;
  bankakPaymentDate: string;
  receiptFileName: string;
  receiptDataUrl: string;
  customerNotes?: string;
}

interface MarketplaceContextValue {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  user: User | null;
  userProfile: UserProfile | null;
  isAdmin: boolean;
  isDemoAdminMode: boolean;
  setDemoAdminMode: (val: boolean) => void;
  authReady: boolean;
  authError: string | null;
  clearAuthError: () => void;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, pass: string, phone?: string) => Promise<void>;
  sendResetEmail: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  saveUserProfile: (updates: Partial<UserProfile>) => Promise<void>;
  deleteCustomerAccount: () => Promise<void>;

  categories: Category[];
  products: Product[];
  professionalServices: ProfessionalService[];
  settings: StoreSettings;
  orders: Order[];
  auditLogs: AuditLog[];
  supportTickets: SupportTicket[];

  // Zolak Academy LMS state
  learningCategories: LearningCategory[];
  courses: Course[];
  learningPathways: LearningPathway[];
  libraryResources: LibraryResource[];
  enrollments: Enrollment[];
  certificates: Certificate[];
  rewardCodes: CourseRewardCode[];
  myRewardCodes: CourseRewardCode[];
  quizAttempts: QuizAttempt[];
  lessonNotes: Record<string, string>;
  bookmarkedLessonIds: string[];
  notifications: InAppNotification[];

  // LMS student & admin actions
  getEnrollmentForCourse: (courseId: string) => Enrollment | undefined;
  getRewardForCourse: (courseId: string) => CourseRewardCode | undefined;
  getEligibleRewardForProduct: (productId: string) => CourseRewardCode | undefined;
  enrollInFreeCourse: (courseId: string) => Enrollment;
  addCourseToCart: (courseId: string) => void;
  toggleLessonCompletion: (courseId: string, lessonId: string) => Enrollment | null;
  completeLessonAutomatically: (courseId: string, lessonId: string) => Enrollment | null;
  saveLessonVideoProgress: (courseId: string, lessonId: string, seconds: number) => void;
  saveLessonNote: (lessonId: string, noteText: string) => void;
  toggleBookmarkLesson: (lessonId: string) => void;
  submitCourseQuiz: (
    courseId: string,
    answers: Record<string, string | number | number[]>
  ) => { attempt: QuizAttempt; certificate?: Certificate; reward?: CourseRewardCode };
  verifyCertificateByNumber: (certNumber: string) => Certificate | null;
  revokeCertificate: (certificateId: string, reasonAr: string) => void;
  revokeRewardCode: (rewardId: string, reasonAr: string) => void;
  upsertCourse: (course: Course) => Promise<void>;
  deleteCourseById: (courseId: string) => Promise<void>;
  upsertLibraryResource: (resource: LibraryResource) => Promise<void>;
  markAllNotificationsRead: () => void;

  cart: CartItem[];
  cartCount: number;
  cartTotalSdg: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  couponCode: string;
  setCouponCode: (code: string) => void;
  cartTotals: CartCalculationResult;
  addToCart: (productId: string, quantity?: number, activationEmail?: string, note?: string) => void;
  updateCartQty: (productId: string, quantity: number) => void;
  updateCartItemEmail: (productId: string, email: string) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;

  createOrder: (input: CreateOrderInput) => Promise<Order>;
  submitBankakReceipt: (input: UploadReceiptInput) => Promise<Order>;
  findOrderByNumber: (orderNumber: string, emailOrPhone?: string) => Order | null;

  // Admin actions
  updateStoreSettings: (newSettings: Partial<StoreSettings>) => Promise<void>;
  upsertProduct: (product: Product) => Promise<void>;
  deleteProductById: (productId: string) => Promise<void>;
  upsertCategory: (category: Category) => Promise<void>;
  verifyOrderPayment: (params: {
    orderId: string;
    paymentStatus: PaymentStatus;
    fulfillmentStatus: FulfillmentStatus;
    deliveryContent: string;
    adminReviewNote: string;
  }) => Promise<void>;
  submitSupportTicket: (params: {
    email: string;
    subject: string;
    message: string;
  }) => Promise<void>;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

function loadLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveLocalJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export function MarketplaceProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('zolak_theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {}
    return 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('lang', 'ar');
    document.documentElement.setAttribute('dir', 'rtl');
    try {
      localStorage.setItem('zolak_theme', theme);
    } catch {}
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isDemoAdminMode, setDemoAdminMode] = useState<boolean>(false);

  const [settings, setSettings] = useState<StoreSettings>(() => {
    const saved = loadLocalJson('zolak_settings_v10', DEFAULT_STORE_SETTINGS);
    return {
      ...DEFAULT_STORE_SETTINGS,
      ...saved,
      bankakBeneficiaryName:
        !saved.bankakBeneficiaryName ||
        saved.bankakBeneficiaryName.includes('متجر زولك') ||
        saved.bankakBeneficiaryName.includes('عزالدين')
          ? 'ياسر امير جابر البكرى'
          : saved.bankakBeneficiaryName,
      bankakAccountNumber:
        !saved.bankakAccountNumber || saved.bankakAccountNumber === '3849201'
          ? '1543736'
          : saved.bankakAccountNumber,
      bankakBranch:
        !saved.bankakBranch || saved.bankakBranch.includes('فرع الخرطوم')
          ? 'فرع سعد قشرة — بنك الخرطوم (Bank of Khartoum)'
          : saved.bankakBranch,
      bankakInstructionsAr:
        !saved.bankakInstructionsAr ||
        saved.bankakInstructionsAr.includes('فوراً') ||
        !saved.bankakInstructionsAr.includes('ياسر امير جابر البكرى')
          ? DEFAULT_STORE_SETTINGS.bankakInstructionsAr
          : saved.bankakInstructionsAr,
      paymentConfirmationGuidanceAr:
        !saved.paymentConfirmationGuidanceAr || saved.paymentConfirmationGuidanceAr.includes('دقائق')
          ? DEFAULT_STORE_SETTINGS.paymentConfirmationGuidanceAr
          : saved.paymentConfirmationGuidanceAr,
      supportEmail:
        !saved.supportEmail || saved.supportEmail === 'support@zolak.sd'
          ? 'zolakacademy@gmail.com'
          : saved.supportEmail,
      supportWhatsapp:
        !saved.supportWhatsapp || saved.supportWhatsapp.startsWith('+249')
          ? 'https://chat.whatsapp.com/HBdtUH1kWAoLCm6tSMLpSB'
          : saved.supportWhatsapp,
      serviceMarkupPercent: saved.serviceMarkupPercent ?? 15,
      courseCompletionDiscountPercent: saved.courseCompletionDiscountPercent ?? 10,
      rewardCodeExpiryDays: saved.rewardCodeExpiryDays === undefined ? 30 : saved.rewardCodeExpiryDays,
      allowDiscountStacking: saved.allowDiscountStacking ?? false,
    };
  });
  const [categories, setCategories] = useState<Category[]>(() =>
    loadLocalJson('zolak_categories_v7', SEED_CATEGORIES)
  );
  const [rawProducts, setRawProducts] = useState<Product[]>(() => {
    const loaded = loadLocalJson<Product[]>('zolak_products_v10', SEED_PRODUCTS);
    return loaded.map((p) => applyOneTime15PercentUplift(p, 15));
  });
  const [professionalServices] = useState<ProfessionalService[]>(SEED_PROFESSIONAL_SERVICES);
  const [orders, setOrders] = useState<Order[]>(() =>
    loadLocalJson('zolak_orders_v1', [])
  );
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() =>
    loadLocalJson('zolak_audit_v1', [])
  );
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>(() =>
    loadLocalJson('zolak_tickets_v1', [])
  );

  // Zolak Academy LMS state
  const [learningCategories] = useState<LearningCategory[]>(SEED_LEARNING_CATEGORIES);
  const [courses, setCourses] = useState<Course[]>(() => {
    const loaded = loadLocalJson<Course[]>('zolak_courses_v11', SEED_COURSES);
    const existingIds = new Set(loaded.map((c) => c.id));
    const missingSeeds = SEED_COURSES.filter((c) => !existingIds.has(c.id));
    return missingSeeds.length > 0 ? [...loaded, ...missingSeeds] : loaded;
  });
  const [learningPathways] = useState<LearningPathway[]>(SEED_LEARNING_PATHWAYS);
  const [libraryResources, setLibraryResources] = useState<LibraryResource[]>(() => {
    const loaded = loadLocalJson<LibraryResource[]>('zolak_library_v9', SEED_LIBRARY_RESOURCES);
    const existingIds = new Set(loaded.map((r) => r.id));
    const missingSeeds = SEED_LIBRARY_RESOURCES.filter((r) => !existingIds.has(r.id));
    return missingSeeds.length > 0 ? [...loaded, ...missingSeeds] : loaded;
  });
  const [enrollments, setEnrollments] = useState<Enrollment[]>(() =>
    loadLocalJson('zolak_enrollments_v6', [])
  );
  const [certificates, setCertificates] = useState<Certificate[]>(() =>
    loadLocalJson('zolak_certificates_v6', [])
  );
  const [rewardCodes, setRewardCodes] = useState<CourseRewardCode[]>(() =>
    loadLocalJson('zolak_rewards_v7', [])
  );
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>(() =>
    loadLocalJson('zolak_quiz_attempts_v2', [])
  );
  const [lessonNotes, setLessonNotes] = useState<Record<string, string>>(() =>
    loadLocalJson('zolak_lesson_notes_v2', {})
  );
  const [bookmarkedLessonIds, setBookmarkedLessonIds] = useState<string[]>(() =>
    loadLocalJson('zolak_bookmarks_v2', [])
  );
  const [notifications, setNotifications] = useState<InAppNotification[]>(() =>
    loadLocalJson('zolak_notifications_v2', [
      {
        id: 'notif_welcome',
        userId: 'all',
        titleAr: 'مرحباً بك في زولك — أكمل دورتك المجانية واحصل على خصم 10% 🎁',
        messageAr:
          'جميع الدورات التدريبية في أكاديمية زولك مجانية 100%! أكمل أي دورة واحصل فوراً على كود خصم 10% على الخدمة الرقمية المرتبطة بها.',
        kind: 'system',
        isRead: false,
        createdAt: new Date().toISOString(),
      },
    ])
  );

  const [cart, setCart] = useState<CartItem[]>(() => loadLocalJson('zolak_cart_v1', []));
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const processedIdempotencyKeys = useRef<Set<string>>(new Set());
  const inFlightRewardRedemptions = useRef<Set<string>>(new Set());

  useEffect(() => {
    saveLocalJson('zolak_cart_v1', cart);
  }, [cart]);

  useEffect(() => {
    saveLocalJson('zolak_orders_v1', orders);
  }, [orders]);

  useEffect(() => {
    saveLocalJson('zolak_settings_v10', settings);
  }, [settings]);

  useEffect(() => {
    saveLocalJson('zolak_categories_v7', categories);
  }, [categories]);

  useEffect(() => {
    saveLocalJson('zolak_products_v10', rawProducts);
  }, [rawProducts]);

  useEffect(() => {
    saveLocalJson('zolak_audit_v1', auditLogs);
  }, [auditLogs]);

  useEffect(() => {
    saveLocalJson('zolak_tickets_v1', supportTickets);
  }, [supportTickets]);

  useEffect(() => {
    saveLocalJson('zolak_courses_v11', courses);
  }, [courses]);

  useEffect(() => {
    saveLocalJson('zolak_library_v9', libraryResources);
  }, [libraryResources]);

  useEffect(() => {
    saveLocalJson('zolak_enrollments_v6', enrollments);
  }, [enrollments]);

  useEffect(() => {
    saveLocalJson('zolak_certificates_v6', certificates);
  }, [certificates]);

  useEffect(() => {
    saveLocalJson('zolak_rewards_v7', rewardCodes);
  }, [rewardCodes]);

  useEffect(() => {
    saveLocalJson('zolak_quiz_attempts_v2', quizAttempts);
  }, [quizAttempts]);

  useEffect(() => {
    saveLocalJson('zolak_lesson_notes_v2', lessonNotes);
  }, [lessonNotes]);

  useEffect(() => {
    saveLocalJson('zolak_bookmarks_v2', bookmarkedLessonIds);
  }, [bookmarkedLessonIds]);

  useEffect(() => {
    saveLocalJson('zolak_notifications_v2', notifications);
  }, [notifications]);

  // Recalculate active selling prices dynamically using the one-time +15% markup rule (or admin-configured markup) without ever double-applying
  const products = useMemo(() => {
    const globalMarkup = settings.serviceMarkupPercent ?? 15;
    return rawProducts.map((p) => applyOneTime15PercentUplift(p, globalMarkup));
  }, [rawProducts, settings.serviceMarkupPercent]);

  const isAdmin = useMemo(() => {
    if (isDemoAdminMode) return true;
    if (!user) return false;
    return Boolean(user.emailVerified && user.email === BOOTSTRAP_ADMIN_EMAIL);
  }, [user, isDemoAdminMode]);

  const currentStudentId = useMemo(
    () => user?.uid || 'local_student',
    [user]
  );

  const myRewardCodes = useMemo(
    () =>
      rewardCodes.filter(
        (r) => r.userId === currentStudentId || (user && r.userId === 'local_student')
      ),
    [rewardCodes, currentStudentId, user]
  );

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);

      if (firebaseUser) {
        const defaultProfile: UserProfile = {
          uid: firebaseUser.uid,
          displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'عميل زولك',
          email: firebaseUser.email || '',
          phone: '',
          preferredLanguage: 'ar',
          savedDeliveryEmail: firebaseUser.email || '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setUserProfile((prev) => prev || defaultProfile);

        // Migrate any local_student reward codes or enrollments earned in the current browser session to the signed-in user
        setRewardCodes((prev) =>
          prev.map((r) =>
            r.userId === 'local_student'
              ? {
                  ...r,
                  userId: firebaseUser.uid,
                  studentName: defaultProfile.displayName,
                  studentEmail: defaultProfile.email,
                }
              : r
          )
        );

        if (firebaseUser.emailVerified) {
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          try {
            await setDoc(
              userDocRef,
              {
                uid: firebaseUser.uid,
                displayName: defaultProfile.displayName.slice(0, 120),
                email: (firebaseUser.email || 'user@zolak.sd').slice(0, 200),
                phone: '',
                preferredLanguage: 'ar',
                savedDeliveryEmail: (firebaseUser.email || '').slice(0, 200),
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              },
              { merge: true }
            );
          } catch {
            // Profile may already exist with immutable createdAt; ignore on merge
          }
        }
      } else {
        setUserProfile(null);
      }
    });
    return () => unsubscribe();
  }, []);

  // Firestore listeners for signed-in verified users
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) return;

    const ordersQuery = isAdmin
      ? query(collection(db, 'orders'))
      : query(collection(db, 'orders'), where('userId', '==', user.uid));

    const unsubOrders = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const remoteOrders: Order[] = [];
        snapshot.forEach((docSnap) => {
          const d = docSnap.data();
          remoteOrders.push({
            id: d.id,
            orderNumber: d.orderNumber,
            userId: d.userId,
            customerName: d.customerName,
            customerEmail: d.customerEmail,
            customerPhone: d.customerPhone || '',
            itemsSummary: d.itemsSummary,
            totalQuantity: Number(d.totalQuantity || 1),
            baseSubtotalSdg: d.baseSubtotalSdg != null ? Number(d.baseSubtotalSdg) : undefined,
            subtotalSdg: Number(d.subtotalSdg || 0),
            discountSdg: Number(d.discountSdg || 0),
            totalSdg: Number(d.totalSdg || 0),
            couponCode: d.couponCode || '',
            rewardCodeId: d.rewardCodeId || undefined,
            rewardCode: d.rewardCode || undefined,
            rewardCourseId: d.rewardCourseId || undefined,
            rewardCourseTitleAr: d.rewardCourseTitleAr || undefined,
            customerNotes: d.customerNotes || '',
            paymentStatus: d.paymentStatus,
            fulfillmentStatus: d.fulfillmentStatus,
            bankakTransactionRef: d.bankakTransactionRef || '',
            bankakPaymentDate: d.bankakPaymentDate || '',
            receiptFileName: d.receiptFileName || '',
            receiptDataUrl: d.receiptDataUrl || '',
            deliveryContent: d.deliveryContent || '',
            adminReviewNote: d.adminReviewNote || '',
            createdAt: d.createdAt?.toDate ? d.createdAt.toDate().toISOString() : new Date().toISOString(),
            updatedAt: d.updatedAt?.toDate ? d.updatedAt.toDate().toISOString() : new Date().toISOString(),
          });
        });
        if (remoteOrders.length > 0) {
          setOrders((prev) => {
            const byId = new Map<string, Order>();
            prev.forEach((o) => byId.set(o.id, o));
            remoteOrders.forEach((o) => byId.set(o.id, o));
            return Array.from(byId.values()).sort((a, b) =>
              b.createdAt.localeCompare(a.createdAt)
            );
          });
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'orders');
      }
    );

    const rewardsQuery = isAdmin
      ? query(collection(db, 'reward_codes'))
      : query(collection(db, 'reward_codes'), where('userId', '==', user.uid));

    const unsubRewards = onSnapshot(
      rewardsQuery,
      (snapshot) => {
        const remoteRewards: CourseRewardCode[] = [];
        snapshot.forEach((docSnap) => {
          const d = docSnap.data();
          remoteRewards.push({
            id: d.id,
            code: d.code,
            userId: d.userId,
            studentName: d.studentName || 'متعلم أكاديمية زولك',
            studentEmail: d.studentEmail || '',
            courseId: d.courseId,
            courseTitleAr: d.courseTitleAr || '',
            eligibleServiceIds: Array.isArray(d.eligibleServiceIds) ? d.eligibleServiceIds : [],
            discountPercent: Number(d.discountPercent || 10),
            status: d.status || 'available',
            issuedAt: d.issuedAt || new Date().toISOString(),
            expiresAt: d.expiresAt || null,
            reservedOrderId: d.reservedOrderId || undefined,
            reservedAt: d.reservedAt || undefined,
            redeemedOrderId: d.redeemedOrderId || undefined,
            redeemedAt: d.redeemedAt || undefined,
            revokedReasonAr: d.revokedReasonAr || undefined,
            updatedAt: d.updatedAt || new Date().toISOString(),
          });
        });
        if (remoteRewards.length > 0) {
          setRewardCodes((prev) => {
            const byId = new Map<string, CourseRewardCode>();
            prev.forEach((r) => byId.set(r.id, r));
            remoteRewards.forEach((r) => byId.set(r.id, r));
            return Array.from(byId.values()).sort((a, b) =>
              b.issuedAt.localeCompare(a.issuedAt)
            );
          });
        }
      },
      () => {
        // Ignore if reward_codes rules are still propagating
      }
    );

    return () => {
      unsubOrders();
      unsubRewards();
    };
  }, [authReady, user, isAdmin]);

  const pushNotification = useCallback(
    (params: Omit<InAppNotification, 'id' | 'isRead' | 'createdAt'>) => {
      const next: InAppNotification = {
        ...params,
        id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      setNotifications((prev) => [next, ...prev.slice(0, 39)]);
    },
    []
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const loginWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setAuthError(
        msg.includes('popup-closed-by-user')
          ? 'تم إغلاق نافذة تسجيل الدخول قبل إتمام العملية.'
          : 'تعذر تسجيل الدخول عبر Google. يرجى المحاولة مرة أخرى.'
      );
      throw err;
    }
  }, []);

  const loginWithEmail = useCallback(async (email: string, pass: string) => {
    setAuthError(null);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), pass);
    } catch {
      setAuthError('البريد الإلكتروني أو كلمة المرور غير صحيحة.');
      throw new Error('Auth failed');
    }
  }, []);

  const registerWithEmail = useCallback(
    async (name: string, email: string, pass: string, phone?: string) => {
      setAuthError(null);
      try {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), pass);
        await updateProfile(cred.user, { displayName: name.trim() });
        try {
          await sendEmailVerification(cred.user);
        } catch {}
        setUserProfile({
          uid: cred.user.uid,
          displayName: name.trim(),
          email: email.trim(),
          phone: (phone || '').trim(),
          preferredLanguage: 'ar',
          savedDeliveryEmail: email.trim(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes('email-already-in-use')) {
          setAuthError('هذا البريد الإلكتروني مسجل مسبقاً. يمكنك تسجيل الدخول مباشرة.');
        } else if (msg.includes('weak-password')) {
          setAuthError('كلمة المرور ضعيفة. يرجى اختيار كلمة مرور من 6 أحرف على الأقل.');
        } else {
          setAuthError('تعذر إنشاء الحساب حالياً. يرجى استخدام تسجيل الدخول عبر Google.');
        }
        throw err;
      }
    },
    []
  );

  const sendResetEmail = useCallback(async (email: string) => {
    setAuthError(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch {
      setAuthError('تعذر إرسال رابط استعادة كلمة المرور. تأكد من صحة البريد الإلكتروني.');
      throw new Error('Reset failed');
    }
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setDemoAdminMode(false);
  }, []);

  const saveUserProfile = useCallback(
    async (updates: Partial<UserProfile>) => {
      setUserProfile((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          ...updates,
          updatedAt: new Date().toISOString(),
        };
      });

      if (user && user.emailVerified) {
        const path = `users/${user.uid}`;
        try {
          await updateDoc(doc(db, 'users', user.uid), {
            displayName: (updates.displayName || userProfile?.displayName || 'عميل زولك').slice(0, 120),
            phone: (updates.phone ?? userProfile?.phone ?? '').slice(0, 40),
            preferredLanguage: updates.preferredLanguage || userProfile?.preferredLanguage || 'ar',
            savedDeliveryEmail: (
              updates.savedDeliveryEmail ??
              userProfile?.savedDeliveryEmail ??
              ''
            ).slice(0, 200),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      }
    },
    [user, userProfile]
  );

  const deleteCustomerAccount = useCallback(async () => {
    if (!user) return;
    const uid = user.uid;
    if (user.emailVerified) {
      try {
        await deleteDoc(doc(db, 'users', uid));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `users/${uid}`);
      }
    }
    await deleteUser(user);
    setUserProfile(null);
  }, [user]);

  const productsById = useMemo(() => {
    const map = new Map<string, Product>();
    products.forEach((p) => map.set(p.id, p));
    return map;
  }, [products]);

  const cartTotals = useMemo(
    () =>
      calculateCartTotals(cart, productsById, couponCode, {
        rewardCodes,
        currentUserId: currentStudentId,
        allowDiscountStacking: settings.allowDiscountStacking ?? false,
      }),
    [cart, productsById, couponCode, rewardCodes, currentStudentId, settings.allowDiscountStacking]
  );

  const addToCart = useCallback(
    (productId: string, quantity = 1, activationEmail = '', note = '') => {
      setCart((prev) => {
        const existingIndex = prev.findIndex((i) => i.productId === productId);
        if (existingIndex > -1) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: Math.min(10, updated[existingIndex].quantity + quantity),
            activationEmail: activationEmail || updated[existingIndex].activationEmail,
            customerRequirementNote: note || updated[existingIndex].customerRequirementNote,
          };
          return updated;
        }
        return [
          ...prev,
          {
            productId,
            quantity: Math.max(1, Math.min(10, quantity)),
            activationEmail,
            customerRequirementNote: note,
          },
        ];
      });
    },
    []
  );

  const addCourseToCart = useCallback(
    (courseId: string) => {
      const course = courses.find((c) => c.id === courseId);
      if (!course || course.accessType === 'free') return;
      addToCart(courseId, 1, userProfile?.email || user?.email || '', 'اشتراك دورة في أكاديمية زولك');
      setIsCartOpen(true);
    },
    [addToCart, courses, user?.email, userProfile?.email]
  );

  const updateCartQty = useCallback((productId: string, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) {
        return prev.filter((i) => i.productId !== productId);
      }
      return prev.map((i) =>
        i.productId === productId ? { ...i, quantity: Math.min(10, quantity) } : i
      );
    });
  }, []);

  const updateCartItemEmail = useCallback((productId: string, email: string) => {
    setCart((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, activationEmail: email } : i))
    );
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setCouponCode('');
  }, []);

  // LMS student enrollment, certificate & course reward code actions
  const getEnrollmentForCourse = useCallback(
    (courseId: string): Enrollment | undefined => {
      return enrollments.find(
        (e) =>
          e.courseId === courseId &&
          (e.userId === currentStudentId || e.userId === 'local_student') &&
          e.status !== 'suspended'
      );
    },
    [enrollments, currentStudentId]
  );

  const getRewardForCourse = useCallback(
    (courseId: string): CourseRewardCode | undefined => {
      return myRewardCodes.find((r) => r.courseId === courseId);
    },
    [myRewardCodes]
  );

  const getEligibleRewardForProduct = useCallback(
    (productId: string): CourseRewardCode | undefined => {
      return myRewardCodes.find(
        (r) =>
          r.status === 'available' &&
          r.eligibleServiceIds.includes(productId) &&
          (!r.expiresAt || new Date(r.expiresAt).getTime() >= Date.now())
      );
    },
    [myRewardCodes]
  );

  const issueRewardCodeIfEligible = useCallback(
    (course: Course, enrollment: Enrollment): CourseRewardCode | undefined => {
      const rewardResult = generateCourseRewardCode({
        course,
        enrollment,
        existingCodes: rewardCodes,
        discountPercent: settings.courseCompletionDiscountPercent ?? 10,
        expiryDays: settings.rewardCodeExpiryDays === undefined ? 30 : settings.rewardCodeExpiryDays,
      });

      if (!rewardResult) return undefined;

      if (rewardResult.isNew) {
        const issued = rewardResult.reward;
        setRewardCodes((prev) => {
          if (prev.some((r) => r.id === issued.id)) return prev;
          return [issued, ...prev];
        });

        pushNotification({
          userId: currentStudentId,
          titleAr: `مكافأة إتمام الدورة: كود خصم ${issued.discountPercent}% جاهز! 🎁`,
          messageAr: `تهانينا على إتمام «${course.titleAr}»! استخدم كود المكافأة (${issued.code}) للحصول على خصم ${issued.discountPercent}% على الخدمة الرقمية المرتبطة.`,
          kind: 'reward',
        });

        if (user && user.emailVerified) {
          setDoc(doc(db, 'reward_codes', issued.id), {
            ...issued,
            userId: user.uid,
          }).catch(() => {});
        }
      }

      return rewardResult.reward;
    },
    [
      currentStudentId,
      pushNotification,
      rewardCodes,
      settings.courseCompletionDiscountPercent,
      settings.rewardCodeExpiryDays,
      user,
    ]
  );

  const enrollInFreeCourse = useCallback(
    (courseId: string): Enrollment => {
      const existing = getEnrollmentForCourse(courseId);
      if (existing) return existing;

      const course = courses.find((c) => c.id === courseId);
      if (!course) {
        throw new Error('لم يتم العثور على الدورة التدريبية.');
      }

      const firstLessonId = course.modules[0]?.lessons[0]?.id || '';
      const nowIso = new Date().toISOString();
      const newEnrollment: Enrollment = {
        id: `enr_${courseId}_${Date.now()}`,
        userId: currentStudentId,
        studentName: userProfile?.displayName || user?.displayName || 'طالب أكاديمية زولك',
        studentEmail: userProfile?.email || user?.email || 'student@zolak.sd',
        courseId,
        status: 'active',
        completedLessonIds: [],
        lastAccessedLessonId: firstLessonId,
        videoResumeSeconds: {},
        progressPercent: 0,
        quizPassed: false,
        bestQuizScorePercent: 0,
        enrolledAt: nowIso,
        updatedAt: nowIso,
      };

      setEnrollments((prev) => {
        const exists = prev.some(
          (e) =>
            e.courseId === courseId &&
            (e.userId === currentStudentId || e.userId === 'local_student') &&
            e.status !== 'suspended'
        );
        if (exists) return prev;
        return [newEnrollment, ...prev];
      });
      setCourses((prev) =>
        prev.map((c) =>
          c.id === courseId ? { ...c, enrollmentCount: (c.enrollmentCount || 0) + 1 } : c
        )
      );

      pushNotification({
        userId: currentStudentId,
        titleAr: 'تم تسجيلك في الدورة المجانية بنجاح',
        messageAr: `أنت الآن مسجل في «${course.titleAr}». أكمل الدروس والاختبار لتحصل على شهادتك وكود خصم 10% على الخدمة المرتبطة!`,
        kind: 'enrollment',
      });

      if (user && user.emailVerified) {
        setDoc(doc(db, 'enrollments', newEnrollment.id), {
          id: newEnrollment.id,
          userId: user.uid,
          studentName: newEnrollment.studentName.slice(0, 120),
          studentEmail: newEnrollment.studentEmail.slice(0, 200),
          courseId: newEnrollment.courseId,
          status: newEnrollment.status,
          completedLessonIds: newEnrollment.completedLessonIds,
          lastAccessedLessonId: newEnrollment.lastAccessedLessonId,
          progressPercent: newEnrollment.progressPercent,
          quizPassed: newEnrollment.quizPassed,
          bestQuizScorePercent: newEnrollment.bestQuizScorePercent,
          enrolledAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }).catch(() => {});
      }

      return newEnrollment;
    },
    [courses, currentStudentId, getEnrollmentForCourse, pushNotification, user, userProfile]
  );

  const toggleLessonCompletion = useCallback(
    (courseId: string, lessonId: string): Enrollment | null => {
      const course = courses.find((c) => c.id === courseId);
      if (!course) return null;

      let resultEnrollment: Enrollment | null = null;

      setEnrollments((prev) => {
        let targetEnrollment = prev.find(
          (e) =>
            e.courseId === courseId &&
            (e.userId === currentStudentId || e.userId === 'local_student') &&
            e.status !== 'suspended'
        );

        const nowIso = new Date().toISOString();
        if (!targetEnrollment) {
          targetEnrollment = {
            id: `enr_${courseId}_${Date.now()}`,
            userId: currentStudentId,
            studentName: userProfile?.displayName || user?.displayName || 'طالب أكاديمية زولك',
            studentEmail: userProfile?.email || user?.email || 'student@zolak.sd',
            courseId,
            status: 'active',
            completedLessonIds: [],
            lastAccessedLessonId: lessonId === '__ALL__' ? '' : lessonId,
            videoResumeSeconds: {},
            progressPercent: 0,
            quizPassed: false,
            bestQuizScorePercent: 0,
            enrolledAt: nowIso,
            updatedAt: nowIso,
          };
        }

        const allCourseLessonIds = course.modules.flatMap((m) => m.lessons.map((l) => l.id));
        let nextCompletedIds: string[];
        if (lessonId === '__ALL__') {
          nextCompletedIds = allCourseLessonIds;
        } else {
          const alreadyCompleted = targetEnrollment.completedLessonIds.includes(lessonId);
          nextCompletedIds = alreadyCompleted
            ? targetEnrollment.completedLessonIds.filter((id) => id !== lessonId)
            : [...targetEnrollment.completedLessonIds, lessonId];
        }

        const nextProgress = calculateCourseProgressPercent(course, nextCompletedIds);
        const updatedEnrollment: Enrollment = {
          ...targetEnrollment,
          completedLessonIds: nextCompletedIds,
          lastAccessedLessonId:
            lessonId === '__ALL__'
              ? allCourseLessonIds[allCourseLessonIds.length - 1] || ''
              : lessonId,
          progressPercent: nextProgress,
          status:
            nextProgress >= 100 && targetEnrollment.quizPassed ? 'completed' : 'active',
          updatedAt: nowIso,
        };

        if (canIssueCourseCertificate(course, updatedEnrollment)) {
          if (!updatedEnrollment.certificateId) {
            const cert = buildCertificateRecord({
              course,
              enrollment: updatedEnrollment,
            });
            updatedEnrollment.certificateId = cert.id;
            updatedEnrollment.status = 'completed';
            setCertificates((cPrev) => {
              if (cPrev.some((c) => c.id === cert.id)) return cPrev;
              return [cert, ...cPrev];
            });
          }

          const reward = issueRewardCodeIfEligible(course, updatedEnrollment);
          if (reward) {
            updatedEnrollment.rewardCodeId = reward.id;
            updatedEnrollment.rewardCode = reward.code;
          }
        }

        resultEnrollment = updatedEnrollment;
        const existedInPrev = prev.some((e) => e.id === updatedEnrollment.id);
        return existedInPrev
          ? prev.map((e) => (e.id === updatedEnrollment.id ? updatedEnrollment : e))
          : [updatedEnrollment, ...prev];
      });

      return resultEnrollment;
    },
    [
      courses,
      currentStudentId,
      issueRewardCodeIfEligible,
      user,
      userProfile,
    ]
  );

  const completeLessonAutomatically = useCallback(
    (courseId: string, lessonId: string): Enrollment | null => {
      const course = courses.find((c) => c.id === courseId);
      if (!course || !lessonId) return null;

      let resultEnrollment: Enrollment | null = null;

      setEnrollments((prev) => {
        let targetEnrollment = prev.find(
          (e) =>
            e.courseId === courseId &&
            (e.userId === currentStudentId || e.userId === 'local_student') &&
            e.status !== 'suspended'
        );

        const nowIso = new Date().toISOString();
        if (!targetEnrollment) {
          targetEnrollment = {
            id: `enr_${courseId}_${Date.now()}`,
            userId: currentStudentId,
            studentName: userProfile?.displayName || user?.displayName || 'طالب أكاديمية زولك',
            studentEmail: userProfile?.email || user?.email || 'student@zolak.sd',
            courseId,
            status: 'active',
            completedLessonIds: [],
            lastAccessedLessonId: lessonId,
            videoResumeSeconds: {},
            progressPercent: 0,
            quizPassed: false,
            bestQuizScorePercent: 0,
            enrolledAt: nowIso,
            updatedAt: nowIso,
          };
        }

        if (targetEnrollment.completedLessonIds.includes(lessonId)) {
          resultEnrollment = targetEnrollment;
          return prev;
        }

        const nextCompletedIds = [...targetEnrollment.completedLessonIds, lessonId];
        const nextProgress = calculateCourseProgressPercent(course, nextCompletedIds);
        const updatedEnrollment: Enrollment = {
          ...targetEnrollment,
          completedLessonIds: nextCompletedIds,
          lastAccessedLessonId: lessonId,
          progressPercent: nextProgress,
          status:
            nextProgress >= 100 && targetEnrollment.quizPassed ? 'completed' : 'active',
          updatedAt: nowIso,
        };

        if (canIssueCourseCertificate(course, updatedEnrollment)) {
          if (!updatedEnrollment.certificateId) {
            const cert = buildCertificateRecord({
              course,
              enrollment: updatedEnrollment,
            });
            updatedEnrollment.certificateId = cert.id;
            updatedEnrollment.status = 'completed';
            setCertificates((cPrev) => {
              if (cPrev.some((c) => c.id === cert.id)) return cPrev;
              return [cert, ...cPrev];
            });
          }

          const reward = issueRewardCodeIfEligible(course, updatedEnrollment);
          if (reward) {
            updatedEnrollment.rewardCodeId = reward.id;
            updatedEnrollment.rewardCode = reward.code;
          }
        }

        resultEnrollment = updatedEnrollment;
        const existedInPrev = prev.some((e) => e.id === updatedEnrollment.id);
        return existedInPrev
          ? prev.map((e) => (e.id === updatedEnrollment.id ? updatedEnrollment : e))
          : [updatedEnrollment, ...prev];
      });

      return resultEnrollment;
    },
    [
      courses,
      currentStudentId,
      issueRewardCodeIfEligible,
      user,
      userProfile,
    ]
  );

  const saveLessonVideoProgress = useCallback(
    (courseId: string, lessonId: string, seconds: number) => {
      setEnrollments((prev) =>
        prev.map((e) => {
          if (e.courseId !== courseId) return e;
          return {
            ...e,
            lastAccessedLessonId: lessonId,
            videoResumeSeconds: {
              ...e.videoResumeSeconds,
              [lessonId]: Math.floor(seconds),
            },
            updatedAt: new Date().toISOString(),
          };
        })
      );
    },
    []
  );

  const saveLessonNote = useCallback((lessonId: string, noteText: string) => {
    setLessonNotes((prev) => ({
      ...prev,
      [lessonId]: noteText,
    }));
  }, []);

  const toggleBookmarkLesson = useCallback((lessonId: string) => {
    setBookmarkedLessonIds((prev) =>
      prev.includes(lessonId) ? prev.filter((id) => id !== lessonId) : [...prev, lessonId]
    );
  }, []);

  const submitCourseQuiz = useCallback(
    (
      courseId: string,
      answers: Record<string, string | number | number[]>
    ): { attempt: QuizAttempt; certificate?: Certificate; reward?: CourseRewardCode } => {
      const course = courses.find((c) => c.id === courseId);
      if (!course) {
        throw new Error('الدورة غير موجودة.');
      }

      let enrollment = getEnrollmentForCourse(courseId);
      if (!enrollment && course.accessType === 'free') {
        enrollment = enrollInFreeCourse(courseId);
      }
      if (!enrollment) {
        throw new Error('يرجى التسجيل في الدورة أولاً لتقديم الاختبار.');
      }

      const attempt = gradeQuizSubmission(course.finalQuiz, currentStudentId, answers);
      setQuizAttempts((prev) => [attempt, ...prev]);

      const nextBestScore = Math.max(enrollment.bestQuizScorePercent || 0, attempt.scorePercent);
      const nextQuizPassed = enrollment.quizPassed || attempt.passed;

      const updatedEnrollment: Enrollment = {
        ...enrollment,
        quizPassed: nextQuizPassed,
        bestQuizScorePercent: nextBestScore,
        updatedAt: new Date().toISOString(),
      };

      let issuedCert: Certificate | undefined;
      let issuedReward: CourseRewardCode | undefined;

      if (canIssueCourseCertificate(course, updatedEnrollment)) {
        const existingCert = certificates.find(
          (c) => c.courseId === course.id && c.userId === updatedEnrollment.userId && !c.isRevoked
        );
        if (existingCert) {
          issuedCert = existingCert;
          updatedEnrollment.certificateId = existingCert.id;
          updatedEnrollment.status = 'completed';
        } else {
          issuedCert = buildCertificateRecord({
            course,
            enrollment: updatedEnrollment,
          });
          updatedEnrollment.certificateId = issuedCert.id;
          updatedEnrollment.status = 'completed';
          setCertificates((prev) => [issuedCert!, ...prev]);
          pushNotification({
            userId: currentStudentId,
            titleAr: 'صدرت شهادتك المعتمدة من أكاديمية زولك 🎓',
            messageAr: `اجتزت الاختبار النهائي لدورة «${course.titleAr}» بنسبة ${attempt.scorePercent}% وصدرت شهادتك رقم ${issuedCert.certificateNumber}.`,
            kind: 'certificate',
          });
        }

        issuedReward = issueRewardCodeIfEligible(course, updatedEnrollment);
        if (issuedReward) {
          updatedEnrollment.rewardCodeId = issuedReward.id;
          updatedEnrollment.rewardCode = issuedReward.code;
        }
      }

      setEnrollments((prev) =>
        prev.map((e) => (e.id === updatedEnrollment.id ? updatedEnrollment : e))
      );

      return { attempt, certificate: issuedCert, reward: issuedReward };
    },
    [
      certificates,
      courses,
      currentStudentId,
      enrollInFreeCourse,
      getEnrollmentForCourse,
      issueRewardCodeIfEligible,
      pushNotification,
    ]
  );

  const verifyCertificateByNumber = useCallback(
    (certNumber: string): Certificate | null => {
      const clean = (certNumber || '').trim().toUpperCase();
      if (!clean) return null;
      return (
        certificates.find((c) => c.certificateNumber.toUpperCase() === clean) || null
      );
    },
    [certificates]
  );

  const revokeCertificate = useCallback(
    (certificateId: string, reasonAr: string) => {
      setCertificates((prev) =>
        prev.map((c) =>
          c.id === certificateId
            ? {
                ...c,
                isRevoked: true,
                revokedReasonAr: reasonAr.trim() || 'تم إلغاء الشهادة من قِبل إدارة الأكاديمية',
              }
            : c
        )
      );
      setAuditLogs((prev) => [
        {
          id: `log_${Date.now()}`,
          actorUid: user?.uid || 'admin_local',
          actorEmail: user?.email || BOOTSTRAP_ADMIN_EMAIL,
          action: 'REVOKE_CERTIFICATE',
          targetId: certificateId,
          details: `إلغاء صلاحية شهادة (${certificateId}) — السبب: ${reasonAr}`,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
    },
    [user]
  );

  const revokeRewardCode = useCallback(
    (rewardId: string, reasonAr: string) => {
      const cleanReason = reasonAr.trim() || 'تم إيقاف الكود من قِبل إدارة المتجر';
      const nowIso = new Date().toISOString();
      setRewardCodes((prev) =>
        prev.map((r) =>
          r.id === rewardId
            ? {
                ...r,
                status: 'revoked',
                revokedReasonAr: cleanReason,
                updatedAt: nowIso,
              }
            : r
        )
      );
      setAuditLogs((prev) => [
        {
          id: `log_${Date.now()}`,
          actorUid: user?.uid || 'admin_local',
          actorEmail: user?.email || BOOTSTRAP_ADMIN_EMAIL,
          action: 'REVOKE_REWARD_CODE',
          targetId: rewardId,
          details: `إلغاء صلاحية كود مكافأة دورة (${rewardId}) — السبب: ${cleanReason}`,
          createdAt: nowIso,
        },
        ...prev,
      ]);

      if (user && user.emailVerified && user.email === BOOTSTRAP_ADMIN_EMAIL) {
        updateDoc(doc(db, 'reward_codes', rewardId), {
          status: 'revoked',
          revokedReasonAr: cleanReason,
          updatedAt: nowIso,
        }).catch(() => {});
      }
    },
    [user]
  );

  const upsertCourse = useCallback(
    async (course: Course) => {
      const totalLessons = course.modules.reduce((acc, m) => acc + m.lessons.length, 0);
      const normalized: Course = {
        ...course,
        lessonsCount: Math.max(1, totalLessons || course.lessonsCount),
        updatedAt: new Date().toISOString(),
      };
      setCourses((prev) => {
        const exists = prev.some((c) => c.id === normalized.id);
        if (exists) {
          return prev.map((c) => (c.id === normalized.id ? normalized : c));
        }
        return [normalized, ...prev];
      });
      setAuditLogs((prev) => [
        {
          id: `log_${Date.now()}`,
          actorUid: user?.uid || 'admin_local',
          actorEmail: user?.email || BOOTSTRAP_ADMIN_EMAIL,
          action: 'UPSERT_COURSE',
          targetId: normalized.id,
          details: `تحديث/إضافة دورة تدريبية: ${normalized.titleAr} (الخدمات المرتبطة: ${normalized.relatedServiceIds.length})`,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
    },
    [user]
  );

  const deleteCourseById = useCallback(
    async (courseId: string) => {
      setCourses((prev) => prev.filter((c) => c.id !== courseId));
      setAuditLogs((prev) => [
        {
          id: `log_${Date.now()}`,
          actorUid: user?.uid || 'admin_local',
          actorEmail: user?.email || BOOTSTRAP_ADMIN_EMAIL,
          action: 'DELETE_COURSE',
          targetId: courseId,
          details: `حذف دورة تدريبية من الأكاديمية (${courseId})`,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
    },
    [user]
  );

  const upsertLibraryResource = useCallback(async (resource: LibraryResource) => {
    const normalized: LibraryResource = {
      ...resource,
      updatedAt: new Date().toISOString(),
    };
    setLibraryResources((prev) => {
      const exists = prev.some((r) => r.id === normalized.id);
      if (exists) {
        return prev.map((r) => (r.id === normalized.id ? normalized : r));
      }
      return [normalized, ...prev];
    });
  }, []);

  const createOrder = useCallback(
    async (input: CreateOrderInput): Promise<Order> => {
      if (processedIdempotencyKeys.current.has(input.idempotencyKey)) {
        const existingOrder = orders.find((o) => o.id.includes(input.idempotencyKey.slice(0, 8)));
        if (existingOrder) return existingOrder;
      }

      const itemsToProcess = input.overrideItems || cart;
      const calc = calculateCartTotals(itemsToProcess, productsById, couponCode, {
        rewardCodes,
        currentUserId: currentStudentId,
        allowDiscountStacking: settings.allowDiscountStacking ?? false,
      });

      if (calc.validItems.length === 0) {
        throw new Error('السلة فارغة أو المنتجات المحددة غير متوفرة حالياً.');
      }

      // If the customer entered a coupon/reward code that failed validation, block submission with the exact Arabic reason
      if (couponCode.trim() && calc.rewardValidationErrorAr) {
        throw new Error(calc.rewardValidationErrorAr);
      }

      const usedReward = calc.appliedRewardCode;
      if (usedReward) {
        if (inFlightRewardRedemptions.current.has(usedReward.id)) {
          throw new Error('يتم حالياً معالجة طلب آخر يستخدم كود المكافأة هذا.');
        }
        inFlightRewardRedemptions.current.add(usedReward.id);
      }

      processedIdempotencyKeys.current.add(input.idempotencyKey);

      const timestampNum = Date.now().toString().slice(-6);
      const randomSuffix = Math.floor(100 + Math.random() * 900);
      const orderNumber = `ZLK-${timestampNum}${randomSuffix}`;
      const orderId = `ord_${timestampNum}_${randomSuffix}`;
      const nowIso = new Date().toISOString();

      const itemSnapshots: OrderItemSnapshot[] = calc.validItems.map((vi) => ({
        productId: vi.product.id,
        name: vi.product.name,
        nameAr: vi.product.nameAr,
        duration: vi.product.duration,
        quantity: vi.quantity,
        baseUnitSdgPrice: vi.baseUnitSdgPrice,
        unitSdgPrice: vi.unitSdgPrice,
        itemDiscountSdg: vi.itemDiscountSdg,
        lineTotalSdg: vi.lineSubtotalSdg,
        finalLineTotalSdg: vi.finalLineTotalSdg,
        deliveryStatus: vi.product.deliveryStatus,
        productType: vi.product.productType,
        activationEmail: vi.activationEmail || input.customerEmail.trim(),
      }));

      const itemsSummary = itemSnapshots
        .map((item) => `${item.nameAr} (${item.duration}) × ${item.quantity}`)
        .join(' | ')
        .slice(0, 1900);

      const newOrder: Order = {
        id: orderId,
        orderNumber,
        userId: user?.uid || 'guest_customer',
        customerName: input.customerName.trim().slice(0, 120),
        customerEmail: input.customerEmail.trim().slice(0, 200),
        customerPhone: (input.customerPhone || '').trim().slice(0, 40),
        itemsSummary,
        items: itemSnapshots,
        totalQuantity: calc.totalQuantity,
        baseSubtotalSdg: calc.baseSubtotalSdg,
        subtotalSdg: calc.subtotalSdg,
        discountSdg: calc.couponDiscountSdg,
        totalSdg: calc.totalSdg,
        couponCode: calc.appliedCoupon.slice(0, 40),
        rewardCodeId: usedReward?.id,
        rewardCode: usedReward?.code,
        rewardCourseId: usedReward?.courseId,
        rewardCourseTitleAr: usedReward?.courseTitleAr,
        customerNotes: (input.customerNotes || '').trim().slice(0, 1500),
        paymentStatus: 'awaiting_receipt',
        fulfillmentStatus: 'awaiting_payment',
        bankakTransactionRef: '',
        bankakPaymentDate: '',
        receiptFileName: '',
        receiptDataUrl: '',
        deliveryContent: '',
        adminReviewNote: '',
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      // Reserve the reward code so it cannot be redeemed concurrently in another order
      if (usedReward) {
        setRewardCodes((prev) =>
          prev.map((r) =>
            r.id === usedReward.id
              ? {
                  ...r,
                  status: 'reserved',
                  reservedOrderId: orderId,
                  reservedAt: nowIso,
                  updatedAt: nowIso,
                }
              : r
          )
        );
        if (user && user.emailVerified) {
          updateDoc(doc(db, 'reward_codes', usedReward.id), {
            status: 'reserved',
            reservedOrderId: orderId,
            reservedAt: nowIso,
            updatedAt: nowIso,
          }).catch(() => {});
        }
        inFlightRewardRedemptions.current.delete(usedReward.id);
      }

      // Reserve stock locally
      setRawProducts((prev) =>
        prev.map((p) => {
          const bought = itemSnapshots.find((i) => i.productId === p.id);
          if (!bought) return p;
          return {
            ...p,
            stockCount: Math.max(0, p.stockCount - bought.quantity),
          };
        })
      );

      setOrders((prev) => [newOrder, ...prev]);

      if (!input.overrideItems) {
        clearCart();
      } else {
        setCouponCode('');
      }

      if (user && user.emailVerified) {
        const path = `orders/${orderId}`;
        try {
          await setDoc(doc(db, 'orders', orderId), {
            id: newOrder.id,
            orderNumber: newOrder.orderNumber,
            userId: user.uid,
            customerName: newOrder.customerName,
            customerEmail: newOrder.customerEmail,
            customerPhone: newOrder.customerPhone,
            itemsSummary: newOrder.itemsSummary,
            totalQuantity: newOrder.totalQuantity,
            baseSubtotalSdg: newOrder.baseSubtotalSdg ?? newOrder.subtotalSdg,
            subtotalSdg: newOrder.subtotalSdg,
            discountSdg: newOrder.discountSdg,
            totalSdg: newOrder.totalSdg,
            couponCode: newOrder.couponCode,
            rewardCodeId: newOrder.rewardCodeId || '',
            rewardCode: newOrder.rewardCode || '',
            rewardCourseId: newOrder.rewardCourseId || '',
            rewardCourseTitleAr: newOrder.rewardCourseTitleAr || '',
            customerNotes: newOrder.customerNotes,
            paymentStatus: 'awaiting_receipt',
            fulfillmentStatus: 'awaiting_payment',
            bankakTransactionRef: '',
            bankakPaymentDate: '',
            receiptFileName: '',
            receiptDataUrl: '',
            deliveryContent: '',
            adminReviewNote: '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, path);
        }
      }

      return newOrder;
    },
    [
      cart,
      clearCart,
      couponCode,
      currentStudentId,
      orders,
      productsById,
      rewardCodes,
      settings.allowDiscountStacking,
      user,
    ]
  );

  const submitBankakReceipt = useCallback(
    async (input: UploadReceiptInput): Promise<Order> => {
      const target = orders.find((o) => o.id === input.orderId);
      if (!target) {
        throw new Error('لم يتم العثور على الطلب.');
      }

      const duplicateFlag = isDuplicateTransactionRef(
        input.bankakTransactionRef,
        orders,
        input.orderId
      );

      const cleanRef = input.bankakTransactionRef.trim().slice(0, 100);

      const updatedOrder: Order = {
        ...target,
        paymentStatus: 'pending_review',
        fulfillmentStatus: 'awaiting_payment',
        bankakTransactionRef: cleanRef,
        bankakPaymentDate: input.bankakPaymentDate.trim().slice(0, 40),
        receiptFileName: input.receiptFileName.trim().slice(0, 200),
        receiptDataUrl: input.receiptDataUrl.slice(0, 580000),
        customerNotes: (input.customerNotes ?? target.customerNotes).trim().slice(0, 1500),
        isDuplicateRefFlagged: duplicateFlag,
        updatedAt: new Date().toISOString(),
      };

      setOrders((prev) => prev.map((o) => (o.id === input.orderId ? updatedOrder : o)));

      pushNotification({
        userId: currentStudentId,
        titleAr: 'تم استلام إشعار تحويل بنكك',
        messageAr: `طلبك رقم ${target.orderNumber} الآن قيد مراجعة الدفع. سيتم تفعيل الدورات أو إرسال بيانات الخدمة فور مطابقة الإيصال.`,
        kind: 'payment',
      });

      if (user && user.emailVerified && target.userId === user.uid) {
        const path = `orders/${input.orderId}`;
        try {
          await updateDoc(doc(db, 'orders', input.orderId), {
            paymentStatus: 'pending_review',
            bankakTransactionRef: updatedOrder.bankakTransactionRef,
            bankakPaymentDate: updatedOrder.bankakPaymentDate,
            receiptFileName: updatedOrder.receiptFileName,
            receiptDataUrl: updatedOrder.receiptDataUrl,
            customerNotes: updatedOrder.customerNotes,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
      }

      return updatedOrder;
    },
    [currentStudentId, orders, pushNotification, user]
  );

  const findOrderByNumber = useCallback(
    (orderNumber: string, emailOrPhone?: string): Order | null => {
      const cleanNum = (orderNumber || '').trim().toUpperCase();
      if (!cleanNum) return null;
      const match = orders.find((o) => o.orderNumber.toUpperCase() === cleanNum);
      if (!match) return null;
      if (emailOrPhone && emailOrPhone.trim()) {
        const q = emailOrPhone.trim().toLowerCase();
        const emailMatch = match.customerEmail.toLowerCase() === q;
        const phoneMatch = match.customerPhone && match.customerPhone.includes(q);
        if (!emailMatch && !phoneMatch && !isAdmin) return null;
      }
      return match;
    },
    [orders, isAdmin]
  );

  const updateStoreSettings = useCallback(
    async (newSettings: Partial<StoreSettings>) => {
      const next: StoreSettings = {
        ...settings,
        ...newSettings,
        updatedAt: new Date().toISOString(),
      };
      setSettings(next);

      const logEntry: AuditLog = {
        id: `log_${Date.now()}`,
        actorUid: user?.uid || 'admin_local',
        actorEmail: user?.email || BOOTSTRAP_ADMIN_EMAIL,
        action: 'UPDATE_STORE_SETTINGS',
        targetId: 'general',
        details: `تحديث إعدادات المتجر والتسعير (زيادة الخدمات: +${next.serviceMarkupPercent ?? 15}%، مكافأة إتمام الدورة: -${next.courseCompletionDiscountPercent ?? 10}%، حساب بنكك: ${next.bankakAccountNumber})`,
        createdAt: new Date().toISOString(),
      };
      setAuditLogs((prev) => [logEntry, ...prev]);

      if (user && user.emailVerified && user.email === BOOTSTRAP_ADMIN_EMAIL) {
        try {
          await setDoc(doc(db, 'settings', 'general'), {
            id: 'general',
            egpToSdgMultiplier: Number(next.egpToSdgMultiplier),
            bankakBeneficiaryName: next.bankakBeneficiaryName.slice(0, 200),
            bankakAccountNumber: next.bankakAccountNumber.slice(0, 100),
            bankakBranch: next.bankakBranch.slice(0, 200),
            bankakInstructionsAr: next.bankakInstructionsAr.slice(0, 2000),
            supportWhatsapp: next.supportWhatsapp.slice(0, 200),
            supportEmail: next.supportEmail.slice(0, 200),
            serviceMarkupPercent: Number(next.serviceMarkupPercent ?? 15),
            courseCompletionDiscountPercent: Number(next.courseCompletionDiscountPercent ?? 10),
            rewardCodeExpiryDays:
              next.rewardCodeExpiryDays == null ? null : Number(next.rewardCodeExpiryDays),
            allowDiscountStacking: Boolean(next.allowDiscountStacking),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, 'settings/general');
        }
      }
    },
    [settings, user]
  );

  const upsertProduct = useCallback(
    async (product: Product) => {
      const computed = computeProductPrices({
        sourceCurrency: product.sourceCurrency,
        originalEgpPrice: product.originalEgpPrice,
        saleEgpPrice: product.saleEgpPrice,
        originalSdgPrice: product.originalSdgPrice,
        saleSdgPrice: product.baseSdgPrice ?? product.saleSdgPrice,
        multiplier: settings.egpToSdgMultiplier,
        forceRecalculateFromEgp: product.sourceCurrency === 'EGP',
      });

      const baseCandidate: Product = {
        ...product,
        originalEgpPrice: computed.originalEgpPrice,
        saleEgpPrice: computed.saleEgpPrice,
        originalSdgPrice: computed.originalSdgPrice,
        baseSdgPrice: product.baseSdgPrice ?? computed.saleSdgPrice,
        saleSdgPrice: computed.saleSdgPrice,
        discountPercentage: computed.discountPercentage,
        isConverted: true,
        updatedAt: new Date().toISOString(),
      };

      const normalized = applyOneTime15PercentUplift(
        baseCandidate,
        settings.serviceMarkupPercent ?? 15
      );

      setRawProducts((prev) => {
        const exists = prev.some((p) => p.id === normalized.id);
        if (exists) {
          return prev.map((p) => (p.id === normalized.id ? normalized : p));
        }
        return [normalized, ...prev];
      });

      setAuditLogs((prev) => [
        {
          id: `log_${Date.now()}`,
          actorUid: user?.uid || 'admin_local',
          actorEmail: user?.email || BOOTSTRAP_ADMIN_EMAIL,
          action: 'UPSERT_PRODUCT',
          targetId: normalized.id,
          details: `تحديث/إضافة الخدمة: ${normalized.nameAr} (السعر الأساسي: ${(normalized.baseSdgPrice || 0).toLocaleString('en-US')} ج.س، سعر البيع: ${normalized.saleSdgPrice.toLocaleString('en-US')} ج.س)`,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
    },
    [settings.egpToSdgMultiplier, settings.serviceMarkupPercent, user]
  );

  const deleteProductById = useCallback(
    async (productId: string) => {
      setRawProducts((prev) => prev.filter((p) => p.id !== productId));
      setAuditLogs((prev) => [
        {
          id: `log_${Date.now()}`,
          actorUid: user?.uid || 'admin_local',
          actorEmail: user?.email || BOOTSTRAP_ADMIN_EMAIL,
          action: 'DELETE_PRODUCT',
          targetId: productId,
          details: `حذف المنتج من الكتالوج (${productId})`,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
    },
    [user]
  );

  const upsertCategory = useCallback(
    async (category: Category) => {
      const next: Category = { ...category, updatedAt: new Date().toISOString() };
      setCategories((prev) => {
        const exists = prev.some((c) => c.id === next.id);
        if (exists) {
          return prev.map((c) => (c.id === next.id ? next : c));
        }
        return [...prev, next];
      });
    },
    []
  );

  const verifyOrderPayment = useCallback(
    async (params: {
      orderId: string;
      paymentStatus: PaymentStatus;
      fulfillmentStatus: FulfillmentStatus;
      deliveryContent: string;
      adminReviewNote: string;
    }) => {
      const targetOrder = orders.find((o) => o.id === params.orderId);
      const nowIso = new Date().toISOString();

      setOrders((prev) =>
        prev.map((o) =>
          o.id === params.orderId
            ? {
                ...o,
                paymentStatus: params.paymentStatus,
                fulfillmentStatus: params.fulfillmentStatus,
                deliveryContent: params.deliveryContent.trim(),
                adminReviewNote: params.adminReviewNote.trim(),
                updatedAt: nowIso,
              }
            : o
        )
      );

      // Update linked Course Completion Reward Code lifecycle based on payment verification outcome
      if (targetOrder?.rewardCodeId) {
        const rewardId = targetOrder.rewardCodeId;
        if (params.paymentStatus === 'confirmed') {
          setRewardCodes((prev) =>
            prev.map((r) =>
              r.id === rewardId
                ? {
                    ...r,
                    status: 'redeemed',
                    redeemedOrderId: targetOrder.id,
                    redeemedAt: nowIso,
                    updatedAt: nowIso,
                  }
                : r
            )
          );
          if (user && user.emailVerified && user.email === BOOTSTRAP_ADMIN_EMAIL) {
            updateDoc(doc(db, 'reward_codes', rewardId), {
              status: 'redeemed',
              redeemedOrderId: targetOrder.id,
              redeemedAt: nowIso,
              updatedAt: nowIso,
            }).catch(() => {});
          }
        } else if (
          params.paymentStatus === 'cancelled' ||
          params.paymentStatus === 'rejected' ||
          params.paymentStatus === 'refunded'
        ) {
          // Release reserved reward code back to 'available' so the learner does not lose their reward
          setRewardCodes((prev) =>
            prev.map((r) =>
              r.id === rewardId && r.status !== 'revoked'
                ? {
                    ...r,
                    status: 'available',
                    reservedOrderId: undefined,
                    reservedAt: undefined,
                    redeemedOrderId: undefined,
                    redeemedAt: undefined,
                    updatedAt: nowIso,
                  }
                : r
            )
          );
          if (user && user.emailVerified && user.email === BOOTSTRAP_ADMIN_EMAIL) {
            updateDoc(doc(db, 'reward_codes', rewardId), {
              status: 'available',
              reservedOrderId: '',
              reservedAt: '',
              updatedAt: nowIso,
            }).catch(() => {});
          }
        }
      }

      if (params.paymentStatus === 'confirmed' && targetOrder) {
        pushNotification({
          userId: currentStudentId,
          titleAr: 'تم تأكيد الدفع وتسليم الطلب',
          messageAr: `تم اعتماد طلبك رقم ${targetOrder.orderNumber}. يمكنك مراجعة تفاصيل التسليم في قسم مشترياتي.`,
          kind: 'fulfillment',
        });
      }

      const logEntry: AuditLog = {
        id: `log_${Date.now()}`,
        actorUid: user?.uid || 'admin_local',
        actorEmail: user?.email || BOOTSTRAP_ADMIN_EMAIL,
        action: `ORDER_VERIFY_${params.paymentStatus.toUpperCase()}`,
        targetId: params.orderId,
        details: `تحديث حالة الدفع إلى (${params.paymentStatus}) والتنفيذ إلى (${params.fulfillmentStatus}) — ${params.adminReviewNote || 'تم التدقيق المالي'}`,
        createdAt: nowIso,
      };
      setAuditLogs((prev) => [logEntry, ...prev]);

      if (user && user.emailVerified && user.email === BOOTSTRAP_ADMIN_EMAIL) {
        try {
          await updateDoc(doc(db, 'orders', params.orderId), {
            paymentStatus: params.paymentStatus,
            fulfillmentStatus: params.fulfillmentStatus,
            deliveryContent: params.deliveryContent.trim().slice(0, 3000),
            adminReviewNote: params.adminReviewNote.trim().slice(0, 1000),
            updatedAt: serverTimestamp(),
          });
        } catch {
          // Local order only if created in guest session
        }
      }
    },
    [currentStudentId, orders, pushNotification, user]
  );

  const submitSupportTicket = useCallback(
    async (params: { email: string; subject: string; message: string }) => {
      const id = `tkt_${Date.now()}`;
      const ticket: SupportTicket = {
        id,
        userId: user?.uid || 'guest',
        email: params.email.trim().slice(0, 200),
        subject: params.subject.trim().slice(0, 200),
        message: params.message.trim().slice(0, 2000),
        status: 'open',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setSupportTickets((prev) => [ticket, ...prev]);

      if (user && user.emailVerified) {
        try {
          await setDoc(doc(db, 'support_tickets', id), {
            id,
            userId: user.uid,
            email: ticket.email,
            subject: ticket.subject,
            message: ticket.message,
            status: 'open',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, `support_tickets/${id}`);
        }
      }
    },
    [user]
  );

  const value = useMemo<MarketplaceContextValue>(
    () => ({
      theme,
      toggleTheme,
      user,
      userProfile,
      isAdmin,
      isDemoAdminMode,
      setDemoAdminMode,
      authReady,
      authError,
      clearAuthError,
      loginWithGoogle,
      loginWithEmail,
      registerWithEmail,
      sendResetEmail,
      logout,
      saveUserProfile,
      deleteCustomerAccount,
      categories,
      products,
      professionalServices,
      settings,
      orders,
      auditLogs,
      supportTickets,
      learningCategories,
      courses,
      learningPathways,
      libraryResources,
      enrollments,
      certificates,
      rewardCodes,
      myRewardCodes,
      quizAttempts,
      lessonNotes,
      bookmarkedLessonIds,
      notifications,
      getEnrollmentForCourse,
      getRewardForCourse,
      getEligibleRewardForProduct,
      enrollInFreeCourse,
      addCourseToCart,
      toggleLessonCompletion,
      completeLessonAutomatically,
      saveLessonVideoProgress,
      saveLessonNote,
      toggleBookmarkLesson,
      submitCourseQuiz,
      verifyCertificateByNumber,
      revokeCertificate,
      revokeRewardCode,
      upsertCourse,
      deleteCourseById,
      upsertLibraryResource,
      markAllNotificationsRead,
      cart,
      cartCount: cartTotals.totalQuantity,
      cartTotalSdg: cartTotals.totalSdg,
      isCartOpen,
      setIsCartOpen,
      couponCode,
      setCouponCode,
      cartTotals,
      addToCart,
      updateCartQty,
      updateCartItemEmail,
      removeFromCart,
      clearCart,
      createOrder,
      submitBankakReceipt,
      findOrderByNumber,
      updateStoreSettings,
      upsertProduct,
      deleteProductById,
      upsertCategory,
      verifyOrderPayment,
      submitSupportTicket,
    }),
    [
      theme,
      toggleTheme,
      user,
      userProfile,
      isAdmin,
      isDemoAdminMode,
      authReady,
      authError,
      clearAuthError,
      loginWithGoogle,
      loginWithEmail,
      registerWithEmail,
      sendResetEmail,
      logout,
      saveUserProfile,
      deleteCustomerAccount,
      categories,
      products,
      professionalServices,
      settings,
      orders,
      auditLogs,
      supportTickets,
      learningCategories,
      courses,
      learningPathways,
      libraryResources,
      enrollments,
      certificates,
      rewardCodes,
      myRewardCodes,
      quizAttempts,
      lessonNotes,
      bookmarkedLessonIds,
      notifications,
      getEnrollmentForCourse,
      getRewardForCourse,
      getEligibleRewardForProduct,
      enrollInFreeCourse,
      addCourseToCart,
      toggleLessonCompletion,
      completeLessonAutomatically,
      saveLessonVideoProgress,
      saveLessonNote,
      toggleBookmarkLesson,
      submitCourseQuiz,
      verifyCertificateByNumber,
      revokeCertificate,
      revokeRewardCode,
      upsertCourse,
      deleteCourseById,
      upsertLibraryResource,
      markAllNotificationsRead,
      cart,
      isCartOpen,
      couponCode,
      cartTotals,
      addToCart,
      updateCartQty,
      updateCartItemEmail,
      removeFromCart,
      clearCart,
      createOrder,
      submitBankakReceipt,
      findOrderByNumber,
      updateStoreSettings,
      upsertProduct,
      deleteProductById,
      upsertCategory,
      verifyOrderPayment,
      submitSupportTicket,
    ]
  );

  return <MarketplaceContext.Provider value={value}>{children}</MarketplaceContext.Provider>;
}

export function useMarketplace(): MarketplaceContextValue {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error('useMarketplace must be used inside MarketplaceProvider');
  }
  return ctx;
}
