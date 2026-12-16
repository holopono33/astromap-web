// 占いモード用：天体1つ分のライン（MC/IC/ASC/DSC）の中から、既知の地点カタログに最も近い1本・1地点を選ぶ。
// クロスポイントが無くても「あなたのパワースポットは◯◯」と具体的な地名で見せるための簡易版。
import { AstroLineType, Planet } from "../model/models";
import { AstroMapLine } from "./astroMapCalculator";
import { GeoPoint, haversineKm } from "./geoMath";
import { ALL_BIRTH_PLACES, BirthPlace } from "../data/birthPlaceCatalog";

export interface PowerSpotResult {
  planet: Planet;
  type: AstroLineType;
  placeName: string;
  distanceKm: number;
}

function nearestPointOnLine(line: AstroMapLine, type: AstroLineType, place: BirthPlace): GeoPoint | null {
  if (type === AstroLineType.MC) return { latitude: place.latitude, longitude: line.mcLongitude };
  if (type === AstroLineType.IC) return { latitude: place.latitude, longitude: line.icLongitude };
  const points = type === AstroLineType.ASC ? line.ascendingPoints : line.descendingPoints;
  const index = Math.max(0, Math.min(points.length - 1, Math.round(place.latitude) + 89));
  return points[index];
}

/** その天体の4本のラインすべてを調べ、カタログ中で最も近い地点・ラインの組み合わせを返す。 */
export function bestPowerSpotForPlanet(line: AstroMapLine): PowerSpotResult {
  let best: PowerSpotResult | null = null;
  for (const type of [AstroLineType.MC, AstroLineType.IC, AstroLineType.ASC, AstroLineType.DSC]) {
    for (const place of ALL_BIRTH_PLACES) {
      const point = nearestPointOnLine(line, type, place);
      if (!point) continue;
      const distanceKm = haversineKm(place, point);
      if (!best || distanceKm < best.distanceKm) {
        best = { planet: line.planet, type, placeName: place.name, distanceKm };
      }
    }
  }
  // 理論上 ALL_BIRTH_PLACES が空でない限り null にはならない。
  return best!;
}
