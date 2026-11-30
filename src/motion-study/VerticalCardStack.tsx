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
import type { MotionSettings } from "./MotionParameters";

const wrap = (value: number) => ((value % 2) + 2) % 2;
const DRAG_DISTANCE = 235;
export const CARD_NAMES = ["Lunch with Alex", "San Francisco"];

function StackCard({
  slot,
  position,
  reduced,
  settings,
  mockup,
}: {
  slot: number;
  position: MotionValue<number>;
  reduced: boolean;
  settings: MotionSettings;
  mockup: boolean;
}) {
  const distance = useTransform(position, (value) => slot - value);
  const transform = useTransform(distance, (d) => {
    const cardSize = 1 - (settings.stack - 1) * (mockup ? 0.06 : 0.16);
    if (reduced) return `scale(${cardSize})`;
    // Measured from the new recording: a compact stack, not a rotating drum.
    // Rear cards remain broad, with their OUTER edge tipped toward the viewer.
    const distance = Math.min(Math.abs(d), settings.stack + 1);
    const spacing = (mockup ? 36 : 108) * cardSize;
    // The extra recycled card stays tucked inside the visible stack.
    const lane = Math.min(distance, settings.stack) * spacing +
      Math.max(0, distance - settings.stack) * (18 - settings.stack * spacing);
    const y = Math.sign(d) * lane;
    const z = -120 * distance * settings.depth / 18;
    const angle = Math.max(-1, Math.min(1, d)) * settings.depth;
    const scale = cardSize * (1 - distance * 0.04);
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
  settings,
  mockup = false,
}: {
  speed: number;
  playing: boolean;
  onChange: (index: number) => void;
  controls: React.RefObject<((delta: number) => void) | null>;
  settings: MotionSettings;
  mockup?: boolean;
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
    time: number;
    velocity: number;
    samples: { y: number; time: number }[];
    axis: "x" | "y" | null;
  } | null>(null);
  const wheelTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useMotionValueEvent(position, "change", (value) => {
    setCenter(Math.round(value));
  });

  const settle = useCallback(
    (next: number, velocity?: number) => {
      if (wheelTimer.current) clearTimeout(wheelTimer.current);
      wheelTimer.current = null;
      animation.current?.stop();
      setMoving(true);
      animation.current = animate(position, next, {
        ...(velocity !== undefined && !reduce
          ? {
              type: "inertia" as const,
              velocity,
              power: 0.55 * settings.momentum / 100,
              timeConstant: (140 + 3.5 * settings.momentum) / speed,
              restDelta: 0.002,
              modifyTarget: (target: number) => Math.round(target),
            }
          : {
              duration: reduce ? 0.12 : 0.6 / speed,
              ease: [0.65, 0, 0.65, 1] as const,
            }),
        onComplete: () => {
          setMoving(false);
          const index = wrap(Math.round(position.get()));
          setSelected(index);
          onChange(index);
        },
      });
    },
    [position, reduce, speed, onChange, settings.momentum],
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
  useEffect(() => () => {
    animation.current?.stop();
    if (wheelTimer.current) clearTimeout(wheelTimer.current);
  }, []);
  useEffect(() => {
    if (!playing || reduce) return;
    const timer = window.setInterval(() => {
      if (!drag.current && !wheelTimer.current) step(-1);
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
      if (drag.current) return;
      const delta =
        event.deltaY *
        (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1);
      animation.current?.stop();
      if (wheelTimer.current) clearTimeout(wheelTimer.current);
      setMoving(true);
      position.set(position.get() + delta / DRAG_DISTANCE);
      // Trackpads already supply momentum. Follow every event, then align only
      // after the stream ends instead of locking it to a single card.
      wheelTimer.current = setTimeout(() => {
        settle(Math.round(position.get()), 0);
      }, 140);
    };
    element.addEventListener("wheel", handleWheel, { passive: false });
    return () => element.removeEventListener("wheel", handleWheel);
  }, [position, settle]);

  const release = (cancelled = false) => {
    const pointer = drag.current;
    if (!pointer) return;
    drag.current = null;
    const velocity = !cancelled && pointer.axis === "y" &&
      performance.now() - pointer.time < 100
      ? Math.max(-10, Math.min(10, -pointer.velocity * 1000 / DRAG_DISTANCE))
      : 0;
    // Release from the actual position, even after several revolutions. A
    // cancellation aligns locally; it never rewinds a long gesture to its start.
    settle(Math.round(position.get()), velocity);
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
      data-center={center}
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
        if (wheelTimer.current) clearTimeout(wheelTimer.current);
        wheelTimer.current = null;
        const current = position.get();
        const scale = event.currentTarget.getBoundingClientRect().width / 474;
        const now = performance.now();
        drag.current = {
          id: event.pointerId,
          x: event.clientX / scale,
          y: event.clientY / scale,
          position: current,
          time: now,
          velocity: 0,
          samples: [{ y: event.clientY / scale, time: now }],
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
        pointer.samples.push({ y, time: now });
        // A short sample window follows reversals without inheriting momentum
        // from the beginning of a long drag.
        while (pointer.samples.length > 2 && now - pointer.samples[0].time > 100)
          pointer.samples.shift();
        const first = pointer.samples[0];
        pointer.velocity = (y - first.y) / Math.max(1, now - first.time);
        pointer.time = now;
        position.set(pointer.position - dy / DRAG_DISTANCE);
      }}
      onPointerUp={(event) => {
        if (drag.current?.id === event.pointerId) release();
      }}
      onPointerCancel={() => release(true)}
      onLostPointerCapture={() => release(true)}
    >
      <div className="vertical-stack-perspective">
        {Array.from({ length: settings.stack * 2 + 3 }, (_, i) => center + i - settings.stack - 1).map(
          (slot) => (
            <StackCard
              key={slot}
              slot={slot}
              position={position}
              reduced={reduce}
              settings={settings}
              mockup={mockup}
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
