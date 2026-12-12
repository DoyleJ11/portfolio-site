import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import nameCollage from "../assets/collageTitle_01.webp";

const name = "Jackson Doyle";
const firstNameLength = name.indexOf(" ");
const letters = name.replace(" ", "").split("");
const cropWidth = 1086;
const cropHeight = 205;

// The shared edges follow the overlapping paper on a 1086 × 205 reference crop.
// Give adjacent pieces a one-pixel overlap to cover antialiasing seams.
const cuts = [
  [[0, 0], [0, 205]],
  [[128, 0], [125, 50], [119, 85], [114, 120], [109, 164], [108, 205]],
  [[199, 0], [200, 65], [201, 106], [200, 205]],
  [[266, 0], [270, 60], [273, 95], [271, 125], [265, 156], [262, 205]],
  [[368, 0], [367, 37], [361, 48], [354, 74], [356, 94], [352, 112], [348, 171], [347, 205]],
  [[432, 0], [431, 38], [431, 114], [430, 148], [426, 170], [428, 205]],
  [[509, 0], [511, 38], [516, 61], [519, 105], [517, 139], [512, 178], [512, 205]],
  [[625, 0], [625, 205]],
  [[736, 0], [738, 45], [739, 82], [736, 124], [737, 147], [728, 172], [728, 205]],
  [[811, 0], [815, 44], [820, 69], [826, 97], [829, 122], [830, 149], [832, 205]],
  [[915, 0], [913, 34], [907, 65], [902, 94], [898, 123], [897, 150], [894, 205]],
  [[972, 0], [975, 48], [975, 67], [978, 105], [978, 147], [980, 180], [980, 205]],
  [[1086, 0], [1086, 205]],
];

const tilts = [0, -5, 0, 4, 0, 0, -4, 0, 5, 0, -4, 0];
const pieces = letters.map((letter, index) => {
  const left = cuts[index];
  const right = cuts[index + 1];
  const points = [
    ...left.map(([x, y]) => [Math.max(0, x - 0.5), y]),
    ...right.map(([x, y]) => [Math.min(cropWidth, x + 0.5), y]).reverse(),
  ];
  const polygon = points.map(([x, y]) => `${x / cropWidth * 100}% ${y / cropHeight * 100}%`).join(", ");
  return {
    letter,
    delay: `${115 + index * 70}ms`,
    clip: `polygon(${polygon})`,
    center: `${(left[0][0] + right[0][0]) / 2 / cropWidth * 100}%`,
    tilt: `${tilts[index]}deg`,
  };
});

export function WorkbenchName({ showPlain, play, onFinish }: {
  showPlain: boolean;
  play: boolean;
  onFinish: () => void;
}) {
  const image = useRef<HTMLImageElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!showPlain || !image.current) return;
    let active = true;
    void image.current.decode().then(
      () => { if (active) setReady(true); },
      () => { if (active) setFailed(true); },
    );
    return () => { active = false; };
  }, [showPlain]);

  const showText = showPlain || failed;
  const swapping = play && ready && !failed;

  return (
    <span className="workbench-name" role="img" aria-label={`${name},`}>
      <img
        className="workbench-name-image"
        ref={image}
        src={nameCollage}
        alt=""
        width={2172}
        height={724}
        data-covered={showText ? "" : undefined}
        onError={() => setFailed(true)}
      />
      {showText && (
        <span
          className="workbench-name-swap"
          aria-hidden="true"
          data-workbench-name-swap
          data-swapping={swapping ? "" : undefined}
          style={{ "--piece-image": `url(${nameCollage})` } as CSSProperties}
        >
          <span className="workbench-name-text">
            {pieces.map(({ letter, delay }, index) => (
              <Fragment key={index}>
                {index === firstNameLength && " "}
                <span style={{ "--swap-delay": delay } as CSSProperties}>{letter}</span>
              </Fragment>
            ))}
          </span>
          {swapping && pieces.map(({ delay, clip, center, tilt }, index) => (
            <span
              className="workbench-name-piece"
              key={index}
              style={{
                "--swap-delay": delay,
                "--piece-clip": clip,
                "--piece-center": center,
                "--piece-tilt": tilt,
              } as CSSProperties}
              onAnimationEnd={index === pieces.length - 1 ? onFinish : undefined}
            />
          ))}
        </span>
      )}
    </span>
  );
}
