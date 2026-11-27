import { AnimatePresence, motion } from "motion/react";
import {
  Album,
  CalendarDays,
  Check,
  Clock3,
  CornerUpRight,
  Plane,
  Sparkles,
  X,
  ArrowUpRight,
} from "lucide-react";
import { useEffect, useRef } from "react";
import type { Action, Scenario } from "../scenarios";
const icons = {
  route: CornerUpRight,
  calendar: CalendarDays,
  plane: Plane,
  sparkles: Sparkles,
  album: Album,
  clock: Clock3,
};
export function AIActionPill({
  action,
  suggested,
  onClick,
  order,
}: {
  action: Action;
  suggested: boolean;
  onClick: () => void;
  order: number;
}) {
  const Icon = icons[action.icon];
  return (
    <motion.button
      layout
      className={`action-pill ${suggested ? "suggested" : ""}`}
      onClick={onClick}
      aria-label={action.label}
      initial={{ opacity: 0, y: 9 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: order * 0.08, duration: 0.3 }}
    >
      <Icon size={19} />
      <AnimatePresence>
        {suggested && (
          <motion.span
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: "auto", opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
          >
            {action.label}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
export function ConversationalPill({
  scenario,
  onClick,
}: {
  scenario: Scenario;
  onClick: () => void;
}) {
  return (
    <button
      className="conversation-pill"
      onClick={onClick}
      aria-label={`Ask AI: ${scenario.prompt}`}
    >
      <span className="avatar">
        <Sparkles size={18} />
      </span>
      <span>{scenario.prompt}</span>
      <ArrowUpRight size={17} />
    </button>
  );
}
export type Interaction = {
  kind: "action" | "conversation";
  action: Action;
  complete: boolean;
};
export function ActionConfirmation({
  interaction,
  scenario,
  confirm,
  close,
}: {
  interaction: Interaction;
  scenario: Scenario;
  confirm: () => void;
  close: () => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const wasComplete = interaction.complete;
  useEffect(() => {
    const previous = document.activeElement as HTMLElement;
    closeButton.current?.focus();
    return () => {
      if (previous?.isConnected) previous.focus();
    };
  }, []);
  useEffect(() => {
    if (wasComplete) closeButton.current?.focus();
  }, [wasComplete]);
  return (
    <motion.div
      className="interaction-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        ref={panel}
        className="interaction-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="interaction-title"
        initial={{ y: 24, scale: 0.95 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 12, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        onKeyDown={(e) => {
          if (e.key === "Escape") close();
          if (e.key === "Tab") {
            const buttons = Array.from(
              panel.current!.querySelectorAll<HTMLButtonElement>("button"),
            );
            const first = buttons[0],
              last = buttons[buttons.length - 1];
            if (e.shiftKey && document.activeElement === first) {
              e.preventDefault();
              last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
              e.preventDefault();
              first.focus();
            }
          }
        }}
      >
        <div className="interaction-top">
          <span className="avatar">
            {interaction.complete ? (
              <Check size={21} />
            ) : (
              <Sparkles size={20} />
            )}
          </span>
          <span>{interaction.complete ? "ALL SET" : "A LITTLE HELP"}</span>
          <button
            ref={closeButton}
            onClick={close}
            aria-label="Close interaction"
          >
            <X size={19} />
          </button>
        </div>
        {interaction.kind === "conversation" && !interaction.complete && (
          <p className="user-prompt">“{scenario.prompt}”</p>
        )}
        <h3 id="interaction-title">
          {interaction.complete
            ? interaction.action.success
            : interaction.action.title}
        </h3>
        <p className="interaction-detail">
          {interaction.complete
            ? "A little less to think about. You can keep exploring your day."
            : interaction.action.detail}
        </p>
        <span className="demo-note">Simulated preview · No real changes</span>
        <div className="confirmation-buttons">
          {interaction.complete ? (
            <button className="primary" onClick={close}>
              Back to my day <Check size={16} />
            </button>
          ) : (
            <>
              <button onClick={close}>Cancel</button>
              <button className="primary" onClick={confirm}>
                Confirm <ArrowUpRight size={16} />
              </button>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
