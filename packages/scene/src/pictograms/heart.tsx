import { hatch, inPolygon, shaded } from "./hatch";
import { Fine, hatchGap, Line, Solid, type DrawingProps } from "./pen";
import { arc, closed, cubics, ellipse } from "./shapes";

const body = cubics(
  [60, 92],
  [
    [40, 86],
    [12, 72],
    [12, 56],
  ],
  [
    [11, 45],
    [17, 35],
    [29, 35],
  ],
  [
    [36, 35],
    [42, 37],
    [47, 37],
  ],
  [
    [52, 34],
    [60, 33],
    [65, 36],
  ],
  [
    [68, 31],
    [79, 30],
    [85, 39],
  ],
  [
    [94, 48],
    [92, 64],
    [80, 78],
  ],
  [
    [74, 85],
    [66, 90],
    [60, 92],
  ],
);

const aorta = cubics(
  [48, 38],
  [
    [47, 22],
    [56, 8],
    [78, 10],
  ],
  [
    [80, 14],
    [80, 18],
    [78, 22],
  ],
  [
    [68, 22],
    [64, 28],
    [62, 38],
  ],
  [
    [57, 40],
    [52, 40],
    [48, 38],
  ],
);

const SHADING_CACHE_LIMIT = 16;
const shadingByGap = new Map<number, string>();

function shading(gap: number): string {
  let d = shadingByGap.get(gap);
  if (d === undefined) {
    d = hatch(shaded(inPolygon(body.polygon), [50, 60], 9), gap);
    if (shadingByGap.size >= SHADING_CACHE_LIMIT) shadingByGap.clear();
    shadingByGap.set(gap, d);
  }
  return d;
}

export function Heart({ pen }: DrawingProps) {
  return (
    <>
      <Solid pen={pen} d={closed([28, 44], [28, 14], [43, 14], [43, 40])} />
      <Solid pen={pen} d={ellipse(35.5, 14, 7.5, 2.4)} />
      <Solid pen={pen} d={aorta.d} />
      <Solid pen={pen} d={body.d} />
      <Fine pen={pen} d={shading(hatchGap(pen, 4))} />
      <Line pen={pen} d={arc([47, 38], [59.5, 91], 80, 80, 0)} />
      <Line
        pen={pen}
        d={arc([12.5, 54], [47, 49], 40, 40, 0) + arc([66, 37], [87, 43], 24, 24, 0)}
      />
    </>
  );
}
