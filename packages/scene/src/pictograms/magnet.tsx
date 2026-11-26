import { hatch, inPolygon, shaded, type Region } from "./hatch";
import { Fine, hatchGap, Line, Solid, type DrawingProps } from "./pen";
import { open, type Pt } from "./shapes";

const CX = 50;
const CY = 54;
const OUTER = 32;
const INNER = 12;
const TOP = 12;
const BAND = 26;

const body: Region = (x, y) => {
  if (y < TOP) return false;
  const dx = Math.abs(x - CX);
  if (y <= CY) return dx >= INNER && dx <= OUTER;
  const r = Math.hypot(dx, y - CY);
  return r >= INNER && r <= OUTER;
};

const tip = (left: number, right: number): Pt[] => [
  [left, TOP],
  [right, TOP],
  [right, BAND],
  [left, BAND],
];
const leftTip = tip(CX - OUTER, CX - INNER);
const rightTip = tip(CX + INNER, CX + OUTER);

const SHADING_CACHE_LIMIT = 16;
const shadingByGap = new Map<number, string>();

// Sampling the hatching costs about 20 ms and depends on the gap alone.
function shading(gap: number): string {
  let d = shadingByGap.get(gap);
  if (d === undefined) {
    const tips = (x: number, y: number): boolean =>
      inPolygon(leftTip)(x, y) || inPolygon(rightTip)(x, y);
    d =
      hatch((x, y) => shaded(body, [CX, CY], 7)(x, y) && !tips(x, y), gap) +
      hatch(tips, gap, 90, 4);
    if (shadingByGap.size >= SHADING_CACHE_LIMIT) shadingByGap.clear();
    shadingByGap.set(gap, d);
  }
  return d;
}

export function Magnet({ pen }: DrawingProps) {
  return (
    <>
      <Solid
        pen={pen}
        d={`M${CX - OUTER} ${TOP}V${CY}A${OUTER} ${OUTER} 0 0 0 ${CX + OUTER} ${CY}V${TOP}H${CX + INNER}V${CY}A${INNER} ${INNER} 0 0 1 ${CX - INNER} ${CY}V${TOP}Z`}
      />
      {pen.coarse ? null : <Fine pen={pen} d={shading(hatchGap(pen, 4))} />}
      <Line
        pen={pen}
        d={
          open([CX - OUTER, BAND], [CX - INNER, BAND]) +
          open([CX + INNER, BAND], [CX + OUTER, BAND])
        }
      />
    </>
  );
}
