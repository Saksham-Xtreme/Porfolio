import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useDragControls, useMotionValue, useReducedMotion } from "framer-motion";
import Typewriter from "typewriter-effect";
import { APP_ITEMS, PROJECTS } from "../data/portfolio";
import { useWindowManager } from "../hooks/useWindowManager";
import { AppIcon } from "./AppIcon";
import { Glass } from "./Glass";
import { Globe } from "./Globe";
import { About, Projects, Skills, Contact, Resume, Terminal } from "./WindowContents";
import "../styles/desktop.css";

// Edge refraction only in Chromium
if (navigator.userAgentData) document.documentElement.classList.add("refraction");

const TITLES = { about: "About Me", projects: "Projects", skills: "Skills", contact: "Contact", resume: "Resume", terminal: "Terminal" };
const CONTENT = { about: About, projects: Projects, skills: Skills, contact: Contact, resume: Resume, terminal: Terminal };
const MENUS = ["Finder", "File", "Edit", "View", "Go", "Window"];
const PHONE = "(max-width: 760px), (orientation: landscape) and (max-height: 500px)";
const LINKS = [
  ["GitHub", "https://github.com/Saksham-Xtreme"],
  ["LinkedIn", "https://linkedin.com/in/saksham-tripathi-7b25b0330"],
  ["LeetCode", "https://leetcode.com/u/sakshamtechie/"],
];
const INTRO = [
  "Building secure, scalable full-stack applications.",
  "Specialized in React, Node.js, MongoDB, and backend architecture.",
  "Focused on production-grade engineering and security.",
  "Solved 170+ LeetCode problems • Rating 1707.",
  "From New Delhi, India",
];
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const originOf = (el) => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};

function useMedia(query) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatch(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return match;
}

function Landscape({ still }) {
  return (
    <div className={`landscape ${still ? "landscape--still" : ""}`} aria-hidden="true">
      <div className="landscape__glow" />
      <svg className="landscape__scene" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
        <rect width="1600" height="1000" fill="#FAEDCD" />
        <circle cx="1230" cy="210" r="114" fill="#D4A373" opacity=".45" />
        <path className="hill hill--far" d="M0 520C190 410 340 470 540 390S890 450 1080 360s330 20 520-100v740H0Z" fill="#E9EDC9" />
        <path className="hill hill--mid" d="M0 625C210 480 380 570 580 490s310 140 520 70 300-170 500-90v530H0Z" fill="#B4C08C" />
        <path className="hill hill--near" d="M0 750c220-170 400-65 610-100s330 120 530 52 300-82 460 4v294H0Z" fill="#56633F" />
        <path d="M0 860c230-112 450-14 640-80s340 60 520 25 280-17 440 30v205H0Z" fill="#D4A373" opacity=".55" />
      </svg>
      <div className="landscape__grain" />
    </div>
  );
}

function MenuClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(id);
  }, []);
  return (
    <time className="menu-clock">
      {now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
      <span>{now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</span>
    </time>
  );
}

function AppWindow({ id, state, focused, selectedSkill, selectedProjectId, onClose, onMinimize, onFocus, onPosition }) {
  const controls = useDragControls();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const resize = useRef(null);
  const [maximized, setMaximized] = useState(false);
  const [size, setSize] = useState({ width: 700, height: 620 });
  const mobile = useMedia(PHONE);
  const reduced = useReducedMotion();
  const Component = CONTENT[id];

  const away = (windows) => {
    if (reduced) return { opacity: 0 };
    if (mobile) return { opacity: 0, y: 80 };
    const to = windows?.[id]?.origin ?? state.origin;
    if (!to) return { opacity: 0, scale: 0.9 };
    return {
      opacity: 0, scale: 0.2,
      x: to.x - state.pos.x - Math.min(size.width, window.innerWidth - 150) / 2,
      y: to.y - state.pos.y - Math.min(size.height, window.innerHeight - 164) / 2,
    };
  };

  // Move the offset into left/top so it is not applied twice
  const dragEnd = () => {
    const next = {
      x: Math.round(clamp(state.pos.x + x.get(), 0, window.innerWidth - 160)),
      y: Math.round(clamp(state.pos.y + y.get(), 56, window.innerHeight - 120)),
    };
    x.set(0);
    y.set(0);
    onPosition(id, next);
  };

  const resizeTo = (width, height) => setSize({ width: Math.max(420, width), height: Math.max(300, height) });

  return (
    <Glass
      as={motion.div}
      strength="window"
      className={`app-window ${maximized ? "app-window--maximized" : ""} ${focused ? "" : "app-window--background"}`}
      drag={!maximized && !mobile}
      dragListener={false}
      dragControls={controls}
      dragMomentum={false}
      dragElastic={0}
      variants={{ away, shown: { opacity: 1, scale: 1, x: 0, y: 0 } }}
      initial="away"
      animate="shown"
      exit="away"
      transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 30 }}
      onPointerDown={() => onFocus(id)}
      onDragEnd={dragEnd}
      style={{ x, y, left: state.pos.x, top: state.pos.y, zIndex: state.z, "--window-width": `${size.width}px`, "--window-height": `${size.height}px` }}
      role="dialog"
      aria-label={`${TITLES[id]} window`}
    >
      <header
        className="window-titlebar"
        onDoubleClick={() => !mobile && setMaximized((v) => !v)}
        onPointerDown={(e) => { if (!mobile && !maximized && !e.target.closest("button")) controls.start(e); }}
      >
        <div className="traffic-lights">
          <button className="traffic traffic--close" type="button" onClick={() => onClose(id)} aria-label={`Close ${TITLES[id]}`}><AppIcon name="close" size={9} /></button>
          <button className="traffic traffic--minimize" type="button" aria-label={`Minimize ${TITLES[id]}`} onClick={() => { const dock = document.getElementById(`dock-${id}`); onMinimize(id, dock ? originOf(dock) : undefined); }}><AppIcon name="minimize" size={9} /></button>
          <button className="traffic traffic--zoom" type="button" onClick={() => setMaximized((v) => !v)} aria-label={maximized ? "Restore window" : "Zoom window"}><AppIcon name="maximize" size={8} /></button>
        </div>
        <span className="window-title"><AppIcon name={APP_ITEMS.find((a) => a.id === id)?.icon} size={15} />{TITLES[id]}</span>
        <span className="window-titlebar__spacer" />
      </header>
      <div className={`window-content window-content--${id}`}>
        <Component key={id === "projects" ? selectedProjectId : id} selectedSkill={selectedSkill} selectedProjectId={selectedProjectId} />
      </div>
      {!mobile && !maximized && (
        <span
          className="window-resize"
          role="separator"
          aria-label="Resize window with drag or arrow keys"
          tabIndex={0}
          onPointerDown={(e) => { e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId); resize.current = { x: e.clientX, y: e.clientY, ...size }; }}
          onPointerMove={(e) => { const s = resize.current; if (s) resizeTo(s.width + e.clientX - s.x, s.height + e.clientY - s.y); }}
          onPointerUp={() => { resize.current = null; }}
          onPointerCancel={() => { resize.current = null; }}
          onKeyDown={(e) => {
            const step = { ArrowRight: [24, 0], ArrowLeft: [-24, 0], ArrowDown: [0, 24], ArrowUp: [0, -24] }[e.key];
            if (step) { e.preventDefault(); resizeTo(size.width + step[0], size.height + step[1]); }
          }}
        />
      )}
    </Glass>
  );
}

function Spotlight({ close, openWindow, openProject }) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();
  const items = [
    ...APP_ITEMS.map((a) => ({ label: TITLES[a.id], detail: "Application", run: () => openWindow(a.id) })),
    ...PROJECTS.map((p) => ({ label: p.title, detail: "Project", run: () => openProject(p.id) })),
    ...LINKS.map(([label, url]) => ({ label, detail: "Link", run: () => window.open(url, "_blank", "noopener,noreferrer") })),
  ].filter((i) => `${i.label} ${i.detail}`.toLowerCase().includes(query.toLowerCase())).slice(0, 8);
  const choose = (item) => { if (item) { item.run(); close(); } };
  const keys = (e) => {
    if (e.key === "Enter") choose(items[index]);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setIndex((i) => (i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % (items.length || 1));
    }
  };

  return (
    <motion.div className="spotlight-backdrop" initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <Glass strength="window" className="spotlight" role="dialog" aria-label="Spotlight search">
        <label className="spotlight-search">
          <AppIcon name="search" size={21} />
          <input autoFocus value={query} onChange={(e) => { setQuery(e.target.value); setIndex(0); }} onKeyDown={keys} placeholder="Search apps, projects, and links" />
          <kbd>ESC</kbd>
        </label>
        <div className="spotlight-results">
          {items.map((item, i) => (
            <button key={`${item.detail}-${item.label}`} type="button" className={i === index ? "is-selected" : ""} onClick={() => choose(item)}>
              <span>{item.label}</span><small>{item.detail}</small>
            </button>
          ))}
          {!items.length && <p>No results. Try a project or app name.</p>}
        </div>
      </Glass>
    </motion.div>
  );
}

export default function Desktop() {
  const manager = useWindowManager();
  const { closeTop } = manager;
  const [menu, setMenu] = useState("");
  const [spotlight, setSpotlight] = useState(false);
  const [skill, setSkill] = useState("");
  const [projectId, setProjectId] = useState(PROJECTS[0].id);
  const [moving, setMoving] = useState(true);
  const reduced = useReducedMotion();
  const top = Object.values(manager.windows).filter((w) => w.open && !w.minimized).sort((a, b) => b.z - a.z)[0];

  useEffect(() => {
    const keydown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setMenu(""); setSpotlight(true); }
      if (e.key !== "Escape") return;
      if (spotlight) setSpotlight(false);
      else if (menu) setMenu("");
      else closeTop();
    };
    const outside = (e) => { if (!e.target.closest(".menu-wrap")) setMenu(""); };
    window.addEventListener("keydown", keydown);
    window.addEventListener("pointerdown", outside);
    return () => { window.removeEventListener("keydown", keydown); window.removeEventListener("pointerdown", outside); };
  }, [closeTop, menu, spotlight]);

  const open = (id, origin) => manager.openWindow(id, origin);
  const openProject = (id) => { setProjectId(id); open("projects"); };
  const openApp = (id) => [`Open ${TITLES[id]}`, () => open(id)];
  const closeFront = ["Close Front Window", closeTop];
  const menus = {
    Finder: [["About This Portfolio", () => open("about")], openApp("projects")],
    File: [...APP_ITEMS.map((a) => openApp(a.id)), closeFront],
    Edit: [["Copy Email Address", () => navigator.clipboard?.writeText("shivbhau2108@gmail.com")]],
    View: [[`${moving ? "Pause" : "Resume"} Wallpaper Motion`, () => setMoving((v) => !v)]],
    Go: ["about", "projects", "skills", "contact"].map(openApp),
    Window: [["Minimize All Windows", manager.minimizeAll], closeFront],
  };

  const magnify = (e) => {
    if (e.pointerType !== "mouse" || reduced) return;
    e.currentTarget.querySelectorAll(".dock-item").forEach((el) => {
      const d = e.clientX - originOf(el).x;
      el.style.setProperty("--dock-scale", String(1 + 0.42 * Math.exp(-(d * d) / 7688)));
    });
  };
  const rest = (e) => e.currentTarget.querySelectorAll(".dock-item").forEach((el) => el.style.setProperty("--dock-scale", "1"));

  // Like macOS: clicking the front app's icon minimizes it
  const dockClick = (e, id) => {
    const origin = originOf(e.currentTarget);
    const win = manager.windows[id];
    if (!win?.open) open(id, origin);
    else if (win.minimized) manager.restoreWindow(id, origin);
    else if (top?.id === id) manager.minimizeWindow(id, origin);
    else manager.focusWindow(id);
  };

  return (
    <main className="desktop-stage">
      <svg className="glass-filters" aria-hidden="true">
        <filter id="glass-refraction" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="2" seed="8" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="14" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <Landscape still={reduced || !moving} />
      <div className="desktop-vignette" aria-hidden="true" />

      <Glass strength="bar" className="menu-bar">
        <div className="menu-bar__left">
          <button className="apple-button" type="button" aria-label="Open About Me" onClick={() => open("about")}><span className="apple-mark">S</span></button>
          <strong className="focused-app">{top ? TITLES[top.id] : "Finder"}</strong>
          {MENUS.map((name) => (
            <div className="menu-wrap" key={name}>
              <button className={`menu-trigger ${menu === name ? "is-active" : ""}`} type="button" aria-expanded={menu === name} onClick={() => setMenu(menu === name ? "" : name)}>{name}</button>
              {menu === name && (
                <Glass strength="chip" className="menu-popover">
                  {menus[name].map(([label, run]) => <button key={label} type="button" onClick={() => { run(); setMenu(""); }}>{label}</button>)}
                </Glass>
              )}
            </div>
          ))}
        </div>
        <div className="menu-bar__right">
          <button className="spotlight-trigger" type="button" onClick={() => setSpotlight(true)} aria-label="Open Spotlight"><AppIcon name="search" size={15} /><kbd>⌘ K</kbd></button>
          <MenuClock />
        </div>
      </Glass>

      <section className="desktop-profile" aria-label="Profile">
        <div className="profile-stack">
          <Globe onSkill={(name) => { setSkill(name); open("skills"); }} />
          <Glass strength="window" interactive className="profile-copy profile-glass">
            <div className="profile-avatar"><img src="/profile.jpg" alt="Saksham Tripathi" /></div>
            <p className="profile-eyebrow">Full Stack Developer · MERN Stack</p>
            <h1>Saksham Tripathi</h1>
            <div className="profile-typewriter">
              {reduced ? INTRO.map((line) => <div key={line}>{line}</div>) : (
                <Typewriter
                  options={{ delay: 24, cursor: "▍" }}
                  onInit={(t) => { INTRO.forEach((line, i) => t.typeString(`${i ? "<br/>" : ""}${line}`).pauseFor(200)); t.start(); }}
                />
              )}
            </div>
            <div className="profile-links">
              {LINKS.slice(0, 2).map(([label, url]) => <a key={label} href={url} target="_blank" rel="noreferrer"><AppIcon name={label === "GitHub" ? "github" : "link"} size={16} />{label}</a>)}
            </div>
          </Glass>
        </div>
      </section>

      <div className="desktop-icons">
        {APP_ITEMS.map((a) => (
          <button key={a.id} className="desktop-icon" type="button" onClick={(e) => open(a.id, originOf(e.currentTarget))}>
            <span className={`desktop-icon__tile desktop-icon__tile--${a.icon}`}><AppIcon name={a.icon} size={28} /></span>
            <span className="desktop-icon__label">{a.label}</span>
          </button>
        ))}
      </div>

      <AnimatePresence custom={manager.windows}>
        {Object.values(manager.windows).filter((w) => w?.open && !w.minimized && CONTENT[w.id]).map((w) => (
          <AppWindow key={w.id} id={w.id} state={w} focused={top?.id === w.id} selectedSkill={skill} selectedProjectId={projectId} onClose={manager.closeWindow} onMinimize={manager.minimizeWindow} onFocus={manager.focusWindow} onPosition={manager.savePosition} />
        ))}
      </AnimatePresence>

      <Glass strength="bar" className="dock" role="toolbar" aria-label="Dock" onPointerMove={magnify} onPointerLeave={rest}>
        {APP_ITEMS.map((a) => {
          const win = manager.windows[a.id];
          return (
            <button id={`dock-${a.id}`} key={a.id} className="dock-item" type="button" title={TITLES[a.id]} aria-label={TITLES[a.id]} onClick={(e) => dockClick(e, a.id)}>
              <span className={`dock-item__tile dock-item__tile--${a.icon}`}><AppIcon name={a.icon} size={25} /></span>
              {win?.open && <i />}
            </button>
          );
        })}
      </Glass>

      <AnimatePresence>
        {spotlight && <Spotlight close={() => setSpotlight(false)} openWindow={open} openProject={openProject} />}
      </AnimatePresence>
      <div className="desktop-hint">Click a desktop icon or use <kbd>⌘ K</kbd> to explore</div>
    </main>
  );
}