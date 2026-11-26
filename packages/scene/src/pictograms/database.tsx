import { hatch, inPolygon, minus, shaded } from "./hatch";
import { Fine, hatchGap, Line, Solid, type DrawingProps } from "./pen";
import { arc, type Pt } from "./shapes";

const CX = 50;
const RX = 34;
const RY = 9;
const HEIGHT = 16;
const TOPS = [20, 42, 64];

const STEPS = 24;
function silhouette(y: number): Pt[] {
  const back = Array.from({ length: STEPS + 1 }, (_, i): Pt => {
    const t = Math.PI + (Math.PI * i) / STEPS;
    return [CX + RX * Math.cos(t), y + RY * Math.sin(t)];
  });
  const front = Array.from({ length: STEPS + 1 }, (_, i): Pt => {
    const t = (Math.PI * i) / STEPS;
    return [CX + RX * Math.cos(t), y + HEIGHT + RY * Math.sin(t)];
  });
  return [...back, ...front];
}

const inTop = (y: number) => (px: number, py: number) =>
  ((px - CX) / RX) ** 2 + ((py - y) / RY) ** 2 <= 1;

const SHADING_CACHE_LIMIT = 16;
const shadingByGap = new Map<string, string[]>();

function shading(gap: number): string[] {
  const key = String(gap);
  let parts = shadingByGap.get(key);
  if (parts === undefined) {
    parts = TOPS.map((y) =>
      hatch(minus(shaded(inPolygon(silhouette(y)), [CX, y + HEIGHT / 2], 8), inTop(y)), gap),
    );
    if (shadingByGap.size >= SHADING_CACHE_LIMIT) shadingByGap.clear();
    shadingByGap.set(key, parts);
  }
  return parts;
}

function disc(y: number): string {
  const left = CX - RX;
  const right = CX + RX;
  return (
    `M${left} ${y}A${RX} ${RY} 0 0 1 ${right} ${y}` +
    `V${y + HEIGHT}A${RX} ${RY} 0 0 1 ${left} ${y + HEIGHT}Z`
  );
}

export function Database({ pen }: DrawingProps) {
  const parts = shading(hatchGap(pen, 4));
  return (
    <>
      {[...TOPS].reverse().map((y, i) => (
        <g key={y}>
          <Solid pen={pen} d={disc(y)} />
          <Line pen={pen} d={arc([CX - RX, y], [CX + RX, y], RX, RY, 0)} />
          <Fine pen={pen} d={parts[TOPS.length - 1 - i] ?? ""} />
        </g>
      ))}
    </>
  );
}
