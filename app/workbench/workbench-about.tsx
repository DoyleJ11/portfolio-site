import { useCallback, useEffect, useRef, useState } from "react";
import { aboutEducation, aboutPhotos, photoIntervalMs } from "./about-content";
import { useReducedMotion } from "../preferences/motion-preference";
import "./workbench-about.css";

function AboutPhotos() {
  const reducedMotion = useReducedMotion(true);
  const carousel = useRef<HTMLDivElement>(null);
  const pointerPlayIntent = useRef(false);
  const requestedSlide = useRef(0);
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const rotating =
    playing && !hovered && inView && pageVisible && aboutPhotos.length > 1;

  // Reduced motion starts with a still photo; visitors can explicitly press Play.
  useEffect(() => setPlaying(!reducedMotion), [reducedMotion]);

  useEffect(() => {
    const element = carousel.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.intersectionRatio >= 0.25),
      { threshold: 0.25 },
    );
    observer.observe(element);
    function updateVisibility() {
      setPageVisible(!document.hidden);
    }
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  const advance = useCallback((direction: number) => {
    const index = (requestedSlide.current + direction + aboutPhotos.length) % aboutPhotos.length;
    requestedSlide.current = index;
    const photo = carousel.current?.querySelectorAll<HTMLImageElement>("figure img")[index];
    if (!photo || (photo.complete && photo.naturalWidth)) {
      setCurrent(index);
      return;
    }
    // Keep the current photo visible while the requested one loads. A later
    // click wins, even when the earlier image finishes decoding last.
    photo.loading = "eager";
    const showIfCurrent = () => {
      if (carousel.current && requestedSlide.current === index) setCurrent(index);
    };
    void photo.decode().then(showIfCurrent, showIfCurrent);
  }, []);

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setInterval(() => advance(1), photoIntervalMs);
    return () => window.clearInterval(timer);
  }, [rotating, advance]);

  function move(direction: number) {
    setPlaying(false);
    advance(direction);
  }

  if (aboutPhotos.length === 0) return null;

  return (
    <div
      className="about-photos"
      ref={carousel}
      role="group"
      aria-roledescription="carousel"
      aria-label="Life outside of code"
      data-live-carousel
      data-reduced-motion={reducedMotion}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setPlaying(false);
      }}
    >
      <div className="about-photo-stack">
        <div
          className="about-photo-stage"
          aria-live={rotating ? "off" : "polite"}
          aria-atomic="false"
        >
          {aboutPhotos.map((photo, index) => (
            <figure
              className="about-photo-slide"
              key={photo.src}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${aboutPhotos.length}`}
              aria-hidden={index !== current}
            >
              <img
                src={photo.src}
                srcSet={`${photo.small} 1x, ${photo.src} 2x`}
                data-frame-exclude
                loading="lazy"
                alt={photo.alt}
                width={800}
                height={960}
                decoding="async"
                style={{ objectPosition: photo.position }}
              />
              <figcaption>{photo.caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>
      {aboutPhotos.length > 1 && (
        <div className="about-photo-controls">
          <button
            type="button"
            className="about-photo-play"
            aria-label={
              playing ? "Pause photo rotation" : "Start photo rotation"
            }
            // Remember the pointer action before focus itself pauses rotation.
            onPointerDown={() => {
              pointerPlayIntent.current = !playing;
            }}
            onClick={(event) =>
              setPlaying(
                event.detail === 0 ? !playing : pointerPlayIntent.current,
              )
            }
          >
            <span aria-hidden="true">{playing ? "Ⅱ" : "▷"}</span>
            <span>{playing ? "Pause" : "Play"}</span>
          </button>
          <div className="about-photo-paging">
            <button
              type="button"
              aria-label="Previous photo"
              onClick={() => move(-1)}
            >
              <span aria-hidden="true">←</span>
            </button>
            <span className="about-photo-count" aria-hidden="true">
              {String(current + 1).padStart(2, "0")} <span>/</span>{" "}
              {String(aboutPhotos.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              aria-label="Next photo"
              onClick={() => move(1)}
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function WorkbenchAbout() {
  return (
    <section
      className="workbench-about"
      id="about"
      aria-labelledby="about-heading"
    >
      <div className="about-copy">
        <p className="about-eyebrow">A little about me</p>
        <h2 id="about-heading">Hi, I’m Jackson.</h2>
        <div className="about-bio">
          <p>
            I'm a new grad software engineer with a particular interest in how
            software looks, feels, and works. I enjoy bringing ideas to life
            through code, and I'm currently looking for opportunities in frontend
            or full-stack development.
          </p>
          <p>
            Outside of software, I'm usually building furniture, climbing the
            ranked ladder in a video game, or slowly getting better at piano and
            Chinese. I tend to get pretty invested in whatever I'm learning, and
            there's almost always something new I'm working on.
          </p>
        </div>
        <div className="about-details">
          <p className="about-education">
            <span>Education</span>
            {aboutEducation.school}
            <small>{aboutEducation.degree}</small>
          </p>
          <p>Seattle, WA</p>
          <a className="about-resume" href="/Doyle_Resume.pdf" download>
            Download résumé <span aria-hidden="true">↓</span>
          </a>
        </div>
      </div>
      <AboutPhotos />
    </section>
  );
}
