import { useCallback, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Layers2,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { CoverScreen } from "./components/CoverScreen";
import { scenarios } from "./scenarios";
export default function App() {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [device, setDevice] = useState(true);
  const [state, setState] = useState("Cover idle");
  const select = useCallback(
    (next: number) => {
      setDirection(next > index || (index === 3 && next === 0) ? 1 : -1);
      setIndex(next);
    },
    [index],
  );
  return (
    <main>
      <header className="site-header">
        <a href="#" className="wordmark" aria-label="Flip AI home">
          <span className="brand-symbol">✦</span> flip
          <span className="wordmark-ai">ai</span>
        </a>
        <span className="header-project">
          SAMSUNG GALAXY Z FLIP · INTERACTION STUDY
        </span>
        <span className="prototype-tag">
          <i /> Interactive prototype
        </span>
      </header>
      <section className="workspace">
        <aside className="introduction">
          <div className="eyebrow">
            <span /> SMALL SCREEN. BIG POSSIBILITIES.
          </div>
          <h1>
            A little ahead.
            <br /> A lot more <em>you.</em>
          </h1>
          <p className="intro-copy">
            The right thing, at the right moment.
            <br />A cover screen that helps you move through your day, one
            little decision at a time.
          </p>
          <div className="scenario-list" aria-label="Demo scenarios">
            {scenarios.map((scenario, i) => (
              <button
                key={scenario.id}
                className={index === i ? "selected" : ""}
                aria-pressed={index === i}
                onClick={() => select(i)}
              >
                <span className="scenario-number">0{i + 1}</span>
                <span>
                  <small>{scenario.source}</small>
                  <strong>{scenario.name}</strong>
                </span>
                <ArrowUpRight size={18} />
              </button>
            ))}
          </div>
          <div className="concept-note">
            <Sparkles size={18} />
            <p>
              One insight. Two suggestions.
              <br />
              <strong>Your next move, made easier.</strong>
            </p>
          </div>
        </aside>
        <section
          className="preview"
          aria-label="Interactive cover display preview"
        >
          <div className="view-switch" aria-label="Preview mode">
            <button
              className={device ? "selected" : ""}
              onClick={() => setDevice(true)}
              aria-pressed={device}
            >
              <Smartphone size={15} />
              Device view
            </button>
            <button
              className={!device ? "selected" : ""}
              onClick={() => setDevice(false)}
              aria-pressed={!device}
            >
              <Layers2 size={15} />
              Interface view
            </button>
          </div>
          <div className={`device-stage scene-${index}`}>
            <div className="stage-halo" />
            <CoverScreen
              index={index}
              direction={direction}
              select={select}
              device={device}
              onState={setState}
            />
          </div>
          <div className="preview-controls">
            <button
              aria-label="Previous notification"
              onClick={() => select((index + 3) % 4)}
            >
              <ArrowLeft size={18} />
            </button>
            <span>
              Swipe to discover{" "}
              <span className="keyboard-hint">· or use ← →</span>
            </span>
            <button
              aria-label="Next notification"
              onClick={() => select((index + 1) % 4)}
            >
              <ArrowRight size={18} />
            </button>
          </div>
          <div className="state-label" aria-live="polite">
            <i />
            {state}
            <span>0{index + 1} / 04</span>
          </div>
        </section>
      </section>
      <footer>
        <span>DESIGNED FOR THE MOMENTS IN BETWEEN.</span>
        <p>Experimental concept · Fictional data & simulated actions</p>
        <a
          href="https://github.com/julesrossi7-prog/galaxy-flip-ai-notifications"
          target="_blank"
          rel="noreferrer"
        >
          Explore the project <ArrowUpRight size={14} />
        </a>
      </footer>
    </main>
  );
}
