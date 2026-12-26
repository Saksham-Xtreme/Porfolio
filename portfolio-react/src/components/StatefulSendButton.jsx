// Adapted from Nexus UI's free Stateful Message Button for the existing contact form states.
// Keeps the form as the owner of the request, error handling, and retained input values.
// eslint-disable-next-line no-unused-vars
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export function StatefulSendButton({ status }) {
  const reduceMotion = useReducedMotion();
  const label = status === "sending" ? "Sending…" : status === "error" ? "Send Again" : "Send Message";
  return <motion.button className={`send-button stateful-send stateful-send--${status}`} type="submit" disabled={status === "sending"} aria-busy={status === "sending"} aria-live="polite" whileTap={reduceMotion || status === "sending" ? undefined : { scaleX: 1.035, scaleY: .94 }} transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 30 }}>
    <AnimatePresence mode="wait" initial={false}><motion.span key={status} className="stateful-send__label" initial={reduceMotion ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0, y: -4 }} transition={{ duration: reduceMotion ? 0 : .16 }}>
      {status === "sending" && <span className="stateful-send__spinner" aria-hidden="true"/>}
      {status === "success" && <span className="stateful-send__check" aria-hidden="true">✓</span>}
      {label}
    </motion.span></AnimatePresence>
    <span className="stateful-send__sweep" aria-hidden="true"/>
  </motion.button>;
}
