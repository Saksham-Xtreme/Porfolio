import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useDragControls, useReducedMotion } from "framer-motion";
import Typewriter from "typewriter-effect";
import { APP_ITEMS, PROJECTS } from "../data/portfolio";
import { useWindowManager } from "../hooks/useWindowManager";
import { AppIcon } from "./AppIcon";
import { Glass } from "./Glass";
import { Globe } from "./Globe";
import { About, Projects as ProjectWindow, Skills, Contact, Resume, Terminal } from "./WindowContents";
import "../styles/desktop.css";

const appTitles = { about: "About Me", projects: "Projects", skills: "Skills", contact: "Contact", resume: "Resume", terminal: "Terminal" };
const menuNames = ["Finder", "File", "Edit", "View", "Go", "Window"];
const WINDOW_CONTENT = { about: About, projects: ProjectWindow, skills: Skills, contact: Contact, resume: Resume, terminal: Terminal };

function Landscape({ still }) {
  return <div className={`landscape ${still ? "landscape--still" : ""}`} aria-hidden="true"><div className="landscape__glow"/><svg className="landscape__scene" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sky" x2="0" y2="1"><stop stopColor="#FEFAE0"/><stop offset="1" stopColor="#FAEDCD"/></linearGradient><linearGradient id="hill" x2="0" y2="1"><stop stopColor="#CCD5AE"/><stop offset="1" stopColor="#A6B17D"/></linearGradient></defs><rect width="1600" height="1000" fill="url(#sky)"/><circle cx="1230" cy="210" r="114" fill="#D4A373" opacity=".38"/><path className="hill hill--far" d="M0 520C190 410 340 470 540 390S890 450 1080 360s330 20 520-100v740H0Z" fill="#E9EDC9"/><path className="hill hill--mid" d="M0 625C210 480 380 570 580 490s310 140 520 70 300-170 500-90v530H0Z" fill="url(#hill)"/><path className="hill hill--near" d="M0 750c220-170 400-65 610-100s330 120 530 52 300-82 460 4v294H0Z" fill="#56633F" opacity=".88"/><path d="M0 860c230-112 450-14 640-80s340 60 520 25 280-17 440 30v205H0Z" fill="#D4A373" opacity=".46"/></svg><div className="landscape__grain"/></div>;
}

function MenuClock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 30000); return () => clearInterval(id); }, []);
  return <time className="menu-clock">{now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}<span>{now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</span></time>;
}

function originOf(element) {
  const rect = element.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

function dockOrigin(id) {
  const button = document.getElementById(`dock-${id}`);
  return button ? originOf(button) : undefined;
}

function DesktopIcon({ item, open }) {
  return <button className="desktop-icon" onClick={(event) => open(item.id, originOf(event.currentTarget))} type="button"><span className={`desktop-icon__tile desktop-icon__tile--${item.icon}`}><AppIcon name={item.icon} size={28}/></span><span className="desktop-icon__label">{item.label}</span></button>;
}

function AppWindow({ id, state, content, selectedSkill, selectedProjectId, onClose, onMinimize, onFocus, onPosition }) {
  const controls = useDragControls();
  const resizeStart = useRef(null);
  const [maximized, setMaximized] = useState(false);
  const [size, setSize] = useState({ width: 700, height: 620 });
  const [mobile, setMobile] = useState(() => window.matchMedia("(max-width: 760px)").matches);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 760px)");
    const update = (event) => setMobile(event.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const reduced = useReducedMotion();
  const origin = state.origin ?? { x: state.pos.x + 48, y: state.pos.y + 20 };
  const exitMotion = (latest) => {
    if (reduced) return { opacity: 0 };
    const destination = latest?.[id]?.origin ?? origin;
    const width = mobile ? window.innerWidth : Math.min(size.width, window.innerWidth - 150);
    const height = mobile ? window.innerHeight : Math.min(size.height, window.innerHeight - 164);
    return { opacity: 0, scale: .22, x: destination.x - state.pos.x - width / 2, y: destination.y - state.pos.y - height / 2 };
  };
  const initial = reduced ? { opacity: 0 } : exitMotion({ [id]: { origin } });
  const Component = content;
  const resizeDown = (event) => { if (mobile || maximized) return; event.stopPropagation(); event.currentTarget.setPointerCapture(event.pointerId); resizeStart.current = { x: event.clientX, y: event.clientY, ...size }; };
  const resizeMove = (event) => { if (!resizeStart.current) return; setSize({ width: Math.max(420, resizeStart.current.width + event.clientX - resizeStart.current.x), height: Math.max(300, resizeStart.current.height + event.clientY - resizeStart.current.y) }); };
  const resizeUp = () => { resizeStart.current = null; };
  return <Glass as={motion.div} strength="window" className={`app-window ${maximized ? "app-window--maximized" : ""}`} drag={!maximized && !mobile} dragListener={false} dragControls={controls} dragMomentum={false} dragElastic={0} initial={initial} animate={{ opacity: 1, scale: 1, x: 0, y: 0 }} exit={exitMotion} transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 30 }} onPointerDown={() => onFocus(id)} onDragEnd={(_, info) => onPosition(id, { x: Math.round(state.pos.x + info.offset.x), y: Math.round(state.pos.y + info.offset.y) })} style={{ left: state.pos.x, top: state.pos.y, zIndex: state.z, "--window-width": `${size.width}px`, "--window-height": `${size.height}px` }} role="dialog" aria-label={`${appTitles[id]} window`}>
    <header className="window-titlebar" onDoubleClick={() => setMaximized((value) => !value)} onPointerDown={(event) => { if (event.target.closest("button")) return; controls.start(event); }}><div className="traffic-lights"><button className="traffic traffic--close" type="button" onClick={() => onClose(id)} aria-label={`Close ${appTitles[id]}`}><AppIcon name="close" size={9}/></button><button className="traffic traffic--minimize" type="button" onClick={() => onMinimize(id, dockOrigin(id))} aria-label={`Minimize ${appTitles[id]}`}><AppIcon name="minimize" size={9}/></button><button className="traffic traffic--zoom" type="button" onClick={() => setMaximized((value) => !value)} aria-label={maximized ? "Restore window" : "Zoom window"}><AppIcon name="maximize" size={8}/></button></div><span className="window-title"><AppIcon name={APP_ITEMS.find((item) => item.id === id)?.icon} size={15}/>{appTitles[id]}</span><span className="window-titlebar__spacer"/></header><div className={`window-content window-content--${id}`}><Component key={id === "projects" ? selectedProjectId : id} selectedSkill={selectedSkill} selectedProjectId={selectedProjectId}/></div><span className="window-resize" onPointerDown={resizeDown} onPointerMove={resizeMove} onPointerUp={resizeUp} onPointerCancel={resizeUp} role="separator" aria-label="Resize window" tabIndex={mobile ? -1 : 0}/></Glass>;
}

function Spotlight({ open, close, openWindow, openProject }) {
  const [query, setQuery] = useState("");
  const input = useRef(null);
  const reduced = useReducedMotion();
  useEffect(() => { if (open) requestAnimationFrame(() => input.current?.focus()); }, [open]);
  const items = useMemo(() => [...APP_ITEMS.map((app) => ({ label: appTitles[app.id], detail: "Application", action: () => openWindow(app.id) })), ...PROJECTS.map((project) => ({ label: project.title, detail: "Project · open in Finder", action: () => openProject(project.id) })), { label: "GitHub", detail: "github.com/Saksham-Xtreme", action: () => window.open("https://github.com/Saksham-Xtreme", "_blank", "noopener,noreferrer") }, { label: "LinkedIn", detail: "linkedin.com/in/saksham-tripathi-7b25b0330", action: () => window.open("https://linkedin.com/in/saksham-tripathi-7b25b0330", "_blank", "noopener,noreferrer") }, { label: "LeetCode", detail: "leetcode.com/u/sakshamtechie", action: () => window.open("https://leetcode.com/u/sakshamtechie/", "_blank", "noopener,noreferrer") }].filter((item) => `${item.label} ${item.detail}`.toLowerCase().includes(query.toLowerCase())).slice(0, 8), [query, openWindow, openProject]);
  return <AnimatePresence>{open && <motion.div className="spotlight-backdrop" initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduced ? 0 : .18 }} onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}><Glass strength="window" className="spotlight" role="dialog" aria-label="Spotlight search"><label className="spotlight-search"><AppIcon name="search" size={21}/><input ref={input} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search apps, projects, and links" onKeyDown={(event) => { if (event.key === "Escape") close(); if (event.key === "Enter" && items[0]) { items[0].action(); close(); } }}/><kbd>ESC</kbd></label><div className="spotlight-results">{items.map((item) => <button key={`${item.detail}-${item.label}`} onClick={() => { item.action(); close(); }} type="button"><span>{item.label}</span><small>{item.detail}</small></button>)}{!items.length && <p>No results</p>}</div></Glass></motion.div>}</AnimatePresence>;
}

function MenuPopover({ name, close, openWindow, closeTop, minimizeAll, motionEnabled, toggleMotion }) {
  const entries = {
    Finder: [{ label: "About This Portfolio", run: () => openWindow("about") }, { label: "Open Projects", run: () => openWindow("projects") }],
    File: [...APP_ITEMS.map((item) => ({ label: `New ${appTitles[item.id]} Window`, run: () => openWindow(item.id) })), { label: "Close Front Window", run: closeTop }],
    Edit: [{ label: "Copy Email Address", run: () => navigator.clipboard?.writeText("shivbhau2108@gmail.com") }],
    View: [{ label: `${motionEnabled ? "Pause" : "Resume"} Wallpaper Motion`, run: toggleMotion }],
    Go: [{ label: "About Me", run: () => openWindow("about") }, { label: "Projects", run: () => openWindow("projects") }, { label: "Skills", run: () => openWindow("skills") }, { label: "Contact", run: () => openWindow("contact") }],
    Window: [{ label: "Minimize All Windows", run: minimizeAll }, { label: "Close Front Window", run: closeTop }],
  }[name] ?? [];
  return <Glass strength="chip" className="menu-popover">{entries.map((entry) => <button key={entry.label} type="button" onClick={() => { entry.run(); close(); }}>{entry.label}</button>)}</Glass>;
}

export default function Desktop() {
  const manager = useWindowManager();
  const { closeTop } = manager;
  const [menu, setMenu] = useState("");
  const [spotlight, setSpotlight] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState(PROJECTS[0].id);
  const [motionEnabled, setMotionEnabled] = useState(true);
  const stage = useRef(null);
  const reduced = useReducedMotion();
  const focused = Object.values(manager.windows).filter((item) => item.open && !item.minimized).sort((a, b) => b.z - a.z)[0];
  const focusedName = focused ? appTitles[focused.id] : "Finder";

  useEffect(() => {
    const keydown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setSpotlight(true); }
      if (event.key === "Escape") {
        if (spotlight) setSpotlight(false);
        else if (menu) setMenu("");
        else closeTop();
      }
    };
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [closeTop, menu, spotlight]);

  const launch = (id, origin) => manager.openWindow(id, origin);
  const launchProject = (id) => { setSelectedProjectId(id); manager.openWindow("projects"); };
  const magnifyDock = (event) => {
    const dock = event.currentTarget;
    dock.querySelectorAll(".dock-item").forEach((item) => {
      const bounds = item.getBoundingClientRect();
      const distance = Math.abs(event.clientX - (bounds.left + bounds.width / 2));
      item.style.setProperty("--dock-scale", String(1 + .42 * Math.exp(-distance * distance / (2 * 62 * 62))));
    });
  };
  const resetDock = (event) => event.currentTarget.querySelectorAll(".dock-item").forEach((item) => item.style.setProperty("--dock-scale", "1"));
  const dockAction = (event, id) => {
    const origin = originOf(event.currentTarget);
    const win = manager.windows[id];
    if (win?.open && !win.minimized) manager.focusWindow(id);
    else if (win?.open) manager.restoreWindow(id, origin);
    else manager.openWindow(id, origin);
  };
  const skillAction = (skill) => { setSelectedSkill(skill); manager.openWindow("skills"); };

  return <main ref={stage} className="desktop-stage"><svg className="glass-filters" aria-hidden="true"><filter id="glass-refraction" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="2" seed="8" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="3" xChannelSelector="R" yChannelSelector="G"/></filter></svg><Landscape still={reduced || !motionEnabled}/><div className="desktop-vignette" aria-hidden="true"/>
    <Glass strength="bar" className="menu-bar"><div className="menu-bar__left"><button className="apple-button" type="button" aria-label="Open About Me" onClick={() => manager.openWindow("about")}><span className="apple-mark">S</span></button><strong className="focused-app">{focusedName}</strong>{menuNames.map((name) => <div className="menu-wrap" key={name}><button className={`menu-trigger ${menu === name ? "is-active" : ""}`} type="button" onClick={() => setMenu(menu === name ? "" : name)} aria-expanded={menu === name}>{name}</button>{menu === name && <MenuPopover name={name} close={() => setMenu("")} openWindow={launch} closeTop={manager.closeTop} minimizeAll={manager.minimizeAll} motionEnabled={motionEnabled} toggleMotion={() => setMotionEnabled((value) => !value)}/>}</div>)}</div><div className="menu-bar__right"><button className="spotlight-trigger" type="button" onClick={() => setSpotlight(true)} aria-label="Open Spotlight"><AppIcon name="search" size={15}/><kbd>⌘ K</kbd></button><MenuClock/></div></Glass>

    <section className="desktop-profile" aria-label="Profile"><div className="profile-stack"><Globe onSkill={skillAction}/><Glass strength="window" interactive className="profile-copy profile-glass"><div className="profile-avatar"><img src="/profile.jpg" alt="Saksham Tripathi"/></div><p className="profile-eyebrow">Full Stack Developer · MERN Stack</p><h1>Saksham Tripathi</h1><div className="profile-typewriter">{reduced ? <>Building secure, scalable full-stack applications.<br/>Specialized in React, Node.js, MongoDB, and backend architecture.<br/>Focused on production-grade engineering and security.<br/>Solved 170+ LeetCode problems • Rating 1707.<br/>From New Delhi, India</> : <Typewriter options={{ delay: 24, cursor: "▍", loop: false }} onInit={(typewriter) => typewriter.typeString("Building secure, scalable full-stack applications.").pauseFor(200).typeString("<br/>Specialized in React, Node.js, MongoDB, and backend architecture.").pauseFor(200).typeString("<br/>Focused on production-grade engineering and security.").pauseFor(200).typeString("<br/>Solved 170+ LeetCode problems • Rating 1707.").pauseFor(200).typeString("<br/>From New Delhi, India").start()}/>}</div><div className="profile-links"><a href="https://github.com/Saksham-Xtreme" target="_blank" rel="noreferrer"><AppIcon name="github" size={16}/>GitHub</a><a href="https://linkedin.com/in/saksham-tripathi-7b25b0330" target="_blank" rel="noreferrer"><AppIcon name="link" size={16}/>LinkedIn</a></div></Glass></div></section>

    <div className="desktop-icons">{APP_ITEMS.map((item) => <DesktopIcon key={item.id} item={item} open={launch}/>)}</div>
    <AnimatePresence custom={manager.windows}>{Object.values(manager.windows).map((win) => win?.open && !win.minimized && WINDOW_CONTENT[win.id] && <AppWindow key={win.id} id={win.id} state={win} content={WINDOW_CONTENT[win.id]} selectedSkill={selectedSkill} selectedProjectId={selectedProjectId} onClose={manager.closeWindow} onMinimize={manager.minimizeWindow} onFocus={manager.focusWindow} onPosition={manager.savePosition}/>)}</AnimatePresence>
    <Glass strength="bar" className="dock" role="toolbar" aria-label="Dock" onPointerLeave={resetDock} onPointerMove={magnifyDock}>{APP_ITEMS.map((item) => { const win = manager.windows[item.id]; const active = win?.open && !win.minimized; return <button id={`dock-${item.id}`} key={item.id} className={`dock-item ${active ? "is-open" : ""}`} type="button" title={appTitles[item.id]} aria-label={appTitles[item.id]} onClick={(event) => dockAction(event, item.id)} style={{ "--dock-scale": 1 }}><span className={`dock-item__tile dock-item__tile--${item.icon}`}><AppIcon name={item.icon} size={25}/></span>{active && <i/>}</button>; })}</Glass>
    <Spotlight key={spotlight ? "open" : "closed"} open={spotlight} close={() => setSpotlight(false)} openWindow={launch} openProject={launchProject}/>
    <div className="desktop-hint">Click a desktop icon or use <kbd>⌘ K</kbd> to explore</div>
  </main>;
}
