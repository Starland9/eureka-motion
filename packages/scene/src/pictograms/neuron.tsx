import { hatch, inCircle } from "./hatch";
import { arc, circle, cubics, open, type Cubic, type Pt } from "./shapes";
import { Fine, hatchGap, Line, Solid, type DrawingProps } from "./pen";

const CENTRE: Pt = [29, 31];
const TIPS: Pt[] = [
  [18, 24],
  [30, 18],
  [40, 25],
  [38, 40],
  [19, 38],
];
const PULL = 0.3;
const NUCLEUS: Pt = [29, 31];
const NUCLEUS_R = 6.5;

const toward = (from: Pt, to: Pt, t: number): Pt => [
  from[0] + (to[0] - from[0]) * t,
  from[1] + (to[1] - from[1]) * t,
];

const soma = cubics(
  TIPS[0]!,
  ...TIPS.map((tip, i): Cubic => {
    const next = TIPS[(i + 1) % TIPS.length]!;
    return [toward(tip, CENTRE, PULL), toward(next, CENTRE, PULL), next];
  }),
);

const KAPPA = 0.5523;

function capsule(a: number, b: number): string {
  const k = KAPPA * b;
  const line = (from: Pt, to: Pt): Cubic => [toward(from, to, 1 / 3), toward(from, to, 2 / 3), to];
  return cubics(
    [-a + b, -b],
    line([-a + b, -b], [a - b, -b]),
    [
      [a - b + k, -b],
      [a, -k],
      [a, 0],
    ],
    [
      [a, k],
      [a - b + k, b],
      [a - b, b],
    ],
    line([a - b, b], [-a + b, b]),
    [
      [-a + b - k, b],
      [-a, k],
      [-a, 0],
    ],
    [
      [-a, -k],
      [-a + b - k, -b],
      [-a + b, -b],
    ],
  ).d;
}

const AXON_FROM = TIPS[3]!;
const AXON_TO: Pt = [73, 75];
const AXON_LENGTH = Math.hypot(AXON_TO[0] - AXON_FROM[0], AXON_TO[1] - AXON_FROM[1]);
const ANGLE = (Math.atan2(AXON_TO[1] - AXON_FROM[1], AXON_TO[0] - AXON_FROM[0]) * 180) / Math.PI;
const SHEATH_CENTRES = [10, 25, 40];
const COARSE_SHEATH_CENTRES = [14, 36];
const sheath = capsule(6, 3.6);

const BRANCHES: Pt[] = [
  [88, 68],
  [90, 84],
  [74, 89],
];

const SHADING_CACHE_LIMIT = 16;
const shadingByGap = new Map<number, string>();

function shading(gap: number): string {
  let d = shadingByGap.get(gap);
  if (d === undefined) {
    d = hatch(inCircle(NUCLEUS[0], NUCLEUS[1], NUCLEUS_R), gap, undefined, 2);
    if (shadingByGap.size >= SHADING_CACHE_LIMIT) shadingByGap.clear();
    shadingByGap.set(gap, d);
  }
  return d;
}

export function Neuron({ pen }: DrawingProps) {
  return (
    <>
      <Line
        pen={pen}
        d={
          arc([18, 24], [11, 15], 20, 20, 0) +
          arc([30, 18], [31, 9], 30, 30, 1) +
          arc([40, 25], [50, 17], 20, 20, 0) +
          arc([19, 38], [10, 44], 20, 20, 1)
        }
      />
      {pen.coarse ? null : (
        <Line
          pen={pen}
          d={
            open([11, 15], [9, 9]) +
            open([11, 15], [17, 11]) +
            open([17, 11], [16, 8.5]) +
            open([50, 17], [48, 9]) +
            open([50, 17], [58, 15]) +
            open([58, 15], [62, 9]) +
            open([58, 15], [66, 17]) +
            open([10, 44], [8, 52]) +
            open([10, 44], [16, 51]) +
            open([16, 51], [14, 57]) +
            open([16, 51], [22, 54])
          }
        />
      )}
      <Line
        pen={pen}
        d={open(AXON_FROM, AXON_TO) + BRANCHES.map(([x, y]) => open(AXON_TO, [x, y])).join("")}
      />
      <Solid pen={pen} d={soma.d} />
      <Solid pen={pen} d={circle(NUCLEUS[0], NUCLEUS[1], NUCLEUS_R)} />
      <Fine pen={pen} d={shading(hatchGap(pen, 2.6))} />
      {(pen.coarse ? COARSE_SHEATH_CENTRES : SHEATH_CENTRES).map((distance) => {
        const x = AXON_FROM[0] + ((AXON_TO[0] - AXON_FROM[0]) * distance) / AXON_LENGTH;
        const y = AXON_FROM[1] + ((AXON_TO[1] - AXON_FROM[1]) * distance) / AXON_LENGTH;
        return (
          <g key={distance} transform={`translate(${x} ${y}) rotate(${ANGLE})`}>
            <Solid pen={pen} d={sheath} />
          </g>
        );
      })}
      <Solid pen={pen} d={BRANCHES.map(([x, y]) => circle(x, y, 2.8)).join("")} />
    </>
  );
}
