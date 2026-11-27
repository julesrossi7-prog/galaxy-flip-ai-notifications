import { AnimatePresence } from "motion/react";
import { BatteryFull, Signal, Wifi } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { scenarios } from "../scenarios";
import {
  AmbientBackground,
  NotificationCarousel,
  PaginationIndicator,
} from "./NotificationCarousel";
import {
  ActionConfirmation,
  AIActionPill,
  ConversationalPill,
  type Interaction,
} from "./Actions";

export function CoverScreen({
  index,
  direction,
  select,
  device,
  onState,
}: {
  index: number;
  direction: number;
  select: (index: number) => void;
  device: boolean;
  onState: (state: string) => void;
}) {
  const [suggested, setSuggested] = useState(false);
  const [interaction, setInteraction] = useState<Interaction | null>(null);
  const [scale, setScale] = useState(1);
  const wrapper = useRef<HTMLDivElement>(null);
  const scenario = scenarios[index];
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setScale(entry.contentRect.width / 500),
    );
    if (wrapper.current) observer.observe(wrapper.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    setSuggested(false);
    setInteraction(null);
    const timer = setTimeout(() => setSuggested(true), 1500);
    return () => clearTimeout(timer);
  }, [index]);
  useEffect(() => {
    onState(
      interaction
        ? interaction.complete
          ? "Completed"
          : interaction.kind === "conversation"
            ? "Conversation"
            : "Confirmation"
        : suggested
          ? "Actions suggested"
          : "Cover idle",
    );
  }, [interaction, suggested, onState]);
  useEffect(() => {
    if (!interaction?.complete) return;
    const timer = setTimeout(() => setInteraction(null), 5000);
    return () => clearTimeout(timer);
  }, [interaction]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (
        interaction ||
        (e.target instanceof HTMLElement &&
          (e.target.matches("input,textarea,select") ||
            e.target.isContentEditable))
      )
        return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        select((index + (e.key === "ArrowRight" ? 1 : 3)) % 4);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [index, interaction, select]);
  return (
    <div ref={wrapper} className="device-wrapper">
      <div
        className={`device ${device ? "hardware" : "interface"}`}
        style={{ transform: `scale(${scale})` }}
      >
        <div className="cover-screen">
          <AmbientBackground color={scenario.color} />
          <div className="cover-base" inert={!!interaction}>
            <div className="status-bar">
              <span>{index === 3 ? "12:10" : "8:12"}</span>
              <span>
                <Signal size={13} />
                <Wifi size={14} />
                <BatteryFull size={19} />
              </span>
            </div>
            <div className="date-label">{scenario.time}</div>
            <NotificationCarousel
              scenario={scenario}
              direction={direction}
              change={(d) => select((index + d + 4) % 4)}
              disabled={!!interaction}
            />
            <PaginationIndicator index={index} select={select} />
            <div className="action-area" key={scenario.id}>
              {scenario.actions.map((action, i) => (
                <AIActionPill
                  key={action.label}
                  action={action}
                  order={i}
                  suggested={suggested}
                  onClick={() =>
                    setInteraction({ kind: "action", action, complete: false })
                  }
                />
              ))}
            </div>
            <ConversationalPill
              scenario={scenario}
              onClick={() =>
                setInteraction({
                  kind: "conversation",
                  action: scenario.actions[scenario.conversationAction],
                  complete: false,
                })
              }
            />
          </div>
          <AnimatePresence>
            {interaction && (
              <ActionConfirmation
                interaction={interaction}
                scenario={scenario}
                confirm={() =>
                  setInteraction({ ...interaction, complete: true })
                }
                close={() => setInteraction(null)}
              />
            )}
          </AnimatePresence>
          {device && (
            <div className="cameras" aria-hidden="true">
              <div className="lens">
                <span />
              </div>
              <div className="lens">
                <span />
              </div>
              <i />
            </div>
          )}
          <div className="home-indicator" />
        </div>
        {device && (
          <>
            <div className="side-button" />
            <div className="hinge" />
          </>
        )}
      </div>
    </div>
  );
}
