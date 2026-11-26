import { hatch } from "./hatch";
import { Fine, hatchGap, Solid, type DrawingProps } from "./pen";
import { circle, closed, open } from "./shapes";

const COLUMNS = [21, 40, 60, 79];
const HALF = 5;
const TOP = 42;
const BOTTOM = 78;

const inShade = (x: number, y: number): boolean =>
  y > TOP && y < BOTTOM && COLUMNS.some((c) => x > c + 1 && x < c + HALF);

export function Bank({ pen }: DrawingProps) {
  return (
    <>
      <Solid pen={pen} d={closed([50, 11], [88, 32], [12, 32])} />
      <Solid pen={pen} d={circle(50, 26, 4)} />
      <Solid pen={pen} d={closed([9, 32], [91, 32], [91, 42], [9, 42])} />
      {COLUMNS.map((c) => (
        <Solid
          key={c}
          pen={pen}
          d={closed([c - HALF, TOP], [c + HALF, TOP], [c + HALF, BOTTOM], [c - HALF, BOTTOM])}
        />
      ))}
      <Fine pen={pen} d={hatch(inShade, hatchGap(pen, 2.2), 90)} />
      <Solid pen={pen} d={closed([12, BOTTOM], [88, BOTTOM], [88, 84], [12, 84])} />
      <Solid pen={pen} d={closed([8, 84], [92, 84], [92, 90], [8, 90])} />
      {pen.coarse ? null : <Fine pen={pen} d={open([14, 37], [86, 37])} />}
    </>
  );
}
