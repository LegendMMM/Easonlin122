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

type PageKey = "home" | "characters" | "story" | "support";

const navPages: Array<{
  key: PageKey;
  label: string;
  en: string;
  sub: string;
  icon: React.ElementType;
}> = [
  { key: "home", label: "首頁", en: "HOME", sub: "超時空輝耀姬特設入口", icon: Home },
  { key: "characters", label: "角色介紹", en: "CHARACTERS", sub: "主要角色與印象標籤", icon: UserRound },
  { key: "story", label: "世界觀", en: "STORY", sub: "時空設定與月夜傳說", icon: Layers3 },
  { key: "support", label: "應援企劃", en: "SUPPORT", sub: "活動企劃與收藏展示", icon: ShoppingBag },
];

const featuredProjects = [
  {
    title: "月夜主視覺入口",
    tag: "ENTRY",
    desc: "以月輪、流光與直排導覽建立《超時空輝耀姬》的官方特設站第一印象，先讓訪客沉進世界觀。",
  },
  {
    title: "角色與陣營導覽",
    tag: "CHARA",
    desc: "把角色魅力、代表色、陣營定位與情感關鍵字整理成一眼好讀的導覽頁，兼具官方介紹與應援感。",
  },
  {
    title: "應援企劃專區",
    tag: "SUPPORT",
    desc: "在官方特設站框架中保留粉絲應援、紀念活動、收藏圖輯與特典展示，讓內容更有參與感。",
  },
];

const projectCards = [
  {
    no: "01",
    title: "八千代",
    subtitle: "Moon Vanguard",
    desc: "象徵冷靜與守護的前線角色，像月夜中最先亮起的銀色軌跡，是隊伍中的秩序支點。",
  },
  {
    no: "02",
    title: "乃依",
    subtitle: "Starlit Whisper",
    desc: "帶著柔光與敏銳感知的角色，擅長讀懂夜色中的細節，也是最能引起應援情緒的存在。",
  },
  {
    no: "03",
    title: "彩葉",
    subtitle: "Chronicle Pulse",
    desc: "連結時間流與記憶殘響的觀測者，角色定位偏向紀錄者，適合放進世界觀與時間線頁面核心。",
  },
  {
    no: "04",
    title: "輝耀姬",
    subtitle: "Radiant Core",
    desc: "作為標題角色，她代表整個企劃的神祕中心與光源，也是首頁與故事頁最重要的敘事焦點。",
  },
];

const focusCards = [
  {
    title: "官方特設感",
    body: "以主視覺、標語、分區敘事與切頁節奏，做出像動畫／遊戲官網的進場感，讓世界觀先說話。",
  },
  {
    title: "角色魅力整理",
    body: "把角色印象、色彩、語錄、定位與相互關係整理成易讀卡片，兼顧新訪客與粉絲重複瀏覽的需求。",
  },
  {
    title: "應援企劃元素",
    body: "保留紀念企劃、收藏圖輯、特典預告與活動導覽，讓網站不只是設定介紹，也帶有參與與收藏感。",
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
  const dark = activePage === "support" || activePage === "story";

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
                <p className="eyebrow">OFFICIAL SPECIAL SITE</p>
                <h2>超時空輝耀姬 特設站</h2>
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
                  <strong>超時空輝耀姬 / 官方特設 / 應援企劃</strong>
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
              <p>本站已轉為《超時空輝耀姬》主題特設站，主視覺、角色導覽、世界觀與應援企劃內容同步整合。</p>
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
            <Badge>Official theme portal</Badge>
            <p className="eyebrow section-space">CHRONO RADIANCE / SPECIAL SITE / OFFICIAL THEME</p>
            <h1 className="hero-title">
              超時空輝耀姬
              <span>月夜特設站</span>
            </h1>
            <p className="hero-copy">
              以月輪、柔光、直排導覽與漂浮粒子重新編排《超時空輝耀姬》的世界入口，讓這裡像一個正式的企劃官網，也保留粉絲應援企劃的收藏感與參與感。
            </p>
            <div className="button-row">
              <Button onClick={() => onNavigate("characters")}>
                查看角色介紹
                <ArrowRight size={16} />
              </Button>
              <Button variant="outline" onClick={() => onNavigate("support")}>
                進入應援企劃
              </Button>
              <Button variant="outline" onClick={onOpenMenu}>
                打開選單
              </Button>
            </div>

            <div className="hero-metrics">
              <div>
                <strong>4</strong>
                <span>核心主題頁</span>
              </div>
              <div>
                <strong>5</strong>
                <span>主要角色</span>
              </div>
              <div>
                <strong>3</strong>
                <span>應援企劃模組</span>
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
              <h2>把《超時空輝耀姬》整理成兼具官方感與應援感的月夜主題站</h2>
            </div>
            <div className="hero-vertical-nav">
              {["月夜首頁", "角色介紹", "世界觀", "應援企劃"].map((item) => (
                <div key={item} style={verticalMenuStyle}>
                  {item}
                </div>
              ))}
            </div>
            <div className="hero-bottom-pill">
              <span>OFFICIAL SITE</span>
              <p>用特設站式的視覺語言，將角色資料、時空傳說與應援活動收束成同一個世界入口，讓初次造訪與重複收藏都成立。</p>
              <button onClick={() => onNavigate("story")}>
                MORE
                <ChevronRight size={16} />
              </button>
            </div>
          </motion.div>
        </section>

        <section className="container section-block">
          <div className="section-head">
            <div>
              <p className="eyebrow">FEATURED SECTIONS</p>
              <h2>特設亮點</h2>
            </div>
            <Button variant="outline" onClick={() => onNavigate("characters")}>
              查看角色介紹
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

function CharactersPage({ onNavigate }: { onNavigate: (page: PageKey) => void }) {
  return (
    <div className="page page-light">
      <PatternBackground />
      <div className="page-shell">
        <section className="container single-column">
          <Badge>Character archive</Badge>
          <h1 className="page-title">角色介紹</h1>
          <p className="page-copy">
            這一頁以官方特設站的方式介紹主要角色，從代表印象、定位與情緒語氣切入，讓第一次接觸的人也能快速抓到各角色魅力。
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
              <h2>角色只是入口，真正吸引人停留的是背後的月夜世界觀</h2>
              <p>
                當角色形象建立起來後，下一頁會把《超時空輝耀姬》的時空背景、力量來源與月夜傳說整理成更完整的官方設定導覽。
              </p>
              <div className="button-row">
                <Button onClick={() => onNavigate("story")}>前往世界觀</Button>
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

function StoryPage({ onNavigate }: { onNavigate: (page: PageKey) => void }) {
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
            <Badge dark>World setting</Badge>
            <p className="eyebrow eyebrow-dark section-space">MOON CHRONICLE / OFFICIAL LORE / SPECIAL SITE</p>
            <h1 className="hero-title hero-title-dark">
              超時空輝耀姬的
              <span>月夜世界觀</span>
            </h1>
            <p className="hero-copy hero-copy-dark">
              這裡整理的是《超時空輝耀姬》的核心設定：時空裂隙、月夜觀測、輝耀能量與角色之間的關係。整頁保留官方特設站的深色儀式感，也讓設定資訊讀起來更像正式企劃資料。
            </p>
            <div className="button-row">
              <Button dark onClick={() => onNavigate("support")}>
                查看應援企劃
                <ChevronRight size={16} />
              </Button>
              <Button variant="outline" dark onClick={() => onNavigate("home")}>
                回首頁
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, delay: 0.08 }}
            className="portal-panel"
          >
            <div className="soft-card large-card">
              <Badge dark>Chronicle overview</Badge>
              <h2 className="page-title">世界觀總覽</h2>
              <p className="page-copy hero-copy-dark">
                傳說中，當月輪與時空裂隙重疊，輝耀能量會在夜空中顯現，能回應其波動的人便成為「觀測者」。八千代、乃依、彩葉與輝耀姬等角色，皆在這樣的異象中被捲入同一段命運。
              </p>
              <div className="card-grid card-grid-3">
                <article className="soft-card soft-card-compact">
                  <span className="card-index">01</span>
                  <h3>時空裂隙</h3>
                  <p>通往不同時間層的裂縫，既是災厄來源，也是故事中所有異變與相遇的起點。</p>
                </article>
                <article className="soft-card soft-card-compact">
                  <span className="card-index">02</span>
                  <h3>輝耀能量</h3>
                  <p>圍繞月夜出現的核心能量，會強化記憶、情緒與戰鬥意志，也是角色力量來源。</p>
                </article>
                <article className="soft-card soft-card-compact">
                  <span className="card-index">03</span>
                  <h3>月夜觀測</h3>
                  <p>主角群對異變進行記錄與追跡的行動，故事主線圍繞「理解異變」與「守住現世」展開。</p>
                </article>
              </div>
            </div>
          </motion.div>
        </section>
      </div>
    </div>
  );
}

function SupportPage() {
  return (
    <div className="page page-light">
      <PatternBackground />
      <div className="page-shell">
        <section className="container about-grid">
          <div className="soft-card large-card">
            <Badge>Support project</Badge>
            <h1 className="page-title">應援企劃</h1>
            <p className="page-copy">
              這一頁保留粉絲應援企劃的元素：紀念主題、收藏導覽、限定展示與活動預告。整體仍維持官方特設站語言，但讓內容多一點參與感與收藏感。
            </p>
            <div className="stack-list">
              <article className="inner-card">
                <h3>月夜紀念企劃</h3>
                <p>以角色生日、劇情節點與季節主題規劃紀念頁，搭配專屬標語、視覺配色與限定圖像欄位。</p>
              </article>
              <article className="inner-card">
                <h3>收藏展示牆</h3>
                <p>預留插畫、壓克力、徽章、票卡與設定視覺的展示區，讓網站同時具備圖輯收藏與主題整理功能。</p>
              </article>
              <article className="inner-card">
                <h3>特典與活動情報</h3>
                <p>可持續更新應援活動、線上企劃、展覽參戰紀錄與主題周邊預告，保留粉絲反覆回訪的理由。</p>
              </article>
            </div>
          </div>

          <div className="about-side">
            <article className="soft-card">
              <div className="icon-line">
                <GraduationCap size={18} />
                <span>Official Feature</span>
              </div>
              <h2>用官方頁面包住應援情緒</h2>
              <p>
                這一版不是單純粉絲頁，而是把應援企劃收進官方特設站框架裡：視覺先建立世界觀，企劃內容再延伸角色魅力與收藏動機。
              </p>
            </article>
            <article className="contact-card">
              <div className="icon-line icon-line-light">
                <Mail size={18} />
                <span>Project notes</span>
              </div>
              <h2>推薦後續延伸</h2>
              <p>如果之後想再擴充，可以加入角色專屬子頁、畫廊燈箱、主題 BGM、更新日誌與活動倒數，讓整站更像正式的長期企劃網站。</p>
              <a href="#characters" className="contact-link">
                前往角色介紹
                <ExternalLink size={16} />
              </a>
              <a href="#story" className="contact-link">
                前往世界觀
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
              <p>LOADING CHRONO RADIANCE</p>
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
          {activePage === "characters" ? <CharactersPage onNavigate={setActivePage} /> : null}
          {activePage === "story" ? <StoryPage onNavigate={setActivePage} /> : null}
          {activePage === "support" ? <SupportPage /> : null}
        </motion.div>
      </AnimatePresence>

      <div className={activePage === "support" || activePage === "story" ? "page-indicator page-indicator-dark" : "page-indicator"}>
        CURRENT PAGE · {activeLabel}
      </div>
    </div>
  );
}
