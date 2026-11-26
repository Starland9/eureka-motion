import { hatch, shaded } from "./hatch";
import { Fine, hatchGap, Solid, type DrawingProps } from "./pen";
import { open } from "./shapes";

const TOP = 8;
const BOTTOM = 92;
const HALF_WIDTH = 23;
const R = (((BOTTOM - TOP) / 2) ** 2 + HALF_WIDTH ** 2) / (2 * HALF_WIDTH);
const LEFT_CENTRE = 50 - HALF_WIDTH + R;
const RIGHT_CENTRE = 50 + HALF_WIDTH - R;

const lens = (x: number, y: number): boolean =>
  Math.hypot(x - LEFT_CENTRE, y - 50) <= R && Math.hypot(x - RIGHT_CENTRE, y - 50) <= R;

const SHADING_CACHE_LIMIT = 16;
const shadingByGap = new Map<number, string>();

// Sampling the hatching costs about 20 ms and depends on the gap alone.
function shading(gap: number): string {
  let d = shadingByGap.get(gap);
  if (d === undefined) {
    d = hatch(shaded(lens, [50, 50], 7), gap);
    if (shadingByGap.size >= SHADING_CACHE_LIMIT) shadingByGap.clear();
    shadingByGap.set(gap, d);
  }
  return d;
}

export function Lens({ pen }: DrawingProps) {
  return (
    <>
      <Solid pen={pen} d={`M50 ${TOP}A${R} ${R} 0 0 0 50 ${BOTTOM}A${R} ${R} 0 0 0 50 ${TOP}Z`} />
      {pen.coarse ? null : <Fine pen={pen} d={shading(hatchGap(pen, 4))} />}
      <Fine pen={pen} d={open([8, 50], [92, 50])} />
    </>
  );
}
