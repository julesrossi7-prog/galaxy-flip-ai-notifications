import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Pause, Play } from "lucide-react";
import { motion } from "motion/react";
import { useReducedMotion } from "./useReducedMotion";
import { CARD_NAMES, VerticalCardStack } from "./VerticalCardStack";
import { DEFAULT_MOTION, MotionParameters } from "./MotionParameters";
import "./motion-study.css";

export default function MotionStudy() {
  const [mockup, setMockup] = useState(true);
  const [index, setIndex] = useState(0);
  const [scale, setScale] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [settings, setSettings] = useState({ ...DEFAULT_MOTION });
  const wrapper = useRef<HTMLDivElement>(null);
  const controls = useRef<((delta: number) => void) | null>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setScale(entry.contentRect.width / 474),
    );
    if (wrapper.current) observer.observe(wrapper.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        (event.target instanceof HTMLElement &&
          (event.target.closest(".vertical-stack-viewport") ||
            event.target.matches("input,select,textarea,[contenteditable]")))
      )
        return;
      if (event.key === "ArrowUp" || event.key === "ArrowDown") {
        event.preventDefault();
        setPlaying(false);
        controls.current?.(event.key === "ArrowDown" ? 1 : -1);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  return (
    <main className={`motion-study ${mockup ? "with-mockup" : "is-neutral"}`}>
      <header className="motion-study-header">
        <a href="/" className="motion-study-wordmark">
          flip<span> / motion study</span>
        </a>
        <a
          href="https://www.figma.com/design/E58LdU8bBcXNp27aRz0c8S/Paris-NOD---SF-NGEPT?node-id=6147-1119"
          target="_blank"
          rel="noreferrer"
        >
          Figma reference ↗
        </a>
      </header>
      <section
        className="motion-study-stage"
        aria-label="Closed Flip vertical animation study"
      >
        <div className="motion-study-title">
          <span>01 — VERTICAL FLIP</span>
          <p>A new perspective.</p>
        </div>
        <MotionParameters value={settings} onChange={setSettings} />
        <button
          className="mockup-toggle"
          role="switch"
          aria-checked={mockup}
          onClick={() => setMockup(!mockup)}
        >
          <span>Mockup</span>
          <span className="mockup-toggle-track" aria-hidden="true">
            <span />
          </span>
        </button>
        <div className="reference-display-wrapper" ref={wrapper}>
          <div
            className="reference-display"
            style={{ transform: `scale(${scale})` }}
            data-figma-node="6147:1119"
          >
            {mockup && (
              <>
                <motion.div
                  className="reference-ambient"
                  animate={{ opacity: index === 0 ? 1 : 0 }}
                  transition={{ duration: reduced ? 0 : 0.64 / speed }}
                >
                  <img src="/figma/lunch-destination.png" alt="" />
                </motion.div>
                <motion.div
                  className="reference-ambient city-ambient"
                  animate={{ opacity: index === 1 ? 0.65 : 0 }}
                  transition={{ duration: reduced ? 0 : 0.64 / speed }}
                >
                  <img src="/figma/san-francisco-background.png" alt="" />
                </motion.div>
              </>
            )}
            <VerticalCardStack
              settings={settings}
              speed={speed}
              playing={playing}
              onChange={setIndex}
              controls={controls}
            />
            {mockup && (
              <>
                <div className="reference-camera-shade" aria-hidden="true" />
                <img
                  className="reference-camera camera-first"
                  src="/figma/camera.svg"
                  alt=""
                />
                <img
                  className="reference-camera camera-second"
                  src="/figma/camera.svg"
                  alt=""
                />
                <img
                  className="reference-flash"
                  src="/figma/flash.svg"
                  alt=""
                />
              </>
            )}
          </div>
        </div>
        <div className="motion-caption" aria-live="polite">
          <span>0{index + 1}</span>
          {CARD_NAMES[index]}
        </div>
        <div className="motion-controls">
          <button
            aria-label="Previous card"
            onClick={() => {
              setPlaying(false);
              controls.current?.(-1);
            }}
          >
            <ArrowUp size={17} />
          </button>
          <button
            className="motion-play"
            aria-label={
              playing && !reduced ? "Pause animation" : "Play animation"
            }
            disabled={!!reduced}
            onClick={() => setPlaying(!playing)}
          >
            {playing && !reduced ? <Pause size={15} /> : <Play size={15} />}
            <span>{playing && !reduced ? "Pause" : "Play"}</span>
          </button>
          <button
            aria-label="Next card"
            onClick={() => {
              setPlaying(false);
              controls.current?.(1);
            }}
          >
            <ArrowDown size={17} />
          </button>
          <span className="motion-controls-divider" />
          <button
            className="motion-speed"
            aria-label={speed === 1 ? "Use half speed" : "Use normal speed"}
            onClick={() => setSpeed(speed === 1 ? 0.5 : 1)}
          >
            {speed === 1 ? "1×" : "0.5×"}
          </button>
        </div>
        <p className="motion-instructions">
          {reduced
            ? "Reduced motion · use the arrows to change cards"
            : "Drag vertically · Scroll · ↑ ↓"}
        </p>
      </section>
      <footer className="motion-study-footer">
        <span>474 × 524 · CLOSED COVER DISPLAY</span>
        <a href="/notifications">Notification prototype ↗</a>
        <span>INTERACTION EXPLORATION</span>
      </footer>
    </main>
  );
}
