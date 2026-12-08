import { useLayoutEffect, useRef, useState, type MouseEvent } from "react";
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
  useReducedMotion,
} from "../preferences/motion-preference";
import { ProjectSmearFilter } from "../effects/transitions/project-smear-filter";
import { playPageBleed, type PageBleedSnapshot } from "../effects/transitions/play-page-bleed";
import { TestingMenu } from "../layout/testing-menu";
import { defaultTransition, transitionPreference, type TransitionStyle } from "../effects/transitions/transition-style";
import { usePreparedPageFrame } from "../effects/transitions/use-prepared-page-frame";
import { captureTransitionArtwork } from "../effects/transitions/transition-artwork";
import { SiteFooter } from "../layout/site-footer";

type OutgoingPane = PageBleedSnapshot & {
  locationKey: string;
  destination: string;
};

export default function PortfolioLayout() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const reducedMotion = useReducedMotion();
  const atWorkbench = Boolean(matchPath("/workbench", location.pathname));
  const atProject = Boolean(matchPath("/projects/:project", location.pathname));
  const header = useRef<HTMLElement>(null);
  const pane = useRef<HTMLDivElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const overlaySource = useRef<HTMLDivElement>(null);
  const overlayCanvas = useRef<HTMLCanvasElement>(null);
  const filter = useRef<SVGFilterElement>(null);
  const outgoing = useRef<OutgoingPane | null>(null);
  const [playbackStyle, setPlaybackStyle] = useState<TransitionStyle>(defaultTransition);
  // Long case studies use the SVG transition fallback; cache the shorter Workbench.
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
      !(atWorkbench || atProject) ||
      isMotionReduced() ||
      !pane.current
    ) {
      return;
    }

    const bounds = pane.current.getBoundingClientRect();
    // The shader and fallback keep this selection for the entire navigation.
    setPlaybackStyle(transitionPreference.get());
    // Cover the full viewport when there is no toolbar to keep above the effect.
    const top = header.current?.getBoundingClientRect().bottom ?? 0;
    const paneOffsetTop = bounds.top - top;
    const markup = pane.current.cloneNode(true) as HTMLDivElement;
    markup.querySelectorAll("link").forEach((node) => node.remove());
    markup.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
    markup.style.top = `${paneOffsetTop}px`;
    markup.style.left = `${bounds.left}px`;
    markup.style.width = `${bounds.width}px`;

    const frame = preparedFrame.current;
    const livePhotos = pane.current.querySelector("[data-live-carousel]")?.getBoundingClientRect();
    // Keep an on-screen carousel current instead of using its older cached photo.
    const photosVisible = livePhotos && livePhotos.bottom > top && livePhotos.top < window.innerHeight;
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
      frame: frameMatchesPane && artwork !== null && !photosVisible ? frame : null,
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
    const incomingPane = pane.current;
    if (
      navigationType === "POP" ||
      location.pathname !== snapshot.destination ||
      !layer ||
      !source ||
      !canvas ||
      !svgFilter ||
      !incomingPane
    ) {
      return;
    }

    return playPageBleed({ layer, source, canvas, filter: svgFilter }, snapshot, incomingPane, playbackStyle);
  }, [location.key, location.pathname, navigationType, reducedMotion, playbackStyle]);

  return (
    <>
      <div onClickCapture={captureOutgoingPane}>
        {/* <header className="site-bar" ref={header}>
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
            <TestingMenu key={location.key} />
          </div>
        </header> */}
        <div className="portfolio-pane" id="page-top" ref={pane}>
          <Outlet />
          <SiteFooter />
        </div>
      </div>
      <ProjectSmearFilter filterRef={filter} style={playbackStyle} />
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
