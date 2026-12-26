import { createElement } from "react";
// Motion, pointer-following glare and spring tilt are adapted from Nexus UI's free Nebula Glass Card.
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";

/** One glass surface recipe. Pointer coordinates drive a quiet moving specular wash. */
export function Glass({ as: Tag = motion.div, strength = "window", className = "", children, interactive = false, onPointerMove, onPointerLeave, onPointerDown, onPointerUp, style, ...props }) {
  const reduceMotion = useReducedMotion();
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 170, damping: 18, mass: .8 });
  const sy = useSpring(py, { stiffness: 170, damping: 18, mass: .8 });
  const tiltX = useTransform(sy, (value) => reduceMotion || !interactive ? 0 : -value * 4.5);
  const tiltY = useTransform(sx, (value) => reduceMotion || !interactive ? 0 : value * 5.5);
  const rimAngle = useTransform([sx, sy], ([x, y]) => `${(Math.atan2(y, x) * 180) / Math.PI}deg`);
  const rim = useMotionTemplate`conic-gradient(from ${rimAngle}, rgba(255,255,255,.92), rgba(122,78,38,.48) 48deg, rgba(255,255,255,.1) 120deg, rgba(86,99,63,.4) 230deg, rgba(255,255,255,.85) 320deg, rgba(255,255,255,.92))`;
  const track = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    event.currentTarget.style.setProperty("--light-x", `${x * 100}%`);
    event.currentTarget.style.setProperty("--light-y", `${y * 100}%`);
    px.set(x * 2 - 1);
    py.set(y * 2 - 1);
  };
  return createElement(Tag, { className: `glass glass--${strength} ${interactive ? "glass--interactive" : ""} ${className}`, onPointerMove: (event) => { track(event); onPointerMove?.(event); }, onPointerLeave: (event) => { px.set(0); py.set(0); onPointerLeave?.(event); }, onPointerDown: (event) => { onPointerDown?.(event); }, onPointerUp: (event) => { onPointerUp?.(event); }, style: { ...style, rotateX: tiltX, rotateY: tiltY, transformPerspective: interactive ? 900 : undefined, transformStyle: interactive ? "preserve-3d" : undefined, "--glass-rim": rim }, ...props }, children);
}
