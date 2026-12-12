import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { href, Link, useNavigate } from "react-router";
import { isMotionReduced, useReducedMotion } from "../preferences/motion-preference";
import nameCollage from "../assets/collageTitle_01.webp";
import coast from "../assets/workbench-coast.webp";
import bracket from "../assets/workbench-bracket.svg";
import { useEntryViewport, type MonitorFlight } from "./monitor-entry";

const MonitorScene = lazy(() => import("./monitor-scene"));

class SceneBoundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function MonitorPreview() {
  const reduced = useReducedMotion(true);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [visible, setVisible] = useState(true);
  const [flight, setFlight] = useState<MonitorFlight | null>(null);
  const canvas = useRef<HTMLSpanElement>(null);
  const frame = useRef<HTMLSpanElement>(null);
  const navigating = useRef(false);
  const navigate = useNavigate();
  const onReady = useCallback(() => setReady(true), []);
  const onFailure = useCallback(() => setFailed(true), []);

  useEffect(() => {
    if (reduced) setReady(false);
  }, [reduced]);

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    let inView = true;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer.observe(element);
    element.addEventListener("webglcontextlost", onFailure, true);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      element.removeEventListener("webglcontextlost", onFailure, true);
      document.removeEventListener("visibilitychange", update);
    };
  }, [onFailure]);

  const live = !reduced && !failed;
  useEntryViewport(!!flight);

  const enter = useCallback((powerOn: boolean) => {
    if (navigating.current) return;
    navigating.current = true;
    void navigate(href("/workbench"), { state: powerOn ? { monitorPowerOn: true } : null });
  }, [navigate]);
  const onArrival = useCallback(() => enter(!isMotionReduced()), [enter]);
  useEffect(() => {
    if (flight && (!live || document.hidden)) enter(false);
  }, [flight, live, visible, enter]);

  function activate(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
        event.altKey || event.shiftKey || !ready || !live || isMotionReduced()) return;
    if (!frame.current || !canvas.current) return;
    event.preventDefault();
    if (flight) return;
    setFlight({
      started: performance.now(),
      frame: frame.current.getBoundingClientRect(),
      canvas: canvas.current,
    });
  }

  return (
    <div className="monitor-preview" data-flying={flight ? "" : undefined}>
      {flight && <>
        <link rel="preload" as="image" href={nameCollage} />
        <link rel="preload" as="image" href={coast} />
        <link rel="preload" as="image" href={bracket} />
      </>}
      <Link to={href("/workbench")} prefetch="render" className="monitor-button" onClick={activate}>
        <span className="monitor-frame" ref={frame} aria-hidden="true">
          <img className="monitor-poster" hidden={live && ready} alt="" width="800" height="720"
            src="/models/raster-15-off.webp" />
          {live && (
            <span className="monitor-stage">
              <span className="monitor-canvas" ref={canvas} style={flight ? {
                left: flight.frame.left, top: flight.frame.top,
                width: flight.frame.width, height: flight.frame.height,
              } : undefined}>
                <SceneBoundary onFailure={onFailure}>
                  <Suspense fallback={null}>
                    <MonitorScene flight={flight} onReady={onReady} onArrival={onArrival} active={visible || !!flight} />
                  </Suspense>
                </SceneBoundary>
              </span>
            </span>
          )}
        </span>
        <span className="monitor-cue">
          <svg aria-hidden="true" width="15" height="17" viewBox="0 0 15 17" fill="none">
            <path d="m2 1 10.7 7.7-5 .9 2.7 4.7-2 1.1-2.7-4.8-3 3.9L2 1Z"
              stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" />
          </svg>
          Power on &amp; enter
        </span>
      </Link>
    </div>
  );
}
