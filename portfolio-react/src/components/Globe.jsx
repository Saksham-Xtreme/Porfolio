import { useEffect, useMemo, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { AppIcon } from "./AppIcon";

const TECH = ["React", "Node.js", "MongoDB", "Express", "JavaScript", "Ejs", "C++", "SQL", "HTML", "CSS", "Tailwind", "Git"];

export function Globe({ onSkill }) {
  const host = useRef(null);
  const labels = useRef([]);
  const state = useRef({ rx: 0, ry: 0, vx: .18, vy: .24, down: false, lastX: 0, lastY: 0 });
  const reduced = useReducedMotion();
  const points = useMemo(() => TECH.map((tech, i) => {
    const phi = Math.acos(1 - 2 * (i + .5) / TECH.length);
    const theta = Math.PI * (1 + Math.sqrt(5)) * (i + .5);
    return { tech, x: Math.cos(theta) * Math.sin(phi), y: Math.sin(theta) * Math.sin(phi), z: Math.cos(phi) };
  }), []);

  useEffect(() => {
    let frame;
    let last = 0;
    const tick = (now) => {
      if (document.visibilityState !== "visible") return;
      if (now - last > 16) {
        last = now;
        const s = state.current;
        if (!s.down && !reduced) { s.rx += s.vx; s.ry += s.vy; s.vx *= .992; s.vy *= .992; }
        const rx = s.rx * Math.PI / 180, ry = s.ry * Math.PI / 180;
        const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry);
        const radius = Math.min(128, (host.current?.clientWidth ?? 320) * .37);
        points.forEach((p, i) => {
          const y1 = p.y * cx - p.z * sx;
          let z = p.y * sx + p.z * cx;
          const x = p.x * cy + z * sy;
          z = -p.x * sy + z * cy;
          const depth = (z + 1) / 2;
          const node = labels.current[i];
          if (!node) return;
          node.style.transform = `translate3d(${x * radius}px, ${y1 * radius}px, 0) translate(-50%, -50%)`;
          node.style.opacity = String(.38 + depth * .62);
          node.style.zIndex = String(Math.round(depth * 100));
          node.style.setProperty("--chip-scale", String(.8 + depth * .2));
          node.style.pointerEvents = depth > .28 ? "auto" : "none";
        });
      }
      if (!reduced) frame = requestAnimationFrame(tick);
    };
    const visibility = () => {
      cancelAnimationFrame(frame);
      if (document.visibilityState === "visible") frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    document.addEventListener("visibilitychange", visibility);
    return () => { cancelAnimationFrame(frame); document.removeEventListener("visibilitychange", visibility); };
  }, [points, reduced]);

  const down = (event) => {
    if (event.target.closest("button")) return;
    state.current.down = true;
    state.current.lastX = event.clientX;
    state.current.lastY = event.clientY;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const move = (event) => {
    const s = state.current;
    if (!s.down) return;
    const dx = event.clientX - s.lastX, dy = event.clientY - s.lastY;
    s.ry += dx * .42; s.rx -= dy * .42;
    s.vy = dx * .34; s.vx = -dy * .34;
    s.lastX = event.clientX; s.lastY = event.clientY;
  };
  const up = () => { state.current.down = false; };

  return <div ref={host} className="globe" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} aria-label="Interactive technology globe. Drag to rotate; activate a label to open that skill.">
    <div className="globe__orb" aria-hidden="true"><span className="globe__latitude globe__latitude--one"/><span className="globe__latitude globe__latitude--two"/><span className="globe__latitude globe__latitude--three"/><span className="globe__shine"/><span className="globe__reflect"/></div>
    <div className="globe__points">{points.map((point, i) => <button ref={(node) => { labels.current[i] = node; }} className="globe__point" key={point.tech} style={{ "--chip-scale": .9 }} type="button" onClick={() => onSkill(point.tech)} aria-label={`Open skills for ${point.tech}`}><span>{point.tech}</span></button>)}</div>
    <span className="globe__hint"><AppIcon name="globe" size={13}/> drag to explore</span>
  </div>;
}
