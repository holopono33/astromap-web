// astronomy-engine（npm版、Kotlin版`io.github.cosinekitty.astronomy`と同一のDon Cross氏によるライブラリ）を
// 使った本実装。Android版 LiveAstronomyEngine.kt / iOS版 LiveAstronomyEngine.swift と同じ手順・同じ定数値
// （元はJS版 horoscope_app.html の eclipticLongitude/computePositions/computeAspects 由来）。
import * as Astronomy from "astronomy-engine";
import {
  ALL_PLANETS,
  Aspect,
  AspectType,
  BirthProfile,
  ChartResult,
  HouseCusps,
  HouseSystem,
  Planet,
  PlanetPlacement,
} from "../model/models";
import { computeHouses } from "./houseCalculator";
import { computeSensitivePoints } from "./sensitivePointCalculator";

function bodyOf(planet: Planet): Astronomy.Body {
  switch (planet) {
    case Planet.SUN:
      return Astronomy.Body.Sun;
    case Planet.MOON:
      return Astronomy.Body.Moon;
    case Planet.MERCURY:
      return Astronomy.Body.Mercury;
    case Planet.VENUS:
      return Astronomy.Body.Venus;
    case Planet.MARS:
      return Astronomy.Body.Mars;
    case Planet.JUPITER:
      return Astronomy.Body.Jupiter;
    case Planet.SATURN:
      return Astronomy.Body.Saturn;
    case Planet.URANUS:
      return Astronomy.Body.Uranus;
    case Planet.NEPTUNE:
      return Astronomy.Body.Neptune;
    case Planet.PLUTO:
      return Astronomy.Body.Pluto;
  }
}

function norm360(x: number): number {
  const m = x % 360;
  return m < 0 ? m + 360 : m;
}

/** 地心・視黄経（光行差補正あり）。月だけ専用関数を使うのはKotlin/JS版と同じ。 */
export function eclipticLongitude(body: Astronomy.Body, date: Date): number {
  if (body === Astronomy.Body.Moon) {
    return norm360(Astronomy.EclipticGeoMoon(date).lon);
  }
  const vec = Astronomy.GeoVector(body, date, true);
  return norm360(Astronomy.Ecliptic(vec).elon);
}

const RETROGRADE_STEP_DAYS = 0.5;

function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 86400000);
}

function shortestDelta(a: number, b: number): number {
  let d = (b - a) % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return d;
}

function computePlanetPlacements(date: Date): PlanetPlacement[] {
  return ALL_PLANETS.map((planet) => {
    const body = bodyOf(planet);
    const lon = eclipticLongitude(body, date);
    let retro = false;
    if (planet !== Planet.SUN) {
      const lonBefore = eclipticLongitude(body, addDays(date, -RETROGRADE_STEP_DAYS));
      const lonAfter = eclipticLongitude(body, addDays(date, RETROGRADE_STEP_DAYS));
      retro = shortestDelta(lonBefore, lonAfter) < 0;
    }
    return { planet, eclipticLongitude: lon, isRetrograde: retro };
  });
}

// ---- アスペクト計算 ----

interface AspectDefinition {
  type: AspectType;
  angle: number;
  orb: number;
  enabled: boolean;
}

/** ネイタル用デフォルト（JS版 ASPECTS 配列と同一）。 */
const ASPECT_DEFINITIONS: AspectDefinition[] = [
  { type: AspectType.CONJUNCTION, angle: 0, orb: 8, enabled: true },
  { type: AspectType.SEXTILE, angle: 60, orb: 6, enabled: true },
  { type: AspectType.SQUARE, angle: 90, orb: 7, enabled: true },
  { type: AspectType.TRINE, angle: 120, orb: 7, enabled: true },
  { type: AspectType.OPPOSITION, angle: 180, orb: 8, enabled: true },
  { type: AspectType.SEMISEXTILE, angle: 30, orb: 2, enabled: false },
  { type: AspectType.SEMISQUARE, angle: 45, orb: 2, enabled: false },
  { type: AspectType.SESQUIQUADRATE, angle: 135, orb: 2, enabled: false },
  { type: AspectType.QUINCUNX, angle: 150, orb: 3, enabled: false },
];

function angularSeparation(a: number, b: number): number {
  const raw = Math.abs(a - b) % 360;
  return raw > 180 ? 360 - raw : raw;
}

/** 太陽〜冥王星の10天体のみが対象。 */
export function computeAspects(placements: PlanetPlacement[]): Aspect[] {
  const result: Aspect[] = [];
  for (let i = 0; i < placements.length; i++) {
    for (let j = i + 1; j < placements.length; j++) {
      const sep = angularSeparation(placements[i].eclipticLongitude, placements[j].eclipticLongitude);
      let best: AspectDefinition | null = null;
      let bestDiff = 0;
      for (const def of ASPECT_DEFINITIONS) {
        if (!def.enabled) continue;
        const diff = Math.abs(sep - def.angle);
        if (diff <= def.orb && (best === null || diff < bestDiff)) {
          best = def;
          bestDiff = diff;
        }
      }
      if (best) {
        result.push({ bodyA: placements[i].planet, bodyB: placements[j].planet, type: best.type, orb: bestDiff });
      }
    }
  }
  return result;
}

// ---- 時刻変換 ----

/** 出生地の壁時計時刻とUTCオフセット（時間）から、実際のUTC瞬間（Date）を求める。 */
export function utcDate(profile: BirthProfile): Date {
  const wallUtcMillis = Date.UTC(
    profile.year,
    profile.month - 1,
    profile.day,
    profile.birthHour,
    profile.birthMinute,
    0,
  );
  return new Date(wallUtcMillis - profile.utcOffsetHours * 3600000);
}

export function computeNatalChart(profile: BirthProfile, houseSystem: HouseSystem | null): ChartResult {
  const date = utcDate(profile);
  const placements = computePlanetPlacements(date);
  const aspects = computeAspects(placements);

  const houses: HouseCusps | null = houseSystem
    ? computeHouses(date, profile.latitude, profile.longitude, houseSystem)
    : null;

  const sunLon = placements.find((p) => p.planet === Planet.SUN)?.eclipticLongitude ?? 0;
  const moonLon = placements.find((p) => p.planet === Planet.MOON)?.eclipticLongitude ?? 0;
  const sensitivePoints = computeSensitivePoints({
    date,
    latitude: profile.latitude,
    longitude: profile.longitude,
    sunLongitude: sunLon,
    moonLongitude: moonLon,
    houses,
  });

  return { planets: placements, sensitivePoints, aspects, houses };
}

/** 指定した瞬間（UTC Date）のトランジット天体位置。 */
export function computeTransitPlacements(at: Date): PlanetPlacement[] {
  return computePlanetPlacements(at);
}
