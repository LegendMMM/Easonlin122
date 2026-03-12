import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Box,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileText,
  GraduationCap,
  Home,
  Layers3,
  Mail,
  Menu,
  Search,
  ShoppingBag,
  Sparkles,
  Stars,
  UserRound,
  WalletCards,
  X,
} from "lucide-react";

type PageKey = "home" | "projects" | "proxy" | "about";

type QuoteForm = {
  price: number;
  quantity: number;
  feeRate: number;
  shipping: number;
};

const navPages: Array<{
  key: PageKey;
  label: string;
  en: string;
  sub: string;
  icon: React.ElementType;
}> = [
  { key: "home", label: "首頁", en: "HOME", sub: "個人品牌入口", icon: Home },
  { key: "projects", label: "專題作品", en: "PROJECTS", sub: "作品與能力整理", icon: Layers3 },
  { key: "proxy", label: "代購網站", en: "PROXY", sub: "下單與查單前台", icon: ShoppingBag },
  { key: "about", label: "關於我", en: "ABOUT", sub: "背景與聯絡方式", icon: UserRound },
];

const featuredProjects = [
  {
    title: "個人特設站入口",
    tag: "PORTAL",
    desc: "用完整主視覺、導覽節奏與內容切面，把個人首頁做成像品牌專站，不是只有履歷堆疊。",
  },
  {
    title: "代購前台重構",
    tag: "ECOM",
    desc: "把原本偏後台邏輯的代購流程，改造成客戶看得懂、願意下單、能追蹤進度的正式前台。",
  },
  {
    title: "資料頁體驗設計",
    tag: "SYSTEM",
    desc: "整理報價、匯率、常見問題與流程資訊，讓資訊型網站也有強烈的閱讀節奏。",
  },
];

const projectCards = [
  {
    no: "01",
    title: "視覺識別首頁",
    subtitle: "Visual Landing",
    desc: "用品牌標語、動態背景與關鍵數字，快速建立『這是有規劃的網站』的第一印象。",
  },
  {
    no: "02",
    title: "前台代購流程",
    subtitle: "Order Experience",
    desc: "從喊單、估價、付款到查單，把流程拆成讓新客也能快速理解的介面。",
  },
  {
    no: "03",
    title: "互動式估價器",
    subtitle: "Quote Estimator",
    desc: "讓訪客先看到預估總價與費用拆解，降低詢問成本，也提升透明感。",
  },
  {
    no: "04",
    title: "查單儀表板",
    subtitle: "Tracking Panel",
    desc: "提供模擬查單入口與狀態說明，展示網站不只是好看，還有完整流程思維。",
  },
];

const focusCards = [
  {
    title: "數學訓練",
    body: "習慣把模糊需求拆成規則、條件與步驟，適合整理報價、訂單、流程這類結構化內容。",
  },
  {
    title: "前端設計",
    body: "重視網站進場感、導覽節奏與資訊密度，會先想使用者進來後第一眼該看到什麼。",
  },
  {
    title: "流程系統化",
    body: "能把下單、付款、追蹤、通知整理成一條清楚動線，讓功能頁不再像雜亂表單。",
  },
];

const proxySteps = [
  { title: "貼上商品", desc: "支援商品網址、品名與規格備註。", icon: Search },
  { title: "透明估價", desc: "代購費、運費、匯率與手續費分開展示。", icon: FileText },
  { title: "付款建立訂單", desc: "依照商品性質設定訂金與尾款規則。", icon: WalletCards },
  { title: "查詢物流", desc: "從報價到出貨，每個階段都能追蹤。", icon: Box },
];

const proxyStats = [
  ["本週詢價", "128"],
  ["處理中", "54"],
  ["海外運送", "19"],
  ["已完成", "203"],
];

const faqItems = [
  {
    q: "代購網站的定位是什麼？",
    a: "它不是單純作品圖，而是把真實代購流程重新包裝成前台官網，讓訪客可以理解下單、估價與查單邏輯。",
  },
  {
    q: "這個網站現在有真實後端嗎？",
    a: "目前是靜態展示站，重點在完整呈現介面、流程與互動模型；之後可以再串接 Google Sheets、Supabase 或正式後端。",
  },
  {
    q: "部署後適合拿來做什麼？",
    a: "可作為個人作品集首頁、專題展示頁，或代購網站提案原型，方便面試、接案或直接對外展示。",
  },
];

const orderStatuses: Record<
  string,
  { label: string; detail: string; eta: string }
> = {
  JP240318: {
    label: "已完成報價",
    detail: "商品資訊已確認，等待訂金付款後建立正式採購單。",
    eta: "預計 24 小時內可進入採購流程",
  },
  JP240512: {
    label: "日本採購中",
    detail: "賣場已下單，等待賣家出貨到日本倉。",
    eta: "預計 2 至 4 天更新下一階段",
  },
  JP240805: {
    label: "國際運送中",
    detail: "商品已從日本倉發往台灣，接下來會安排清關與末端配送。",
    eta: "預計 3 至 6 天到台",
  },
};

const defaultQuote: QuoteForm = {
  price: 2680,
  quantity: 1,
  feeRate: 8,
  shipping: 240,
};

const verticalMenuStyle: React.CSSProperties = {
  writingMode: "vertical-rl",
  textOrientation: "mixed",
};

function currency(value: number) {
  return new Intl.NumberFormat("zh-TW", {
    style: "currency",
    currency: "TWD",
    maximumFractionDigits: 0,
  }).format(value);
}

function getPageFromHash() {
  const raw = window.location.hash.replace("#", "") as PageKey;
  return navPages.some((item) => item.key === raw) ? raw : "home";
}

function Button({
  children,
  onClick,
  variant = "solid",
  dark = false,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "solid" | "outline";
  dark?: boolean;
}) {
  const className =
    variant === "solid"
      ? dark
        ? "button button-solid-dark"
        : "button button-solid"
      : dark
        ? "button button-outline-dark"
        : "button button-outline";

  return (
    <button className={className} onClick={onClick}>
      {children}
    </button>
  );
}

function Badge({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return <div className={dark ? "badge badge-dark" : "badge"}>{children}</div>;
}

function Input({
  value,
  onChange,
  placeholder,
  dark = false,
  type = "text",
}: {
  value: string | number;
  onChange: (value: string) => void;
  placeholder: string;
  dark?: boolean;
  type?: string;
}) {
  return (
    <input
      className={dark ? "field field-dark" : "field"}
      type={type}
      value={value}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

function PatternBackground({ dark = false }: { dark?: boolean }) {
  return (
    <div className={dark ? "pattern pattern-dark" : "pattern"}>
      <div className="pattern-grid" />
      <div className="pattern-orbit" />
      <div className="pattern-glow pattern-glow-a" />
      <div className="pattern-glow pattern-glow-b" />
    </div>
  );
}

function MoonVisual({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? "moon-visual moon-visual-compact" : "moon-visual"}>
      <div className="moon-disc" />
      <div className="moon-ring moon-ring-a" />
      <div className="moon-ring moon-ring-b" />
      <div className="moon-ribbon moon-ribbon-a" />
      <div className="moon-ribbon moon-ribbon-b" />
      <span className="moon-spark moon-spark-sm moon-spark-1" />
      <span className="moon-spark moon-spark-md moon-spark-2" />
      <span className="moon-spark moon-spark-xs moon-spark-3" />
      <span className="moon-spark moon-spark-sm moon-spark-4" />
      <span className="moon-spark moon-spark-md moon-spark-5" />
      <span className="moon-spark moon-spark-xs moon-spark-6" />
      <div className="moon-silhouette">
        <div className="moon-head" />
        <div className="moon-hair" />
        <div className="moon-body" />
        <div className="moon-sleeve moon-sleeve-left" />
        <div className="moon-sleeve moon-sleeve-right" />
      </div>
      <div className="moon-badge">
        <span>MOONLIGHT</span>
        <strong>Special Site</strong>
      </div>
    </div>
  );
}

function TopBar({ activePage, onOpenMenu }: { activePage: PageKey; onOpenMenu: () => void }) {
  const dark = activePage === "proxy";

  return (
    <div className={dark ? "topbar topbar-dark" : "topbar"}>
      <div className="container topbar-inner">
        <div className="brand-lockup">
          <div className={dark ? "brand-icon brand-icon-dark" : "brand-icon"}>
            <Stars size={16} />
          </div>
          <div>
            <p className={dark ? "eyebrow eyebrow-dark" : "eyebrow"}>EASON LIN STUDIO</p>
            <p className={dark ? "brand-sub brand-sub-dark" : "brand-sub"}>
              {navPages.find((item) => item.key === activePage)?.sub}
            </p>
          </div>
        </div>
        <button className={dark ? "menu-button menu-button-dark" : "menu-button"} onClick={onOpenMenu}>
          MENU
          <Menu size={18} />
        </button>
      </div>
    </div>
  );
}

function MenuOverlay({
  open,
  activePage,
  onClose,
  onNavigate,
}: {
  open: boolean;
  activePage: PageKey;
  onClose: () => void;
  onNavigate: (page: PageKey) => void;
}) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="menu-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <PatternBackground />
          <div className="menu-shell">
            <div className="menu-header">
              <div>
                <p className="eyebrow">PERSONAL SPECIAL SITE</p>
                <h2>個人專題展示頁</h2>
              </div>
              <button className="menu-close" onClick={onClose}>
                <X size={18} />
                CLOSE
              </button>
            </div>

            <div className="menu-main">
              <motion.div
                className="menu-visual"
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
              >
                <MoonVisual compact />
                <div className="menu-profile-pill">
                  <span>PROFILE</span>
                  <strong>月夜特設站 / 日系視覺 / 流程重構</strong>
                </div>
              </motion.div>

              <motion.div
                className="menu-nav-grid"
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.08 }}
              >
                {navPages.map((item) => {
                  const Icon = item.icon;
                  const active = activePage === item.key;

                  return (
                    <button
                      key={item.key}
                      className={active ? "menu-tile menu-tile-active" : "menu-tile"}
                      onClick={() => {
                        onNavigate(item.key);
                        onClose();
                      }}
                    >
                      <div className={active ? "menu-tile-icon menu-tile-icon-active" : "menu-tile-icon"}>
                        <Icon size={18} />
                      </div>
                      <div style={verticalMenuStyle} className="menu-tile-label">
                        {item.label}
                      </div>
                      <span>{item.en}</span>
                    </button>
                  );
                })}
              </motion.div>
            </div>

            <div className="ticker">
              <span className="ticker-pill">HOT NEWS</span>
              <p>整站主題已改為月夜特設站語言，主視覺、背景紋理、粒子與頁面節奏都朝官方活動站風格調整。</p>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function HomePage({ onNavigate, onOpenMenu }: { onNavigate: (page: PageKey) => void; onOpenMenu: () => void }) {
  return (
    <div className="page page-light">
      <PatternBackground />
      <div className="page-shell">
        <section className="container hero-grid">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <Badge>Personal project showcase</Badge>
            <p className="eyebrow section-space">MOONLIGHT / SPECIAL SITE / WEB EXPERIENCE</p>
            <h1 className="hero-title">
              林景堯的
              <span>月夜特設站</span>
            </h1>
            <p className="hero-copy">
              這次把首頁改成更接近日系官方活動站的氛圍，用月輪、柔光、直排導覽與漂浮粒子，讓你的作品入口不只是展示頁，而像一個有主題敘事的特設網站。
            </p>
            <div className="button-row">
              <Button onClick={() => onNavigate("projects")}>
                查看代表專題
                <ArrowRight size={16} />
              </Button>
              <Button variant="outline" onClick={() => onNavigate("proxy")}>
                進入代購網站
              </Button>
              <Button variant="outline" onClick={onOpenMenu}>
                打開選單
              </Button>
            </div>

            <div className="hero-metrics">
              <div>
                <strong>4</strong>
                <span>核心展示頁</span>
              </div>
              <div>
                <strong>1</strong>
                <span>互動式估價器</span>
              </div>
              <div>
                <strong>3</strong>
                <span>查單示範單號</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.06 }}
            className="hero-card"
          >
            <div className="hero-card-bg" />
            <div className="hero-name-wall">MOONLIGHT MODE</div>
            <MoonVisual />
            <div className="hero-card-copy">
              <p className="eyebrow">SPECIAL SITE PROFILE</p>
              <h2>把個人作品頁做成月夜主題的官方特設站</h2>
            </div>
            <div className="hero-vertical-nav">
              {["月夜首頁", "作品整理", "代購導覽", "聯絡方式"].map((item) => (
                <div key={item} style={verticalMenuStyle}>
                  {item}
                </div>
              ))}
            </div>
            <div className="hero-bottom-pill">
              <span>PROFILE</span>
              <p>用特設站式的視覺語言，把數學背景、專題整理與代購流程網站結合成同一個品牌入口。</p>
              <button onClick={() => onNavigate("about")}>
                MORE
                <ChevronRight size={16} />
              </button>
            </div>
          </motion.div>
        </section>

        <section className="container section-block">
          <div className="section-head">
            <div>
              <p className="eyebrow">FEATURED PROJECTS</p>
              <h2>代表專題</h2>
            </div>
            <Button variant="outline" onClick={() => onNavigate("projects")}>
              查看全部作品
            </Button>
          </div>
          <div className="card-grid card-grid-3">
            {featuredProjects.map((item, index) => (
              <motion.article
                key={item.title}
                className="soft-card"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
              >
                <span className="card-tag">{item.tag}</span>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </motion.article>
            ))}
          </div>
        </section>

        <section className="container section-block">
          <div className="card-grid card-grid-3">
            {focusCards.map((item, index) => (
              <motion.article
                key={item.title}
                className="soft-card soft-card-compact"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: index * 0.08 }}
              >
                <span className="card-index">0{index + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </motion.article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function ProjectsPage({ onNavigate }: { onNavigate: (page: PageKey) => void }) {
  return (
    <div className="page page-light">
      <PatternBackground />
      <div className="page-shell">
        <section className="container single-column">
          <Badge>Project archive</Badge>
          <h1 className="page-title">專題作品頁</h1>
          <p className="page-copy">
            這一頁把網站視覺、流程體驗、資料表現與互動功能拆成明確專案項目，讓人能快速理解你擅長的是哪一類問題。
          </p>

          <div className="card-grid card-grid-4">
            {projectCards.map((item, index) => (
              <motion.article
                key={item.no}
                className="soft-card"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: index * 0.06 }}
              >
                <span className="card-tag">{item.no}</span>
                <h3>{item.title}</h3>
                <strong className="subtle-label">{item.subtitle}</strong>
                <p>{item.desc}</p>
              </motion.article>
            ))}
          </div>

          <div className="split-feature">
            <div>
              <p className="eyebrow">NEXT DESTINATION</p>
              <h2>其中一個代表作品，就是這個代購網站前台</h2>
              <p>
                代購網站不是額外附加頁，而是整個個人專題站裡最能展現你流程設計能力的一個完整案例。從首頁導入，到估價、查單、FAQ 都可以單獨展示。
              </p>
              <div className="button-row">
                <Button onClick={() => onNavigate("proxy")}>進入代購網站</Button>
                <Button variant="outline" onClick={() => onNavigate("home")}>
                  回首頁
                </Button>
              </div>
            </div>
            <div className="feature-orb-wrap">
              <div className="feature-orb">
                <Layers3 size={76} />
                <span>project hub</span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function ProxyPage({ onNavigate }: { onNavigate: (page: PageKey) => void }) {
  const [quote, setQuote] = useState(defaultQuote);
  const [productName, setProductName] = useState("Blue Lock 劇場版限定週邊");
  const [trackingCode, setTrackingCode] = useState("JP240318");
  const [openFaq, setOpenFaq] = useState(0);

  const subtotal = quote.price * quote.quantity;
  const serviceFee = Math.round(subtotal * (quote.feeRate / 100));
  const total = subtotal + serviceFee + quote.shipping;
  const tracking = orderStatuses[trackingCode] ?? {
    label: "查無資料",
    detail: "請輸入示範單號 JP240318、JP240512 或 JP240805。",
    eta: "請確認單號格式",
  };

  return (
    <div className="page page-dark">
      <PatternBackground dark />
      <div className="page-shell">
        <section className="container hero-grid hero-grid-dark">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <Badge dark>Proxy purchase frontend</Badge>
            <p className="eyebrow eyebrow-dark section-space">LUNAR ORDER FLOW / TRACKABLE / SPECIAL SITE</p>
            <h1 className="hero-title hero-title-dark">
              月夜主題的
              <span>代購網站</span>
            </h1>
            <p className="hero-copy hero-copy-dark">
              代購頁也一起換成同一套月夜世界觀，不只是黑底科技面板，而是更像官方特設站中的功能章節，讓估價、查單與流程介紹都留在同一個主題裡。
            </p>
            <div className="button-row">
              <Button dark>
                立即喊單
                <ArrowRight size={16} />
              </Button>
              <Button variant="outline" dark onClick={() => onNavigate("home")}>
                回個人首頁
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, delay: 0.08 }}
            className="portal-panel"
          >
            <div className="portal-head">
              <span>order portal</span>
              <span className="status-pill">Open</span>
            </div>
            <div className="portal-grid">
              <div className="dark-card">
                <p className="eyebrow eyebrow-dark">QUICK SUBMIT</p>
                <h3>貼上商品資訊就能喊單</h3>
                <div className="field-stack">
                  <Input value={productName} onChange={setProductName} dark placeholder="商品名稱或網址" />
                  <div className="field-inline">
                    <Input
                      value={quote.quantity}
                      onChange={(value) =>
                        setQuote((current) => ({
                          ...current,
                          quantity: Math.max(1, Number(value) || 1),
                        }))
                      }
                      dark
                      type="number"
                      placeholder="數量"
                    />
                    <Input
                      value={quote.price}
                      onChange={(value) =>
                        setQuote((current) => ({
                          ...current,
                          price: Math.max(0, Number(value) || 0),
                        }))
                      }
                      dark
                      type="number"
                      placeholder="商品單價"
                    />
                  </div>
                  <Button dark>送出代購需求</Button>
                </div>
              </div>

              <div className="portal-side">
                <div className="dark-card">
                  <p className="eyebrow eyebrow-dark">LIVE STATUS</p>
                  <div className="stat-grid">
                    {proxyStats.map(([label, value]) => (
                      <div className="stat-card" key={label}>
                        <strong>{value}</strong>
                        <span>{label}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="dark-card dark-card-accent">
                  <p className="eyebrow eyebrow-dark">SITE CONCEPT</p>
                  <p>
                    使用者在這裡看到的是一個可信任的前台，不是臨時表單。這正是網站完整化的核心差異。
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        <section className="container section-block">
          <div className="card-grid card-grid-4">
            {proxySteps.map((item, index) => {
              const Icon = item.icon;

              return (
                <motion.article
                  key={item.title}
                  className="step-card"
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: index * 0.08 }}
                >
                  <div className="step-icon">
                    <Icon size={20} />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </motion.article>
              );
            })}
          </div>
        </section>

        <section className="container section-block">
          <div className="proxy-tools">
            <div className="tool-card">
              <p className="eyebrow eyebrow-dark">ESTIMATOR</p>
              <h2>即時計價試算</h2>
              <p className="tool-copy">
                這個區塊把代購網站最重要的透明感做出來。修改單價、件數、代購費率與運費，就能立即看到總價。
              </p>
              <div className="field-stack">
                <div className="field-inline field-inline-2">
                  <Input
                    value={quote.price}
                    onChange={(value) =>
                      setQuote((current) => ({ ...current, price: Math.max(0, Number(value) || 0) }))
                    }
                    dark
                    type="number"
                    placeholder="商品單價"
                  />
                  <Input
                    value={quote.quantity}
                    onChange={(value) =>
                      setQuote((current) => ({ ...current, quantity: Math.max(1, Number(value) || 1) }))
                    }
                    dark
                    type="number"
                    placeholder="件數"
                  />
                </div>
                <div className="field-inline field-inline-2">
                  <Input
                    value={quote.feeRate}
                    onChange={(value) =>
                      setQuote((current) => ({ ...current, feeRate: Math.max(0, Number(value) || 0) }))
                    }
                    dark
                    type="number"
                    placeholder="代購費率"
                  />
                  <Input
                    value={quote.shipping}
                    onChange={(value) =>
                      setQuote((current) => ({ ...current, shipping: Math.max(0, Number(value) || 0) }))
                    }
                    dark
                    type="number"
                    placeholder="國際運費"
                  />
                </div>
              </div>
            </div>

            <div className="tool-card tool-card-highlight">
              <p className="eyebrow eyebrow-dark">BREAKDOWN</p>
              <div className="price-breakdown">
                <div>
                  <span>商品小計</span>
                  <strong>{currency(subtotal)}</strong>
                </div>
                <div>
                  <span>代購費</span>
                  <strong>{currency(serviceFee)}</strong>
                </div>
                <div>
                  <span>國際運費</span>
                  <strong>{currency(quote.shipping)}</strong>
                </div>
                <div className="price-total">
                  <span>預估總價</span>
                  <strong>{currency(total)}</strong>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="container section-block">
          <div className="proxy-tools">
            <div className="tool-card">
              <p className="eyebrow eyebrow-dark">TRACK ORDER</p>
              <h2>示範查單面板</h2>
              <p className="tool-copy">輸入示範單號 `JP240318`、`JP240512`、`JP240805` 查看不同訂單狀態。</p>
              <div className="field-inline field-inline-search">
                <Input value={trackingCode} onChange={setTrackingCode} dark placeholder="輸入訂單編號" />
                <Button dark>
                  查詢進度
                  <Search size={16} />
                </Button>
              </div>
            </div>

            <div className="tool-card tool-card-highlight">
              <p className="eyebrow eyebrow-dark">RESULT</p>
              <h3>{tracking.label}</h3>
              <p className="tool-copy">{tracking.detail}</p>
              <div className="tracking-eta">
                <span>ETA</span>
                <strong>{tracking.eta}</strong>
              </div>
            </div>
          </div>
        </section>

        <section className="container section-block">
          <div className="faq-shell">
            <div>
              <p className="eyebrow eyebrow-dark">FAQ</p>
              <h2>常見問題</h2>
              <p className="tool-copy">
                讓訪客知道這不是一張單頁圖片，而是一個有完整服務敘事與後續擴充可能的網站原型。
              </p>
            </div>
            <div className="faq-list">
              {faqItems.map((item, index) => {
                const opened = index === openFaq;

                return (
                  <button key={item.q} className="faq-item" onClick={() => setOpenFaq(index)}>
                    <div className="faq-question">
                      <span>{item.q}</span>
                      <ChevronDown size={18} className={opened ? "faq-icon faq-icon-open" : "faq-icon"} />
                    </div>
                    <AnimatePresence initial={false}>
                      {opened ? (
                        <motion.p
                          className="faq-answer"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                        >
                          {item.a}
                        </motion.p>
                      ) : null}
                    </AnimatePresence>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function AboutPage() {
  return (
    <div className="page page-light">
      <PatternBackground />
      <div className="page-shell">
        <section className="container about-grid">
          <div className="soft-card large-card">
            <Badge>About & contact</Badge>
            <h1 className="page-title">關於我</h1>
            <p className="page-copy">
              我目前是數學系學生，喜歡把原本偏雜亂的資訊或流程重新整理成看得懂、用得順的網站。這份站點就是把這個方向具體展示出來。
            </p>
            <div className="stack-list">
              {focusCards.map((item) => (
                <article key={item.title} className="inner-card">
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="about-side">
            <article className="soft-card">
              <div className="icon-line">
                <GraduationCap size={18} />
                <span>Current Focus</span>
              </div>
              <h2>把功能頁做得更有故事感</h2>
              <p>
                我不是只想做出一頁能用的表單，而是希望從版面、導覽、內容安排到互動流程都更像一個完整的網站體驗。
              </p>
            </article>
            <article className="contact-card">
              <div className="icon-line icon-line-light">
                <Mail size={18} />
                <span>Contact</span>
              </div>
              <h2>聯絡方式</h2>
              <p>如果你想看更多作品、討論網站重構，或把這個方向延伸成實際服務網站，可以直接聯絡我。</p>
              <a href="mailto:49125466easongo@gmail.com" className="contact-link">
                49125466easongo@gmail.com
                <ExternalLink size={16} />
              </a>
              <a href="https://github.com/LegendMMM" target="_blank" rel="noreferrer" className="contact-link">
                GitHub / LegendMMM
                <ExternalLink size={16} />
              </a>
            </article>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activePage, setActivePage] = useState<PageKey>("home");

  useEffect(() => {
    setActivePage(getPageFromHash());
    const timer = window.setTimeout(() => setLoading(false), 1100);
    const handleHashChange = () => setActivePage(getPageFromHash());

    window.addEventListener("hashchange", handleHashChange);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  useEffect(() => {
    if (window.location.hash !== `#${activePage}`) {
      window.location.hash = activePage;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [activePage]);

  const activeLabel = navPages.find((item) => item.key === activePage)?.label ?? "首頁";

  return (
    <div className="app-root">
      <AnimatePresence>
        {loading ? (
          <motion.div
            className="loading-screen"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.5 } }}
          >
            <div className="loading-content">
              <motion.div
                className="loading-icon"
                animate={{ rotate: 360 }}
                transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
              >
                <Sparkles size={28} />
              </motion.div>
              <p>LOADING PERSONAL PORTAL</p>
              <div className="loading-bar">
                <motion.div
                  className="loading-progress"
                  initial={{ width: 0 }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 1, ease: "easeInOut" }}
                />
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <TopBar activePage={activePage} onOpenMenu={() => setMenuOpen(true)} />
      <MenuOverlay
        open={menuOpen}
        activePage={activePage}
        onClose={() => setMenuOpen(false)}
        onNavigate={setActivePage}
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={activePage}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.35 }}
        >
          {activePage === "home" ? <HomePage onNavigate={setActivePage} onOpenMenu={() => setMenuOpen(true)} /> : null}
          {activePage === "projects" ? <ProjectsPage onNavigate={setActivePage} /> : null}
          {activePage === "proxy" ? <ProxyPage onNavigate={setActivePage} /> : null}
          {activePage === "about" ? <AboutPage /> : null}
        </motion.div>
      </AnimatePresence>

      <div className={activePage === "proxy" ? "page-indicator page-indicator-dark" : "page-indicator"}>
        CURRENT PAGE · {activeLabel}
      </div>
    </div>
  );
}
