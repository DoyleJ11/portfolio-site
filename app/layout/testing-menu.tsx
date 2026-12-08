import { useEffect, useId, useRef, useState } from "react";
import { MotionToggle } from "../preferences/motion-preference";
import { RetroEffectSelect } from "../effects/retro/retro-preference";
import { transitionPreference, transitionStyles } from "../effects/transitions/transition-style";

export function TestingMenu() {
  const [mode, setMode] = useState<"hover" | "pinned" | null>(null);
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const transition = transitionPreference.useChoice();
  const open = mode !== null;

  useEffect(() => {
    if (!open) return;
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !menu.current?.contains(event.target)) setMode(null);
    }
    function dismissOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (menu.current?.contains(document.activeElement)) trigger.current?.focus();
      setMode(null);
    }
    document.addEventListener("pointerdown", dismissOutside);
    document.addEventListener("keydown", dismissOnEscape);
    return () => {
      document.removeEventListener("pointerdown", dismissOutside);
      document.removeEventListener("keydown", dismissOnEscape);
    };
  }, [open]);

  return (
    <div
      className="testing-menu"
      ref={menu}
      onPointerEnter={({ pointerType }) => {
        if (pointerType === "mouse") setMode(current => current ?? "hover");
      }}
      onPointerLeave={({ currentTarget }) => {
        if (mode === "hover" && !currentTarget.contains(document.activeElement)) setMode(null);
      }}
      onBlur={({ currentTarget, relatedTarget }) => {
        if (relatedTarget && !currentTarget.contains(relatedTarget)) setMode(null);
      }}
    >
      <button
        type="button"
        ref={trigger}
        className="testing-trigger"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setMode(current => current === "pinned" ? null : "pinned")}
      >
        Testing
      </button>
      <div className="testing-popover" id={panelId} hidden={!open}>
        <div className="testing-controls" role="group" aria-label="Testing controls">
          <RetroEffectSelect />
          <label className="retro-effect-select">
            Transition
            <select value={transition} onChange={({ currentTarget }) => transitionPreference.set(currentTarget.value)}>
              {Object.entries(transitionStyles).map(([value, { label }]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
          <MotionToggle />
        </div>
      </div>
    </div>
  );
}
