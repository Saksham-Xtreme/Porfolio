import { useRef, useState } from "react";
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "framer-motion";
import { PROJECTS, SKILLS, SKILL_GROUPS, TERMINAL_RESPONSES } from "../data/portfolio";
import { AppIcon } from "./AppIcon";
import { StatefulSendButton } from "./StatefulSendButton";

const timeline = [
  { year: "2026", event: "Focused on MERN stack development, and PUBLIC THREAD full-stack applications" },
  { year: "2025", event: "Built JaanRaksha " },
  { year: "2025", event: "Learned programming fundamentals and Data Structures" },
  { year: "2024", event: "Started B.Tech in Computer Science and Engineering at NIET" },
];
const aliases = { "CSS / Tailwind CSS": ["CSS", "Tailwind"], Javascript: ["JavaScript"], "REST API Design": ["REST API"] };

export function About() {
  return <div className="window-pane about-pane">
    <header className="about-heading"><img src="/profile.jpg" alt="Saksham Tripathi"/><div><h2>Saksham Tripathi</h2><p>Full Stack Developer • MERN Stack</p><span>India · Open for Internships and Opportunities</span></div></header>
    <p className="about-copy">I am a Full Stack Developer specializing in the MERN stack, from New Delhi, India. Currently pursuing a B.Tech in Computer Science and Engineering with a focus on Security. I build scalable and secure web applications using React, Node.js, Express, and MongoDB.<br/><br/>I have built real-world applications including an Emergency Response System and a full-stack chat platform using Node.js, Express, and MongoDB.<br/><br/>I am actively strengthening my problem-solving skills through Data Structures and Algorithms and regularly practice competitive programming on LeetCode.</p>
    <section className="about-section"><h3>Competitive Programming</h3><div className="soft-card"><strong>LeetCode Profile</strong><p>Problems Solved: 170+<br/>Contest Rating: 1707<br/>Global Rank: Top 12.69%<br/>Primary Language: C++<br/>Core Areas: Arrays, Hash Tables, Dynamic Programming, Binary Search</p><a className="text-link" href="https://leetcode.com/u/sakshamtechie/" target="_blank" rel="noreferrer">View Full LeetCode Profile →</a></div></section>
    <section className="about-section"><h3>Timeline</h3><ol className="timeline">{timeline.map((item, index) => <li key={`${item.year}-${index}`}><time>{item.year}</time><p>{item.event}</p></li>)}</ol></section>
  </div>;
}

export function Projects({ selectedProjectId }) {
  const [selected, setSelected] = useState(() => PROJECTS.find((project) => project.id === selectedProjectId) ?? PROJECTS[0]);
  return <div className="finder-layout"><aside className="finder-list" aria-label="Projects">{PROJECTS.map((project) => <button type="button" key={project.id} className={`finder-row ${selected.id === project.id ? "is-selected" : ""}`} onClick={() => setSelected(project)}><AppIcon name="finder" size={18}/><span>{project.title.split(" – ")[0].split(" - ")[0]}</span></button>)}</aside><article className="finder-detail"><div className="finder-detail__icon"><AppIcon name="finder" size={28}/></div><h2>{selected.title}</h2><p>{selected.desc}</p><div className="tag-list">{selected.tags.map((tag) => <span className="glass glass--chip skill-chip" key={tag}>{tag}</span>)}</div><div className="finder-links"><a href={selected.github} target="_blank" rel="noreferrer"><AppIcon name="github" size={16}/> GitHub</a><a href={selected.demo} target="_blank" rel="noreferrer"><AppIcon name="link" size={16}/> Open demo</a></div></article></div>;
}

export function Skills({ selectedSkill }) {
  return <div className="window-pane skills-pane">{Object.entries(SKILL_GROUPS).map(([category, names]) => <section className="skills-group" key={category}><h3>{category}</h3><div className="tag-list">{names.map((name) => {
    const terms = aliases[name] ?? [name];
    const related = PROJECTS.filter((project) => project.tags.some((tag) => terms.some((term) => tag.toLowerCase().includes(term.toLowerCase()))));
    const active = selectedSkill && terms.some((term) => term.toLowerCase() === selectedSkill.toLowerCase());
    return <div key={name} className={`skill-project ${active ? "is-highlighted" : ""}`}><span className="glass glass--chip skill-chip">{name}</span><span className="skill-project__uses">{related.length ? related.map((p) => p.title.split(" – ")[0].split(" - ")[0]).join(" · ") : "No listed project"}</span></div>;
  })}</div></section>)}</div>;
}

export function Contact() {
  const reduced = useReducedMotion();
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const handleSubmit = async (event) => {
    event.preventDefault(); setStatus("sending"); setError("");
    try {
      const API = import.meta.env.VITE_API_URL;
      const response = await fetch(`${API}/api/contact`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "The message could not be sent. Please try again.");
      setStatus("success");
    } catch (submitError) { setError(submitError.message || "Could not send your message. Please try again."); setStatus("error"); }
  };
  return <div className="window-pane contact-pane"><AnimatePresence mode="wait">{status === "success" ? <motion.div key="success" className="contact-success" initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : .2 }}><span className="success-mark">✓</span><h2>Message sent!</h2><p>I'll get back to you soon.</p></motion.div> : <motion.form key="form" onSubmit={handleSubmit} initial={reduced ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : .2 }}><div className="form-row"><label>Name<input autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required/></label><label>Email<input type="email" autoComplete="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required/></label></div><label>Message<textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required rows="5"/></label>{status === "error" && <p className="form-error" role="alert">{error}</p>}<StatefulSendButton status={status}/><div className="contact-details"><a href="mailto:shivbhau2108@gmail.com">shivbhau2108@gmail.com</a><a href="https://github.com/Saksham-Xtreme" target="_blank" rel="noreferrer">github.com/Saksham-Xtreme</a><a href="https://linkedin.com/in/saksham-tripathi-7b25b0330" target="_blank" rel="noreferrer">LinkedIn</a></div></motion.form>}</AnimatePresence></div>;
}

export function Resume() {
  return <div className="window-pane resume-pane"><article className="resume-sheet"><h2>SAKSHAM TRIPATHI</h2><p className="resume-role">Full Stack Developer • MERN Stack Developer</p><p>📧 shivbhau2108@gmail.com<br/>💻 github.com/Saksham-Xtreme<br/>🔗 linkedin.com/in/saksham-tripathi-7b25b0330<br/>📍 India</p><h3>EDUCATION</h3><p>B.Tech in Computer Science and Engineering<br/>Noida Institute of Engineering and Technology<br/>CGPA: 7.53<br/>2024 – 2028</p><h3>PROJECTS</h3>{PROJECTS.map((project) => <p key={project.id}><strong>{project.title}</strong><br/>{project.desc}<br/>{project.tags.join(" · ")}</p>)}<h3>SKILLS</h3>{Object.entries(SKILLS).map(([category, values]) => <p key={category}><strong>{category}:</strong> {values.map((skill) => skill.name.trim()).join(", ")}</p>)}<h3>ACHIEVEMENTS</h3><p>→ 5★ rating in C++ on HackerRank<br/>→ Solved 170+ DSA problems on LeetCode<br/>→ LeetCode Contest Rating: 1700+</p></article><a className="send-button resume-download" href="/Saksham_Instep_Resume.pdf" download>↓ Download Resume PDF</a></div>;
}

const commandNames = [...Object.keys(TERMINAL_RESPONSES), "clear"];
function terminalResponse(command) {
  if (command === "projects") return `Projects:\n\n${PROJECTS.map((project, index) => `${index + 1}. ${project.title}\n   Stack: ${project.tags.join(", ")}`).join("\n\n")}\n\nUse GitHub command to view source code.`;
  const entry = TERMINAL_RESPONSES[command];
  return typeof entry === "function" ? entry() : entry;
}
export function Terminal() {
  const [history, setHistory] = useState([{ type: "output", text: 'Welcome to SakshamOS v1.0.0\nType "help" to see available commands.' }]);
  const [input, setInput] = useState("");
  const [commands, setCommands] = useState([]);
  const [cursor, setCursor] = useState(0);
  const bottomRef = useRef(null);
  const run = (raw) => {
    const command = raw.trim().toLowerCase(); if (!command) return;
    setCommands((list) => [...list, raw]); setCursor(commands.length + 1); setInput("");
    setHistory((list) => command === "clear" ? [] : [...list, { type: "input", text: `$ ${raw}` }, { type: "output", text: terminalResponse(command) ?? `command not found: ${raw}\nType "help" for available commands.` }]);
    requestAnimationFrame(() => bottomRef.current?.scrollIntoView({ block: "nearest" }));
  };
  const keydown = (event) => {
    if (event.key === "Enter") { event.preventDefault(); run(input); }
    if (event.key === "ArrowUp") { event.preventDefault(); const next = Math.max(0, cursor - 1); setCursor(next); setInput(commands[next] ?? input); }
    if (event.key === "ArrowDown") { event.preventDefault(); const next = Math.min(commands.length, cursor + 1); setCursor(next); setInput(commands[next] ?? ""); }
    if (event.key === "Tab") { event.preventDefault(); const options = commandNames.filter((name) => name.startsWith(input.toLowerCase())); if (options.length === 1) setInput(options[0]); else if (options.length) setHistory((list) => [...list, { type: "output", text: options.join("   ") }]); }
  };
  return <div className="terminal-pane" onClick={(event) => event.currentTarget.querySelector("input")?.focus()}><div className="terminal-history" aria-live="polite">{history.map((line, index) => <pre key={`${index}-${line.type}`} className={`terminal-line terminal-line--${line.type}`}>{line.text}</pre>)}<div ref={bottomRef}/></div><label className="terminal-input"><span>$</span><input aria-label="Terminal command" value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={keydown} autoComplete="off" spellCheck="false" placeholder="type a command…"/></label><p className="terminal-hint">↑/↓ history · Tab complete · type help</p></div>;
}

