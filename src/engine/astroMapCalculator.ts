// アストロマップ（アストロカートグラフィー）の計算。iOS版 AstroMapCalculator.swift / Android版
// AstroMapCalculator.kt の移植。天体（黄経）を固定して地球上の場所を動かす向きの計算なので、出生地には依存しない。
import * as Astronomy from "astronomy-engine";
import { BirthProfile, Planet } from "../model/models";
import { AstroMath, trueObliquityDegrees } from "./houseCalculator";
import { computeNatalChart, utcDate } from "./astronomyEngine";
import { GeoPoint } from "./geoMath";

/** 天体1つ分のMC/IC線・AC/DC線。 */
export interface AstroMapLine {
  planet: Planet;
  /** MC線の経度（-180〜180）。この経度で天体が南中する。 */
  mcLongitude: number;
  /** IC線の経度（MCの180度反対側）。 */
  icLongitude: number;
  /** AC（上昇）線。極域で線が途切れるため複数区間に分かれることがある。 */
  ascendingSegments: GeoPoint[][];
  /** DC（下降）線。 */
  descendingSegments: GeoPoint[][];
  /** AC線の生データ（緯度-89〜89を1度刻みでサンプリング、極域カットオフはnull）。
   * `ascendingSegments`は描画用にこれを分割したもの。`CrossingPointCalculator`が
   * 他の天体の線との交差判定に、緯度インデックスが揃った配列として使う（iOS/Android版と同じ追加理由）。 */
  ascendingPoints: (GeoPoint | null)[];
  /** DC線の生データ（`ascendingPoints`と同じ緯度サンプリング）。 */
  descendingPoints: (GeoPoint | null)[];
}

function norm360(x: number): number {
  const m = x % 360;
  return m < 0 ? m + 360 : m;
}

function normSigned180(x: number): number {
  let v = norm360(x);
  if (v > 180) v -= 360;
  return v;
}

export function computeAstroMapLines(profile: BirthProfile): AstroMapLine[] {
  const date = utcDate(profile);
  const time = new Astronomy.AstroTime(date);
  const obliquity = trueObliquityDegrees(time.tt);
  const gastDeg = Astronomy.SiderealTime(time) * 15;

  const chart = computeNatalChart(profile, null);
  return chart.planets.map((p) => astroMapLine(p.planet, p.eclipticLongitude, obliquity, gastDeg));
}

export function astroMapLine(planet: Planet, lon: number, obl: number, gastDeg: number): AstroMapLine {
  // 黄道→赤道座標変換は黄緯0前提（HouseCalculatorのASC/MC公式と同じ簡略化）。
  const ra = norm360(AstroMath.radToDeg(Math.atan2(AstroMath.cosDeg(obl) * AstroMath.sinDeg(lon), AstroMath.cosDeg(lon))));
  const dec = AstroMath.radToDeg(Math.asin(AstroMath.sinDeg(obl) * AstroMath.sinDeg(lon)));

  const mcLon = normSigned180(ra - gastDeg);
  const icLon = normSigned180(mcLon + 180);

  const acPoints: (GeoPoint | null)[] = [];
  const dcPoints: (GeoPoint | null)[] = [];
  for (let lat = -89; lat <= 89; lat++) {
    // |tan(lat)*tan(dec)| > 1 の緯度では、この天体は地平線に届かない。
    const x = -AstroMath.tanDeg(lat) * AstroMath.tanDeg(dec);
    if (x < -1 || x > 1) {
      acPoints.push(null);
      dcPoints.push(null);
      continue;
    }
    const h0 = AstroMath.radToDeg(Math.acos(x));
    acPoints.push({ latitude: lat, longitude: normSigned180(ra - gastDeg - h0) });
    dcPoints.push({ latitude: lat, longitude: normSigned180(ra - gastDeg + h0) });
  }
  return {
    planet,
    mcLongitude: mcLon,
    icLongitude: icLon,
    ascendingSegments: splitAtGapsOrWrap(acPoints),
    descendingSegments: splitAtGapsOrWrap(dcPoints),
    ascendingPoints: acPoints,
    descendingPoints: dcPoints,
  };
}

/** 極域カットオフ(null)や±180度をまたぐ経度ジャンプで、座標列を複数の線分に分割する。 */
export function splitAtGapsOrWrap(points: (GeoPoint | null)[]): GeoPoint[][] {
  const segments: GeoPoint[][] = [];
  let current: GeoPoint[] = [];
  let previous: GeoPoint | null = null;

  for (const point of points) {
    if (point === null) {
      if (current.length > 1) segments.push(current);
      current = [];
      previous = null;
      continue;
    }
    if (previous !== null && Math.abs(point.longitude - previous.longitude) > 300) {
      if (current.length > 1) segments.push(current);
      current = [];
    }
    current.push(point);
    previous = point;
  }
  if (current.length > 1) segments.push(current);
  return segments;
}
