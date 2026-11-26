import { hatch, inCircle, minus, shaded } from "./hatch";
import { Fine, hatchGap, Line, Solid, type DrawingProps } from "./pen";
import { circle, open } from "./shapes";

const CY = 47;
const WHEEL = 22;
const GROOVE = 14;
const HUB = 5;
const ROPE = 27;
const BAR = 14;

const SHADING_CACHE_LIMIT = 16;
const shadingByGap = new Map<number, string>();

// Sampling the hatching costs about 20 ms and depends on the gap alone.
function shading(gap: number): string {
  let d = shadingByGap.get(gap);
  if (d === undefined) {
    d = hatch(minus(shaded(inCircle(50, CY, WHEEL), [50, CY], 7), inCircle(50, CY, GROOVE)), gap);
    if (shadingByGap.size >= SHADING_CACHE_LIMIT) shadingByGap.clear();
    shadingByGap.set(gap, d);
  }
  return d;
}

export function Pulley({ pen }: DrawingProps) {
  const rope = `M${50 - ROPE} ${CY}A${ROPE} ${ROPE} 0 0 1 ${50 + ROPE} ${CY}`;
  return (
    <>
      <Line
        pen={pen}
        d={rope + open([50 - ROPE, CY], [50 - ROPE, 90]) + open([50 + ROPE, CY], [50 + ROPE, 76])}
      />
      <Solid pen={pen} d={circle(50, CY, WHEEL)} />
      {pen.coarse ? null : (
        <Fine pen={pen} d={circle(50, CY, GROOVE) + shading(hatchGap(pen, 4))} />
      )}
      <Line pen={pen} d={open([50, BAR], [50, CY])} />
      <Solid pen={pen} d={circle(50, CY, HUB)} />
      <Line pen={pen} d={open([32, BAR], [68, BAR])} />
      {pen.coarse ? null : (
        <Fine
          pen={pen}
          d={
            open([36, BAR], [42, BAR - 6]) +
            open([47, BAR], [53, BAR - 6]) +
            open([58, BAR], [64, BAR - 6])
          }
        />
      )}
    </>
  );
}
