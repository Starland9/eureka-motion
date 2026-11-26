import { hatch, inCircle, inPolygon, type Region } from "./hatch";
import { Fine, hatchGap, Line, Solid, type DrawingProps } from "./pen";
import { open } from "./shapes";

const CX = 50;
const BULB_Y = 75;
const BULB = 16;
const TUBE = 9;
const BORE = 4;
const CAVITY = 11;
const CAP_Y = 17;
const LEVEL = 38;
const TICKS = [24, 30, 36, 42, 48, 54, 60];
const mouth = Math.sqrt(CAVITY ** 2 - BORE ** 2);
const joint = Math.sqrt(BULB ** 2 - TUBE ** 2);

const liquid: Region = (x, y) =>
  y >= LEVEL &&
  (inPolygon([
    [CX - BORE, LEVEL],
    [CX + BORE, LEVEL],
    [CX + BORE, BULB_Y],
    [CX - BORE, BULB_Y],
  ])(x, y) ||
    inCircle(CX, BULB_Y, CAVITY)(x, y));

const SHADING_CACHE_LIMIT = 16;
const shadingByGap = new Map<number, string>();

// Sampling the hatching costs about 20 ms and depends on the gap alone.
function shading(gap: number): string {
  let d = shadingByGap.get(gap);
  if (d === undefined) {
    d = hatch(liquid, gap, -50, 3);
    if (shadingByGap.size >= SHADING_CACHE_LIMIT) shadingByGap.clear();
    shadingByGap.set(gap, d);
  }
  return d;
}

export function Thermometer({ pen }: DrawingProps) {
  return (
    <>
      <Solid
        pen={pen}
        d={`M${CX - TUBE} ${CAP_Y}A${TUBE} ${TUBE} 0 0 1 ${CX + TUBE} ${CAP_Y}V${BULB_Y - joint}A${BULB} ${BULB} 0 1 1 ${CX - TUBE} ${BULB_Y - joint}Z`}
      />
      {pen.coarse ? null : (
        <Fine
          pen={pen}
          d={
            `M${CX - BORE} ${LEVEL}V${BULB_Y - mouth}A${CAVITY} ${CAVITY} 0 1 0 ${CX + BORE} ${BULB_Y - mouth}V${LEVEL}` +
            shading(hatchGap(pen, 3.5)) +
            TICKS.map((y, i) => open([CX + TUBE, y], [CX + TUBE + (i % 3 === 0 ? 8 : 5), y])).join(
              "",
            )
          }
        />
      )}
      <Line pen={pen} d={open([CX - BORE, LEVEL], [CX + BORE, LEVEL])} />
    </>
  );
}
