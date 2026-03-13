import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import AlertCircle from "lucide-react/dist/esm/icons/alert-circle.js";
import ArrowLeft from "lucide-react/dist/esm/icons/arrow-left.js";
import ArrowRight from "lucide-react/dist/esm/icons/arrow-right.js";
import Boxes from "lucide-react/dist/esm/icons/boxes.js";
import Crown from "lucide-react/dist/esm/icons/crown.js";
import LayoutDashboard from "lucide-react/dist/esm/icons/layout-dashboard.js";
import PackageSearch from "lucide-react/dist/esm/icons/package-search.js";
import ReceiptText from "lucide-react/dist/esm/icons/receipt-text.js";
import RefreshCcw from "lucide-react/dist/esm/icons/refresh-ccw.js";
import ShieldCheck from "lucide-react/dist/esm/icons/shield-check.js";
import ShoppingBag from "lucide-react/dist/esm/icons/shopping-bag.js";
import Sparkles from "lucide-react/dist/esm/icons/sparkles.js";
import Truck from "lucide-react/dist/esm/icons/truck.js";
import Users from "lucide-react/dist/esm/icons/users.js";
import { availablePaymentMethods } from "./rules";
import { useOrderSystem } from "./useOrderSystem";
import type {
  BlindBoxItem,
  Campaign,
  Order,
  PaymentMethod,
  Product,
  ProductType,
  ReleaseStage,
  RoleTier,
} from "./types";

type PortalView = "home" | "campaign" | "cart" | "account" | "admin";
type AdminTab = "dashboard" | "members" | "catalog" | "claims" | "orders" | "shipping" | "settings";

const portalTabs: Array<{ key: PortalView; label: string; icon: typeof ShoppingBag }> = [
  { key: "home", label: "活動導覽", icon: Sparkles },
  { key: "campaign", label: "活動商品", icon: ShoppingBag },
  { key: "cart", label: "購物車", icon: ReceiptText },
  { key: "account", label: "我的訂單", icon: Users },
  { key: "admin", label: "管理後台", icon: ShieldCheck },
];

const adminTabs: Array<{ key: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
  { key: "dashboard", label: "總覽", icon: LayoutDashboard },
  { key: "members", label: "會員", icon: Users },
  { key: "catalog", label: "活動與商品", icon: Boxes },
  { key: "claims", label: "喊單總表", icon: PackageSearch },
  { key: "orders", label: "訂單", icon: ReceiptText },
  { key: "shipping", label: "物流 / 對帳", icon: Truck },
  { key: "settings", label: "系統設定", icon: Crown },
];

function currency(value: number) {
  return new Intl.NumberFormat("zh-TW", {
    style: "currency",
    currency: "TWD",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("zh-TW", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function roleLabel(tier: RoleTier | null) {
  if (tier === "FIXED_1") return "固一";
  if (tier === "FIXED_2") return "固二";
  if (tier === "FIXED_3") return "固三";
  if (tier === "LEAK_PICK") return "撿漏";
  return "無";
}

function paymentLabel(method: PaymentMethod) {
  if (method === "BANK_TRANSFER") return "匯款";
  if (method === "CARDLESS_DEPOSIT") return "無卡存款";
  if (method === "EMPTY_PACKAGE") return "空包";
  return "貨到付款";
}

function statusTone(status: string) {
  if (status === "CONFIRMED" || status === "PAID") return "tone-success";
  if (status === "CANCELLED" || status === "CANCELLED_BY_ADMIN") return "tone-danger";
  return "tone-warning";
}

function ProductImage({ product, blindItem }: { product: Product; blindItem?: BlindBoxItem }) {
  const imageUrl = blindItem?.imageUrl ?? product.imageUrl;

  if (imageUrl) {
    return <img className="order-product-image" src={imageUrl} alt={blindItem?.name ?? product.name} loading="lazy" />;
  }

  return (
    <div className="order-product-fallback">
      <Sparkles size={18} />
      <span>{blindItem?.name ?? product.name}</span>
    </div>
  );
}

function MetricCard(props: { label: string; value: string; hint: string }) {
  return (
    <article className="order-metric-card">
      <p>{props.label}</p>
      <strong>{props.value}</strong>
      <span>{props.hint}</span>
    </article>
  );
}

function SectionCard(props: { title: string; description?: string; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="order-surface">
      <div className="order-section-head">
        <div>
          <h3>{props.title}</h3>
          {props.description ? <p>{props.description}</p> : null}
        </div>
        {props.actions ? <div className="order-section-actions">{props.actions}</div> : null}
      </div>
      {props.children}
    </section>
  );
}

function OrderActions(props: {
  order: Order;
  pickupRate: number;
  canCreateShipment: boolean;
  onSubmitPayment: (method: PaymentMethod, lastFive: string, proofImageUrl: string) => string;
  onCreateShipment: (receiverName: string, receiverPhone: string, receiverStoreCode: string, note: string) => string;
}) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("BANK_TRANSFER");
  const [lastFive, setLastFive] = useState("");
  const [proofImageUrl, setProofImageUrl] = useState("");
  const [receiverName, setReceiverName] = useState("");
  const [receiverPhone, setReceiverPhone] = useState("");
  const [receiverStoreCode, setReceiverStoreCode] = useState("");
  const [note, setNote] = useState("");

  return (
    <div className="order-actions-grid">
      <div className="order-inline-form">
        <p className="order-mini-heading">付款回傳</p>
        <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value as PaymentMethod)} className="order-field">
          {availablePaymentMethods(props.pickupRate, props.order.totalAmount).map((method) => (
            <option key={method} value={method}>
              {paymentLabel(method)}
            </option>
          ))}
        </select>
        <input className="order-field" placeholder="末五碼" value={lastFive} onChange={(event) => setLastFive(event.target.value)} />
        <input
          className="order-field"
          placeholder="付款證明圖片網址（之後可接上傳）"
          value={proofImageUrl}
          onChange={(event) => setProofImageUrl(event.target.value)}
        />
        <button className="order-button order-button-dark" type="button" onClick={() => props.onSubmitPayment(paymentMethod, lastFive, proofImageUrl)}>
          提交付款資訊
        </button>
      </div>

      <div className="order-inline-form">
        <p className="order-mini-heading">物流資料</p>
        <input className="order-field" placeholder="收件人" value={receiverName} onChange={(event) => setReceiverName(event.target.value)} />
        <input className="order-field" placeholder="電話" value={receiverPhone} onChange={(event) => setReceiverPhone(event.target.value)} />
        <input className="order-field" placeholder="超商店號" value={receiverStoreCode} onChange={(event) => setReceiverStoreCode(event.target.value)} />
        <input className="order-field" placeholder="備註" value={note} onChange={(event) => setNote(event.target.value)} />
        <button
          className="order-button order-button-outline"
          type="button"
          disabled={!props.canCreateShipment}
          onClick={() => props.onCreateShipment(receiverName, receiverPhone, receiverStoreCode, note)}
        >
          建立物流資料
        </button>
      </div>
    </div>
  );
}

export function OrderPortal() {
  const system = useOrderSystem();
  const [activeView, setActiveView] = useState<PortalView>("home");
  const [activeAdminTab, setActiveAdminTab] = useState<AdminTab>("dashboard");
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [selectedBlindProductId, setSelectedBlindProductId] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authIdentifier, setAuthIdentifier] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authNickname, setAuthNickname] = useState("");
  const [feedback, setFeedback] = useState("");

  const campaigns = system.getCampaigns();
  const selectedCampaign = system.getCampaignById(selectedCampaignId) ?? campaigns[0];
  const categories = selectedCampaign ? system.getCategoriesForCampaign(selectedCampaign.id) : [];
  const products = selectedCampaign ? system.getProductsByCampaign(selectedCampaign.id) : [];
  const memberOrders = system.getMemberOrders();
  const memberClaims = system.getMemberClaims();
  const memberCart = system.getMemberCart();
  const memberShipments = system.getMemberShipments();

  const [campaignForm, setCampaignForm] = useState({
    title: "",
    description: "",
    deadlineAt: "2026-04-30T20:00",
    releaseStage: "FIXED_1_ONLY" as ReleaseStage,
    pricingMode: "STANDARD" as Campaign["pricingMode"],
  });
  const [productForm, setProductForm] = useState({
    campaignId: "",
    categoryId: "",
    name: "",
    description: "",
    type: "STANDARD" as ProductType,
    price: 0,
    imageUrl: "",
    stock: 1,
    maxPerUser: 1,
    slotRestrictionEnabled: false,
    slotRestrictedCharacterId: "",
    isHotItem: false,
  });
  const [blindForm, setBlindForm] = useState({
    productId: "",
    name: "",
    characterId: "",
    imageUrl: "",
    stock: 1,
    maxPerUser: 1,
  });
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCharacterName, setNewCharacterName] = useState("");
  const [newCharacterWeight, setNewCharacterWeight] = useState(50);

  useEffect(() => {
    if (!selectedCampaignId && campaigns[0]) {
      setSelectedCampaignId(campaigns[0].id);
      setProductForm((current) => ({ ...current, campaignId: campaigns[0].id }));
    }
  }, [campaigns, selectedCampaignId]);

  useEffect(() => {
    if (categories.length === 0) return;
    if (!selectedCategoryId || !categories.some((category) => category.id === selectedCategoryId)) {
      setSelectedCategoryId(categories[0].id);
    }
  }, [categories, selectedCategoryId]);

  const visibleProducts = useMemo(() => {
    if (!selectedCampaign || categories.length === 0) return [];
    return products.filter((product) => (product.categoryId ?? "") === selectedCategoryId);
  }, [categories.length, products, selectedCampaign, selectedCategoryId]);

  const metrics = useMemo(() => {
    const paymentsToReconcile = system.state.payments.filter((payment) => !payment.reconciled).length;
    const confirmedClaims = system.state.claims.filter((claim) => claim.status === "CONFIRMED").length;
    const lockedClaims = system.state.claims.filter((claim) => claim.status === "LOCKED").length;
    return {
      userCount: system.state.users.length,
      openCampaigns: system.state.campaigns.filter((campaign) => campaign.status === "OPEN").length,
      lockedClaims,
      confirmedClaims,
      paymentsToReconcile,
    };
  }, [system.state]);

  const allClaims = useMemo(() => {
    return [...system.state.claims].sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime());
  }, [system.state.claims]);

  const allOrders = useMemo(() => {
    return [...system.state.orders].sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime());
  }, [system.state.orders]);

  const pendingPayments = useMemo(() => {
    return system.state.payments.filter((payment) => !payment.reconciled);
  }, [system.state.payments]);

  const handleResult = (result: { ok: boolean; message: string }) => {
    setFeedback(result.message);
  };

  const blindProduct = selectedBlindProductId ? products.find((product) => product.id === selectedBlindProductId) ?? null : null;
  const blindItems = blindProduct ? system.getBlindItemsByProduct(blindProduct.id) : [];

  if (!system.currentUser) {
    return (
      <div className="order-portal">
        <div className="order-hero">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="order-auth-shell">
            <div className="order-auth-copy">
              <p className="order-overline">Tsukuyomi Order Gate</p>
              <h2>月夜喊單入口</h2>
              <p>
                這不是一般商城，而是角色固位、盲盒拆分、分批開放與人工確認並存的社團喊單系統。現在先登入，再進入活動挑商品。
              </p>
              <div className="order-auth-metrics">
                <MetricCard label="活動檔期" value={String(campaigns.length)} hint="活動導覽先於商品總表" />
                <MetricCard label="角色數" value={String(system.state.characters.length)} hint="每個角色各自有固位規則" />
                <MetricCard label="規則核心" value="排單" hint="前台是商城外觀，底層是秩序系統" />
              </div>
            </div>

            <div className="order-auth-card">
              <p className="order-overline">{authMode === "login" ? "會員登入" : "建立帳號"}</p>
              <h3>{authMode === "login" ? "使用 Email 或 FB 暱稱登入" : "註冊後立即進入喊單站"}</h3>
              {authMode === "login" ? (
                <input
                  className="order-field"
                  placeholder="輸入 Email 或 FB 暱稱"
                  value={authIdentifier}
                  onChange={(event) => setAuthIdentifier(event.target.value)}
                />
              ) : (
                <>
                  <input className="order-field" placeholder="Email" value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} />
                  <input className="order-field" placeholder="FB 暱稱" value={authNickname} onChange={(event) => setAuthNickname(event.target.value)} />
                </>
              )}
              <button
                className="order-button order-button-dark"
                type="button"
                onClick={() =>
                  handleResult(
                    authMode === "login"
                      ? system.login(authIdentifier)
                      : system.register({ email: authEmail, fbNickname: authNickname }),
                  )
                }
              >
                {authMode === "login" ? "登入喊單網站" : "註冊並登入"}
              </button>
              <div className="order-auth-toggle">
                <button type="button" onClick={() => setAuthMode("login")}>已有帳號</button>
                <button type="button" onClick={() => setAuthMode("register")}>註冊新帳號</button>
              </div>
              <div className="order-note">
                測試帳號：`admin@example.com` / `團主Momo`、`yachiyo@example.com`、`noi@example.com`
              </div>
              {feedback ? <div className="order-feedback">{feedback}</div> : null}
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="order-portal">
      <div className="order-topbar">
        <div>
          <p className="order-overline">{system.state.communityName} ORDER SYSTEM</p>
          <h2>角色排單與盲盒拆分工作台</h2>
          <p className="order-topbar-copy">
            把活動分流、分類導覽、角色固位、不可自行取消的喊單與管理員最終確認，全部留在同一套月夜主題前台內。
          </p>
        </div>
        <div className="order-user-pill">
          <div>
            <strong>{system.currentUser.fbNickname}</strong>
            <span>{system.currentUser.email}</span>
          </div>
          <button className="order-button order-button-outline" type="button" onClick={system.logout}>
            登出
          </button>
        </div>
      </div>

      <div className="order-tab-row">
        {portalTabs.map((tab) => {
          const Icon = tab.icon;
          const disabled = tab.key === "admin" && !system.currentUser?.isAdmin;
          return (
            <button
              key={tab.key}
              className={activeView === tab.key ? "order-nav-button order-nav-button-active" : "order-nav-button"}
              type="button"
              disabled={disabled}
              onClick={() => {
                if (!disabled) setActiveView(tab.key);
              }}
            >
              <Icon size={17} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {feedback ? (
        <div className="order-feedback order-feedback-inline">
          <AlertCircle size={15} />
          {feedback}
        </div>
      ) : null}

      <AnimatePresence mode="wait">
        <motion.div
          key={activeView}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.28 }}
          className="order-content-stack"
        >
          {activeView === "home" ? (
            <>
              <section className="order-banner">
                <div>
                  <p className="order-overline">活動導覽 / 規則說明 / 會員入口</p>
                  <h3>先選活動，再依分類與角色規則進入喊單</h3>
                  <p>
                    這裡不是商品總表，而是活動導覽頁。每個活動都有自己的釋出階段、價格模式、分類結構與角色固位規則。
                  </p>
                </div>
                <div className="order-metric-grid">
                  <MetricCard label="目前開團" value={String(metrics.openCampaigns)} hint="先挑活動再挑商品" />
                  <MetricCard label="待審喊單" value={String(metrics.lockedClaims)} hint="會員送單後不可自行刪除" />
                  <MetricCard label="已確認" value={String(metrics.confirmedClaims)} hint="最終分配權在管理員手上" />
                </div>
              </section>

              <div className="order-campaign-grid">
                {campaigns.map((campaign) => (
                  <article key={campaign.id} className="order-surface order-campaign-card">
                    <p className="order-overline">活動檔期</p>
                    <h3>{campaign.title}</h3>
                    <p>{campaign.description}</p>
                    <div className="order-meta-list">
                      <span>截止：{formatDate(campaign.deadlineAt)}</span>
                      <span>釋出：{system.stageLabel(campaign.releaseStage)}</span>
                      <span>價格模式：{campaign.pricingMode === "AVERAGE_WITH_BINDING" ? "均價 + 綁物" : "一般價格"}</span>
                    </div>
                    <button
                      className="order-button order-button-dark"
                      type="button"
                      onClick={() => {
                        setSelectedCampaignId(campaign.id);
                        setProductForm((current) => ({ ...current, campaignId: campaign.id }));
                        setActiveView("campaign");
                      }}
                    >
                      進入活動
                      <ArrowRight size={16} />
                    </button>
                  </article>
                ))}
              </div>
            </>
          ) : null}

          {activeView === "campaign" ? (
            <>
              {selectedCampaign ? (
                <>
                  <SectionCard
                    title={selectedCampaign.title}
                    description={selectedCampaign.description}
                    actions={
                      <div className="order-chip-row">
                        <span className="order-chip">{system.stageLabel(selectedCampaign.releaseStage)}</span>
                        <span className="order-chip">{selectedCampaign.pricingMode === "AVERAGE_WITH_BINDING" ? "均價 + 綁物" : "一般價格"}</span>
                      </div>
                    }
                  >
                    <div className="order-campaign-tools">
                      <div className="order-chip-row">
                        {campaigns.map((campaign) => (
                          <button
                            key={campaign.id}
                            type="button"
                            className={campaign.id === selectedCampaign.id ? "order-chip-button order-chip-button-active" : "order-chip-button"}
                            onClick={() => {
                              setSelectedCampaignId(campaign.id);
                              setSelectedBlindProductId(null);
                            }}
                          >
                            {campaign.title}
                          </button>
                        ))}
                      </div>
                      <div className="order-chip-row">
                        {categories.map((category) => (
                          <button
                            key={category.id}
                            type="button"
                            className={selectedCategoryId === category.id ? "order-chip-button order-chip-button-active" : "order-chip-button"}
                            onClick={() => setSelectedCategoryId(category.id)}
                          >
                            {category.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  </SectionCard>

                  <div className="order-product-grid">
                    {visibleProducts.map((product) => {
                      const access = system.getProductAccess(selectedCampaign.id, product.id);
                      const productClaims = memberClaims.filter(
                        (claim) => claim.campaignId === selectedCampaign.id && claim.productId === product.id,
                      );

                      return (
                        <motion.article key={product.id} className="order-product-card" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}>
                          <ProductImage product={product} />
                          <div className="order-product-copy">
                            <div className="order-product-head">
                              <div>
                                <span className="order-overline">{product.sku}</span>
                                <h4>{product.name}</h4>
                              </div>
                              <span className={product.isHotItem ? "order-chip tone-danger" : "order-chip"}>
                                {product.isHotItem ? "熱門" : "一般"}
                              </span>
                            </div>
                            <p>{product.description}</p>
                            <div className="order-meta-list">
                              <span>價格：{currency(product.price)}</span>
                              <span>庫存：{product.stock === null ? "不限量" : product.stock}</span>
                              <span>個人上限：{product.maxPerUser === null ? "不限購" : product.maxPerUser}</span>
                            </div>
                            <div className="order-product-state">
                              <span className={access.ok ? "tone-success" : "tone-warning"}>
                                {access.ok ? `可購買資格：${system.formatQueueTier(access.tier ?? "OPEN")}` : access.message}
                              </span>
                              {productClaims.length > 0 ? (
                                <span className="order-mini-note">你已建立 {productClaims.length} 筆相關喊單</span>
                              ) : null}
                            </div>
                            <div className="order-card-actions">
                              {product.type === "BLIND_BOX" ? (
                                <button className="order-button order-button-dark" type="button" onClick={() => setSelectedBlindProductId(product.id)}>
                                  選擇角色子項
                                </button>
                              ) : (
                                <button
                                  className="order-button order-button-dark"
                                  type="button"
                                  disabled={!access.ok}
                                  onClick={() => handleResult(system.addToCart(selectedCampaign.id, product.id))}
                                >
                                  加入購物車
                                </button>
                              )}
                              <button className="order-button order-button-outline" type="button" onClick={() => setActiveView("cart")}>
                                查看購物車
                              </button>
                            </div>
                          </div>
                        </motion.article>
                      );
                    })}
                  </div>

                  <AnimatePresence>
                    {blindProduct ? (
                      <motion.div
                        className="order-blind-sheet"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                      >
                        <div className="order-blind-head">
                          <div>
                            <p className="order-overline">盲盒拆分商品</p>
                            <h3>{blindProduct.name}</h3>
                            <p>{blindProduct.description}</p>
                          </div>
                          <button className="order-button order-button-outline" type="button" onClick={() => setSelectedBlindProductId(null)}>
                            <ArrowLeft size={15} />
                            關閉
                          </button>
                        </div>
                        <div className="order-blind-grid">
                          {blindItems.map((item) => {
                            const access = system.getProductAccess(selectedCampaign.id, blindProduct.id, item.id);
                            const character = system.getCharacterById(item.characterId);
                            return (
                              <article key={item.id} className="order-blind-card">
                                <ProductImage product={blindProduct} blindItem={item} />
                                <div className="order-product-copy">
                                  <span className="order-overline">{item.sku}</span>
                                  <h4>{item.name}</h4>
                                  <p>角色：{character?.name ?? "未知角色"}</p>
                                  <div className="order-meta-list">
                                    <span>庫存：{item.stock ?? "不限量"}</span>
                                    <span>單人上限：{item.maxPerUser ?? "不限購"}</span>
                                  </div>
                                  <div className="order-product-state">
                                    <span className={access.ok ? "tone-success" : "tone-warning"}>
                                      {access.ok ? `可購買資格：${system.formatQueueTier(access.tier ?? "OPEN")}` : access.message}
                                    </span>
                                  </div>
                                  <button
                                    className="order-button order-button-dark"
                                    type="button"
                                    disabled={!access.ok}
                                    onClick={() => handleResult(system.addToCart(selectedCampaign.id, blindProduct.id, item.id))}
                                  >
                                    加入購物車
                                  </button>
                                </div>
                              </article>
                            );
                          })}
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </>
              ) : (
                <SectionCard title="尚未建立活動">請先到後台建立活動與商品。</SectionCard>
              )}
            </>
          ) : null}

          {activeView === "cart" ? (
            <SectionCard
              title="購物車與保留名額"
              description="購物車內的數量會先占掉名額；送單後會建立不可自行取消的鎖定喊單。"
            >
              {memberCart.length === 0 ? (
                <div className="order-empty-state">
                  <ShoppingBag size={18} />
                  購物車目前沒有商品。
                </div>
              ) : (
                <>
                  <div className="order-list">
                    {memberCart.map((line) => {
                      const product = products.find((item) => item.id === line.productId) ?? system.state.products.find((item) => item.id === line.productId)!;
                      const blindItem = line.blindBoxItemId ? system.getBlindItemsByProduct(product.id).find((item) => item.id === line.blindBoxItemId) : undefined;
                      return (
                        <article key={line.id} className="order-list-row">
                          <div className="order-list-main">
                            <strong>{product.name}{blindItem ? ` / ${blindItem.name}` : ""}</strong>
                            <span>{currency(product.price)} / 目前數量 {line.qty}</span>
                          </div>
                          <div className="order-card-actions">
                            <button className="order-button order-button-outline" type="button" onClick={() => handleResult(system.updateCartLineQty(line.id, line.qty - 1))}>-1</button>
                            <button className="order-button order-button-outline" type="button" onClick={() => handleResult(system.updateCartLineQty(line.id, line.qty + 1))}>+1</button>
                            <button className="order-button order-button-outline" type="button" onClick={() => handleResult(system.removeFromCart(line.id))}>移除</button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                  <div className="order-place-grid">
                    {campaigns.map((campaign) => {
                      const campaignLines = memberCart.filter((line) => line.campaignId === campaign.id);
                      if (campaignLines.length === 0) return null;
                      const total = campaignLines.reduce((sum, line) => {
                        const product = system.state.products.find((item) => item.id === line.productId);
                        return sum + (product?.price ?? 0) * line.qty;
                      }, 0);
                      return (
                        <div key={campaign.id} className="order-place-card">
                          <strong>{campaign.title}</strong>
                          <span>小計 {currency(total)}</span>
                          <button className="order-button order-button-dark" type="button" onClick={() => handleResult(system.placeOrder(campaign.id))}>
                            送出訂單並鎖定喊單
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </SectionCard>
          ) : null}

          {activeView === "account" ? (
            <>
              <SectionCard title="我的喊單與分配" description="會員只能查看與回傳資料，不能自行取消喊單。">
                <div className="order-list">
                  {memberClaims.length === 0 ? (
                    <div className="order-empty-state">尚未建立喊單紀錄。</div>
                  ) : (
                    memberClaims.map((claim) => {
                      const product = system.state.products.find((item) => item.id === claim.productId)!;
                      const blindItem = claim.blindBoxItemId ? system.state.blindBoxItems.find((item) => item.id === claim.blindBoxItemId) : undefined;
                      const queuePosition = system.getQueuePosition(claim);
                      return (
                        <article key={claim.id} className="order-list-row">
                          <div className="order-list-main">
                            <strong>{product.name}{blindItem ? ` / ${blindItem.name}` : ""}</strong>
                            <span>
                              隊列 {queuePosition} / 資格 {system.formatQueueTier(system.getClaimQueueTier(claim))} / 建立 {formatDate(claim.createdAt)}
                            </span>
                          </div>
                          <span className={`order-chip ${statusTone(claim.status)}`}>{claim.status}</span>
                        </article>
                      );
                    })
                  )}
                </div>
              </SectionCard>

              <SectionCard title="我的訂單" description="送單後即建立喊單，後續可回傳付款與物流資料。">
                <div className="order-list">
                  {memberOrders.length === 0 ? (
                    <div className="order-empty-state">目前沒有訂單。</div>
                  ) : (
                    memberOrders.map((order) => {
                      const items = system.getOrderItems(order.id);
                      const canCreateShipment = order.status !== "CANCELLED";
                      return (
                        <article key={order.id} className="order-order-card">
                          <div className="order-order-head">
                            <div>
                              <strong>{system.getCampaignById(order.campaignId)?.title ?? "未知活動"}</strong>
                              <span>建立時間 {formatDate(order.createdAt)} / 總額 {currency(order.totalAmount)}</span>
                            </div>
                            <span className={`order-chip ${statusTone(order.status)}`}>{order.status}</span>
                          </div>
                          <div className="order-item-stack">
                            {items.map((item) => {
                              const product = system.state.products.find((entry) => entry.id === item.productId)!;
                              const blindItem = item.blindBoxItemId ? system.state.blindBoxItems.find((entry) => entry.id === item.blindBoxItemId) : undefined;
                              return (
                                <div key={item.id} className="order-mini-row">
                                  <span>{product.name}{blindItem ? ` / ${blindItem.name}` : ""}</span>
                                  <span>{currency(item.unitPrice)} × {item.qty}</span>
                                </div>
                              );
                            })}
                          </div>
                          <OrderActions
                            order={order}
                            pickupRate={system.currentUser?.pickupRate ?? 100}
                            canCreateShipment={canCreateShipment}
                            onSubmitPayment={(method, lastFive, proofImageUrl) => {
                              const result = system.submitPayment(order.id, method, lastFive, proofImageUrl);
                              setFeedback(result.message);
                              return result.message;
                            }}
                            onCreateShipment={(receiverName, receiverPhone, receiverStoreCode, note) => {
                              const result = system.createShipment({ orderId: order.id, receiverName, receiverPhone, receiverStoreCode, note });
                              setFeedback(result.message);
                              return result.message;
                            }}
                          />
                        </article>
                      );
                    })
                  )}
                </div>
                {memberShipments.length > 0 ? (
                  <div className="order-shipment-list">
                    <p className="order-mini-heading">已建立的物流資料</p>
                    {memberShipments.map((shipment) => (
                      <div key={shipment.id} className="order-mini-row">
                        <span>{shipment.receiverName} / {shipment.receiverStoreCode}</span>
                        <span>{formatDate(shipment.createdAt)}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </SectionCard>
            </>
          ) : null}

          {activeView === "admin" ? (
            <>
              <div className="order-tab-row order-tab-row-admin">
                {adminTabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.key}
                      className={activeAdminTab === tab.key ? "order-nav-button order-nav-button-active" : "order-nav-button"}
                      type="button"
                      onClick={() => setActiveAdminTab(tab.key)}
                    >
                      <Icon size={16} />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {activeAdminTab === "dashboard" ? (
                <>
                  <section className="order-metric-grid">
                    <MetricCard label="會員數" value={String(metrics.userCount)} hint="包含管理員與一般會員" />
                    <MetricCard label="待審喊單" value={String(metrics.lockedClaims)} hint="等待管理員確認" />
                    <MetricCard label="已確認喊單" value={String(metrics.confirmedClaims)} hint="已分配成功名額" />
                    <MetricCard label="待對帳" value={String(metrics.paymentsToReconcile)} hint="付款資料待人工對帳" />
                  </section>
                  <SectionCard title="均價模式綁物" description="只有均價 + 綁物活動會執行，依角色權重分配剩餘冷門商品。">
                    <div className="order-list">
                      {campaigns.map((campaign) => (
                        <article key={campaign.id} className="order-list-row">
                          <div className="order-list-main">
                            <strong>{campaign.title}</strong>
                            <span>{campaign.pricingMode === "AVERAGE_WITH_BINDING" ? "可執行綁物" : "一般模式"}</span>
                          </div>
                          <button className="order-button order-button-dark" type="button" onClick={() => handleResult(system.adminTriggerBinding(campaign.id))}>
                            執行綁物
                          </button>
                        </article>
                      ))}
                    </div>
                    {system.state.bindings.length > 0 ? (
                      <div className="order-list">
                        {system.state.bindings.map((binding) => {
                          const user = system.state.users.find((member) => member.id === binding.buyerUserId);
                          const product = system.state.products.find((entry) => entry.id === binding.bindProductId);
                          return (
                            <div key={binding.id} className="order-mini-row">
                              <span>{user?.fbNickname ?? user?.email}</span>
                              <span>{product?.name ?? "未知商品"} / {binding.reason}</span>
                            </div>
                          );
                        })}
                      </div>
                    ) : null}
                  </SectionCard>
                </>
              ) : null}

              {activeAdminTab === "members" ? (
                <SectionCard title="會員與角色固位" description="帳號權限與角色固位分開管理；會員可同時對不同角色擁有不同固位。">
                  <div className="order-table-wrap">
                    <table className="order-admin-table">
                      <thead>
                        <tr>
                          <th>會員</th>
                          <th>管理員</th>
                          <th>取貨率</th>
                          {system.state.characters.map((character) => (
                            <th key={character.id}>{character.name}</th>
                          ))}
                          <th>操作</th>
                        </tr>
                      </thead>
                      <tbody>
                        {system.state.users.map((user) => (
                          <tr key={user.id}>
                            <td>
                              <strong>{user.fbNickname}</strong>
                              <span>{user.email}</span>
                            </td>
                            <td>
                              <button className="order-button order-button-outline" type="button" onClick={() => handleResult(system.adminSetUserAdmin(user.id, !user.isAdmin))}>
                                {user.isAdmin ? "已是管理員" : "設為管理員"}
                              </button>
                            </td>
                            <td>
                              <input
                                className="order-field order-field-compact"
                                defaultValue={String(user.pickupRate)}
                                onBlur={(event) => handleResult(system.adminUpdatePickupRate(user.id, Number(event.target.value)))}
                              />
                            </td>
                            {system.state.characters.map((character) => {
                              const currentTier =
                                system.state.characterSlots.find((slot) => slot.userId === user.id && slot.characterId === character.id)?.tier ?? "";
                              return (
                                <td key={character.id}>
                                  <select
                                    className="order-field order-field-compact"
                                    value={currentTier}
                                    onChange={(event) =>
                                      handleResult(
                                        system.adminAssignSlot(
                                          user.id,
                                          character.id,
                                          (event.target.value || null) as RoleTier | null,
                                        ),
                                      )
                                    }
                                  >
                                    <option value="">無</option>
                                    <option value="FIXED_1">固一</option>
                                    <option value="FIXED_2">固二</option>
                                    <option value="FIXED_3">固三</option>
                                    <option value="LEAK_PICK">撿漏</option>
                                  </select>
                                </td>
                              );
                            })}
                            <td>
                              <button className="order-button order-button-outline" type="button" onClick={() => handleResult(system.adminDeleteUser(user.id))}>
                                刪除
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </SectionCard>
              ) : null}

              {activeAdminTab === "catalog" ? (
                <>
                  <SectionCard title="活動與分類管理" description="活動、分類、角色都不能寫死，必須由管理員維護。">
                    <div className="order-admin-grid">
                      <div className="order-inline-form">
                        <p className="order-mini-heading">新增活動</p>
                        <input className="order-field" placeholder="活動名稱" value={campaignForm.title} onChange={(event) => setCampaignForm((current) => ({ ...current, title: event.target.value }))} />
                        <input className="order-field" placeholder="活動描述" value={campaignForm.description} onChange={(event) => setCampaignForm((current) => ({ ...current, description: event.target.value }))} />
                        <input className="order-field" type="datetime-local" value={campaignForm.deadlineAt} onChange={(event) => setCampaignForm((current) => ({ ...current, deadlineAt: event.target.value }))} />
                        <select className="order-field" value={campaignForm.releaseStage} onChange={(event) => setCampaignForm((current) => ({ ...current, releaseStage: event.target.value as ReleaseStage }))}>
                          <option value="FIXED_1_ONLY">僅固一</option>
                          <option value="FIXED_1_2">固一 + 固二</option>
                          <option value="FIXED_1_2_3">固一 + 固二 + 固三</option>
                          <option value="ALL_OPEN">全面開放</option>
                        </select>
                        <select className="order-field" value={campaignForm.pricingMode} onChange={(event) => setCampaignForm((current) => ({ ...current, pricingMode: event.target.value as Campaign["pricingMode"] }))}>
                          <option value="STANDARD">一般價格</option>
                          <option value="AVERAGE_WITH_BINDING">均價 + 綁物</option>
                        </select>
                        <button
                          className="order-button order-button-dark"
                          type="button"
                          onClick={() =>
                            handleResult(
                              system.adminCreateCampaign({
                                title: campaignForm.title,
                                description: campaignForm.description,
                                deadlineAt: new Date(campaignForm.deadlineAt).toISOString(),
                                releaseStage: campaignForm.releaseStage,
                                pricingMode: campaignForm.pricingMode,
                              }),
                            )
                          }
                        >
                          新增活動
                        </button>
                        <div className="order-list">
                          {campaigns.map((campaign) => (
                            <article key={campaign.id} className="order-list-row">
                              <div className="order-list-main">
                                <strong>{campaign.title}</strong>
                                <span>
                                  {formatDate(campaign.deadlineAt)} / {campaign.pricingMode === "AVERAGE_WITH_BINDING" ? "均價 + 綁物" : "一般價格"}
                                </span>
                              </div>
                              <div className="order-card-actions">
                                <select
                                  className="order-field order-field-compact"
                                  value={campaign.releaseStage}
                                  onChange={(event) =>
                                    handleResult(system.adminSetCampaignStage(campaign.id, event.target.value as ReleaseStage))
                                  }
                                >
                                  <option value="FIXED_1_ONLY">僅固一</option>
                                  <option value="FIXED_1_2">固一 + 固二</option>
                                  <option value="FIXED_1_2_3">固一 + 固二 + 固三</option>
                                  <option value="ALL_OPEN">全面開放</option>
                                </select>
                                <button className="order-button order-button-outline" type="button" onClick={() => handleResult(system.adminDeleteCampaign(campaign.id))}>
                                  刪除
                                </button>
                              </div>
                            </article>
                          ))}
                        </div>
                      </div>

                      <div className="order-inline-form">
                        <p className="order-mini-heading">分類管理</p>
                        <input className="order-field" placeholder="新增分類" value={newCategoryName} onChange={(event) => setNewCategoryName(event.target.value)} />
                        <button className="order-button order-button-dark" type="button" onClick={() => handleResult(system.adminCreateCategory(newCategoryName))}>
                          新增分類
                        </button>
                        <div className="order-list">
                          {[...system.state.categories]
                            .sort((left, right) => left.sortOrder - right.sortOrder)
                            .map((category) => (
                              <div key={category.id} className="order-mini-row">
                                <span>{category.name}</span>
                                <div className="order-card-actions">
                                  <button
                                    className="order-button order-button-outline"
                                    type="button"
                                    onClick={() => {
                                      const nextName = window.prompt("請輸入新的分類名稱", category.name);
                                      if (nextName !== null) {
                                        handleResult(system.adminRenameCategory(category.id, nextName));
                                      }
                                    }}
                                  >
                                    改名
                                  </button>
                                  <button className="order-button order-button-outline" type="button" onClick={() => handleResult(system.adminMoveCategory(category.id, -1))}>上移</button>
                                  <button className="order-button order-button-outline" type="button" onClick={() => handleResult(system.adminMoveCategory(category.id, 1))}>下移</button>
                                  {category.id !== "category-uncategorized" ? (
                                    <button className="order-button order-button-outline" type="button" onClick={() => handleResult(system.adminDeleteCategory(category.id))}>刪除</button>
                                  ) : null}
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>

                      <div className="order-inline-form">
                        <p className="order-mini-heading">角色與綁物權重</p>
                        <input className="order-field" placeholder="角色名稱" value={newCharacterName} onChange={(event) => setNewCharacterName(event.target.value)} />
                        <input className="order-field" type="number" placeholder="權重" value={newCharacterWeight} onChange={(event) => setNewCharacterWeight(Number(event.target.value))} />
                        <button className="order-button order-button-dark" type="button" onClick={() => handleResult(system.adminCreateCharacter(newCharacterName, newCharacterWeight))}>
                          新增角色
                        </button>
                        <div className="order-list">
                          {system.state.characters
                            .slice()
                            .sort((left, right) => left.sortOrder - right.sortOrder)
                            .map((character) => (
                              <div key={character.id} className="order-mini-row">
                                <span>{character.name} / 權重 {character.bindingWeight}</span>
                                <div className="order-card-actions">
                                  <button
                                    className="order-button order-button-outline"
                                    type="button"
                                    onClick={() => {
                                      const nextName = window.prompt("請輸入新的角色名稱", character.name);
                                      if (nextName === null) return;
                                      handleResult(system.adminUpdateCharacter(character.id, nextName, character.bindingWeight));
                                    }}
                                  >
                                    改名
                                  </button>
                                  <button
                                    className="order-button order-button-outline"
                                    type="button"
                                    onClick={() => {
                                      const nextWeight = window.prompt("請輸入新的綁物權重", String(character.bindingWeight));
                                      if (nextWeight === null) return;
                                      handleResult(
                                        system.adminUpdateCharacter(character.id, character.name, Number(nextWeight)),
                                      );
                                    }}
                                  >
                                    權重
                                  </button>
                                  <button className="order-button order-button-outline" type="button" onClick={() => handleResult(system.adminDeleteCharacter(character.id))}>
                                    刪除
                                  </button>
                                </div>
                              </div>
                            ))}
                        </div>
                      </div>
                    </div>
                  </SectionCard>

                  <SectionCard title="商品與盲盒子項" description="一般商品直接加購物車，盲盒商品必須先進子項層。SKU 由系統自動生成。">
                    <div className="order-admin-grid">
                      <div className="order-inline-form">
                        <p className="order-mini-heading">新增商品</p>
                        <select className="order-field" value={productForm.campaignId} onChange={(event) => setProductForm((current) => ({ ...current, campaignId: event.target.value }))}>
                          <option value="">選擇活動</option>
                          {campaigns.map((campaign) => (
                            <option key={campaign.id} value={campaign.id}>{campaign.title}</option>
                          ))}
                        </select>
                        <select className="order-field" value={productForm.categoryId} onChange={(event) => setProductForm((current) => ({ ...current, categoryId: event.target.value }))}>
                          <option value="">選擇分類</option>
                          {system.state.categories.map((category) => (
                            <option key={category.id} value={category.id}>{category.name}</option>
                          ))}
                        </select>
                        <input className="order-field" placeholder="商品名稱" value={productForm.name} onChange={(event) => setProductForm((current) => ({ ...current, name: event.target.value }))} />
                        <input className="order-field" placeholder="描述" value={productForm.description} onChange={(event) => setProductForm((current) => ({ ...current, description: event.target.value }))} />
                        <select className="order-field" value={productForm.type} onChange={(event) => setProductForm((current) => ({ ...current, type: event.target.value as ProductType }))}>
                          <option value="STANDARD">一般商品</option>
                          <option value="BLIND_BOX">盲盒拆分</option>
                        </select>
                        <input className="order-field" type="number" placeholder="價格" value={productForm.price} onChange={(event) => setProductForm((current) => ({ ...current, price: Number(event.target.value) }))} />
                        <input className="order-field" placeholder="圖片網址" value={productForm.imageUrl} onChange={(event) => setProductForm((current) => ({ ...current, imageUrl: event.target.value }))} />
                        <input className="order-field" type="number" placeholder="庫存（留空視為不限）" value={productForm.stock} onChange={(event) => setProductForm((current) => ({ ...current, stock: Number(event.target.value) }))} />
                        <input className="order-field" type="number" placeholder="單人上限（留空視為不限）" value={productForm.maxPerUser} onChange={(event) => setProductForm((current) => ({ ...current, maxPerUser: Number(event.target.value) }))} />
                        <label className="order-checkline">
                          <input type="checkbox" checked={productForm.slotRestrictionEnabled} onChange={(event) => setProductForm((current) => ({ ...current, slotRestrictionEnabled: event.target.checked }))} />
                          啟用固位限制
                        </label>
                        <select className="order-field" value={productForm.slotRestrictedCharacterId} onChange={(event) => setProductForm((current) => ({ ...current, slotRestrictedCharacterId: event.target.value }))}>
                          <option value="">未指定（盲盒可改依子項角色）</option>
                          {system.state.characters.map((character) => (
                            <option key={character.id} value={character.id}>{character.name}</option>
                          ))}
                        </select>
                        <label className="order-checkline">
                          <input type="checkbox" checked={productForm.isHotItem} onChange={(event) => setProductForm((current) => ({ ...current, isHotItem: event.target.checked }))} />
                          熱門商品（可參與綁物判定）
                        </label>
                        <button
                          className="order-button order-button-dark"
                          type="button"
                          onClick={() =>
                            handleResult(
                              system.adminCreateProduct({
                                campaignId: productForm.campaignId,
                                categoryId: productForm.categoryId || null,
                                name: productForm.name,
                                description: productForm.description,
                                type: productForm.type,
                                price: productForm.price,
                                imageUrl: productForm.imageUrl || null,
                                stock: Number.isFinite(productForm.stock) ? productForm.stock : null,
                                maxPerUser: Number.isFinite(productForm.maxPerUser) ? productForm.maxPerUser : null,
                                slotRestrictionEnabled: productForm.slotRestrictionEnabled,
                                slotRestrictedCharacterId: productForm.slotRestrictedCharacterId || null,
                                isHotItem: productForm.isHotItem,
                              }),
                            )
                          }
                        >
                          建立商品
                        </button>
                      </div>

                      <div className="order-inline-form">
                        <p className="order-mini-heading">新增盲盒子項</p>
                        <select className="order-field" value={blindForm.productId} onChange={(event) => setBlindForm((current) => ({ ...current, productId: event.target.value }))}>
                          <option value="">選擇盲盒母商品</option>
                          {system.state.products
                            .filter((product) => product.type === "BLIND_BOX")
                            .map((product) => (
                              <option key={product.id} value={product.id}>{product.name}</option>
                            ))}
                        </select>
                        <input className="order-field" placeholder="子項名稱" value={blindForm.name} onChange={(event) => setBlindForm((current) => ({ ...current, name: event.target.value }))} />
                        <select className="order-field" value={blindForm.characterId} onChange={(event) => setBlindForm((current) => ({ ...current, characterId: event.target.value }))}>
                          <option value="">選擇角色</option>
                          {system.state.characters.map((character) => (
                            <option key={character.id} value={character.id}>{character.name}</option>
                          ))}
                        </select>
                        <input className="order-field" placeholder="圖片網址" value={blindForm.imageUrl} onChange={(event) => setBlindForm((current) => ({ ...current, imageUrl: event.target.value }))} />
                        <input className="order-field" type="number" placeholder="庫存" value={blindForm.stock} onChange={(event) => setBlindForm((current) => ({ ...current, stock: Number(event.target.value) }))} />
                        <input className="order-field" type="number" placeholder="單人上限" value={blindForm.maxPerUser} onChange={(event) => setBlindForm((current) => ({ ...current, maxPerUser: Number(event.target.value) }))} />
                        <button
                          className="order-button order-button-dark"
                          type="button"
                          onClick={() =>
                            handleResult(
                              system.adminCreateBlindItem({
                                productId: blindForm.productId,
                                name: blindForm.name,
                                characterId: blindForm.characterId,
                                imageUrl: blindForm.imageUrl || null,
                                stock: Number.isFinite(blindForm.stock) ? blindForm.stock : null,
                                maxPerUser: Number.isFinite(blindForm.maxPerUser) ? blindForm.maxPerUser : null,
                              }),
                            )
                          }
                        >
                          新增盲盒子項
                        </button>
                      </div>
                    </div>

                    <div className="order-list">
                      {system.state.products.map((product) => (
                        <article key={product.id} className="order-list-row">
                          <div className="order-list-main">
                            <strong>{product.name}</strong>
                            <span>
                              {product.sku} / {system.getCampaignById(product.campaignId)?.title ?? "未知活動"} / {product.type === "BLIND_BOX" ? "盲盒母商品" : "一般商品"}
                            </span>
                          </div>
                          <div className="order-card-actions">
                            <button className="order-button order-button-outline" type="button" onClick={() => handleResult(system.adminUpdateProduct(product.id, { slotRestrictionEnabled: !product.slotRestrictionEnabled }))}>
                              {product.slotRestrictionEnabled ? "關閉固位限制" : "開啟固位限制"}
                            </button>
                            <button className="order-button order-button-outline" type="button" onClick={() => handleResult(system.adminUpdateProduct(product.id, { stock: (product.stock ?? 0) + 1 }))}>
                              庫存 +1
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  </SectionCard>
                </>
              ) : null}

              {activeAdminTab === "claims" ? (
                <SectionCard title="全站喊單總表" description="可看到活動、會員、商品、建立時間、狀態、順位與是否在名額內。">
                  <div className="order-list">
                    {allClaims.map((claim) => {
                      const product = system.state.products.find((item) => item.id === claim.productId)!;
                      const blindItem = claim.blindBoxItemId ? system.state.blindBoxItems.find((item) => item.id === claim.blindBoxItemId) : undefined;
                      const user = system.state.users.find((item) => item.id === claim.userId)!;
                      const queuePosition = system.getQueuePosition(claim);
                      const stock = blindItem?.stock ?? product.stock;
                      const inQuota = stock === null || queuePosition <= stock;

                      return (
                        <article key={claim.id} className="order-list-row">
                          <div className="order-list-main">
                            <strong>{user.fbNickname} / {product.name}{blindItem ? ` / ${blindItem.name}` : ""}</strong>
                            <span>
                              活動 {system.getCampaignById(claim.campaignId)?.title ?? "未知"} / 順位 {queuePosition} / 資格 {system.formatQueueTier(system.getClaimQueueTier(claim))} / {formatDate(claim.createdAt)}
                            </span>
                          </div>
                          <div className="order-card-actions">
                            <span className={inQuota ? "order-chip tone-success" : "order-chip tone-warning"}>{inQuota ? "名額內" : "候補"}</span>
                            <span className={`order-chip ${statusTone(claim.status)}`}>{claim.status}</span>
                            <button className="order-button order-button-dark" type="button" onClick={() => handleResult(system.adminConfirmClaim(claim.id))}>
                              確認
                            </button>
                            <button className="order-button order-button-outline" type="button" onClick={() => handleResult(system.adminCancelClaim(claim.id))}>
                              取消
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </SectionCard>
              ) : null}

              {activeAdminTab === "orders" ? (
                <SectionCard title="訂單工作台" description="管理員可以查看所有訂單與明細，並調整狀態。">
                  <div className="order-list">
                    {allOrders.map((order) => {
                      const user = system.state.users.find((item) => item.id === order.userId)!;
                      return (
                        <article key={order.id} className="order-order-card">
                          <div className="order-order-head">
                            <div>
                              <strong>{user.fbNickname} / {system.getCampaignById(order.campaignId)?.title ?? "未知活動"}</strong>
                              <span>建立 {formatDate(order.createdAt)} / 總額 {currency(order.totalAmount)}</span>
                            </div>
                            <select
                              className="order-field order-field-compact"
                              value={order.status}
                              onChange={(event) => handleResult(system.adminUpdateOrderStatus(order.id, event.target.value as Order["status"]))}
                            >
                              <option value="PLACED">PLACED</option>
                              <option value="PARTIAL">PARTIAL</option>
                              <option value="CONFIRMED">CONFIRMED</option>
                              <option value="PAID">PAID</option>
                              <option value="CANCELLED">CANCELLED</option>
                            </select>
                          </div>
                          <div className="order-item-stack">
                            {system.getOrderItems(order.id).map((item) => {
                              const product = system.state.products.find((entry) => entry.id === item.productId)!;
                              const blindItem = item.blindBoxItemId ? system.state.blindBoxItems.find((entry) => entry.id === item.blindBoxItemId) : undefined;
                              return (
                                <div key={item.id} className="order-mini-row">
                                  <span>{product.name}{blindItem ? ` / ${blindItem.name}` : ""}</span>
                                  <span>{currency(item.unitPrice)} × {item.qty}</span>
                                </div>
                              );
                            })}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </SectionCard>
              ) : null}

              {activeAdminTab === "shipping" ? (
                <>
                  <SectionCard title="付款待對帳" description="貨到付款條件與末五碼規則同時存在前後端。">
                    <div className="order-list">
                      {pendingPayments.length === 0 ? (
                        <div className="order-empty-state">目前沒有待對帳資料。</div>
                      ) : (
                        pendingPayments.map((payment) => {
                          const user = system.state.users.find((member) => member.id === payment.userId)!;
                          return (
                            <article key={payment.id} className="order-list-row">
                              <div className="order-list-main">
                                <strong>{user.fbNickname}</strong>
                                <span>
                                  {payment.method} / 金額 {currency(payment.amount)} / 末五碼 {payment.lastFiveCode} / 圖片 {payment.proofImageUrl ?? "未提供"}
                                </span>
                              </div>
                              <button className="order-button order-button-dark" type="button" onClick={() => handleResult(system.reconcilePayment(payment.id))}>
                                標記已對帳
                              </button>
                            </article>
                          );
                        })
                      )}
                    </div>
                  </SectionCard>

                  <SectionCard title="物流資料" description="後續可串賣貨便或其他物流格式匯出。">
                    <div className="order-list">
                      {system.state.shipments.length === 0 ? (
                        <div className="order-empty-state">目前沒有物流資料。</div>
                      ) : (
                        system.state.shipments.map((shipment) => {
                          const user = system.state.users.find((member) => member.id === shipment.userId)!;
                          return (
                            <article key={shipment.id} className="order-list-row">
                              <div className="order-list-main">
                                <strong>{user.fbNickname} / {shipment.receiverName}</strong>
                                <span>{shipment.receiverStoreCode} / {shipment.receiverPhone} / {shipment.note || "無備註"}</span>
                              </div>
                              <span>{formatDate(shipment.createdAt)}</span>
                            </article>
                          );
                        })
                      )}
                    </div>
                  </SectionCard>
                </>
              ) : null}

              {activeAdminTab === "settings" ? (
                <SectionCard title="系統設定" description="這裡保留系統級操作與未來接 Supabase Storage / 會員圖片上傳的延伸點。">
                  <div className="order-settings-grid">
                    <div className="order-note-card">
                      <p className="order-mini-heading">目前狀態</p>
                      <ul>
                        <li>使用 localStorage 模擬資料持久化</li>
                        <li>商品圖片與會員付款證明先以圖片網址欄位承接</li>
                        <li>之後可接 Supabase Database / Storage，不需要改前端資訊架構</li>
                      </ul>
                    </div>
                    <button className="order-button order-button-outline" type="button" onClick={() => handleResult({ ok: true, message: "目前外層個人頁未修改，喊單系統維持在站內獨立區塊。" })}>
                      查看目前策略
                    </button>
                    <button className="order-button order-button-dark" type="button" onClick={() => handleResult((() => { system.resetAll(); return { ok: true, message: "已重置為示範資料。" }; })())}>
                      <RefreshCcw size={15} />
                      重置示範資料
                    </button>
                  </div>
                </SectionCard>
              ) : null}
            </>
          ) : null}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
