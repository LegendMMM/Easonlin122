import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import ArrowRight from "lucide-react/dist/esm/icons/arrow-right.js";
import ChevronRight from "lucide-react/dist/esm/icons/chevron-right.js";
import ExternalLink from "lucide-react/dist/esm/icons/external-link.js";
import GraduationCap from "lucide-react/dist/esm/icons/graduation-cap.js";
import Home from "lucide-react/dist/esm/icons/home.js";
import Layers3 from "lucide-react/dist/esm/icons/layers-3.js";
import Mail from "lucide-react/dist/esm/icons/mail.js";
import Menu from "lucide-react/dist/esm/icons/menu.js";
import ShoppingBag from "lucide-react/dist/esm/icons/shopping-bag.js";
import Sparkles from "lucide-react/dist/esm/icons/sparkles.js";
import Stars from "lucide-react/dist/esm/icons/stars.js";
import UserRound from "lucide-react/dist/esm/icons/user-round.js";
import X from "lucide-react/dist/esm/icons/x.js";
import { OrderPortal } from "./order-system/OrderPortal";

type PageKey = "home" | "projects" | "proxy" | "about";

const navPages: Array<{
  key: PageKey;
  label: string;
  en: string;
  sub: string;
  icon: React.ElementType;
}> = [
  { key: "home", label: "首頁", en: "HOME", sub: "個人品牌入口", icon: Home },
  { key: "projects", label: "專題作品", en: "PROJECTS", sub: "作品與能力整理", icon: Layers3 },
  { key: "proxy", label: "喊單網站", en: "ORDER", sub: "角色排單與盲盒系統", icon: ShoppingBag },
  { key: "about", label: "關於我", en: "ABOUT", sub: "背景與聯絡方式", icon: UserRound },
];

const featuredProjects = [
  {
    title: "個人特設站入口",
    tag: "PORTAL",
    desc: "用完整主視覺、導覽節奏與內容切面，把個人首頁做成像品牌專站，不是只有履歷堆疊。",
  },
  {
    title: "喊單網站系統化",
    tag: "ORDER",
    desc: "把社團喊單的角色固位、盲盒拆分、分批開放與人工確認，整理成有商城外觀的排單網站。",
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
    title: "喊單前台流程",
    subtitle: "Order Portal",
    desc: "從活動導覽、分類切換、角色子項到購物車與送單，完整重做成前台購買體驗。",
  },
  {
    no: "03",
    title: "固位排單引擎",
    subtitle: "Queue Engine",
    desc: "用同一套角色固位規則同時處理可購買判斷、排隊順位與管理員確認，不讓邏輯分裂。",
  },
  {
    no: "04",
    title: "後台營運工作台",
    subtitle: "Admin Console",
    desc: "會員管理、固位配置、活動設定、喊單總表、付款對帳與物流資料集中在同一個後台裡。",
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

const verticalMenuStyle: React.CSSProperties = {
  writingMode: "vertical-rl",
  textOrientation: "mixed",
};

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
                進入喊單網站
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
                <span>喊單網站系統</span>
              </div>
              <div>
                <strong>5</strong>
                <span>角色規則主模組</span>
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
              {["月夜首頁", "作品整理", "喊單系統", "聯絡方式"].map((item) => (
                <div key={item} style={verticalMenuStyle}>
                  {item}
                </div>
              ))}
            </div>
            <div className="hero-bottom-pill">
              <span>PROFILE</span>
              <p>用特設站式的視覺語言，把數學背景、專題整理與社團喊單規則網站結合成同一個品牌入口。</p>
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
              <h2>其中一個代表作品，就是這個角色排單喊單網站</h2>
              <p>
                這個喊單網站不是單純商品頁，而是包含角色固位、盲盒拆分、購物車保留、管理員確認、付款與物流的完整系統案例。
              </p>
              <div className="button-row">
                <Button onClick={() => onNavigate("proxy")}>進入喊單網站</Button>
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
            <Badge dark>Order system portal</Badge>
            <p className="eyebrow eyebrow-dark section-space">LUNAR ORDER SYSTEM / ROLE QUEUE / SPECIAL SITE</p>
            <h1 className="hero-title hero-title-dark">
              月夜主題的
              <span>喊單網站</span>
            </h1>
            <p className="hero-copy hero-copy-dark">
              這個入口下面不是靜態示意，而是角色排單、盲盒拆分、會員送單、管理員確認、付款與物流整合在一起的站內系統。外面的個人頁先保留，真正的工作流都收在這裡。
            </p>
            <div className="button-row">
              <Button dark onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
                進入站內系統
                <ChevronRight size={16} />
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
            <OrderPortal />
          </motion.div>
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
