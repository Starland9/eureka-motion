import { Fine, Line, type DrawingProps } from "./pen";
import { open, type Pt } from "./shapes";

const TOP = 8;
const BOTTOM = 92;
const MIDDLE = 50;
const AMPLITUDE = 23;
const HALF_TURN = 21;
const STEP = 1;
const RUNGS = [TOP, MIDDLE - HALF_TURN, MIDDLE, MIDDLE + HALF_TURN, BOTTOM];
const COARSE_RUNGS = [MIDDLE - HALF_TURN, MIDDLE + HALF_TURN];
const SLOPE = (AMPLITUDE * Math.PI) / HALF_TURN;

const swing = (y: number): number => AMPLITUDE * Math.cos(((y - MIDDLE) * Math.PI) / HALF_TURN);

function strand(sign: 1 | -1, gap: number): string {
  let d = "";
  let run: Pt[] = [];
  const flush = (): void => {
    if (run.length > 1) d += open(...run);
    run = [];
  };
  for (let y = TOP; y <= BOTTOM + 1e-6; y += STEP) {
    const turn = (y - MIDDLE) / HALF_TURN - 0.5;
    const nearest = Math.round(turn);
    const behind = sign * (nearest % 2 === 0 ? 1 : -1) < 0;
    if (behind && Math.abs(turn - nearest) * HALF_TURN < gap) flush();
    else run.push([MIDDLE + sign * swing(y), y]);
  }
  flush();
  return d;
}

export function Dna({ pen }: DrawingProps) {
  const gap = (2 + pen.line / pen.scale) / Math.hypot(1, SLOPE);
  return (
    <>
      <Fine
        pen={pen}
        d={(pen.coarse ? COARSE_RUNGS : RUNGS)
          .map((y) => open([MIDDLE - swing(y), y], [MIDDLE + swing(y), y]))
          .join("")}
      />
      <Line pen={pen} d={strand(1, gap) + strand(-1, gap)} />
    </>
  );
}
