import { hatch, inPolygon, minus } from "./hatch";
import { Fine, hatchGap, Solid, type DrawingProps } from "./pen";
import { arc, open, type Pt } from "./shapes";

const CX = 50;
const BASE_Y = 74;
const RX = 34;
const RY = 11;
const APEX: Pt = [CX, 10];
const LEFT: Pt = [CX - RX, BASE_Y];
const RIGHT: Pt = [CX + RX, BASE_Y];

const STEPS = 32;
const front: Pt[] = Array.from({ length: STEPS + 1 }, (_, i) => {
  const t = (Math.PI * i) / STEPS;
  return [CX + RX * Math.cos(t), BASE_Y + RY * Math.sin(t)];
});

const body = `${open(APEX, RIGHT)}A${RX} ${RY} 0 0 1 ${LEFT[0]} ${LEFT[1]}Z`;

const SHADE_X = 20;
const SHADE_Y = 7;
const SHADE_ANGLE = -62;
const SHADING_CACHE_LIMIT = 16;
const shadingByGap = new Map<number, string>();

function shading(gap: number): string {
  let d = shadingByGap.get(gap);
  if (d === undefined) {
    const region = inPolygon([APEX, ...front]);
    d = hatch(
      minus(region, (x, y) => region(x + SHADE_X, y + SHADE_Y)),
      gap,
      SHADE_ANGLE,
    );
    if (shadingByGap.size >= SHADING_CACHE_LIMIT) shadingByGap.clear();
    shadingByGap.set(gap, d);
  }
  return d;
}

export function Cone({ pen }: DrawingProps) {
  return (
    <>
      <Solid pen={pen} d={body} />
      {pen.coarse ? null : <Fine pen={pen} d={arc(LEFT, RIGHT, RX, RY, 1)} />}
      <Fine pen={pen} d={shading(hatchGap(pen, 3.5))} />
    </>
  );
}
