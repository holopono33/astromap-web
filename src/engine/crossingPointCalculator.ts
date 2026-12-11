// 2つの天体のライン（MC/IC/ASC/DSC）が地図上で交差する1地点。iOS版 CrossingPointCalculator.swift /
// Android版 CrossingPointCalculator.kt の移植。
import { AstroLineType, Planet } from "../model/models";
import { AstroMapLine } from "./astroMapCalculator";
import { GeoPoint, haversineKm } from "./geoMath";
import { ALL_BIRTH_PLACES } from "../data/birthPlaceCatalog";

export interface CrossingPoint {
  coordinate: GeoPoint;
  planetA: Planet;
  typeA: AstroLineType;
  planetB: Planet;
  typeB: AstroLineType;
  /** 近くの主要都市（`birthPlaceCatalog`収録分のみ、300km以内）。収録外の土地ではnull。 */
  nearbyPlaceName: string | null;
}

export function lineKey(planet: Planet, type: AstroLineType): string {
  return `${planet}-${type}`;
}

const LATITUDES: number[] = Array.from({ length: 179 }, (_, i) => i - 89);

interface Feature {
  planet: Planet;
  type: AstroLineType;
  points: (GeoPoint | null)[];
}

/** aとbの経度差を(-180, 180]に正規化した値（±180度をまたぐラップを正しく扱うため）。 */
function shortestLonDelta(a: number, b: number): number {
  let d = a - b;
  while (d > 180) d -= 360;
  while (d <= -180) d += 360;
  return d;
}

function nearestPlaceName(coordinate: GeoPoint, maxDistanceKm = 300): string | null {
  let bestName: string | null = null;
  let bestDistance = Number.MAX_VALUE;
  for (const place of ALL_BIRTH_PLACES) {
    const distance = haversineKm(coordinate, { latitude: place.latitude, longitude: place.longitude });
    if (distance < bestDistance) {
      bestDistance = distance;
      bestName = place.name;
    }
  }
  return bestName !== null && bestDistance <= maxDistanceKm ? bestName : null;
}

/**
 * `AstroMapLine`の配列から、異なる天体同士のラインが交差する地点を求める。
 * MC/IC（経度固定の縦線）・ASC/DSC（緯度-89〜89を1度刻みでサンプリングした曲線）を、すべて
 * 「緯度インデックスが揃った経度の配列」として統一的に扱い、隣接する緯度サンプル間で経度差の符号が
 * 反転した区間を線形補間することで交点を求める（最大でも1度格子の誤差）。
 * `enabledLineKeys`に両方含まれるライン同士のみを対象にする。同じ天体の線同士は対象外。
 */
export function computeCrossingPoints(lines: AstroMapLine[], enabledLineKeys: Set<string>): CrossingPoint[] {
  let features: Feature[] = lines.flatMap((line) => [
    { planet: line.planet, type: AstroLineType.MC, points: LATITUDES.map((lat) => ({ latitude: lat, longitude: line.mcLongitude })) },
    { planet: line.planet, type: AstroLineType.IC, points: LATITUDES.map((lat) => ({ latitude: lat, longitude: line.icLongitude })) },
    { planet: line.planet, type: AstroLineType.ASC, points: line.ascendingPoints },
    { planet: line.planet, type: AstroLineType.DSC, points: line.descendingPoints },
  ]);
  features = features.filter((f) => enabledLineKeys.has(lineKey(f.planet, f.type)));

  const results: CrossingPoint[] = [];
  for (let i = 0; i < features.length; i++) {
    for (let j = i + 1; j < features.length; j++) {
      const a = features[i];
      const b = features[j];
      if (a.planet === b.planet) continue;

      for (let idx = 0; idx < LATITUDES.length - 1; idx++) {
        const a0 = a.points[idx];
        const a1 = a.points[idx + 1];
        const b0 = b.points[idx];
        const b1 = b.points[idx + 1];
        if (!a0 || !a1 || !b0 || !b1) continue;

        const delta0 = shortestLonDelta(a0.longitude, b0.longitude);
        const delta1 = shortestLonDelta(a1.longitude, b1.longitude);
        // 50度以上の飛びは±180度をまたぐラップ起因とみなし、実際の交差とは扱わない。
        if (delta0 === 0 || delta0 > 0 === delta1 > 0 || Math.abs(delta0) >= 50 || Math.abs(delta1) >= 50) continue;

        const t = Math.abs(delta0) / (Math.abs(delta0) + Math.abs(delta1));
        const lat = a0.latitude + (a1.latitude - a0.latitude) * t;
        const lon = a0.longitude + (a1.longitude - a0.longitude) * t;
        const coordinate: GeoPoint = { latitude: lat, longitude: lon };

        results.push({
          coordinate,
          planetA: a.planet,
          typeA: a.type,
          planetB: b.planet,
          typeB: b.type,
          nearbyPlaceName: nearestPlaceName(coordinate),
        });
      }
    }
  }
  return results;
}
