import { hatch, inCircle, minus, shaded } from "./hatch";
import { Fine, hatchGap, Line, Solid, type DrawingProps } from "./pen";
import { circle, closed, open } from "./shapes";

const WHEEL_Y = 66;
const TYRE = 13;
const HUB = 5;
const wheels = [27, 73];

const SHADING_CACHE_LIMIT = 16;
const shadingByGap = new Map<number, string>();

// Sampling the hatching costs about 20 ms and depends on the gap alone.
function shading(gap: number): string {
  let d = shadingByGap.get(gap);
  if (d === undefined) {
    d = wheels
      .map((x) => {
        const tyre = shaded(inCircle(x, WHEEL_Y, TYRE), [x, WHEEL_Y], 5);
        return hatch(minus(tyre, inCircle(x, WHEEL_Y, HUB + 1)), gap, undefined, 3);
      })
      .join("");
    if (shadingByGap.size >= SHADING_CACHE_LIMIT) shadingByGap.clear();
    shadingByGap.set(gap, d);
  }
  return d;
}

export function Car({ pen }: DrawingProps) {
  return (
    <>
      <Solid
        pen={pen}
        d={closed([8, 66], [8, 52], [22, 47], [32, 21], [62, 21], [76, 47], [92, 51], [92, 66])}
      />
      {pen.coarse ? null : <Line pen={pen} d={closed([29, 43], [35, 27], [60, 27], [68.5, 43])} />}
      {pen.coarse ? null : <Fine pen={pen} d={open([48, 27], [48, 66])} />}
      {wheels.map((x) => (
        <g key={x}>
          <Solid pen={pen} d={circle(x, WHEEL_Y, TYRE)} />
          <Solid pen={pen} d={circle(x, WHEEL_Y, HUB)} />
        </g>
      ))}
      {pen.coarse ? null : <Fine pen={pen} d={shading(hatchGap(pen, 3.5))} />}
    </>
  );
}
