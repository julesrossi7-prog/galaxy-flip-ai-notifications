import { useId, type CSSProperties } from "react";

export type MotionSettings = { stack: number; depth: number; momentum: number };
export const DEFAULT_MOTION: MotionSettings = { stack: 1, depth: 18, momentum: 40 };

function ParameterSlider({ label, description, value, min, max, display, onChange }: {
  label: string;
  description: string;
  value: number;
  min: number;
  max: number;
  display: string;
  onChange: (value: number) => void;
}) {
  const id = useId();
  return (
    <label className="parameter-slider" style={{ "--progress": `${(value - min) / (max - min) * 100}%` } as CSSProperties}>
      <span className="parameter-slider-track" aria-hidden="true">
        <span className="parameter-slider-ticks" />
        <span className="parameter-slider-fill" />
        <span className="parameter-slider-handle" />
      </span>
      <span className="parameter-slider-label">{label}</span>
      <span className="parameter-slider-value" aria-hidden="true">{display}</span>
      <input type="range" min={min} max={max} step={1} value={value}
        aria-label={label} aria-valuetext={display} aria-describedby={id}
        onChange={(event) => onChange(Number(event.target.value))} />
      <span className="motion-sr-only" id={id}>{description}</span>
    </label>
  );
}

export function MotionParameters({ value, onChange }: {
  value: MotionSettings;
  onChange: (value: MotionSettings) => void;
}) {
  const update = (key: keyof MotionSettings, next: number) =>
    onChange({ ...value, [key]: next });
  return (
    <section className="motion-parameters" aria-label="Motion settings">
      <div className="motion-parameters-heading">
        <span>Motion settings</span>
        <button onClick={() => onChange({ ...DEFAULT_MOTION })}>Reset</button>
      </div>
      <ParameterSlider label="Stack" description="More layers make the cards smaller and reveal more cards above and below."
        value={value.stack} min={1} max={3} display={`${value.stack} ${value.stack === 1 ? "layer" : "layers"}`}
        onChange={(next) => update("stack", next)} />
      <ParameterSlider label="Depth" description="Adjust the rear cards' tilt and distance behind the front card."
        value={value.depth} min={0} max={45} display={`${value.depth}°`}
        onChange={(next) => update("depth", next)} />
      <ParameterSlider label="Momentum" description="Adjust how far a swipe glides after you release it."
        value={value.momentum} min={0} max={100} display={`${value.momentum}%`}
        onChange={(next) => update("momentum", next)} />
      <p className="motion-parameters-help">Size + layers · 3D tilt · Swipe glide</p>
    </section>
  );
}
