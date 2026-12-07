import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { entry, useEntryViewport } from "./monitor-entry";

export function WorkbenchPowerOn({ onFinish }: { onFinish: () => void }) {
  const layer = useRef<HTMLDivElement>(null);
  useEntryViewport(true);
  useLayoutEffect(() => {
    layer.current?.closest("main")?.focus({ preventScroll: true });
  }, []);

  return <div className="crt-power-on" ref={layer} aria-hidden="true"
    style={{ "--power-on-time": `${entry.powerOnMs}ms` } as CSSProperties}
    onAnimationEnd={(event) => {
      if (event.animationName === "crt-open") onFinish();
    }}>
    <div className="crt-shutter crt-upper" />
    <div className="crt-shutter crt-lower" />
    <div className="crt-phosphor" />
  </div>;
}
