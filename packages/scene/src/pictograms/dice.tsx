import { hatch, inPolygon } from "./hatch";
import { Fine, hatchGap, Solid, type DrawingProps } from "./pen";
import { closed, ellipse, type Pt } from "./shapes";

const S = 50;
const DEPTH: Pt = [20, -18];
const ORIGIN: Pt = [15, 34];

const at = (origin: Pt, u: Pt, v: Pt, a: number, b: number): Pt => [
  origin[0] + a * u[0] + b * v[0],
  origin[1] + a * u[1] + b * v[1],
];

const topLeft = ORIGIN;
const topRight: Pt = [ORIGIN[0] + S, ORIGIN[1]];
const bottomLeft: Pt = [ORIGIN[0], ORIGIN[1] + S];
const bottomRight: Pt = [ORIGIN[0] + S, ORIGIN[1] + S];
const behind = ([x, y]: Pt): Pt => [x + DEPTH[0], y + DEPTH[1]];
const backLeft = behind(topLeft);
const backRight = behind(topRight);
const backBottom = behind(bottomRight);

const rightFace: Pt[] = [topRight, backRight, backBottom, bottomRight];

const PIP = 5.2;

function pip(origin: Pt, u: Pt, v: Pt, a: number, b: number): string {
  const [x, y] = at(origin, u, v, a, b);
  const m1: Pt = [u[0] / S, u[1] / S];
  const m2: Pt = [v[0] / S, v[1] / S];
  const p = m1[0] ** 2 + m2[0] ** 2;
  const q = m1[0] * m1[1] + m2[0] * m2[1];
  const s = m1[1] ** 2 + m2[1] ** 2;
  const mean = (p + s) / 2;
  const spread = Math.hypot((p - s) / 2, q);
  const angle = (Math.atan2(2 * q, p - s) * 90) / Math.PI;
  return ellipse(x, y, PIP * Math.sqrt(mean + spread), PIP * Math.sqrt(mean - spread), angle);
}

export function Dice({ pen }: DrawingProps) {
  const front = (a: number, b: number) => pip(ORIGIN, [S, 0], [0, S], a, b);
  const top = (a: number, b: number) => pip(ORIGIN, [S, 0], DEPTH, a, b);
  const side = (a: number, b: number) => pip(topRight, DEPTH, [0, S], a, b);
  return (
    <>
      <Solid pen={pen} d={closed(topLeft, topRight, bottomRight, bottomLeft)} />
      <Solid pen={pen} d={closed(topLeft, backLeft, backRight, topRight)} />
      <Solid pen={pen} d={closed(...rightFace)} />
      {pen.coarse ? null : <Fine pen={pen} d={hatch(inPolygon(rightFace), hatchGap(pen, 4))} />}
      {[front(0.25, 0.25), front(0.5, 0.5), front(0.75, 0.75)].map((d) => (
        <Solid key={d} pen={pen} d={d} />
      ))}
      {[top(0.28, 0.72), top(0.72, 0.28)].map((d) => (
        <Solid key={d} pen={pen} d={d} />
      ))}
      <Solid pen={pen} d={side(0.5, 0.5)} />
    </>
  );
}
