import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Edit3,
  Eye,
  FolderKanban,
  Gift,
  Layers,
  LayoutDashboard,
  Plus,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  DELIVERY_STATUS_LABELS,
  FULFILLMENT_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  REWARD_STATUS_LABELS,
  calculateServicePricing,
  formatSdg,
} from '../utils/pricing';
import {
  Category,
  DeliveryStatus,
  FulfillmentStatus,
  Order,
  PaymentStatus,
  Product,
  ProductType,
} from '../types/marketplace';
import { ZolakLogo } from './BrandVisuals';
import { Course, CourseAccessType, CourseLevel, RewardCodeStatus } from '../types/academy';

type AdminTab =
  | 'overview'
  | 'rewards'
  | 'academy'
  | 'orders'
  | 'products'
  | 'categories'
  | 'settings'
  | 'audit';

export function AdminDashboard({ onExitAdmin }: { onExitAdmin: () => void }) {
  const {
    isAdmin,
    setDemoAdminMode,
    loginWithGoogle,
    orders,
    products,
    categories,
    settings,
    auditLogs,
    verifyOrderPayment,
    upsertProduct,
    deleteProductById,
    upsertCategory,
    updateStoreSettings,
    courses,
    learningCategories,
    enrollments,
    certificates,
    rewardCodes,
    revokeRewardCode,
    upsertCourse,
    deleteCourseById,
    revokeCertificate,
  } = useMarketplace();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [verifyPaymentStatus, setVerifyPaymentStatus] = useState<PaymentStatus>('confirmed');
  const [verifyFulfillmentStatus, setVerifyFulfillmentStatus] =
    useState<FulfillmentStatus>('delivered');
  const [deliveryContent, setDeliveryContent] = useState('');
  const [adminNote, setAdminNote] = useState('');
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  // Product editor state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productSearch, setProductSearch] = useState('');

  // Category editor state
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // Settings & Pricing Rules form state
  const [multInput, setMultInput] = useState(String(settings.egpToSdgMultiplier));
  const [beneficiaryInput, setBeneficiaryInput] = useState(settings.bankakBeneficiaryName);
  const [accountNumInput, setAccountNumInput] = useState(settings.bankakAccountNumber);
  const [branchInput, setBranchInput] = useState(settings.bankakBranch);
  const [instructionsInput, setInstructionsInput] = useState(settings.bankakInstructionsAr);
  const [whatsappInput, setWhatsappInput] = useState(settings.supportWhatsapp);
  const [emailInput, setEmailInput] = useState(settings.supportEmail);
  const [markupPercentInput, setMarkupPercentInput] = useState(
    String(settings.serviceMarkupPercent ?? 15)
  );
  const [courseDiscountPercentInput, setCourseDiscountPercentInput] = useState(
    String(settings.courseCompletionDiscountPercent ?? 10)
  );
  const [rewardExpiryDaysInput, setRewardExpiryDaysInput] = useState(
    String(settings.rewardCodeExpiryDays ?? 30)
  );
  const [allowStackingInput, setAllowStackingInput] = useState(
    Boolean(settings.allowDiscountStacking)
  );

  // Reward codes filter state
  const [rewardSearch, setRewardSearch] = useState('');
  const [rewardStatusFilter, setRewardStatusFilter] = useState<'all' | RewardCodeStatus>('all');

  const showToast = (msg: string) => {
    setFeedbackBanner(msg);
    setTimeout(() => setFeedbackBanner(null), 3500);
  };

  if (!isAdmin) {
    return (
      <div className="admin-login">
        <div className="panel" style={{ maxWidth: '480px', width: '100%', padding: '32px', textAlign: 'center' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '14px' }}>
            <ZolakLogo size={48} />
          </div>
          <h2 style={{ fontSize: '22px', fontWeight: 800 }}>لوحة إدارة زولك | Zolak Admin</h2>
          <p style={{ fontSize: '13.5px', color: 'var(--muted)', marginTop: '8px', lineHeight: 1.7 }}>
            هذه اللوحة مخصصة لمسؤولي منصة زولك لمراجعة إشعارات بنكك، إدارة الكتالوج والأسعار
            بالجنيه السوداني، ومتابعة سجل التدقيق الأمني.
          </p>

          <div style={{ display: 'grid', gap: '10px', marginTop: '22px' }}>
            <button
              type="button"
              className="btn-primary"
              style={{ justifyContent: 'center', width: '100%' }}
              onClick={() => loginWithGoogle().catch(() => {})}
            >
              <ShieldCheck size={18} />
              <span>تسجيل دخول المسؤول عبر Google</span>
            </button>

            <button
              type="button"
              className="btn-ghost"
              style={{ justifyContent: 'center', width: '100%' }}
              onClick={() => setDemoAdminMode(true)}
            >
              <span>الدخول لوضع الإدارة التجريبي (معاينة كاملة)</span>
            </button>

            <button
              type="button"
              className="lnk"
              onClick={onExitAdmin}
            >
              العودة إلى المتجر الرئيسي
            </button>
          </div>
        </div>
      </div>
    );
  }

  const confirmedOrders = orders.filter((o) => o.paymentStatus === 'confirmed');
  const pendingReviewOrders = orders.filter(
    (o) => o.paymentStatus === 'pending_review' || o.paymentStatus === 'awaiting_receipt'
  );
  const totalVerifiedRevenueSdg = confirmedOrders.reduce((sum, o) => sum + o.totalSdg, 0);
  const availableProductsCount = products.filter((p) => p.stockCount > 0).length;

  const openOrderReview = (ord: Order) => {
    setSelectedOrder(ord);
    setVerifyPaymentStatus(ord.paymentStatus === 'pending_review' ? 'confirmed' : ord.paymentStatus);
    setVerifyFulfillmentStatus(
      ord.fulfillmentStatus === 'awaiting_payment' ? 'delivered' : ord.fulfillmentStatus
    );
    setDeliveryContent(
      ord.deliveryContent ||
        `كود التفعيل الرسمي لطلبك (${ord.orderNumber}): ZLK-ACT-${ord.orderNumber.slice(-4)}-2026`
    );
    setAdminNote(ord.adminReviewNote || 'تمت مطابقة إشعار بنكك وتأكيد وصول الحوالة.');
  };

  const handleOrderVerificationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    await verifyOrderPayment({
      orderId: selectedOrder.id,
      paymentStatus: verifyPaymentStatus,
      fulfillmentStatus: verifyFulfillmentStatus,
      deliveryContent,
      adminReviewNote: adminNote,
    });
    showToast(`تم تحديث الطلب ${selectedOrder.orderNumber} وتسجيل الإجراء في سجل التدقيق.`);
    setSelectedOrder(null);
  };

  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedMult = Math.max(1, Math.round(Number(multInput) || 300));
    await updateStoreSettings({
      egpToSdgMultiplier: parsedMult,
      bankakBeneficiaryName: beneficiaryInput.trim(),
      bankakAccountNumber: accountNumInput.trim(),
      bankakBranch: branchInput.trim(),
      bankakInstructionsAr: instructionsInput.trim(),
      supportWhatsapp: whatsappInput.trim(),
      supportEmail: emailInput.trim(),
    });
    showToast(
      `تم حفظ إعدادات بنكك ومعامل التسعير (${parsedMult}×) وإعادة حساب أسعار الكتالوج بالجنيه السوداني.`
    );
  };

  const startNewProduct = () => {
    const newId = `prod_${Date.now()}`;
    setEditingProduct({
      id: newId,
      name: '',
      nameAr: '',
      slug: `product-${Date.now()}`,
      brand: 'Zolak',
      categoryId: categories[0]?.id || 'ai-tools',
      subcategory: 'General',
      shortDescription: '',
      fullDescription: '',
      imageUrl: '',
      productType: 'code',
      duration: 'شهر واحد',
      durationMonths: 1,
      includedFeatures: '',
      activationMethod: 'تفعيل رسمي على حساب العميل',
      deliveryMethod: 'تسليم رقمي عبر الحساب والبريد',
      deliveryStatus: 'instant',
      warrantyDuration: 'ضمان كامل طوال مدة الاشتراك',
      warrantyDays: 30,
      sourceCurrency: 'SDG',
      originalEgpPrice: null,
      saleEgpPrice: null,
      originalSdgPrice: 50000,
      saleSdgPrice: 50000,
      discountPercentage: 0,
      isConverted: true,
      stockCount: 25,
      requiredCustomerInfo: 'البريد الإلكتروني فقط',
      productInstructions: '',
      refundEligibility: 'قابل للاسترداد في حال تعذر التفعيل',
      isFeatured: false,
      isPublished: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleProductSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    await upsertProduct(editingProduct);
    showToast(`تم حفظ المنتج "${editingProduct.nameAr}" بنجاح.`);
    setEditingProduct(null);
  };

  const handleCategorySave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    await upsertCategory(editingCategory);
    showToast(`تم حفظ القسم "${editingCategory.nameAr}" بنجاح.`);
    setEditingCategory(null);
  };

  const filteredAdminProducts = products.filter((p) => {
    if (!productSearch.trim()) return true;
    const q = productSearch.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.nameAr.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q)
    );
  });

  return (
    <div className="admin-app">
      <aside aria-label="قائمة لوحة الإدارة">
        <div className="a-brand">
          <ZolakLogo size={34} />
          <div>
            <b>إدارة زولك</b>
            <small className="en">ZOLAK ADMIN</small>
          </div>
        </div>

        <button
          type="button"
          className={`a-nav ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <LayoutDashboard size={17} />
          <span>نظرة عامة والمؤشرات</span>
        </button>

        <button
          type="button"
          className={`a-nav ${activeTab === 'rewards' ? 'active' : ''}`}
          onClick={() => setActiveTab('rewards')}
        >
          <Gift size={17} />
          <span>مكافآت الدورات والتسعير (+15% / -10%)</span>
        </button>

        <button
          type="button"
          className={`a-nav ${activeTab === 'academy' ? 'active' : ''}`}
          onClick={() => setActiveTab('academy')}
        >
          <Layers size={17} />
          <span>الأكاديمية والدورات ({courses.length})</span>
        </button>

        <button
          type="button"
          className={`a-nav ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          <ClipboardList size={17} />
          <span>الطلبات ومراجعة بنكك ({orders.length})</span>
        </button>

        <button
          type="button"
          className={`a-nav ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => setActiveTab('products')}
        >
          <Layers size={17} />
          <span>المنتجات والأسعار ({products.length})</span>
        </button>

        <button
          type="button"
          className={`a-nav ${activeTab === 'categories' ? 'active' : ''}`}
          onClick={() => setActiveTab('categories')}
        >
          <FolderKanban size={17} />
          <span>الأقسام ({categories.length})</span>
        </button>

        <button
          type="button"
          className={`a-nav ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveTab('settings')}
        >
          <Settings size={17} />
          <span>إعدادات بنكك ومعامل التحويل</span>
        </button>

        <button
          type="button"
          className={`a-nav ${activeTab === 'audit' ? 'active' : ''}`}
          onClick={() => setActiveTab('audit')}
        >
          <ShieldAlert size={17} />
          <span>سجل التدقيق الأمني</span>
        </button>

        <div style={{ marginTop: 'auto', paddingTop: '16px' }}>
          <button
            type="button"
            className="a-nav"
            style={{ width: '100%' }}
            onClick={onExitAdmin}
          >
            <span>↩ العودة لواجهة المتجر</span>
          </button>
        </div>
      </aside>

      <main>
        <div className="a-top">
          <div>
            <h1>لوحة تحكم زولك — السوق الرقمي السوداني</h1>
            <div className="sub">
              معامل التحويل الحالي: <b>1 ج.م = {settings.egpToSdgMultiplier} ج.س</b> · حساب بنكك:{' '}
              <b className="en">{settings.bankakAccountNumber}</b>
            </div>
          </div>

          {pendingReviewOrders.length > 0 && (
            <button
              type="button"
              className="warn-pill"
              style={{ border: 'none', cursor: 'pointer' }}
              onClick={() => setActiveTab('orders')}
            >
              لديك {pendingReviewOrders.length} طلبات بانتظار مراجعة إشعار بنكك
            </button>
          )}
        </div>

        {feedbackBanner && (
          <div className="okbox" style={{ marginBottom: '18px' }}>
            {feedbackBanner}
          </div>
        )}

        {activeTab === 'overview' && (
          <div>
            <div className="kpis">
              <div className="kpi">
                <span>إجمالي المبيعات المؤكدة (بنكك)</span>
                <b className="tabular-nums">{formatSdg(totalVerifiedRevenueSdg)}</b>
              </div>
              <div className="kpi">
                <span>طلبات بانتظار مراجعة الدفع</span>
                <b className="tabular-nums">{pendingReviewOrders.length}</b>
              </div>
              <div className="kpi">
                <span>إجمالي منتجات الكتالوج</span>
                <b className="tabular-nums">
                  {products.length} ({availableProductsCount} متاح)
                </b>
              </div>
              <div className="kpi">
                <span>معامل التسعير (EGP → SDG)</span>
                <b className="tabular-nums">× {settings.egpToSdgMultiplier}</b>
              </div>
            </div>

            <div className="panel" style={{ marginBottom: '20px' }}>
              <div className="p-head">
                <h3>أحدث الطلبات وإشعارات بنكك</h3>
                <button
                  type="button"
                  className="btn-ghost"
                  style={{ height: '34px', padding: '0 12px', fontSize: '12px' }}
                  onClick={() => setActiveTab('orders')}
                >
                  عرض كل الطلبات
                </button>
              </div>
              {orders.length === 0 ? (
                <div style={{ padding: '28px', textAlign: 'center', color: 'var(--muted)' }}>
                  لا توجد طلبات مسجلة حتى الآن. جميع الأرقام المعروضة تعكس البيانات الفعلية فقط.
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table>
                    <thead>
                      <tr>
                        <th>رقم الطلب</th>
                        <th>العميل</th>
                        <th>المنتجات</th>
                        <th>المبلغ (ج.س)</th>
                        <th>رقم عملية بنكك</th>
                        <th>حالة الدفع</th>
                        <th>إجراء</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.slice(0, 8).map((ord) => (
                        <tr key={ord.id}>
                          <td>
                            <code className="en">{ord.orderNumber}</code>
                          </td>
                          <td>
                            <b>{ord.customerName}</b>
                            <div className="sub2">{ord.customerEmail}</div>
                          </td>
                          <td>{ord.itemsSummary}</td>
                          <td className="tabular-nums" style={{ fontWeight: 700 }}>
                            {formatSdg(ord.totalSdg)}
                          </td>
                          <td>
                            {ord.bankakTransactionRef ? (
                              <code className="en">{ord.bankakTransactionRef}</code>
                            ) : (
                              <span style={{ color: 'var(--muted)' }}>—</span>
                            )}
                          </td>
                          <td>
                            <span
                              className={`tag t-${
                                PAYMENT_STATUS_LABELS[ord.paymentStatus]?.tone || 'amber'
                              }`}
                            >
                              {PAYMENT_STATUS_LABELS[ord.paymentStatus]?.ar}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn-ghost"
                              style={{ height: '32px', padding: '0 10px', fontSize: '12px' }}
                              onClick={() => openOrderReview(ord)}
                            >
                              مراجعة وتفعيل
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
        )}

        {activeTab === 'orders' && (
          <div className="panel">
            <div className="p-head">
              <h3>إدارة الطلبات والتحقق من إشعارات بنكك ({orders.length})</h3>
            </div>
            {orders.length === 0 ? (
              <div style={{ padding: '32px', textAlign: 'center', color: 'var(--muted)' }}>
                لا توجد طلبات حالياً.
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table>
                  <thead>
                    <tr>
                      <th>رقم الطلب</th>
                      <th>العميل والبريد</th>
                      <th>الخدمة المطلوبة</th>
                      <th>المبلغ (ج.س)</th>
                      <th>بيانات بنكك</th>
                      <th>حالة الدفع</th>
                      <th>حالة التنفيذ</th>
                      <th>مراجعة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((ord) => (
                      <tr key={ord.id}>
                        <td>
                          <code className="en">{ord.orderNumber}</code>
                        </td>
                        <td>
                          <b>{ord.customerName}</b>
                          <div className="sub2">{ord.customerEmail}</div>
                        </td>
                        <td>
                          <div>{ord.itemsSummary}</div>
                          {ord.customerNotes && <div className="sub2">{ord.customerNotes}</div>}
                        </td>
                        <td className="tabular-nums" style={{ fontWeight: 800 }}>
                          {formatSdg(ord.totalSdg)}
                        </td>
                        <td>
                          {ord.bankakTransactionRef ? (
                            <div>
                              <code className="en">{ord.bankakTransactionRef}</code>
                              <div className="sub2">{ord.bankakPaymentDate}</div>
                              {ord.isDuplicateRefFlagged && (
                                <span className="tag t-red" style={{ marginTop: '4px', display: 'inline-block' }}>
                                  تنبيه: رقم عملية مكرر!
                                </span>
                              )}
                            </div>
                          ) : (
                            <span style={{ color: 'var(--muted)' }}>بانتظار الإشعار</span>
                          )}
                        </td>
                        <td>
                          <span
                            className={`tag t-${
                              PAYMENT_STATUS_LABELS[ord.paymentStatus]?.tone || 'amber'
                            }`}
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
                        <td>
                          <button
                            type="button"
                            className="btn-primary"
                            style={{ height: '34px', padding: '0 12px', fontSize: '12px' }}
                            onClick={() => openOrderReview(ord)}
                          >
                            <Eye size={14} />
                            <span>فحص وتأكيد</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'products' && (
          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '16px',
                flexWrap: 'wrap',
              }}
            >
              <input
                type="search"
                className="fi"
                style={{ maxWidth: '380px' }}
                placeholder="ابحث في الكتالوج بالاسم أو العلامة التجارية..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
              />
              <button
                type="button"
                className="btn-primary"
                style={{ height: '44px' }}
                onClick={startNewProduct}
              >
                <Plus size={17} />
                <span>إضافة منتج أو اشتراك جديد</span>
              </button>
            </div>

            <div className="panel">
              <div className="p-head">
                <h3>كتالوج المنتجات الرقمية ({filteredAdminProducts.length})</h3>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table>
                  <thead>
                    <tr>
                      <th>المنتج</th>
                      <th>القسم</th>
                      <th>السعر الأصلي (EGP)</th>
                      <th>السعر النهائي (SDG)</th>
                      <th>الخصم</th>
                      <th>المخزون</th>
                      <th>سرعة التسليم</th>
                      <th>إجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAdminProducts.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <b>{p.nameAr}</b>
                          <div className="sub2">
                            {p.duration} · {p.productType}
                            {p.needsAdminReview && ' · ⚠️ يرجى مراجعة الوصف العربي'}
                          </div>
                        </td>
                        <td>
                          {categories.find((c) => c.id === p.categoryId)?.nameAr || p.categoryId}
                        </td>
                        <td className="tabular-nums">
                          {p.sourceCurrency === 'EGP' && p.originalEgpPrice != null ? (
                            <span>
                              {p.saleEgpPrice ? `${p.saleEgpPrice} / ` : ''}
                              {p.originalEgpPrice} EGP
                            </span>
                          ) : (
                            <span className="tag t-brand">مسعّر مباشرة بـ SDG</span>
                          )}
                        </td>
                        <td className="tabular-nums" style={{ fontWeight: 800, color: 'var(--brand)' }}>
                          {formatSdg(p.saleSdgPrice)}
                          {p.saleSdgPrice < p.originalSdgPrice && (
                            <div className="sub2" style={{ textDecoration: 'line-through' }}>
                              {formatSdg(p.originalSdgPrice)}
                            </div>
                          )}
                        </td>
                        <td className="tabular-nums">
                          {p.discountPercentage > 0 ? `−${p.discountPercentage}%` : '—'}
                        </td>
                        <td className="tabular-nums">
                          <span className={`tag ${p.stockCount > 0 ? 't-ok' : 't-red'}`}>
                            {p.stockCount}
                          </span>
                        </td>
                        <td>{DELIVERY_STATUS_LABELS[p.deliveryStatus]?.shortAr}</td>
                        <td>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button
                              type="button"
                              className="icobtn"
                              style={{ width: '34px', height: '34px' }}
                              onClick={() => setEditingProduct(p)}
                              aria-label={`تعديل ${p.nameAr}`}
                            >
                              <Edit3 size={15} />
                            </button>
                            <button
                              type="button"
                              className="icobtn"
                              style={{ width: '34px', height: '34px', color: 'var(--red)' }}
                              onClick={() => deleteProductById(p.id)}
                              aria-label={`حذف ${p.nameAr}`}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'categories' && (
          <div className="panel">
            <div className="p-head">
              <h3>إدارة أقسام المتجر ({categories.length})</h3>
              <button
                type="button"
                className="btn-primary"
                style={{ height: '38px', padding: '0 14px', fontSize: '13px' }}
                onClick={() =>
                  setEditingCategory({
                    id: `cat_${Date.now()}`,
                    nameAr: '',
                    nameEn: '',
                    slug: `cat-${Date.now()}`,
                    descriptionAr: '',
                    icon: 'sparkles',
                    sortOrder: categories.length + 1,
                    isActive: true,
                    updatedAt: new Date().toISOString(),
                  })
                }
              >
                <Plus size={15} />
                <span>إضافة قسم جديد</span>
              </button>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th>الترتيب</th>
                    <th>الاسم بالعربية</th>
                    <th>الاسم بالإنجليزية</th>
                    <th>الوصف</th>
                    <th>الحالة</th>
                    <th>تعديل</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((cat) => (
                    <tr key={cat.id}>
                      <td className="tabular-nums">{cat.sortOrder}</td>
                      <td>
                        <b>{cat.nameAr}</b>
                      </td>
                      <td className="en">{cat.nameEn}</td>
                      <td>{cat.descriptionAr}</td>
                      <td>
                        <span className={`tag ${cat.isActive ? 't-ok' : 't-red'}`}>
                          {cat.isActive ? 'مفعّل' : 'مخفي'}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn-ghost"
                          style={{ height: '34px', padding: '0 12px', fontSize: '12px' }}
                          onClick={() => setEditingCategory(cat)}
                        >
                          تعديل القسم
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <form onSubmit={handleSettingsSubmit} className="panel" style={{ padding: '24px', maxWidth: '720px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '6px' }}>
              إعدادات الدفع عبر بنكك (Bankak) وقاعدة تسعير الجنيه السوداني
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--muted)', marginBottom: '18px' }}>
              تُطبق قاعدة التحويل (<b>SDG = EGP × {multInput}</b>) تلقائياً على جميع المنتجات المستوردة
              مع الحفاظ على أسعار الطلبات السابقة دون تغيير.
            </p>

            <label className="fl" htmlFor="set-mult">
              معامل تحويل الأسعار (EGP_TO_SDG_MULTIPLIER) *
            </label>
            <input
              id="set-mult"
              type="number"
              min="1"
              required
              dir="ltr"
              className="fi"
              value={multInput}
              onChange={(e) => setMultInput(e.target.value)}
            />
            <div className="fh">
              القيمة الافتراضية المعتمدة للمشروع هي 300 (مثال: 111 ج.م × 300 = 33,300 ج.س).
            </div>

            <label className="fl" htmlFor="set-ben">
              اسم المستفيد في تطبيق بنكك *
            </label>
            <input
              id="set-ben"
              type="text"
              required
              className="fi"
              value={beneficiaryInput}
              onChange={(e) => setBeneficiaryInput(e.target.value)}
            />

            <label className="fl" htmlFor="set-acc">
              رقم حساب بنكك (بنك الخرطوم) *
            </label>
            <input
              id="set-acc"
              type="text"
              required
              dir="ltr"
              className="fi"
              value={accountNumInput}
              onChange={(e) => setAccountNumInput(e.target.value)}
            />

            <label className="fl" htmlFor="set-branch">
              الفرع / تفاصيل الحساب *
            </label>
            <input
              id="set-branch"
              type="text"
              required
              className="fi"
              value={branchInput}
              onChange={(e) => setBranchInput(e.target.value)}
            />

            <label className="fl" htmlFor="set-inst">
              تعليمات التحويل للعملاء عبر بنكك *
            </label>
            <textarea
              id="set-inst"
              required
              className="fi"
              style={{ height: '110px', padding: '10px 14px' }}
              value={instructionsInput}
              onChange={(e) => setInstructionsInput(e.target.value)}
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label className="fl" htmlFor="set-wa">
                  رقم واتساب الدعم الفني
                </label>
                <input
                  id="set-wa"
                  type="text"
                  dir="ltr"
                  className="fi"
                  value={whatsappInput}
                  onChange={(e) => setWhatsappInput(e.target.value)}
                />
              </div>
              <div>
                <label className="fl" htmlFor="set-em">
                  البريد الإلكتروني للدعم
                </label>
                <input
                  id="set-em"
                  type="email"
                  dir="ltr"
                  className="fi"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn-primary"
              style={{ marginTop: '20px', width: '100%', justifyContent: 'center' }}
            >
              حفظ الإعدادات وتحديث الأسعار
            </button>
          </form>
        )}

        {activeTab === 'academy' && (
          <div style={{ display: 'grid', gap: '20px' }}>
            <div className="kpis">
              <div className="kpi">
                <span>إجمالي الدورات التدريبية</span>
                <b className="tabular-nums">{courses.length} دورات مجانية</b>
              </div>
              <div className="kpi">
                <span>إجمالي الدروس المرئية المضمنة</span>
                <b className="tabular-nums">
                  {courses.reduce(
                    (acc, c) => acc + c.modules.reduce((mAcc, m) => mAcc + m.lessons.length, 0),
                    0
                  )}{' '}
                  درساً
                </b>
              </div>
              <div className="kpi">
                <span>إجمالي تسجيلات الطلاب النشطة</span>
                <b className="tabular-nums">{enrollments.length}</b>
              </div>
              <div className="kpi">
                <span>الشهادات المعتمدة الصادرة</span>
                <b className="tabular-nums">{certificates.filter((c) => !c.isRevoked).length}</b>
              </div>
            </div>

            <div className="panel">
              <div className="p-head">
                <h3>إدارة الدورات والمناهج ومصادر يوتيوب (Zolak Academy LMS)</h3>
                <button
                  type="button"
                  className="btn-primary"
                  style={{ height: '36px', padding: '0 14px', fontSize: '12.5px' }}
                  onClick={() => {
                    const baseCourse = courses[0];
                    const newId = `course-${Date.now()}`;
                    setEditingCourse({
                      ...baseCourse,
                      id: newId,
                      slug: newId,
                      titleAr: 'دورة تدريبية جديدة في أكاديمية زولك',
                      subtitleAr: 'وصف مختصر للدورة التدريبية وأهدافها العملية',
                      accessType: 'free',
                      priceSdg: 0,
                      enrollmentCount: 0,
                      updatedAt: new Date().toISOString(),
                    });
                  }}
                >
                  <Plus size={15} />
                  <span>إضافة دورة تدريبية جديدة</span>
                </button>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table>
                  <thead>
                    <tr>
                      <th>عنوان الدورة والمصدر الأصلي</th>
                      <th>المستوى والنوع</th>
                      <th>الوحدات والدروس</th>
                      <th>الخدمات المرتبطة بالمكافأة</th>
                      <th>حالة النشر</th>
                      <th>إجراء</th>
                    </tr>
                  </thead>
                  <tbody>
                    {courses.map((course) => (
                      <tr key={course.id}>
                        <td>
                          <b>{course.titleAr}</b>
                          <div className="sub2">
                            {course.sourceResearchRecord
                              ? `${course.sourceResearchRecord.creatorName} (${course.sourceResearchRecord.totalVideosEmbedded} فيديو مضمن)`
                              : course.instructor.nameAr}
                          </div>
                        </td>
                        <td>
                          <div>{course.level}</div>
                          <span className="tag t-brand">مجانية 100%</span>
                        </td>
                        <td>
                          {course.modules.length} وحدات ·{' '}
                          {course.modules.reduce((s, m) => s + m.lessons.length, 0)} دروس
                        </td>
                        <td>
                          <span className="sub2">
                            {course.relatedServiceIds.length} خدمات مرتبطة بخصم 10%
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`tag ${course.isPublished ? 't-ok' : 't-warn'}`}
                            style={{ cursor: 'pointer', border: 'none' }}
                            onClick={async () => {
                              await upsertCourse({
                                ...course,
                                isPublished: !course.isPublished,
                              });
                              showToast(
                                course.isPublished
                                  ? `تم إيقاف نشر "${course.titleAr}" مؤقتاً.`
                                  : `تم نشر "${course.titleAr}" في الأكاديمية.`
                              );
                            }}
                          >
                            {course.isPublished ? 'منشورة (اضغط للإخفاء)' : 'مسودة (اضغط للنشر)'}
                          </button>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button
                              type="button"
                              className="btn-ghost"
                              style={{ height: '32px', padding: '0 10px', fontSize: '12px' }}
                              onClick={() => setEditingCourse(course)}
                            >
                              <Edit3 size={14} />
                              <span>إدارة الدروس والمصدر</span>
                            </button>
                            <button
                              type="button"
                              className="btn-ghost"
                              style={{ height: '32px', padding: '0 10px', fontSize: '12px', color: 'var(--red)' }}
                              onClick={() => {
                                deleteCourseById(course.id);
                                showToast(`تم حذف الدورة "${course.titleAr}".`);
                              }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {editingCourse && (
              <div className="panel" style={{ padding: '20px' }}>
                <h3 style={{ fontSize: '17px', fontWeight: 800, marginBottom: '12px' }}>
                  تحرير بيانات الدورة والدروس المرئية: {editingCourse.titleAr}
                </h3>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const totalLessonsCount = editingCourse.modules.reduce(
                      (acc, m) => acc + m.lessons.length,
                      0
                    );
                    await upsertCourse({
                      ...editingCourse,
                      lessonsCount: totalLessonsCount,
                      updatedAt: new Date().toISOString(),
                    });
                    showToast(`تم حفظ الدورة التدريبية "${editingCourse.titleAr}" ودروسها بنجاح.`);
                    setEditingCourse(null);
                  }}
                >
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                    <div>
                      <label className="fl">عنوان الدورة بالعربية *</label>
                      <input
                        type="text"
                        required
                        className="fi"
                        value={editingCourse.titleAr}
                        onChange={(e) =>
                          setEditingCourse({ ...editingCourse, titleAr: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className="fl">التصنيف الأكاديمي</label>
                      <select
                        className="fi"
                        value={editingCourse.categoryId}
                        onChange={(e) =>
                          setEditingCourse({ ...editingCourse, categoryId: e.target.value })
                        }
                      >
                        {learningCategories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.nameAr}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="fl">المستوى</label>
                      <select
                        className="fi"
                        value={editingCourse.level}
                        onChange={(e) =>
                          setEditingCourse({
                            ...editingCourse,
                            level: e.target.value as CourseLevel,
                          })
                        }
                      >
                        <option value="مبتدئ">مبتدئ</option>
                        <option value="متوسط">متوسط</option>
                        <option value="متقدم">متقدم</option>
                      </select>
                    </div>
                    <div>
                      <label className="fl">نوع الوصول</label>
                      <select
                        className="fi"
                        value={editingCourse.accessType}
                        onChange={(e) =>
                          setEditingCourse({
                            ...editingCourse,
                            accessType: e.target.value as CourseAccessType,
                            priceSdg: 0,
                          })
                        }
                      >
                        <option value="free">دورة مجانية 100%</option>
                        <option value="paid">دورة مدفوعة</option>
                      </select>
                    </div>
                  </div>

                  <label className="fl">الوصف المختصر</label>
                  <input
                    type="text"
                    className="fi"
                    value={editingCourse.subtitleAr}
                    onChange={(e) =>
                      setEditingCourse({ ...editingCourse, subtitleAr: e.target.value })
                    }
                  />

                  {/* Modules & Individual YouTube Lessons Editor */}
                  <div style={{ marginTop: '18px', display: 'grid', gap: '14px' }}>
                    <h4 style={{ fontSize: '14.5px', fontWeight: 800 }}>
                      الوحدات والدروس ومصادر الفيديو المضمنة ({editingCourse.modules.length} وحدات)
                    </h4>
                    {editingCourse.modules.map((mod, mIdx) => (
                      <div
                        key={mod.id}
                        style={{
                          padding: '14px',
                          borderRadius: '14px',
                          border: '1px solid var(--line)',
                          background: 'var(--bg-soft)',
                          display: 'grid',
                          gap: '10px',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                          <b>
                            الوحدة {mIdx + 1}: {mod.titleAr}
                          </b>
                          <button
                            type="button"
                            className="btn-ghost"
                            style={{ height: '30px', padding: '0 10px', fontSize: '11.5px' }}
                            onClick={() => {
                              const nextModules = editingCourse.modules.map((m, idx) => {
                                if (idx !== mIdx) return m;
                                const newLessonOrder = m.lessons.length + 1;
                                return {
                                  ...m,
                                  lessons: [
                                    ...m.lessons,
                                    {
                                      ...m.lessons[0],
                                      id: `les-${Date.now()}`,
                                      orderIndex: newLessonOrder,
                                      titleAr: `درس جديد ${newLessonOrder}: شرح تطبيقي`,
                                    },
                                  ],
                                };
                              });
                              setEditingCourse({ ...editingCourse, modules: nextModules });
                            }}
                          >
                            + إضافة درس لهذه الوحدة
                          </button>
                        </div>

                        {mod.lessons.map((lesson, lIdx) => (
                          <div
                            key={lesson.id}
                            style={{
                              padding: '12px',
                              borderRadius: '10px',
                              border: '1px solid var(--line)',
                              background: 'var(--surface)',
                              display: 'grid',
                              gap: '8px',
                            }}
                          >
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '8px' }}>
                              <div>
                                <label className="fl" style={{ marginTop: 0 }}>
                                  عنوان الدرس #{lIdx + 1}
                                </label>
                                <input
                                  type="text"
                                  className="fi"
                                  value={lesson.titleAr}
                                  onChange={(e) => {
                                    const nextModules = editingCourse.modules.map((m, mi) =>
                                      mi !== mIdx
                                        ? m
                                        : {
                                            ...m,
                                            lessons: m.lessons.map((l, li) =>
                                              li !== lIdx ? l : { ...l, titleAr: e.target.value }
                                            ),
                                          }
                                    );
                                    setEditingCourse({ ...editingCourse, modules: nextModules });
                                  }}
                                />
                              </div>

                              <div>
                                <label className="fl" style={{ marginTop: 0 }}>
                                  معرّف فيديو يوتيوب (YouTube Video ID)
                                </label>
                                <input
                                  type="text"
                                  dir="ltr"
                                  className="fi en"
                                  value={lesson.videoConfig.videoId || ''}
                                  onChange={(e) => {
                                    const vid = e.target.value.trim();
                                    const nextModules = editingCourse.modules.map((m, mi) =>
                                      mi !== mIdx
                                        ? m
                                        : {
                                            ...m,
                                            lessons: m.lessons.map((l, li) =>
                                              li !== lIdx
                                                ? l
                                                : {
                                                    ...l,
                                                    videoConfig: {
                                                      ...l.videoConfig,
                                                      provider: 'youtube_embed' as const,
                                                      videoId: vid,
                                                      sourceUrl: `https://www.youtube.com/watch?v=${vid}`,
                                                      embedUrl: `https://www.youtube.com/embed/${vid}?rel=0&modestbranding=1&hl=ar`,
                                                      streamUrl: `https://www.youtube.com/watch?v=${vid}`,
                                                    },
                                                  }
                                            ),
                                          }
                                    );
                                    setEditingCourse({ ...editingCourse, modules: nextModules });
                                  }}
                                />
                              </div>

                              <div>
                                <label className="fl" style={{ marginTop: 0 }}>
                                  بداية المقطع بالثواني (Start Sec)
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  dir="ltr"
                                  className="fi en"
                                  value={lesson.videoConfig.startSeconds ?? 0}
                                  onChange={(e) => {
                                    const startSec = Math.max(0, Number(e.target.value || 0));
                                    const nextModules = editingCourse.modules.map((m, mi) =>
                                      mi !== mIdx
                                        ? m
                                        : {
                                            ...m,
                                            lessons: m.lessons.map((l, li) =>
                                              li !== lIdx
                                                ? l
                                                : {
                                                    ...l,
                                                    videoConfig: {
                                                      ...l.videoConfig,
                                                      startSeconds: startSec,
                                                    },
                                                  }
                                            ),
                                          }
                                    );
                                    setEditingCourse({ ...editingCourse, modules: nextModules });
                                  }}
                                />
                              </div>
                            </div>

                            <div>
                              <label className="fl" style={{ marginTop: '4px' }}>
                                الشرح العربي المكتوب للدرس (ملاحظات أكاديمية زولك)
                              </label>
                              <textarea
                                className="fi"
                                style={{ height: '72px', padding: '8px 12px' }}
                                value={lesson.articleContentAr}
                                onChange={(e) => {
                                  const nextModules = editingCourse.modules.map((m, mi) =>
                                    mi !== mIdx
                                      ? m
                                      : {
                                          ...m,
                                          lessons: m.lessons.map((l, li) =>
                                            li !== lIdx
                                              ? l
                                              : { ...l, articleContentAr: e.target.value }
                                          ),
                                        }
                                  );
                                  setEditingCourse({ ...editingCourse, modules: nextModules });
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                    <button type="submit" className="btn-primary">
                      حفظ الدورة والمناهج الدراسية
                    </button>
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => setEditingCourse(null)}
                    >
                      إلغاء
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Learner Progress, Enrollments & Course Completions Table */}
            <div className="panel">
              <div className="p-head">
                <h3>سجل تسجيلات الطلاب وتقدمهم في الدورات ({enrollments.length})</h3>
              </div>
              {enrollments.length === 0 ? (
                <div style={{ padding: '24px', textAlign: 'center', color: 'var(--muted)' }}>
                  لا توجد تسجيلات طلاب مسجلة في هذه الجلسة بعد.
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table>
                    <thead>
                      <tr>
                        <th>اسم المتعلم</th>
                        <th>الدورة التدريبية</th>
                        <th>نسبة الإكمال</th>
                        <th>الاختبار النهائي</th>
                        <th>كود المكافأة (10%)</th>
                        <th>الحالة</th>
                      </tr>
                    </thead>
                    <tbody>
                      {enrollments.map((enr) => {
                        const c = courses.find((item) => item.id === enr.courseId);
                        return (
                          <tr key={enr.id}>
                            <td>
                              <b>{enr.studentName}</b>
                              <div className="sub2 en">{enr.studentEmail}</div>
                            </td>
                            <td>{c?.titleAr || enr.courseId}</td>
                            <td className="tabular-nums">
                              <b>{enr.progressPercent}%</b> ({enr.completedLessonIds.length} دروس)
                            </td>
                            <td>
                              {enr.quizPassed ? (
                                <span className="tag t-ok">
                                  ناجح ({enr.bestQuizScorePercent}%)
                                </span>
                              ) : (
                                <span className="tag t-warn">قيد الدراسة</span>
                              )}
                            </td>
                            <td>
                              {enr.rewardCode ? (
                                <code className="en">{enr.rewardCode}</code>
                              ) : (
                                <span className="sub2">يصدر عند الإكمال</span>
                              )}
                            </td>
                            <td>
                              <span
                                className={`tag ${
                                  enr.status === 'completed' ? 't-brand' : 't-ok'
                                }`}
                              >
                                {enr.status === 'completed' ? 'مكتملة ✓' : 'نشط'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Issued Certificates & Revocation Control */}
            <div className="panel">
              <div className="p-head">
                <h3>سجل الشهادات الصادرة والتحقق ({certificates.length})</h3>
              </div>
              {certificates.length === 0 ? (
                <div style={{ padding: '24px', textAlign: 'center', color: 'var(--muted)' }}>
                  لا توجد شهادات صادرة في هذه الجلسة بعد.
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table>
                    <thead>
                      <tr>
                        <th>رقم الشهادة</th>
                        <th>اسم المتدرب</th>
                        <th>الدورة</th>
                        <th>النتيجة</th>
                        <th>الحالة</th>
                        <th>إجراء</th>
                      </tr>
                    </thead>
                    <tbody>
                      {certificates.map((cert) => (
                        <tr key={cert.id}>
                          <td>
                            <code className="en">{cert.certificateNumber}</code>
                          </td>
                          <td>{cert.studentName}</td>
                          <td>{cert.courseTitleAr}</td>
                          <td className="tabular-nums">{cert.finalScorePercent}%</td>
                          <td>
                            {cert.isRevoked ? (
                              <span className="tag t-red">ملغاة</span>
                            ) : (
                              <span className="tag t-brand">سارية وموثقة</span>
                            )}
                          </td>
                          <td>
                            {!cert.isRevoked && (
                              <button
                                type="button"
                                className="btn-ghost"
                                style={{ height: '30px', padding: '0 10px', fontSize: '11.5px', color: 'var(--red)' }}
                                onClick={() => {
                                  revokeCertificate(cert.id, 'تم إلغاء الشهادة لمراجعة شروط الاختبار');
                                  showToast(`تم إلغاء الشهادة ${cert.certificateNumber}.`);
                                }}
                              >
                                إلغاء الشهادة
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'audit' && (
          <div className="panel">
            <div className="p-head">
              <h3>سجل التدقيق الأمني والمالي ({auditLogs.length})</h3>
            </div>
            {auditLogs.length === 0 ? (
              <div style={{ padding: '28px', textAlign: 'center', color: 'var(--muted)' }}>
                لا توجد عمليات إدارية مسجلة في هذه الجلسة بعد.
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table>
                  <thead>
                    <tr>
                      <th>التوقيت</th>
                      <th>المسؤول</th>
                      <th>الإجراء</th>
                      <th>الهدف</th>
                      <th>التفاصيل</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td className="tabular-nums" style={{ fontSize: '12px' }}>
                          {new Date(log.createdAt).toLocaleString('ar-EG')}
                        </td>
                        <td className="en">{log.actorEmail}</td>
                        <td>
                          <code className="en">{log.action}</code>
                        </td>
                        <td>
                          <code className="en">{log.targetId}</code>
                        </td>
                        <td>{log.details}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB: COURSE REWARDS, +15% MARKUP & -10% DISCOUNT */}
        {activeTab === 'rewards' && (
          <div style={{ display: 'grid', gap: '20px' }}>
            {/* 1. Pricing & Reward Rules Configuration */}
            <form
              className="panel"
              style={{ padding: '20px' }}
              onSubmit={async (e) => {
                e.preventDefault();
                const markup = Math.max(0, Number(markupPercentInput) || 0);
                const discount = Math.max(0, Math.min(100, Number(courseDiscountPercentInput) || 0));
                const expDays = Number(rewardExpiryDaysInput);
                await updateStoreSettings({
                  serviceMarkupPercent: markup,
                  courseCompletionDiscountPercent: discount,
                  rewardCodeExpiryDays: expDays > 0 ? Math.round(expDays) : null,
                  allowDiscountStacking: allowStackingInput,
                });
                showToast(
                  `تم تحديث معادلة التسعير (+${markup}% زيادة عامة، و-${discount}% خصم إتمام الدورة) بنجاح.`
                );
              }}
            >
              <div className="p-head" style={{ padding: '0 0 14px 0', marginBottom: '14px' }}>
                <div>
                  <h3>معادلة التسعير ومكافآت إتمام الدورات (+15% زيادة / −10% خصم المتعلم)</h3>
                  <p style={{ fontSize: '12.5px', color: 'var(--muted)', marginTop: '4px' }}>
                    سعر البيع = السعر الأساسي × (1 + نسبة الزيادة). سعر المتعلم بعد إتمام الدورة المرتبطة = سعر البيع × (1 − نسبة الخصم).
                  </p>
                </div>
                <button type="submit" className="btn-primary" style={{ height: '38px' }}>
                  حفظ قواعد التسعير والمكافآت
                </button>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '12px',
                }}
              >
                <div>
                  <label className="fl" style={{ marginTop: 0 }}>
                    نسبة الزيادة العامة على الخدمات (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={200}
                    className="fi tabular-nums"
                    dir="ltr"
                    value={markupPercentInput}
                    onChange={(e) => setMarkupPercentInput(e.target.value)}
                  />
                </div>
                <div>
                  <label className="fl" style={{ marginTop: 0 }}>
                    نسبة خصم إتمام الدورة المجانية (%)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={90}
                    className="fi tabular-nums"
                    dir="ltr"
                    value={courseDiscountPercentInput}
                    onChange={(e) => setCourseDiscountPercentInput(e.target.value)}
                  />
                </div>
                <div>
                  <label className="fl" style={{ marginTop: 0 }}>
                    صلاحية كود المكافأة بالأيام (0 = بدون انتهاء)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={365}
                    className="fi tabular-nums"
                    dir="ltr"
                    value={rewardExpiryDaysInput}
                    onChange={(e) => setRewardExpiryDaysInput(e.target.value)}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', paddingTop: '22px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 700, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={allowStackingInput}
                      onChange={(e) => setAllowStackingInput(e.target.checked)}
                    />
                    <span>السماح بدمج كود المكافأة مع كوبونات أخرى</span>
                  </label>
                </div>
              </div>
            </form>

            {/* 2. Service Pricing Breakdown Table (+15% & -10% Math) */}
            <div className="panel">
              <div className="p-head">
                <div>
                  <h3>جدول تسعير الخدمات الرقمية (السعر الأساسي ← سعر البيع +15% ← سعر المتعلم −10%)</h3>
                  <p style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '2px' }}>
                    مثال مرجعي: خدمة بسعر أساسي 84,700 ج.س تصبح 97,405 ج.س (+15%)، ويدفع المتعلم بعد إتمام الدورة 87,665 ج.س (−10%).
                  </p>
                </div>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table>
                  <thead>
                    <tr>
                      <th>الخدمة الرقمية</th>
                      <th>السعر الأساسي (Base)</th>
                      <th>الزيادة (+{settings.serviceMarkupPercent ?? 15}%)</th>
                      <th>سعر البيع الحالي</th>
                      <th>خصم الدورة (−{settings.courseCompletionDiscountPercent ?? 10}%)</th>
                      <th>السعر النهائي للمتعلم</th>
                      <th>إعفاء من الزيادة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => {
                      const breakdown = calculateServicePricing({
                        baseSdgPrice: p.baseSdgPrice ?? p.saleSdgPrice,
                        globalMarkupPercent: settings.serviceMarkupPercent ?? 15,
                        customMarkupPercent: p.customMarkupPercent,
                        isMarkupExempt: p.isMarkupExempt,
                        courseDiscountPercent: settings.courseCompletionDiscountPercent ?? 10,
                      });
                      return (
                        <tr key={p.id}>
                          <td>
                            <b>{p.nameAr}</b>
                            <div className="sub2">{p.brand} · {p.duration}</div>
                          </td>
                          <td className="tabular-nums">{formatSdg(breakdown.baseSdgPrice)}</td>
                          <td className="tabular-nums" style={{ color: 'var(--amber)', fontWeight: 700 }}>
                            + {formatSdg(breakdown.markupAmountSdg)} ({breakdown.effectiveMarkupPercent}%)
                          </td>
                          <td className="tabular-nums" style={{ fontWeight: 900, color: 'var(--brand)' }}>
                            {formatSdg(breakdown.sellingSdgPrice)}
                          </td>
                          <td className="tabular-nums" style={{ color: 'var(--ok)', fontWeight: 700 }}>
                            − {formatSdg(breakdown.courseDiscountAmountSdg)}
                          </td>
                          <td className="tabular-nums" style={{ fontWeight: 900, color: '#0D7A5F' }}>
                            {formatSdg(breakdown.courseDiscountedSdgPrice)}
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn-ghost"
                              style={{ height: '30px', padding: '0 10px', fontSize: '11.5px' }}
                              onClick={() => {
                                upsertProduct({
                                  ...p,
                                  isMarkupExempt: !p.isMarkupExempt,
                                });
                                showToast(
                                  !p.isMarkupExempt
                                    ? `تم إعفاء "${p.nameAr}" من نسبة الزيادة.`
                                    : `تم إعادة تفعيل نسبة الزيادة على "${p.nameAr}".`
                                );
                              }}
                            >
                              {p.isMarkupExempt ? 'معفى (تفعيل الزيادة)' : 'تطبيق الإعفاء'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 3. Course-to-Service Connections Matrix & Conversion Analytics */}
            <div className="panel">
              <div className="p-head">
                <div>
                  <h3>ربط الدورات المجانية بالخدمات وتقرير التحويل والمبيعات</h3>
                  <p style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '2px' }}>
                    حدد الخدمات المؤهلة لكود الخصم عند إتمام كل دورة، وتابع عدد الإتمامات والأكواد والطلبات الناتجة.
                  </p>
                </div>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table>
                  <thead>
                    <tr>
                      <th>الدورة المجانية</th>
                      <th>الخدمات المرتبطة المؤهلة للخصم</th>
                      <th>إتمامات الدورة</th>
                      <th>الأكواد الصادرة</th>
                      <th>الطلبات بالكود</th>
                      <th>إجمالي الخصم الممنوح</th>
                      <th>إيرادات الطلبات المرتبطة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {courses.map((course) => {
                      const courseCompletions = enrollments.filter(
                        (e) => e.courseId === course.id && e.status === 'completed'
                      ).length;
                      const courseCodes = rewardCodes.filter((r) => r.courseId === course.id);
                      const courseOrders = orders.filter(
                        (o) =>
                          o.rewardCourseId === course.id &&
                          o.paymentStatus !== 'cancelled' &&
                          o.paymentStatus !== 'rejected'
                      );
                      const totalDiscountsSdg = courseOrders.reduce(
                        (sum, o) => sum + (o.discountSdg || 0),
                        0
                      );
                      const totalRevenueSdg = courseOrders.reduce(
                        (sum, o) => sum + (o.totalSdg || 0),
                        0
                      );

                      return (
                        <tr key={course.id}>
                          <td>
                            <b>{course.titleAr}</b>
                            <div className="sub2">{course.id}</div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', maxWidth: '340px' }}>
                              {products.map((srv) => {
                                const isLinked = course.relatedServiceIds.includes(srv.id);
                                return (
                                  <button
                                    key={srv.id}
                                    type="button"
                                    onClick={() => {
                                      const nextIds = isLinked
                                        ? course.relatedServiceIds.filter((id) => id !== srv.id)
                                        : [...course.relatedServiceIds, srv.id];
                                      upsertCourse({
                                        ...course,
                                        relatedServiceIds: nextIds,
                                      });
                                      showToast(
                                        isLinked
                                          ? `تم إلغاء ربط "${srv.nameAr}" من دورة "${course.titleAr}".`
                                          : `تم ربط "${srv.nameAr}" بدورة "${course.titleAr}".`
                                      );
                                    }}
                                    style={{
                                      padding: '3px 8px',
                                      borderRadius: '8px',
                                      fontSize: '11px',
                                      fontWeight: 800,
                                      cursor: 'pointer',
                                      border: isLinked
                                        ? '1px solid #10b981'
                                        : '1px solid var(--line)',
                                      background: isLinked
                                        ? 'rgba(16, 185, 129, 0.14)'
                                        : 'var(--bg)',
                                      color: isLinked ? '#065f46' : 'var(--muted)',
                                    }}
                                  >
                                    {isLinked ? '✓ ' : '+ '}
                                    {srv.nameAr}
                                  </button>
                                );
                              })}
                            </div>
                          </td>
                          <td className="tabular-nums" style={{ fontWeight: 800 }}>
                            {courseCompletions}
                          </td>
                          <td className="tabular-nums" style={{ fontWeight: 800 }}>
                            {courseCodes.length}
                          </td>
                          <td className="tabular-nums" style={{ fontWeight: 800 }}>
                            {courseOrders.length}
                          </td>
                          <td className="tabular-nums" style={{ color: 'var(--ok)', fontWeight: 700 }}>
                            {formatSdg(totalDiscountsSdg)}
                          </td>
                          <td className="tabular-nums" style={{ color: 'var(--brand)', fontWeight: 900 }}>
                            {formatSdg(totalRevenueSdg)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 4. Issued Reward Codes Registry & Revocation */}
            <div className="panel">
              <div className="p-head" style={{ flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <h3>سجل أكواد مكافآت الدورات الصادرة ({rewardCodes.length})</h3>
                  <p style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '2px' }}>
                    ابحث عن أي كود خصم أو متعلم، راجع الطلب المرتبط به، أو أوقف صلاحية الكود يدوياً عند الحاجة.
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <input
                    type="search"
                    className="fi"
                    style={{ width: '220px', height: '36px', fontSize: '12.5px' }}
                    placeholder="بحث بالكود أو اسم/إيميل المتعلم..."
                    value={rewardSearch}
                    onChange={(e) => setRewardSearch(e.target.value)}
                  />
                  <select
                    className="fi"
                    style={{ width: '160px', height: '36px', fontSize: '12.5px' }}
                    value={rewardStatusFilter}
                    onChange={(e) =>
                      setRewardStatusFilter(e.target.value as 'all' | RewardCodeStatus)
                    }
                  >
                    <option value="all">جميع الحالات</option>
                    <option value="available">متاح للاستخدام</option>
                    <option value="reserved">محجوز لطلب</option>
                    <option value="redeemed">تم الاستخدام</option>
                    <option value="expired">منتهي الصلاحية</option>
                    <option value="revoked">ملغى</option>
                  </select>
                </div>
              </div>

              {rewardCodes.length === 0 ? (
                <div style={{ padding: '28px', textAlign: 'center', color: 'var(--muted)' }}>
                  لا توجد أكواد مكافآت صادرة حتى الآن. تصدر الأكواد تلقائياً فور إتمام المتعلمين للدورات المجانية.
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table>
                    <thead>
                      <tr>
                        <th>كود المكافأة</th>
                        <th>المتعلم</th>
                        <th>الدورة المكتملة</th>
                        <th>الخصم</th>
                        <th>الحالة والطلب</th>
                        <th>تاريخ الإصدار</th>
                        <th>إجراء</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rewardCodes
                        .filter((r) => {
                          if (rewardStatusFilter !== 'all' && r.status !== rewardStatusFilter) {
                            return false;
                          }
                          if (rewardSearch.trim()) {
                            const q = rewardSearch.trim().toLowerCase();
                            const hay = `${r.code} ${r.studentName} ${r.studentEmail} ${r.courseTitleAr}`.toLowerCase();
                            return hay.includes(q);
                          }
                          return true;
                        })
                        .map((r) => {
                          const statusMeta =
                            REWARD_STATUS_LABELS[r.status] || REWARD_STATUS_LABELS.available;
                          return (
                            <tr key={r.id}>
                              <td>
                                <code className="en" style={{ fontWeight: 900 }}>
                                  {r.code}
                                </code>
                              </td>
                              <td>
                                <b>{r.studentName}</b>
                                <div className="sub2">{r.studentEmail}</div>
                              </td>
                              <td>{r.courseTitleAr}</td>
                              <td className="tabular-nums" style={{ fontWeight: 800 }}>
                                {r.discountPercent}%
                              </td>
                              <td>
                                <span className={`tag t-${statusMeta.tone}`}>{statusMeta.ar}</span>
                                {(r.redeemedOrderId || r.reservedOrderId) && (
                                  <div className="sub2 en" style={{ marginTop: '3px' }}>
                                    Order: {r.redeemedOrderId || r.reservedOrderId}
                                  </div>
                                )}
                              </td>
                              <td className="tabular-nums" style={{ fontSize: '12px' }}>
                                {new Date(r.issuedAt).toLocaleDateString('ar-EG')}
                              </td>
                              <td>
                                {r.status !== 'revoked' && r.status !== 'redeemed' && (
                                  <button
                                    type="button"
                                    className="btn-ghost"
                                    style={{
                                      height: '30px',
                                      padding: '0 10px',
                                      fontSize: '11.5px',
                                      color: 'var(--red)',
                                    }}
                                    onClick={() => {
                                      revokeRewardCode(r.id, 'إيقاف يدوي من لوحة الإدارة');
                                      showToast(`تم إيقاف الكود ${r.code} بنجاح.`);
                                    }}
                                  >
                                    إيقاف الكود
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Order Verification Modal */}
      {selectedOrder && (
        <div className="scrim show" role="dialog" aria-modal="true">
          <div
            className="sheet sheet-c"
            style={{ maxWidth: '620px', maxHeight: '90vh', overflowY: 'auto', padding: '24px' }}
          >
            <h3 style={{ fontSize: '19px', fontWeight: 800 }}>
              مراجعة إشعار بنكك وتنفيذ الطلب ({selectedOrder.orderNumber})
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--muted)', marginTop: '4px' }}>
              العميل: <b>{selectedOrder.customerName}</b> ({selectedOrder.customerEmail}) · المبلغ:{' '}
              <b className="tabular-nums" style={{ color: 'var(--brand)' }}>
                {formatSdg(selectedOrder.totalSdg)}
              </b>
            </p>

            {selectedOrder.isDuplicateRefFlagged && (
              <div className="note-warn" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertTriangle size={18} />
                <span>
                  تحذير أمني: رقم عملية بنكك ({selectedOrder.bankakTransactionRef}) مستخدم في طلب
                  آخر! يرجى المطابقة البنكية الدقيقة قبل التأكيد.
                </span>
              </div>
            )}

            <div
              style={{
                marginTop: '14px',
                padding: '14px',
                borderRadius: '12px',
                background: 'var(--bg)',
                border: '1px solid var(--line)',
                fontSize: '13px',
              }}
            >
              <div>
                رقم العملية المرجعي:{' '}
                <b className="en">{selectedOrder.bankakTransactionRef || 'لم يُرفع بعد'}</b>
              </div>
              <div style={{ marginTop: '4px' }}>
                تاريخ التحويل: <span className="en">{selectedOrder.bankakPaymentDate || '—'}</span> ·
                اسم الملف: {selectedOrder.receiptFileName || '—'}
              </div>
              {selectedOrder.receiptDataUrl && selectedOrder.receiptDataUrl.startsWith('data:image') && (
                <div style={{ marginTop: '10px' }}>
                  <img
                    src={selectedOrder.receiptDataUrl}
                    alt="إشعار بنكك المرفق"
                    style={{
                      maxHeight: '220px',
                      borderRadius: '10px',
                      border: '1px solid var(--line)',
                    }}
                  />
                </div>
              )}
            </div>

            <form onSubmit={handleOrderVerificationSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label className="fl">قرار مراجعة الدفع (بنكك)</label>
                  <select
                    className="fi"
                    value={verifyPaymentStatus}
                    onChange={(e) => setVerifyPaymentStatus(e.target.value as PaymentStatus)}
                  >
                    <option value="confirmed">تم تأكيد الدفع</option>
                    <option value="pending_review">بانتظار مراجعة الدفع</option>
                    <option value="rejected">مرفوض — يرجى المراجعة</option>
                    <option value="refunded">تم رد المبلغ</option>
                    <option value="cancelled">أُلغي الطلب</option>
                  </select>
                </div>

                <div>
                  <label className="fl">حالة تنفيذ وتسليم الخدمة</label>
                  <select
                    className="fi"
                    value={verifyFulfillmentStatus}
                    onChange={(e) => setVerifyFulfillmentStatus(e.target.value as FulfillmentStatus)}
                  >
                    <option value="delivered">تم التسليم</option>
                    <option value="payment_confirmed">الدفع مؤكد</option>
                    <option value="preparing">جارٍ تجهيز الخدمة</option>
                    <option value="activating">جارٍ التفعيل</option>
                    <option value="support_needed">يحتاج تدخل الدعم</option>
                    <option value="cancelled">تم الإلغاء</option>
                  </select>
                </div>
              </div>

              <label className="fl">
                بيانات التسليم الرقمي / كود التفعيل / رابط ملفات الخدمة المهنية
              </label>
              <textarea
                className="fi"
                style={{ height: '84px', padding: '10px 14px' }}
                value={deliveryContent}
                onChange={(e) => setDeliveryContent(e.target.value)}
              />

              <label className="fl">ملاحظة التدقيق الإداري</label>
              <input
                type="text"
                className="fi"
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
              />

              <div style={{ display: 'flex', gap: '10px', marginTop: '18px' }}>
                <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                  <CheckCircle2 size={17} />
                  <span>حفظ واعتماد الحالة</span>
                </button>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setSelectedOrder(null)}
                >
                  <XCircle size={17} />
                  <span>إلغاء</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Product Editor Modal */}
      {editingProduct && (
        <div className="scrim show" role="dialog" aria-modal="true">
          <form
            onSubmit={handleProductSave}
            className="sheet sheet-c"
            style={{ maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto', padding: '24px' }}
          >
            <h3 style={{ fontSize: '19px', fontWeight: 800 }}>
              {editingProduct.nameAr ? `تعديل: ${editingProduct.nameAr}` : 'إضافة منتج جديد للكتالوج'}
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <label className="fl">اسم المنتج (عربي / معروض) *</label>
                <input
                  type="text"
                  required
                  className="fi"
                  value={editingProduct.nameAr}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      nameAr: e.target.value,
                      name: editingProduct.name || e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <label className="fl">القسم *</label>
                <select
                  className="fi"
                  value={editingProduct.categoryId}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, categoryId: e.target.value })
                  }
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameAr}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
              <div>
                <label className="fl">عملة المصدر للتسعير</label>
                <select
                  className="fi"
                  value={editingProduct.sourceCurrency}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      sourceCurrency: e.target.value as 'EGP' | 'SDG',
                    })
                  }
                >
                  <option value="SDG">تسعير مباشر بالجنيه السوداني (SDG)</option>
                  <option value="EGP">تحويل تلقائي من EGP (×{settings.egpToSdgMultiplier})</option>
                </select>
              </div>

              {editingProduct.sourceCurrency === 'EGP' ? (
                <>
                  <div>
                    <label className="fl">السعر الأصلي (EGP)</label>
                    <input
                      type="number"
                      className="fi"
                      dir="ltr"
                      value={editingProduct.originalEgpPrice ?? 0}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          originalEgpPrice: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="fl">سعر العرض (EGP)</label>
                    <input
                      type="number"
                      className="fi"
                      dir="ltr"
                      value={editingProduct.saleEgpPrice ?? ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          saleEgpPrice: e.target.value ? Number(e.target.value) : null,
                        })
                      }
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="fl">السعر الأصلي (ج.س SDG)</label>
                    <input
                      type="number"
                      className="fi"
                      dir="ltr"
                      value={editingProduct.originalSdgPrice}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          originalSdgPrice: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="fl">سعر البيع الفعلي (ج.س SDG)</label>
                    <input
                      type="number"
                      className="fi"
                      dir="ltr"
                      value={editingProduct.saleSdgPrice}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          saleSdgPrice: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                </>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
              <div>
                <label className="fl">مدة الاشتراك</label>
                <input
                  type="text"
                  className="fi"
                  value={editingProduct.duration}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, duration: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="fl">حالة التسليم</label>
                <select
                  className="fi"
                  value={editingProduct.deliveryStatus}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      deliveryStatus: e.target.value as DeliveryStatus,
                    })
                  }
                >
                  <option value="instant">فوري</option>
                  <option value="1_3_hours">التفعيل خلال 1–3 ساعات</option>
                  <option value="24_hours">التسليم خلال 24 ساعة</option>
                  <option value="manual_review">يتطلب مراجعة يدوية</option>
                  <option value="unavailable">غير متوفر حالياً</option>
                </select>
              </div>
              <div>
                <label className="fl">الكمية المتاحة</label>
                <input
                  type="number"
                  className="fi"
                  dir="ltr"
                  value={editingProduct.stockCount}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      stockCount: Number(e.target.value),
                    })
                  }
                />
              </div>
            </div>

            <label className="fl">نوع المنتج</label>
            <select
              className="fi"
              value={editingProduct.productType}
              onChange={(e) =>
                setEditingProduct({
                  ...editingProduct,
                  productType: e.target.value as ProductType,
                })
              }
            >
              <option value="code">كود تفعيل رسمي (Official Activation Code)</option>
              <option value="personal_account">تفعيل على الحساب الشخصي للعميل</option>
              <option value="invite">تفعيل عبر دعوة بريد إلكتروني</option>
              <option value="account">حساب رقمي مخصص</option>
              <option value="download">منتج رقمي قابل للتحميل</option>
              <option value="manual_service">خدمة رقمية بتفعيل يدوي</option>
              <option value="professional_service">خدمة مهنية تنفذها زولك</option>
            </select>

            <label className="fl">الوصف الكامل للمنتج *</label>
            <textarea
              required
              className="fi"
              style={{ height: '90px', padding: '10px 14px' }}
              value={editingProduct.fullDescription}
              onChange={(e) =>
                setEditingProduct({
                  ...editingProduct,
                  fullDescription: e.target.value,
                  shortDescription: e.target.value.slice(0, 160),
                })
              }
            />

            <div style={{ display: 'flex', gap: '10px', marginTop: '18px' }}>
              <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                حفظ المنتج
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setEditingProduct(null)}
              >
                إلغاء
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Category Editor Modal */}
      {editingCategory && (
        <div className="scrim show" role="dialog" aria-modal="true">
          <form
            onSubmit={handleCategorySave}
            className="sheet sheet-c"
            style={{ maxWidth: '500px', padding: '24px' }}
          >
            <h3 style={{ fontSize: '18px', fontWeight: 800 }}>تعديل أو إضافة قسم</h3>
            <label className="fl">الاسم بالعربية *</label>
            <input
              type="text"
              required
              className="fi"
              value={editingCategory.nameAr}
              onChange={(e) =>
                setEditingCategory({ ...editingCategory, nameAr: e.target.value })
              }
            />
            <label className="fl">الاسم بالإنجليزية *</label>
            <input
              type="text"
              required
              dir="ltr"
              className="fi"
              value={editingCategory.nameEn}
              onChange={(e) =>
                setEditingCategory({ ...editingCategory, nameEn: e.target.value })
              }
            />
            <label className="fl">وصف القسم</label>
            <textarea
              className="fi"
              style={{ height: '80px', padding: '10px 14px' }}
              value={editingCategory.descriptionAr}
              onChange={(e) =>
                setEditingCategory({ ...editingCategory, descriptionAr: e.target.value })
              }
            />
            <div style={{ display: 'flex', gap: '10px', marginTop: '18px' }}>
              <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                حفظ القسم
              </button>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setEditingCategory(null)}
              >
                إلغاء
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
