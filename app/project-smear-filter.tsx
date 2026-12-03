import type { Ref } from "react";
import { transitionStyles, type TransitionStyle } from "./transition-style";

const revealDirection = `data:image/svg+xml,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none">
    <defs>
      <linearGradient id="field" x1="100%" y1="0%" x2="15%" y2="100%">
        <stop stop-color="#242424"/>
        <stop offset=".55" stop-color="#898989"/>
        <stop offset="1" stop-color="#eeeeee"/>
      </linearGradient>
    </defs>
    <rect width="100" height="100" fill="url(#field)"/>
  </svg>
`)}`;

function filterTimeline(style: TransitionStyle) {
  return { begin: "indefinite", dur: `${transitionStyles[style].duration}ms`, fill: "freeze" };
}

export function ProjectSmearFilter({
  filterRef,
  style,
}: {
  filterRef: Ref<SVGFilterElement>;
  style: TransitionStyle;
}) {
  return (
    <svg className="project-smear-filter" width="0" height="0" aria-hidden="true">
      <defs>
        <filter
          ref={filterRef}
          id="project-smear"
          x="0%"
          y="0%"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          {style === "luma-dissolve" ? <LumaDissolveFilter /> : <LegacyBleedFilter />}
        </filter>
      </defs>
    </svg>
  );
}

function LegacyBleedFilter() {
  const timeline = filterTimeline("pixel-bleed");
  return (
    <>
      {/* Keep the tear texture finer than the broad regions that reveal Pulse. */}
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.034 0.018"
        numOctaves={1}
        seed={7}
        result="tears"
      />
      <feComponentTransfer in="tears" result="offsets">
        <feFuncR type="discrete" tableValues=".26 .38 .46 .54 .62 .74" />
        <feFuncG type="linear" slope={0.54} intercept={0.23} />
      </feComponentTransfer>
      <feDisplacementMap
        in="SourceGraphic"
        in2="offsets"
        scale={0}
        xChannelSelector="R"
        yChannelSelector="G"
        result="streaks"
      >
        <animate
          {...timeline}
          attributeName="scale"
          keyTimes="0;.18;.62;1"
          values="0;12;55;15"
        />
      </feDisplacementMap>
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.008 0.006"
        numOctaves={3}
        seed={19}
        result="patch-noise"
      />
      <feComponentTransfer in="patch-noise" result="patches">
        <feFuncA type="linear" slope={0} intercept={1} />
      </feComponentTransfer>
      <feImage href={revealDirection} preserveAspectRatio="none" result="direction" />
      <feComposite
        in="direction"
        in2="patches"
        operator="arithmetic"
        k2={0.48}
        k3={0.52}
        result="arrival"
      />
      {/* Move the arrival field into alpha to control where the old page stays. */}
      <feColorMatrix
        in="arrival"
        type="matrix"
        values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0"
        result="arrival-alpha"
      />
      <feComponentTransfer in="arrival-alpha" result="remaining">
        <feFuncA type="linear" slope={32} intercept={1}>
          <animate
            {...timeline}
            attributeName="intercept"
            keyTimes="0;.13;.53;.84;1"
            values="1;-4.8;-16;-25.8;-33"
          />
        </feFuncA>
      </feComponentTransfer>
      <feComponentTransfer in="arrival-alpha" result="edge-extent">
        <feFuncA type="linear" slope={32} intercept={2}>
          <animate
            {...timeline}
            attributeName="intercept"
            keyTimes="0;.13;.53;.84;1"
            values="2;-3.8;-15;-24.8;-32"
          />
        </feFuncA>
      </feComponentTransfer>
      <feComposite in="edge-extent" in2="remaining" operator="out" result="edge" />
      <feFlood floodColor="#624b61" floodOpacity=".22" result="tint" />
      <feComposite in="tint" in2="edge" operator="in" result="tinted-edge" />
      <feComposite in="streaks" in2="remaining" operator="in" result="old-page" />
      <feMerge>
        <feMergeNode in="old-page" />
        <feMergeNode in="tinted-edge" />
      </feMerge>
    </>
  );
}

function LumaDissolveFilter() {
  const timeline = filterTimeline("luma-dissolve");
  return (
    <>
      <feImage data-reveal-map="" preserveAspectRatio="none" result="exposure" />
      <feComposite in="exposure" in2="SourceGraphic" operator="arithmetic" k2={0.78} k3={0.22} />
      <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .299 .587 .114 0 0" />
      <feComponentTransfer result="remaining">
        <feFuncA type="linear" slope={-48} intercept={49.46}>
          {/* The spline follows the same quadratic exposure ramp as the shader. */}
          <animate {...timeline} attributeName="intercept" values="49.46;-0.46"
            calcMode="spline" keyTimes="0;1" keySplines=".333333 .2 .666667 .533333" />
        </feFuncA>
      </feComponentTransfer>
      <feComposite in="SourceGraphic" in2="remaining" operator="in" />
    </>
  );
}
