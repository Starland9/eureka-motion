import { Line, Solid, type DrawingProps } from "./pen";
import { closed, open } from "./shapes";

export function Heart({ pen }: DrawingProps) {
  return (
    <>
      <Solid pen={pen} d={closed([20, 20], [80, 20], [80, 80], [20, 80])} />
      <Line pen={pen} d={open([20, 30], [80, 30])} />
    </>
  );
}
