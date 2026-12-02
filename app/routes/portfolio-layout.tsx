import { useLayoutEffect, useRef, type MouseEvent } from "react";
import {
  href,
  Link,
  matchPath,
  NavLink,
  Outlet,
  useLocation,
  useNavigationType,
} from "react-router";
import {
  isMotionReduced,
  MotionToggle,
  useReducedMotion,
} from "../motion-preference";
import { ProjectSmearFilter } from "../project-smear-filter";
import { playPageBleed, type PageBleedSnapshot } from "../play-page-bleed";
import { RetroEffectSelect } from "../retro-preference";
import { usePreparedPageFrame } from "../use-prepared-page-frame";
import { captureTransitionArtwork } from "../transition-artwork";

type OutgoingPane = PageBleedSnapshot & {
  locationKey: string;
  destination: string;
};

export default function PortfolioLayout() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const reducedMotion = useReducedMotion();
  const atWorkbench = Boolean(matchPath("/workbench", location.pathname));
  const header = useRef<HTMLElement>(null);
  const pane = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const overlaySource = useRef<HTMLDivElement>(null);
  const overlayCanvas = useRef<HTMLCanvasElement>(null);
  const filter = useRef<SVGFilterElement>(null);
  const outgoing = useRef<OutgoingPane | null>(null);
  const preparedFrame = usePreparedPageFrame(pane, atWorkbench && !reducedMotion);

  function captureOutgoingPane(event: MouseEvent<HTMLDivElement>) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    ) {
      return;
    }

    const link = event.target instanceof Element
      ? event.target.closest<HTMLAnchorElement>("a[href]")
      : null;
    if (
      !link ||
      (link.target && link.target !== "_self") ||
      link.hasAttribute("download")
    ) {
      return;
    }

    outgoing.current = null;
    if (
      !link.hasAttribute("data-project-smear") ||
      !atWorkbench ||
      isMotionReduced() ||
      !pane.current ||
      !header.current
    ) {
      return;
    }

    const bounds = pane.current.getBoundingClientRect();
    const top = header.current.getBoundingClientRect().bottom;
    const paneOffsetTop = bounds.top - top;
    const markup = pane.current.cloneNode(true) as HTMLDivElement;
    markup.querySelectorAll("link").forEach((node) => node.remove());
    markup.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
    markup.style.top = `${paneOffsetTop}px`;
    markup.style.left = `${bounds.left}px`;
    markup.style.width = `${bounds.width}px`;

    const frame = preparedFrame.current;
    const artwork = captureTransitionArtwork(pane.current, markup, top);
    const frameMatchesPane =
      frame?.width === pane.current.clientWidth &&
      frame.height === pane.current.clientHeight;
    outgoing.current = {
      locationKey: location.key,
      destination: link.pathname,
      markup,
      top,
      paneOffsetTop,
      paneOffsetLeft: bounds.left,
      artwork: artwork ?? [],
      frame: frameMatchesPane && artwork !== null ? frame : null,
    };
  }

  useLayoutEffect(() => {
    if (reducedMotion) {
      outgoing.current = null;
      return;
    }

    const snapshot = outgoing.current;
    if (!snapshot || snapshot.locationKey === location.key) return;

    outgoing.current = null;
    const layer = overlay.current;
    const source = overlaySource.current;
    const canvas = overlayCanvas.current;
    const svgFilter = filter.current;
    if (
      navigationType === "POP" ||
      location.pathname !== snapshot.destination ||
      !layer ||
      !source ||
      !canvas ||
      !svgFilter
    ) {
      return;
    }

    return playPageBleed({ layer, source, canvas, filter: svgFilter }, snapshot);
  }, [location.key, location.pathname, navigationType, reducedMotion]);

  return (
    <>
      <div onClickCapture={captureOutgoingPane}>
        <header className="site-bar" ref={header}>
          <div className="site-bar-inner">
            <Link className="site-brand" to={href("/")}>
              Jackson Doyle
            </Link>
            <nav className="site-nav" aria-label="Portfolio">
              <NavLink to={href("/workbench")}>Workbench</NavLink>
              <NavLink
                to={href("/projects/pulse")}
                data-project-smear
                prefetch="intent"
              >
                Pulse
              </NavLink>
            </nav>
            <div className="site-settings">
              <RetroEffectSelect />
              <MotionToggle />
            </div>
          </div>
        </header>
        <div className="portfolio-pane" ref={pane}>
          <Outlet />
        </div>
      </div>
      <ProjectSmearFilter filterRef={filter} />
      <div className="project-smear" ref={overlay} hidden inert aria-hidden="true">
        <div className="project-smear-source" ref={overlaySource} />
        <canvas
          className="project-smear-canvas"
          ref={overlayCanvas}
          width={1}
          height={1}
        />
      </div>
    </>
  );
}
