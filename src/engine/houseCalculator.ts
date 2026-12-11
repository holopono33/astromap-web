// ASC・MC・ハウスカスプ（プラシードス/コッホ/イコール）の計算。
// Android版 HouseCalculator.kt / iOS版 HouseCalculator.swift の忠実な移植
// （元はJS版 computeAngles/calcPlacidusCusps/calcKochCusps/calcEqualCusps 由来）。
import * as Astronomy from "astronomy-engine";
import { HouseCusps, HouseSystem } from "../model/models";

/** 数式ヘルパー（iOS/Android版 AstroMath と同じ命名・定義）。 */
export const AstroMath = {
  modG(n: number, m: number): number {
    return ((n % m) + m) % m;
  },
  degToRad(d: number): number {
    return (d * Math.PI) / 180;
  },
  radToDeg(r: number): number {
    return (r * 180) / Math.PI;
  },
  sinDeg(d: number): number {
    return Math.sin(AstroMath.degToRad(d));
  },
  cosDeg(d: number): number {
    return Math.cos(AstroMath.degToRad(d));
  },
  tanDeg(d: number): number {
    return Math.tan(AstroMath.degToRad(d));
  },
  arccot(x: number): number {
    return Math.PI / 2 - Math.atan(x);
  },
  shortestDelta(from: number, to: number): number {
    let d = AstroMath.modG(to - from, 360);
    if (d > 180) d -= 360;
    return d;
  },
};

export function computeHouses(
  date: Date,
  latitude: number,
  longitude: number,
  houseSystem: HouseSystem,
): HouseCusps {
  const time = new Astronomy.AstroTime(date);
  const obl = trueObliquityDegrees(time.tt);
  const gastHours = Astronomy.SiderealTime(time);
  const lst = AstroMath.modG(gastHours * 15 + longitude, 360);

  const asc = AstroMath.modG(
    AstroMath.radToDeg(
      Math.atan2(
        AstroMath.cosDeg(lst),
        -(AstroMath.sinDeg(obl) * AstroMath.tanDeg(latitude) + AstroMath.cosDeg(obl) * AstroMath.sinDeg(lst)),
      ),
    ),
    360,
  );
  const mc = AstroMath.modG(
    AstroMath.radToDeg(Math.atan2(AstroMath.sinDeg(lst), AstroMath.cosDeg(lst) * AstroMath.cosDeg(obl))),
    360,
  );

  let cusps: number[];
  switch (houseSystem) {
    case HouseSystem.KOCH:
      cusps = kochCusps(lst, mc, asc, latitude, obl);
      break;
    case HouseSystem.EQUAL:
      cusps = equalCusps(asc);
      break;
    case HouseSystem.PLACIDUS:
    default:
      cusps = placidusCusps(lst, mc, asc, latitude, obl);
      break;
  }
  return { ascendant: asc, midheaven: mc, cuspDegrees: cusps.map((c) => AstroMath.modG(c, 360)) };
}

/** 指定した黄経がどのハウス（1〜12）に入るか。0/360度をまたぐハウスにも対応。 */
export function houseNumber(longitude: number, cusps: number[]): number | null {
  if (cusps.length !== 12) return null;
  const lon = AstroMath.modG(longitude, 360);
  for (let i = 0; i < 12; i++) {
    const start = cusps[i];
    const end = cusps[(i + 1) % 12];
    if (start <= end) {
      if (lon >= start && lon < end) return i + 1;
    } else if (lon >= start || lon < end) {
      return i + 1;
    }
  }
  return null;
}

// ---- ハウスカスプの組み立て（assembleCusps + shouldMod180）----

function shouldMod180(prevCusp: number, currentCusp: number): boolean {
  if (currentCusp < prevCusp) return Math.abs(currentCusp - prevCusp) < 180;
  if (prevCusp < currentCusp) return currentCusp - prevCusp >= 180;
  return false;
}

function assembleCusps(ascendant: number, midheaven: number, cuspFn: (n: number) => number): number[] {
  const modG = AstroMath.modG;
  const c1 = ascendant;
  const c2 = modG(cuspFn(2), 360);
  const c3 = modG(cuspFn(3), 360);
  const c4 = modG(midheaven + 180, 360);
  const c10 = midheaven;
  const c11 = cuspFn(11);
  const c12 = cuspFn(12);
  const c5 = modG(c11 + 180, 360);
  const c6 = modG(c12 + 180, 360);
  const c7 = modG(ascendant + 180, 360);
  const c8 = modG(c2 + 180, 360);
  const c9 = modG(c3 + 180, 360);

  const out = [c1, c2, c3, c4, c5, c6, c7, c8, c9, c10, c11, c12];
  // [prev, current, index]
  const pairsToFix: [number, number, number][] = [
    [c1, c2, 1],
    [c1, c3, 2],
    [c4, c5, 4],
    [c4, c6, 5],
    [c7, c8, 7],
    [c7, c9, 8],
    [c10, c11, 10],
    [c10, c12, 11],
  ];
  for (const [prev, current, index] of pairsToFix) {
    if (shouldMod180(prev, current)) out[index] = modG(current + 180, 360);
  }
  return out;
}

// ---- ハウスシステムごとのカスプ計算（Munkasey formulary準拠）----

function placidusCusps(ramc: number, mc: number, asc: number, lat: number, obl: number): number[] {
  const interval: Record<number, number> = { 2: ramc + 120, 3: ramc + 150, 11: ramc + 30, 12: ramc + 60 };
  const ratio: Record<number, number> = { 2: 2 / 3, 3: 1 / 3, 11: 1 / 3, 12: 2 / 3 };

  function cusp(n: number): number {
    const iv = interval[n];
    const sa = ratio[n];
    let cuspValue = Math.asin(AstroMath.sinDeg(obl) * AstroMath.sinDeg(iv));
    let prev = 0;
    let iterations = 0;
    while (Math.abs(cuspValue - prev) > 0.0001 && iterations < 100) {
      const m = Math.atan(sa * (AstroMath.tanDeg(lat) / AstroMath.cosDeg(iv)));
      const r = Math.atan((AstroMath.tanDeg(iv) * Math.cos(m)) / Math.cos(m + AstroMath.degToRad(obl)));
      prev = cuspValue;
      cuspValue = r;
      iterations += 1;
    }
    return AstroMath.radToDeg(cuspValue) + 180;
  }
  return assembleCusps(asc, mc, cusp);
}

function kochCusps(ramc: number, mc: number, asc: number, lat: number, obl: number): number[] {
  const declinationMC = Math.asin(AstroMath.sinDeg(mc) * AstroMath.sinDeg(obl));
  const ascensionalDiff = Math.asin(Math.tan(declinationMC) * AstroMath.tanDeg(lat));
  const oaMC = AstroMath.degToRad(ramc) - ascensionalDiff;
  const interval = AstroMath.modG((ramc + 90 - AstroMath.radToDeg(oaMC)) / 3, 360);

  function pos(n: number): number {
    switch (n) {
      case 11:
        return AstroMath.radToDeg(oaMC) + interval - 90;
      case 12:
        return pos(11) + interval;
      case 1:
        return pos(12) + interval;
      case 2:
        return pos(1) + interval;
      case 3:
        return pos(2) + interval;
      default:
        return 0;
    }
  }

  function cusp(n: number): number {
    const p = pos(n);
    const r = AstroMath.arccot(
      -(AstroMath.tanDeg(lat) * AstroMath.sinDeg(obl) + AstroMath.sinDeg(p) * AstroMath.cosDeg(obl)) /
        AstroMath.cosDeg(p),
    );
    return AstroMath.radToDeg(r);
  }
  return assembleCusps(asc, mc, cusp);
}

function equalCusps(asc: number): number[] {
  return Array.from({ length: 12 }, (_, i) => AstroMath.modG(asc + i * 30, 360));
}

// ---- 真黄道傾斜角（astronomy.c の mean_obliq と iau2000b のΔε部分を独立再実装）----

const ASEC360 = 1296000.0;
const ASEC2RAD = 4.848136811095359935899141e-6;

function meanObliquityDegrees(tt: number): number {
  const t = tt / 36525.0;
  const asec = ((((-0.0000000434 * t - 0.000000576) * t + 0.0020034) * t - 0.0001831) * t - 46.836769) * t + 84381.406;
  return asec / 3600.0;
}

function nutationInObliquityArcsec(tt: number): number {
  const t = tt / 36525.0;
  const normalizedArcsecToRad = (x: number) => AstroMath.modG(x, ASEC360) * ASEC2RAD;

  const elp = normalizedArcsecToRad(1287104.79305 + t * 129596581.0481);
  const f = normalizedArcsecToRad(335779.526232 + t * 1739527262.8478);
  const d = normalizedArcsecToRad(1072260.70369 + t * 1602961601.209);
  const om = normalizedArcsecToRad(450160.398036 - t * 6962890.5431);

  let sarg = Math.sin(om);
  let carg = Math.cos(om);
  let de = (92052331.0 + 9086.0 * t) * carg + 15377.0 * sarg;

  let arg = 2.0 * (f - d + om);
  sarg = Math.sin(arg);
  carg = Math.cos(arg);
  de += (5730336.0 - 3015.0 * t) * carg - 4587.0 * sarg;

  arg = 2.0 * (f + om);
  sarg = Math.sin(arg);
  carg = Math.cos(arg);
  de += (978459.0 - 485.0 * t) * carg + 1374.0 * sarg;

  arg = 2.0 * om;
  sarg = Math.sin(arg);
  carg = Math.cos(arg);
  de += (-897492.0 + 470.0 * t) * carg - 291.0 * sarg;

  sarg = Math.sin(elp);
  carg = Math.cos(elp);
  de += (73871.0 - 184.0 * t) * carg - 1924.0 * sarg;

  return 0.000388 + de * 1.0e-7;
}

/** 真黄道傾斜角（度）。SensitivePointCalculator（VX）・AstroMapCalculator からも使う。 */
export function trueObliquityDegrees(tt: number): number {
  return meanObliquityDegrees(tt) + nutationInObliquityArcsec(tt) / 3600.0;
}
