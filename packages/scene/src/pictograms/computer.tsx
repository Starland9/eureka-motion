import { hatch, inPolygon, minus, shaded } from "./hatch";
import { Fine, hatchGap, Solid, type DrawingProps } from "./pen";
import { closed, open, type Pt } from "./shapes";

const monitor: Pt[] = [
  [10, 10],
  [90, 10],
  [90, 60],
  [10, 60],
];
const screen: Pt[] = [
  [17, 17],
  [83, 17],
  [83, 53],
  [17, 53],
];

const bezel = minus(shaded(inPolygon(monitor), [50, 35], 6), inPolygon(screen));

export function Computer({ pen }: DrawingProps) {
  return (
    <>
      <Solid pen={pen} d={closed([44, 60], [56, 60], [59, 73], [41, 73])} />
      <Solid pen={pen} d={closed([32, 73], [68, 73], [68, 78], [32, 78])} />
      <Solid pen={pen} d={closed(...monitor)} />
      <Fine pen={pen} d={hatch(bezel, hatchGap(pen, 3.5))} />
      <Fine pen={pen} d={closed(...screen)} />
      {pen.coarse ? null : (
        <Fine
          pen={pen}
          d={
            open([23, 24], [43, 24]) +
            open([29, 31], [57, 31]) +
            open([29, 38], [49, 38]) +
            open([23, 45], [37, 45])
          }
        />
      )}
      <Solid pen={pen} d={closed([16, 90], [84, 90], [78, 81], [22, 81])} />
      {pen.coarse ? null : (
        <Fine
          pen={pen}
          d={
            open([20, 85.5], [80, 85.5]) +
            open([31, 81], [29.5, 85.5]) +
            open([43, 81], [42, 85.5]) +
            open([57, 81], [58, 85.5]) +
            open([69, 81], [70.5, 85.5])
          }
        />
      )}
    </>
  );
}
