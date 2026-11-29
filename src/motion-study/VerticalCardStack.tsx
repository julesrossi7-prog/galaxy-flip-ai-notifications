import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ReferenceCard } from "./ReferenceCard";
import { useReducedMotion } from "./useReducedMotion";

const wrap = (value: number) => ((value % 2) + 2) % 2;
export const CARD_NAMES = ["Lunch with Jules", "San Francisco"];

function StackCard({
  slot,
  position,
  reduced,
}: {
  slot: number;
  position: MotionValue<number>;
  reduced: boolean;
}) {
  const distance = useTransform(position, (value) => slot - value);
  const transform = useTransform(distance, (d) => {
    if (reduced) return `translate3d(0, 0, 0)`;
    // Measured from the new recording: a compact stack, not a rotating drum.
    // Rear cards remain broad, with their OUTER edge tipped toward the viewer.
    const distance = Math.min(Math.abs(d), 2);
    const lane = Math.min(distance, 1) * 108 + Math.max(0, distance - 1) * -90;
    const y = Math.sign(d) * lane;
    const z = -120 * distance;
    const angle = Math.max(-1, Math.min(1, d)) * 18;
    const scale = 1 - distance * 0.04;
    return `translate3d(0, ${y}px, ${z}px) rotateX(${angle}deg) scale(${scale})`;
  });
  const opacity = useTransform(distance, (d) =>
    reduced
      ? Math.max(0, 1 - Math.abs(d))
      : 1,
  );
  const brightness = useTransform(
    distance,
    (d) => `brightness(${1 - Math.min(Math.abs(d), 1) * 0.08})`,
  );
  const depthOrder = useTransform(distance, (d) =>
    Math.round(1000 - Math.abs(d) * 100),
  );
  return (
    <motion.div
      className="vertical-stack-card"
      data-slot={slot}
      aria-hidden="true"
      style={{ transform, opacity, zIndex: depthOrder }}
    >
      <motion.div className="stack-card-surface" style={{ filter: brightness }}>
        <ReferenceCard kind={wrap(slot) === 0 ? "lunch" : "city"} />
      </motion.div>
    </motion.div>
  );
}

export function VerticalCardStack({
  speed,
  playing,
  onChange,
  controls,
}: {
  speed: number;
  playing: boolean;
  onChange: (index: number) => void;
  controls: React.RefObject<((delta: number) => void) | null>;
}) {
  const reduce = !!useReducedMotion();
  const position = useMotionValue(0);
  const [center, setCenter] = useState(0);
  const [selected, setSelected] = useState(0);
  const [moving, setMoving] = useState(false);
  const surface = useRef<HTMLDivElement>(null);
  const animation = useRef<ReturnType<typeof animate> | null>(null);
  const drag = useRef<{
    id: number;
    y: number;
    x: number;
    position: number;
    lastY: number;
    time: number;
    velocity: number;
    axis: "x" | "y" | null;
  } | null>(null);
  const wheel = useRef({ last: 0, sum: 0, triggered: false });
  useMotionValueEvent(position, "change", (value) => {
    setCenter(Math.round(value));
  });

  const settle = useCallback(
    (next: number) => {
      animation.current?.stop();
      setMoving(true);
      animation.current = animate(position, next, {
        duration: reduce ? 0.12 : 0.6 / speed,
        ease: [0.65, 0, 0.65, 1],
        onComplete: () => {
          setMoving(false);
          setSelected(wrap(next));
          onChange(wrap(next));
        },
      });
    },
    [position, reduce, speed, onChange],
  );
  const step = useCallback(
    (delta: number) => {
      // Retarget rather than queue animations: rapid reversals remain continuous.
      settle(Math.round(position.get()) + delta);
    },
    [position, settle],
  );
  useEffect(() => {
    controls.current = step;
    return () => {
      controls.current = null;
    };
  }, [controls, step]);
  useEffect(() => () => animation.current?.stop(), []);
  useEffect(() => {
    if (!playing || reduce) return;
    const timer = window.setInterval(() => {
      if (!drag.current) step(-1);
    }, 2100 / speed);
    return () => clearInterval(timer);
  }, [playing, reduce, speed, step]);

  useEffect(() => {
    const element = surface.current;
    if (!element) return;
    const handleWheel = (event: WheelEvent) => {
      // A horizontal gesture is deliberately ignored. Vertical scrolling is
      // captured only on the display; the rest of the page scrolls normally.
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      event.preventDefault();
      const now = performance.now();
      if (now - wheel.current.last > 180) {
        wheel.current.sum = 0;
        wheel.current.triggered = false;
      }
      wheel.current.last = now;
      if (wheel.current.triggered) return;
      const delta =
        event.deltaY *
        (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1);
      wheel.current.sum += delta;
      if (Math.abs(wheel.current.sum) >= 35) {
        step(wheel.current.sum > 0 ? 1 : -1);
        wheel.current.triggered = true;
      }
    };
    element.addEventListener("wheel", handleWheel, { passive: false });
    return () => element.removeEventListener("wheel", handleWheel);
  }, [step]);

  const release = (cancelled = false) => {
    const pointer = drag.current;
    if (!pointer) return;
    drag.current = null;
    const travelled = position.get() - pointer.position;
    const flick =
      Math.abs(pointer.velocity) > 0.45 &&
      performance.now() - pointer.time < 120;
    const next =
      !cancelled &&
      pointer.axis === "y" &&
      (Math.abs(travelled) > 0.18 || flick)
        ? Math.round(pointer.position) + (travelled > 0 ? 1 : -1)
        : Math.round(pointer.position);
    settle(next);
  };
  return (
    <div
      className="vertical-stack-viewport"
      ref={surface}
      role="region"
      aria-roledescription="carousel"
      aria-label="Vertical card flip. Swipe up or down, or use the up and down arrow keys."
      tabIndex={0}
      data-input="keyboard"
      data-active-index={selected}
      data-moving={moving}
      onKeyDown={(event) => {
        event.currentTarget.dataset.input = "keyboard";
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          step(event.key === "ArrowDown" ? 1 : -1);
        }
      }}
      onPointerDown={(event) => {
        if (event.button !== 0 || drag.current) return;
        event.currentTarget.dataset.input = "pointer";
        animation.current?.stop();
        const current = position.get();
        const scale = event.currentTarget.getBoundingClientRect().width / 474;
        drag.current = {
          id: event.pointerId,
          x: event.clientX / scale,
          y: event.clientY / scale,
          position: current,
          lastY: event.clientY / scale,
          time: performance.now(),
          velocity: 0,
          axis: null,
        };
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.focus({ preventScroll: true });
        setMoving(true);
      }}
      onPointerMove={(event) => {
        const pointer = drag.current;
        if (!pointer || pointer.id !== event.pointerId) return;
        const scale = event.currentTarget.getBoundingClientRect().width / 474;
        const y = event.clientY / scale,
          x = event.clientX / scale;
        const dy = y - pointer.y,
          dx = x - pointer.x;
        if (!pointer.axis && Math.max(Math.abs(dy), Math.abs(dx)) > 7)
          pointer.axis = Math.abs(dy) > Math.abs(dx) ? "y" : "x";
        if (pointer.axis !== "y") return;
        const now = performance.now();
        pointer.velocity =
          (y - pointer.lastY) / Math.max(1, now - pointer.time);
        pointer.time = now;
        pointer.lastY = y;
        position.set(pointer.position + Math.max(-1, Math.min(1, -dy / 235)));
      }}
      onPointerUp={(event) => {
        if (drag.current?.id === event.pointerId) release();
      }}
      onPointerCancel={() => release(true)}
      onLostPointerCapture={() => release(true)}
    >
      <div className="vertical-stack-perspective">
        {[center - 2, center - 1, center, center + 1, center + 2].map(
          (slot) => (
            <StackCard
              key={slot}
              slot={slot}
              position={position}
              reduced={reduce}
            />
          ),
        )}
      </div>
      <span className="motion-sr-only" aria-live="polite">
        {CARD_NAMES[selected]}, card {selected + 1} of 2
      </span>
    </div>
  );
}
