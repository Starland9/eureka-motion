import { hatch, inPolygon } from "./hatch";
import { Fine, hatchGap, Line, Solid, type DrawingProps } from "./pen";
import { closed, open, type Pt } from "./shapes";

const SHOULDER = 36;
const BASE = 86;
const LEVEL = 64;
const SLOPE = 29 / (BASE - SHOULDER);
const reach = (y: number): number => (y - SHOULDER) * SLOPE;

const liquid: Pt[] = [
  [43 - reach(LEVEL), LEVEL],
  [57 + reach(LEVEL), LEVEL],
  [57 + reach(BASE), BASE],
  [43 - reach(BASE), BASE],
];

const SHADING_CACHE_LIMIT = 16;
const shadingByGap = new Map<number, string>();

function shading(gap: number): string {
  let d = shadingByGap.get(gap);
  if (d === undefined) {
    d = hatch(inPolygon(liquid), gap, 45);
    if (shadingByGap.size >= SHADING_CACHE_LIMIT) shadingByGap.clear();
    shadingByGap.set(gap, d);
  }
  return d;
}

export function Flask({ pen }: DrawingProps) {
  return (
    <>
      <Solid
        pen={pen}
        d={closed([43, 14], [57, 14], [57, SHOULDER], [86, BASE], [14, BASE], [43, SHOULDER])}
      />
      <Fine pen={pen} d={shading(hatchGap(pen, 5))} />
      <Line pen={pen} d={open(liquid[0]!, liquid[1]!)} />
      <Solid pen={pen} d={closed([38, 9], [62, 9], [62, 15], [38, 15])} />
      {pen.coarse ? null : (
        <Fine
          pen={pen}
          d={
            open([57 + reach(44), 44], [57 + reach(44) - 9, 44]) +
            open([57 + reach(53), 53], [57 + reach(53) - 5, 53]) +
            open([57, 24], [51, 24])
          }
        />
      )}
    </>
  );
}
