import { hatch, inPolygon, shaded } from "./hatch";
import { Fine, hatchGap, Line, Solid, type DrawingProps } from "./pen";
import { circle, closed, ellipse, open, type Pt } from "./shapes";

const BEAM_Y = 20;
const HANG = 19;
const RIM_Y = 52;
const PAN_RX = 11;
const PAN_RY = 9;
const RIM_RY = 3;

const pillar: Pt[] = [
  [46, 76],
  [54, 76],
  [52.5, BEAM_Y],
  [47.5, BEAM_Y],
];
const base: Pt[] = [
  [26, 88],
  [74, 88],
  [66, 76],
  [34, 76],
];

const STEPS = 16;
function bowl(cx: number): Pt[] {
  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const t = (Math.PI * i) / STEPS;
    return [cx - PAN_RX * Math.cos(t), RIM_Y + PAN_RY * Math.sin(t)];
  });
}

const SHADE_ANGLE = -50;
const PAN_MIN_LENGTH = 3;
const SHADING_CACHE_LIMIT = 16;
const shadingByGap = new Map<number, { base: string; pans: string }>();

function shading(gap: number): { base: string; pans: string } {
  let parts = shadingByGap.get(gap);
  if (parts === undefined) {
    const pan = (cx: number): string =>
      hatch(shaded(inPolygon(bowl(cx)), [cx, RIM_Y], 7), gap, SHADE_ANGLE, PAN_MIN_LENGTH);
    parts = {
      base: hatch(shaded(inPolygon(base), [50, 82], 7), gap),
      pans: pan(HANG) + pan(100 - HANG),
    };
    if (shadingByGap.size >= SHADING_CACHE_LIMIT) shadingByGap.clear();
    shadingByGap.set(gap, parts);
  }
  return parts;
}

export function Balance({ pen }: DrawingProps) {
  const shade = shading(hatchGap(pen, 3.5));
  const strings = (cx: number) =>
    open([cx, BEAM_Y], [cx - PAN_RX, RIM_Y]) + open([cx, BEAM_Y], [cx + PAN_RX, RIM_Y]);
  const dish = (cx: number) =>
    `M${cx - PAN_RX} ${RIM_Y}A${PAN_RX} ${PAN_RY} 0 0 0 ${cx + PAN_RX} ${RIM_Y}Z`;
  return (
    <>
      <Solid pen={pen} d={closed(...pillar)} />
      <Solid pen={pen} d={closed(...base)} />
      <Line pen={pen} d={open([HANG - 2, BEAM_Y], [100 - HANG + 2, BEAM_Y])} />
      <Line pen={pen} d={strings(HANG) + strings(100 - HANG)} />
      <Solid pen={pen} d={dish(HANG)} />
      <Solid pen={pen} d={dish(100 - HANG)} />
      {pen.coarse ? null : <Fine pen={pen} d={shade.pans} />}
      <Solid pen={pen} d={ellipse(HANG, RIM_Y, PAN_RX, RIM_RY)} />
      <Solid pen={pen} d={ellipse(100 - HANG, RIM_Y, PAN_RX, RIM_RY)} />
      <Solid pen={pen} d={circle(50, BEAM_Y, 5)} />
      <Fine pen={pen} d={shade.base} />
    </>
  );
}
