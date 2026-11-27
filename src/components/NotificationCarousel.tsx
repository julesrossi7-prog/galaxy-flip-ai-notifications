import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CalendarDays, Images, Plane, ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import type { Scenario } from "../scenarios";

export function AmbientBackground({ color }: { color: string }) {
  return (
    <motion.div
      className="ambient-background"
      animate={{ backgroundColor: color }}
      transition={{ duration: 0.5 }}
    />
  );
}
export function NotificationCard({ scenario }: { scenario: Scenario }) {
  const Icon =
    scenario.source === "Travel"
      ? Plane
      : scenario.source === "Gallery"
        ? Images
        : CalendarDays;
  return (
    <article
      className={`notification-card ${scenario.image ? "photo-card" : "gradient-card"}`}
    >
      {scenario.image && (
        <img
          className="card-photo"
          src={scenario.image}
          alt={scenario.imageAlt}
          draggable={false}
        />
      )}
      <div className="card-shade" />
      <div className="card-content">
        <div className="source">
          <span className="source-icon">
            <Icon size={17} strokeWidth={1.8} />
          </span>
          {scenario.source}
          <ArrowUpRight size={17} className="source-arrow" />
        </div>
        <div className="card-copy">
          <span className="card-eyebrow">A LITTLE HEADS-UP</span>
          <h2>{scenario.headline}</h2>
          <p>{scenario.description}</p>
        </div>
        <div className="card-foot">
          <span className="tiny-spark">✦</span> A moment ahead.
        </div>
      </div>
    </article>
  );
}
export function NotificationCarousel({
  scenario,
  direction,
  change,
  disabled,
}: {
  scenario: Scenario;
  direction: number;
  change: (delta: number) => void;
  disabled: boolean;
}) {
  const reduce = useReducedMotion();
  const lastWheel = useRef(0);
  const accumulated = useRef(0);
  return (
    <div
      className="carousel"
      aria-label="Notifications"
      aria-roledescription="carousel"
      onWheel={(e) => {
        if (
          disabled ||
          Math.abs(e.deltaX) < Math.abs(e.deltaY) ||
          Date.now() - lastWheel.current < 650
        )
          return;
        accumulated.current += e.deltaX;
        if (Math.abs(accumulated.current) > 65) {
          change(accumulated.current > 0 ? 1 : -1);
          accumulated.current = 0;
          lastWheel.current = Date.now();
        }
      }}
    >
      <AnimatePresence initial={false} custom={direction} mode="popLayout">
        <motion.div
          key={scenario.id}
          custom={direction}
          className="card-drag"
          drag={disabled ? false : "x"}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.55}
          style={{ touchAction: "pan-y" }}
          onDragEnd={(_, info) => {
            if (disabled) return;
            if (Math.abs(info.offset.x) > 55 || Math.abs(info.velocity.x) > 450)
              change(info.offset.x < 0 ? 1 : -1);
          }}
          variants={{
            enter: (d: number) => ({
              x: reduce ? 0 : d * 180,
              scale: reduce ? 1 : 0.93,
              opacity: 0,
              filter: reduce ? "none" : "blur(5px)",
            }),
            center: { x: 0, scale: 1, opacity: 1, filter: "blur(0px)" },
            exit: (d: number) => ({
              x: reduce ? 0 : -d * 190,
              scale: reduce ? 1 : 0.92,
              opacity: 0,
              filter: reduce ? "none" : "blur(5px)",
            }),
          }}
          initial="enter"
          animate="center"
          exit="exit"
          transition={
            reduce
              ? { duration: 0.01 }
              : { type: "spring", stiffness: 290, damping: 31, mass: 0.85 }
          }
        >
          <NotificationCard scenario={scenario} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
export function PaginationIndicator({
  index,
  select,
}: {
  index: number;
  select: (i: number) => void;
}) {
  return (
    <nav className="pagination" aria-label="Choose notification">
      {[0, 1, 2, 3].map((i) => (
        <button
          key={i}
          onClick={() => select(i)}
          aria-label={`Notification ${i + 1}`}
          aria-current={index === i ? "true" : undefined}
        >
          <span className={index === i ? "active" : ""} />
        </button>
      ))}
    </nav>
  );
}
