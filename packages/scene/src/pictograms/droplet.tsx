import { hatch, inPolygon, shaded } from "./hatch";
import { Fine, hatchGap, Solid, type DrawingProps } from "./pen";
import { cubics, ellipse } from "./shapes";

const body = cubics(
  [50, 8],
  [
    [56, 24],
    [78, 40],
    [78, 59],
  ],
  [
    [78, 73],
    [66, 82],
    [50, 82],
  ],
  [
    [34, 82],
    [22, 73],
    [22, 59],
  ],
  [
    [22, 40],
    [44, 24],
    [50, 8],
  ],
);

const SHADING_CACHE_LIMIT = 16;
const shadingByGap = new Map<number, string>();

function shading(gap: number): string {
  let d = shadingByGap.get(gap);
  if (d === undefined) {
    d = hatch(shaded(inPolygon(body.polygon), [50, 56], 9), gap);
    if (shadingByGap.size >= SHADING_CACHE_LIMIT) shadingByGap.clear();
    shadingByGap.set(gap, d);
  }
  return d;
}

export function Droplet({ pen }: DrawingProps) {
  return (
    <>
      {pen.coarse ? null : (
        <Fine pen={pen} d={ellipse(50, 87, 32, 4.4) + ellipse(50, 87, 17, 2.4)} />
      )}
      <Solid pen={pen} d={body.d} />
      <Fine pen={pen} d={shading(hatchGap(pen, 4))} />
    </>
  );
}
