import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { GripVertical, Minus, SlidersHorizontal } from "lucide-react";

type Point = { x: number; y: number };

export function FloatingController({ collapsed, onCollapse, toolbar, children }: {
  collapsed: boolean;
  onCollapse: (collapsed: boolean) => void;
  toolbar: ReactNode;
  children: ReactNode;
}) {
  const panel = useRef<HTMLElement>(null);
  const gesture = useRef<{ id: number; x: number; y: number; origin: Point } | null>(null);
  const [position, setPosition] = useState<Point | null>(null);
  const [dragging, setDragging] = useState(false);
  const contentId = useId();

  const constrain = (point: Point): Point => {
    const rect = panel.current!.getBoundingClientRect();
    return {
      x: Math.max(8, Math.min(point.x, window.innerWidth - rect.width - 8)),
      y: Math.max(8, Math.min(point.y, window.innerHeight - rect.height - 8)),
    };
  };

  useLayoutEffect(() => {
    const keepOnScreen = () => setPosition(current => {
      if (!current) return current;
      const next = constrain(current);
      return next.x === current.x && next.y === current.y ? current : next;
    });
    keepOnScreen();
    window.addEventListener("resize", keepOnScreen);
    return () => window.removeEventListener("resize", keepOnScreen);
  }, [collapsed]);

  const release = () => {
    gesture.current = null;
    setDragging(false);
  };

  return (
    <aside ref={panel} className={`floating-controller${collapsed ? " is-collapsed" : ""}`}
      aria-label="Prototype controls" data-dragging={dragging}
      style={position ? { left: position.x, top: position.y, right: "auto", bottom: "auto", transform: "none" } : undefined}>
      <div className="floating-controller-toolbar">
        <button className="controller-drag" aria-label="Move controller" title="Drag to move · arrow keys to reposition"
          onPointerDown={event => {
            if (event.button !== 0 || gesture.current) return;
            const rect = panel.current!.getBoundingClientRect();
            gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, origin: { x: rect.x, y: rect.y } };
            event.currentTarget.setPointerCapture(event.pointerId);
            setDragging(true);
          }}
          onPointerMove={event => {
            const drag = gesture.current;
            if (!drag || drag.id !== event.pointerId) return;
            setPosition(constrain({ x: drag.origin.x + event.clientX - drag.x, y: drag.origin.y + event.clientY - drag.y }));
          }}
          onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}
          onKeyDown={event => {
            const directions: Record<string, Point> = { ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 }, ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 } };
            const direction = directions[event.key];
            if (!direction && event.key !== "Home") return;
            event.preventDefault();
            event.stopPropagation();
            if (event.key === "Home") { setPosition(null); return; }
            const rect = panel.current!.getBoundingClientRect();
            const step = event.shiftKey ? 40 : 10;
            setPosition(constrain({ x: rect.x + direction.x * step, y: rect.y + direction.y * step }));
          }}>
          <GripVertical size={15} />
        </button>
        {!collapsed && toolbar}
        <button className="controller-collapse" aria-label={collapsed ? "Expand controller" : "Collapse controller"}
          title={collapsed ? "Show controls" : "Hide controls"} aria-expanded={!collapsed} aria-controls={contentId}
          onClick={() => onCollapse(!collapsed)}>
          {collapsed ? <SlidersHorizontal size={15} /> : <Minus size={15} />}
        </button>
      </div>
      <div id={contentId} hidden={collapsed}>{children}</div>
    </aside>
  );
}
