// 感受点・小惑星（ノード・リリス・セレス〜キロン・VX・PoF）の黄経。
// Android版 SensitivePointCalculator.kt / iOS版 SensitivePointCalculator.swift の忠実な移植。
// VX・PoFはハウス計算ON（houses != null）のときのみ。
import * as Astronomy from "astronomy-engine";
import { HouseCusps, SensitivePoint, SensitivePointPlacement } from "../model/models";
import { AstroMath, houseNumber, trueObliquityDegrees } from "./houseCalculator";

const STEP_DAYS = 2.0;
/** 小惑星の日心黄道J2000→赤道J2000変換に使う固定黄道傾斜角（VXの真黄道傾斜角とは別物）。 */
const OBLIQUITY_J2000 = 23.4392911;

function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 86400000);
}

export interface SensitivePointInput {
  date: Date;
  latitude: number;
  longitude: number;
  sunLongitude: number;
  moonLongitude: number;
  houses: HouseCusps | null;
}

export function computeSensitivePoints(input: SensitivePointInput): SensitivePointPlacement[] {
  const { date, latitude, longitude, sunLongitude, moonLongitude, houses } = input;
  const result: SensitivePointPlacement[] = [];

  function stepped(point: SensitivePoint, lonFn: (d: Date) => number) {
    const lon = lonFn(date);
    const before = lonFn(addDays(date, -STEP_DAYS));
    const after = lonFn(addDays(date, STEP_DAYS));
    const retro = AstroMath.shortestDelta(before, after) < 0;
    result.push({ point, eclipticLongitude: lon, isRetrograde: retro });
  }

  stepped(SensitivePoint.NORTH_NODE, (d) => meanNodeLongitude(d));
  stepped(SensitivePoint.SOUTH_NODE, (d) => AstroMath.modG(meanNodeLongitude(d) + 180, 360));
  stepped(SensitivePoint.LILITH, (d) => meanLilithLongitude(d));
  stepped(SensitivePoint.CERES, (d) => asteroidGeoLongitude(SensitivePoint.CERES, d));
  stepped(SensitivePoint.PALLAS, (d) => asteroidGeoLongitude(SensitivePoint.PALLAS, d));
  stepped(SensitivePoint.JUNO, (d) => asteroidGeoLongitude(SensitivePoint.JUNO, d));
  stepped(SensitivePoint.VESTA, (d) => asteroidGeoLongitude(SensitivePoint.VESTA, d));
  stepped(SensitivePoint.CHIRON, (d) => asteroidGeoLongitude(SensitivePoint.CHIRON, d));

  if (houses) {
    const vx = vertexLongitude(date, latitude, longitude);
    result.push({ point: SensitivePoint.VERTEX, eclipticLongitude: vx, isRetrograde: false });

    const sunHouse = houseNumber(sunLongitude, houses.cuspDegrees) ?? 1;
    const isDay = sunHouse >= 7;
    const pof = isDay
      ? AstroMath.modG(houses.ascendant + moonLongitude - sunLongitude, 360)
      : AstroMath.modG(houses.ascendant + sunLongitude - moonLongitude, 360);
    result.push({ point: SensitivePoint.PART_OF_FORTUNE, eclipticLongitude: pof, isRetrograde: false });
  }
  return result;
}

// ---- ノード・リリス（Jean Meeusの多項式。T = tt / 36525）----

function ttOf(date: Date): number {
  return new Astronomy.AstroTime(date).tt;
}

function meanNodeLongitude(date: Date): number {
  const t = ttOf(date) / 36525;
  const omega = 125.0445479 - 1934.1362891 * t + 0.0020754 * t * t + (t * t * t) / 467441 - (t * t * t * t) / 60616000;
  return AstroMath.modG(omega, 360);
}

function meanLilithLongitude(date: Date): number {
  const t = ttOf(date) / 36525;
  const peri = 83.3532465 + 4069.0137287 * t - 0.01032 * t * t - (t * t * t) / 80053 + (t * t * t * t) / 18999000;
  return AstroMath.modG(peri + 180, 360);
}

// ---- 小惑星（二体問題・ケプラー）----

interface Orbit {
  epochJD: number;
  a: number;
  e: number;
  iDeg: number;
  omDeg: number;
  wDeg: number;
  maDeg: number;
}

/** JPL小天体データベースの軌道要素（元期JD 2461200.5、黄道J2000）。iOS版・Android版・JS版と同一。 */
function elements(point: SensitivePoint): Orbit {
  switch (point) {
    case SensitivePoint.CERES:
      return { epochJD: 2461200.5, a: 2.765552595034094, e: 0.07969229514816586, iDeg: 10.58802780183462, omDeg: 80.24862682043221, wDeg: 73.29421453021587, maDeg: 274.4193463761342 };
    case SensitivePoint.PALLAS:
      return { epochJD: 2461200.5, a: 2.769559010737709, e: 0.2307000995648547, iDeg: 34.93279321851542, omDeg: 172.8866193357694, wDeg: 310.9699161652136, maDeg: 254.2496521742734 };
    case SensitivePoint.JUNO:
      return { epochJD: 2461200.5, a: 2.670989527103278, e: 0.2556999836681878, iDeg: 12.98659236598085, omDeg: 169.8115953492418, wDeg: 247.8950743075613, maDeg: 262.7322944883855 };
    case SensitivePoint.VESTA:
      return { epochJD: 2461200.5, a: 2.361365965127599, e: 0.09020374382834395, iDeg: 7.143925545058711, omDeg: 103.701293265032, wDeg: 151.4686478221564, maDeg: 81.19015607686903 };
    case SensitivePoint.CHIRON:
      return { epochJD: 2461200.5, a: 13.68426760850124, e: 0.3797656311453571, iDeg: 6.930574468846328, omDeg: 209.2961258613147, wDeg: 339.2878326589729, maDeg: 216.7198966018106 };
    default:
      return { epochJD: 2461200.5, a: 1, e: 0, iDeg: 0, omDeg: 0, wDeg: 0, maDeg: 0 };
  }
}

function solveKepler(meanAnomaly: number, e: number): number {
  const m = AstroMath.modG(meanAnomaly, 2 * Math.PI);
  let eccAnom = m;
  for (let i = 0; i < 50; i++) {
    const dE = (eccAnom - e * Math.sin(eccAnom) - m) / (1 - e * Math.cos(eccAnom));
    eccAnom -= dE;
    if (Math.abs(dE) < 1e-10) break;
  }
  return eccAnom;
}

function asteroidGeoLongitude(point: SensitivePoint, date: Date): number {
  const el = elements(point);
  const time = new Astronomy.AstroTime(date);
  const jdTT = 2451545.0 + time.tt;

  const n = 0.9856076686 / Math.pow(el.a, 1.5);
  const days = jdTT - el.epochJD;
  const meanAnom = AstroMath.degToRad(AstroMath.modG(el.maDeg + n * days, 360));
  const eccAnom = solveKepler(meanAnom, el.e);
  const xOrb = el.a * (Math.cos(eccAnom) - el.e);
  const yOrb = el.a * Math.sqrt(1 - el.e * el.e) * Math.sin(eccAnom);
  const i = AstroMath.degToRad(el.iDeg);
  const om = AstroMath.degToRad(el.omDeg);
  const w = AstroMath.degToRad(el.wDeg);
  const cosOm = Math.cos(om);
  const sinOm = Math.sin(om);
  const cosW = Math.cos(w);
  const sinW = Math.sin(w);
  const cosI = Math.cos(i);
  const sinI = Math.sin(i);
  const xEcl = xOrb * (cosOm * cosW - sinOm * sinW * cosI) - yOrb * (cosOm * sinW + sinOm * cosW * cosI);
  const yEcl = xOrb * (sinOm * cosW + cosOm * sinW * cosI) - yOrb * (sinOm * sinW - cosOm * cosW * cosI);
  const zEcl = xOrb * (sinW * sinI) + yOrb * (cosW * sinI);

  // 黄道J2000 → 赤道J2000（EQJ）
  const eps = AstroMath.degToRad(OBLIQUITY_J2000);
  const xEqj = xEcl;
  const yEqj = yEcl * Math.cos(eps) - zEcl * Math.sin(eps);
  const zEqj = yEcl * Math.sin(eps) + zEcl * Math.cos(eps);

  // 地球の日心位置（EQJ）を差し引いて地心ベクトルに
  const earth = Astronomy.HelioVector(Astronomy.Body.Earth, time);
  const geo = new Astronomy.Vector(xEqj - earth.x, yEqj - earth.y, zEqj - earth.z, time);
  return AstroMath.modG(Astronomy.Ecliptic(geo).elon, 360);
}

// ---- VX（バーテックス）----

function vertexLongitude(date: Date, lat: number, lng: number): number {
  const time = new Astronomy.AstroTime(date);
  const obl = trueObliquityDegrees(time.tt);
  const gastHours = Astronomy.SiderealTime(time);
  const lst = AstroMath.modG(gastHours * 15 + lng, 360);

  const v0 = AstroMath.modG(
    AstroMath.radToDeg(
      Math.atan2(
        AstroMath.sinDeg(lat) * AstroMath.cosDeg(lst),
        AstroMath.cosDeg(lat) * AstroMath.sinDeg(obl) - AstroMath.sinDeg(lat) * AstroMath.sinDeg(lst) * AstroMath.cosDeg(obl),
      ),
    ),
    360,
  );
  const candidates = [v0, AstroMath.modG(v0 + 180, 360)];

  const observer = new Astronomy.Observer(lat, lng, 0);
  let best = candidates[0];
  let bestDiff = Number.POSITIVE_INFINITY;
  for (const cand of candidates) {
    const lam = AstroMath.degToRad(cand);
    const x = Math.cos(lam);
    const y = Math.sin(lam) * AstroMath.cosDeg(obl);
    const z = Math.sin(lam) * AstroMath.sinDeg(obl);
    const raHours = AstroMath.modG(AstroMath.radToDeg(Math.atan2(y, x)), 360) / 15;
    const decDeg = AstroMath.radToDeg(Math.asin(z));
    const hor = Astronomy.Horizon(time, observer, raHours, decDeg, "normal");
    // 方位角270度（西）に近い方がバーテックス
    const diff = Math.abs(AstroMath.modG(hor.azimuth - 270 + 180, 360) - 180);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = cand;
    }
  }
  return best;
}
