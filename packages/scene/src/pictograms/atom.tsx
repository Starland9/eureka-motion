import { hatch, inCircle } from "./hatch";
import { Fine, hatchGap, Line, Solid, type DrawingProps, type Pen } from "./pen";
import { circle, ellipse, type Pt } from "./shapes";

const C = 50;
const RX = 41;
const RY = 15;
const TILTS = [0, 60, 120];
const NUCLEUS = 8;

function onOrbit(tilt: number, degrees: number): Pt {
  const t = (degrees * Math.PI) / 180;
  const a = (tilt * Math.PI) / 180;
  const x = RX * Math.cos(t);
  const y = RY * Math.sin(t);
  return [C + x * Math.cos(a) - y * Math.sin(a), C + x * Math.sin(a) + y * Math.cos(a)];
}

// Concentric rings, each one stroke wide, so the dot is ink all the way through at any scale.
function dot(pen: Pen, [x, y]: Pt, r: number): string {
  const w = pen.line / pen.scale;
  let d = "";
  let ring = r - w / 2;
  for (; ring > w / 2; ring -= w * 0.9) d += circle(x, y, ring);
  return d + circle(x, y, Math.max(ring, 0.3));
}

const SHADING_CACHE_LIMIT = 16;
const shadingByGap = new Map<number, string>();

function shading(gap: number): string {
  let d = shadingByGap.get(gap);
  if (d === undefined) {
    d = hatch(inCircle(C, C, NUCLEUS), gap, undefined, 2);
    if (shadingByGap.size >= SHADING_CACHE_LIMIT) shadingByGap.clear();
    shadingByGap.set(gap, d);
  }
  return d;
}

export function Atom({ pen }: DrawingProps) {
  const r = pen.coarse ? 5.5 : 4;
  return (
    <>
      {TILTS.map((tilt) => (
        <Line key={tilt} pen={pen} d={ellipse(C, C, RX, RY, tilt)} />
      ))}
      <Solid pen={pen} d={circle(C, C, NUCLEUS)} />
      {pen.coarse ? null : <Fine pen={pen} d={shading(hatchGap(pen, 2.6))} />}
      <Line pen={pen} d={dot(pen, onOrbit(0, 25), r) + dot(pen, onOrbit(120, 215), r)} />
    </>
  );
}
