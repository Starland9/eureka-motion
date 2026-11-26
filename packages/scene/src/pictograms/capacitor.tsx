import { hatch, inPolygon, shaded } from "./hatch";
import { Fine, hatchGap, Line, Solid, type DrawingProps } from "./pen";
import { closed, open, type Pt } from "./shapes";

const PLATE = 11;
const GAP = 16;
const HEIGHT = 32;
const LEFT = 50 - GAP / 2 - PLATE;
const RIGHT = 50 + GAP / 2 + PLATE;

const plate = (from: number): Pt[] => [
  [from, 50 - HEIGHT],
  [from + PLATE, 50 - HEIGHT],
  [from + PLATE, 50 + HEIGHT],
  [from, 50 + HEIGHT],
];
const plates = [plate(LEFT), plate(RIGHT - PLATE)];

const SHADING_CACHE_LIMIT = 16;
const shadingByGap = new Map<number, string>();

// Sampling the hatching costs about 20 ms and depends on the gap alone.
function shading(gap: number): string {
  let d = shadingByGap.get(gap);
  if (d === undefined) {
    d = plates
      .map((points) =>
        hatch(shaded(inPolygon(points), [points[0]![0] + PLATE / 2, 50], 5), gap, undefined, 3),
      )
      .join("");
    if (shadingByGap.size >= SHADING_CACHE_LIMIT) shadingByGap.clear();
    shadingByGap.set(gap, d);
  }
  return d;
}

export function Capacitor({ pen }: DrawingProps) {
  return (
    <>
      <Line pen={pen} d={open([8, 50], [LEFT, 50]) + open([RIGHT, 50], [92, 50])} />
      {plates.map((points) => (
        <Solid key={points[0]![0]} pen={pen} d={closed(...points)} />
      ))}
      {pen.coarse ? null : <Fine pen={pen} d={shading(hatchGap(pen, 4))} />}
    </>
  );
}
