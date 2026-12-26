import { useEffect, useMemo, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { AppIcon } from "./AppIcon";

const TECH = ["React", "Node.js", "MongoDB", "Express", "JavaScript", "Ejs", "C++", "SQL", "HTML", "CSS", "Tailwind", "Git"];
const DRIFT = 0.24;        // idle spin, degrees per 60 Hz frame
const SENSITIVITY = 0.42;  // degrees per dragged pixel
const DRAG_THRESHOLD = 5;  // pixels before a press counts as a drag
const clamp = (v, limit) => Math.max(-limit, Math.min(limit, v));

export function Globe({ onSkill }) {
  const host = useRef(null);
  const labels = useRef([]);
  const state = useRef({
    rx: 0, ry: 0, vx: 0, vy: DRIFT,
    pointer: null, dragging: false, moved: false,
    startX: 0, startY: 0, lastX: 0, lastY: 0, lastMove: 0,
    hover: false, focus: false,
  });
  const reduced = useReducedMotion();

  const points = useMemo(() => TECH.map((tech, i) => {
    const phi = Math.acos(1 - 2 * (i + 0.5) / TECH.length);
    const theta = Math.PI * (1 + Math.sqrt(5)) * (i + 0.5);
    return { tech, x: Math.cos(theta) * Math.sin(phi), y: Math.sin(theta) * Math.sin(phi), z: Math.cos(phi) };
  }), []);

  useEffect(() => {
    let frame;
    let last = performance.now();
    let radius = 118;

    const measure = () => { radius = Math.min(128, (host.current?.clientWidth || 320) * 0.37); };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(host.current);

    const tick = (now) => {
      const s = state.current;
      const k = Math.min(Math.max((now - last) / 16.67, 0), 3); // same speed on any refresh rate
      last = now;

      if (!s.dragging && !s.hover && !s.focus && !reduced) {
        s.rx = clamp(s.rx + s.vx * k, 60);
        s.ry += s.vy * k;
        const ease = 1 - Math.pow(0.96, k);
        s.vx -= s.vx * ease;
        s.vy += (DRIFT - s.vy) * ease; // settle back to idle spin
      }

      const rx = s.rx * Math.PI / 180, ry = s.ry * Math.PI / 180;
      const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry);

      points.forEach((p, i) => {
        const node = labels.current[i];
        if (!node) return;
        // Spin first, then tilt, so vertical drag never inverts
        const x = p.x * cy + p.z * sy;
        const z1 = -p.x * sy + p.z * cy;
        const y = p.y * cx - z1 * sx;
        const z = p.y * sx + z1 * cx;
        const depth = (z + 1) / 2;
        node.style.transform = `translate3d(${x * radius}px, ${y * radius}px, 0) translate(-50%, -50%)`;
        node.style.opacity = String(0.38 + depth * 0.62);
        node.style.zIndex = String(Math.round(depth * 100));
        node.style.setProperty("--chip-scale", String(0.8 + depth * 0.2));
        node.style.pointerEvents = depth > 0.28 ? "auto" : "none";
      });

      frame = requestAnimationFrame(tick);
    };

    // Browsers already pause requestAnimationFrame in hidden tabs
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }, [points, reduced]);

  const down = (e) => {
    const s = state.current;
    if (s.pointer !== null || e.button !== 0) return;
    Object.assign(s, {
      pointer: e.pointerId, dragging: false, moved: false,
      startX: e.clientX, startY: e.clientY, lastX: e.clientX, lastY: e.clientY,
    });
  };

  const move = (e) => {
    const s = state.current;
    if (e.pointerId !== s.pointer) return;
    if (e.buttons === 0) return up(e);

    if (!s.dragging) {
      if (Math.hypot(e.clientX - s.startX, e.clientY - s.startY) < DRAG_THRESHOLD) return;
      s.dragging = s.moved = true;
      // Capture only once dragging, so plain taps still click the chip
      e.currentTarget.setPointerCapture(e.pointerId);
    }

    const dx = (e.clientX - s.lastX) * SENSITIVITY;
    const dy = (e.clientY - s.lastY) * SENSITIVITY;
    s.ry += dx;
    s.rx = clamp(s.rx - dy, 60);
    s.vy = clamp(dx, 6);
    s.vx = clamp(-dy, 6);
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    s.lastMove = e.timeStamp;
  };

  const up = (e) => {
    const s = state.current;
    if (e.pointerId !== s.pointer) return;
    // Holding still before release means no fling
    if (e.timeStamp - s.lastMove > 80) { s.vx = 0; s.vy = 0; }
    s.pointer = null;
    s.dragging = false;
  };

  // A drag that ends on a chip must not open it (keyboard clicks have detail 0)
  const blockDragClick = (e) => {
    if (state.current.moved && e.detail !== 0) e.stopPropagation();
  };

  return (
    <div
      ref={host}
      className="globe"
      role="group"
      style={{ touchAction: "none", userSelect: "none" }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onClickCapture={blockDragClick}
      aria-label="Interactive technology globe. Drag to rotate; activate a label to open that skill."
    >
      <div className="globe__orb" aria-hidden="true">
        <span className="globe__latitude globe__latitude--one" />
        <span className="globe__latitude globe__latitude--two" />
        <span className="globe__latitude globe__latitude--three" />
        <span className="globe__shine" />
        <span className="globe__reflect" />
      </div>
      <div className="globe__points">
        {points.map((point, i) => (
          <button
            ref={(node) => { labels.current[i] = node; }}
            className="globe__point"
            key={point.tech}
            type="button"
            onClick={() => onSkill(point.tech)}
            onPointerEnter={(e) => { if (e.pointerType === "mouse") state.current.hover = true; }}
            onPointerLeave={() => { state.current.hover = false; }}
            onFocus={(e) => { state.current.focus = e.target.matches(":focus-visible"); }}
            onBlur={() => { state.current.focus = false; }}
            aria-label={`Open skills for ${point.tech}`}
          >
            <span>{point.tech}</span>
          </button>
        ))}
      </div>
      <span className="globe__hint"><AppIcon name="globe" size={13} /> drag to explore</span>
    </div>
  );
}