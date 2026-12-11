// セレスティアルマップ Web版のドメイン型。
// iOS版 CelestialBody.swift / Android版 model/Models.kt と同じ内容を TypeScript に移植したもの。

export enum Planet {
  SUN = "SUN",
  MOON = "MOON",
  MERCURY = "MERCURY",
  VENUS = "VENUS",
  MARS = "MARS",
  JUPITER = "JUPITER",
  SATURN = "SATURN",
  URANUS = "URANUS",
  NEPTUNE = "NEPTUNE",
  PLUTO = "PLUTO",
}

export const ALL_PLANETS: Planet[] = [
  Planet.SUN,
  Planet.MOON,
  Planet.MERCURY,
  Planet.VENUS,
  Planet.MARS,
  Planet.JUPITER,
  Planet.SATURN,
  Planet.URANUS,
  Planet.NEPTUNE,
  Planet.PLUTO,
];

export const PLANET_JAPANESE_NAME: Record<Planet, string> = {
  [Planet.SUN]: "太陽",
  [Planet.MOON]: "月",
  [Planet.MERCURY]: "水星",
  [Planet.VENUS]: "金星",
  [Planet.MARS]: "火星",
  [Planet.JUPITER]: "木星",
  [Planet.SATURN]: "土星",
  [Planet.URANUS]: "天王星",
  [Planet.NEPTUNE]: "海王星",
  [Planet.PLUTO]: "冥王星",
};

export const PLANET_GLYPH: Record<Planet, string> = {
  [Planet.SUN]: "☉",
  [Planet.MOON]: "☽",
  [Planet.MERCURY]: "☿",
  [Planet.VENUS]: "♀",
  [Planet.MARS]: "♂",
  [Planet.JUPITER]: "♃",
  [Planet.SATURN]: "♄",
  [Planet.URANUS]: "♅",
  [Planet.NEPTUNE]: "♆",
  [Planet.PLUTO]: "♇",
};

/** アストロマップのラインが通る土地で強まるとされるテーマ（iOS/Android版の lineMeaning と同一）。 */
export const PLANET_LINE_MEANING: Record<Planet, string> = {
  [Planet.SUN]: "🌞 自分らしさが輝く",
  [Planet.MOON]: "🌙 心が安らぎ落ち着く",
  [Planet.MERCURY]: "🗣️ 言葉で気持ちを伝える",
  [Planet.VENUS]: "💗 恋や美を愛し楽しむ",
  [Planet.MARS]: "🔥 情熱的に行動する",
  [Planet.JUPITER]: "🍀 可能性を大きく広げる",
  [Planet.SATURN]: "🪨 時間をかけてじっくり築く",
  [Planet.URANUS]: "⚡ 自由に大きく変える",
  [Planet.NEPTUNE]: "🌊 静かに夢を見る",
  [Planet.PLUTO]: "🦋 根本から生まれ変わる",
};

export enum SensitivePoint {
  NORTH_NODE = "NORTH_NODE",
  SOUTH_NODE = "SOUTH_NODE",
  LILITH = "LILITH",
  CERES = "CERES",
  PALLAS = "PALLAS",
  JUNO = "JUNO",
  VESTA = "VESTA",
  CHIRON = "CHIRON",
  VERTEX = "VERTEX",
  PART_OF_FORTUNE = "PART_OF_FORTUNE",
}

export const ALL_SENSITIVE_POINTS: SensitivePoint[] = [
  SensitivePoint.NORTH_NODE,
  SensitivePoint.SOUTH_NODE,
  SensitivePoint.LILITH,
  SensitivePoint.CERES,
  SensitivePoint.PALLAS,
  SensitivePoint.JUNO,
  SensitivePoint.VESTA,
  SensitivePoint.CHIRON,
  SensitivePoint.VERTEX,
  SensitivePoint.PART_OF_FORTUNE,
];

export const SENSITIVE_POINT_JAPANESE_NAME: Record<SensitivePoint, string> = {
  [SensitivePoint.NORTH_NODE]: "ドラゴンヘッド",
  [SensitivePoint.SOUTH_NODE]: "ドラゴンテイル",
  [SensitivePoint.LILITH]: "リリス",
  [SensitivePoint.CERES]: "セレス",
  [SensitivePoint.PALLAS]: "パラス",
  [SensitivePoint.JUNO]: "ジュノー",
  [SensitivePoint.VESTA]: "ベスタ",
  [SensitivePoint.CHIRON]: "キロン",
  [SensitivePoint.VERTEX]: "バーテックス",
  [SensitivePoint.PART_OF_FORTUNE]: "パート・オブ・フォーチュン",
};

export const SENSITIVE_POINT_GLYPH: Record<SensitivePoint, string> = {
  [SensitivePoint.NORTH_NODE]: "☊",
  [SensitivePoint.SOUTH_NODE]: "☋",
  [SensitivePoint.LILITH]: "⚸",
  [SensitivePoint.CERES]: "⚳",
  [SensitivePoint.PALLAS]: "⚴",
  [SensitivePoint.JUNO]: "⚵",
  [SensitivePoint.VESTA]: "⚶",
  [SensitivePoint.CHIRON]: "⚷",
  [SensitivePoint.VERTEX]: "Vx",
  [SensitivePoint.PART_OF_FORTUNE]: "⊗",
};

/** VX/PoFはハウス計算ONのときのみ計算される。 */
export const SENSITIVE_POINT_REQUIRES_HOUSES: Record<SensitivePoint, boolean> = {
  [SensitivePoint.NORTH_NODE]: false,
  [SensitivePoint.SOUTH_NODE]: false,
  [SensitivePoint.LILITH]: false,
  [SensitivePoint.CERES]: false,
  [SensitivePoint.PALLAS]: false,
  [SensitivePoint.JUNO]: false,
  [SensitivePoint.VESTA]: false,
  [SensitivePoint.CHIRON]: false,
  [SensitivePoint.VERTEX]: true,
  [SensitivePoint.PART_OF_FORTUNE]: true,
};

export enum HouseSystem {
  PLACIDUS = "PLACIDUS",
  KOCH = "KOCH",
  EQUAL = "EQUAL",
}

export enum Element {
  FIRE = "fire",
  EARTH = "earth",
  AIR = "air",
  WATER = "water",
}

/** 例: compatibilityKey(EARTH, FIRE) -> "fire-earth"（宣言順 fire→earth→air→water に依存）。 */
const ELEMENT_ORDER: Element[] = [Element.FIRE, Element.EARTH, Element.AIR, Element.WATER];
export function compatibilityKey(a: Element, b: Element): string {
  const ia = ELEMENT_ORDER.indexOf(a);
  const ib = ELEMENT_ORDER.indexOf(b);
  const [first, second] = ia <= ib ? [a, b] : [b, a];
  return `${first}-${second}`;
}

export enum ZodiacSign {
  ARIES = "ARIES",
  TAURUS = "TAURUS",
  GEMINI = "GEMINI",
  CANCER = "CANCER",
  LEO = "LEO",
  VIRGO = "VIRGO",
  LIBRA = "LIBRA",
  SCORPIO = "SCORPIO",
  SAGITTARIUS = "SAGITTARIUS",
  CAPRICORN = "CAPRICORN",
  AQUARIUS = "AQUARIUS",
  PISCES = "PISCES",
}

export const ALL_ZODIAC_SIGNS: ZodiacSign[] = [
  ZodiacSign.ARIES,
  ZodiacSign.TAURUS,
  ZodiacSign.GEMINI,
  ZodiacSign.CANCER,
  ZodiacSign.LEO,
  ZodiacSign.VIRGO,
  ZodiacSign.LIBRA,
  ZodiacSign.SCORPIO,
  ZodiacSign.SAGITTARIUS,
  ZodiacSign.CAPRICORN,
  ZodiacSign.AQUARIUS,
  ZodiacSign.PISCES,
];

export const ZODIAC_JAPANESE_NAME: Record<ZodiacSign, string> = {
  [ZodiacSign.ARIES]: "牡羊座",
  [ZodiacSign.TAURUS]: "牡牛座",
  [ZodiacSign.GEMINI]: "双子座",
  [ZodiacSign.CANCER]: "蟹座",
  [ZodiacSign.LEO]: "獅子座",
  [ZodiacSign.VIRGO]: "乙女座",
  [ZodiacSign.LIBRA]: "天秤座",
  [ZodiacSign.SCORPIO]: "蠍座",
  [ZodiacSign.SAGITTARIUS]: "射手座",
  [ZodiacSign.CAPRICORN]: "山羊座",
  [ZodiacSign.AQUARIUS]: "水瓶座",
  [ZodiacSign.PISCES]: "魚座",
};

export const ZODIAC_SYMBOL: Record<ZodiacSign, string> = {
  [ZodiacSign.ARIES]: "♈︎",
  [ZodiacSign.TAURUS]: "♉︎",
  [ZodiacSign.GEMINI]: "♊︎",
  [ZodiacSign.CANCER]: "♋︎",
  [ZodiacSign.LEO]: "♌︎",
  [ZodiacSign.VIRGO]: "♍︎",
  [ZodiacSign.LIBRA]: "♎︎",
  [ZodiacSign.SCORPIO]: "♏︎",
  [ZodiacSign.SAGITTARIUS]: "♐︎",
  [ZodiacSign.CAPRICORN]: "♑︎",
  [ZodiacSign.AQUARIUS]: "♒︎",
  [ZodiacSign.PISCES]: "♓︎",
};

export const ZODIAC_ELEMENT: Record<ZodiacSign, Element> = {
  [ZodiacSign.ARIES]: Element.FIRE,
  [ZodiacSign.TAURUS]: Element.EARTH,
  [ZodiacSign.GEMINI]: Element.AIR,
  [ZodiacSign.CANCER]: Element.WATER,
  [ZodiacSign.LEO]: Element.FIRE,
  [ZodiacSign.VIRGO]: Element.EARTH,
  [ZodiacSign.LIBRA]: Element.AIR,
  [ZodiacSign.SCORPIO]: Element.WATER,
  [ZodiacSign.SAGITTARIUS]: Element.FIRE,
  [ZodiacSign.CAPRICORN]: Element.EARTH,
  [ZodiacSign.AQUARIUS]: Element.AIR,
  [ZodiacSign.PISCES]: Element.WATER,
};

export function zodiacSignFromLongitude(longitude: number): ZodiacSign {
  const normalized = longitude % 360;
  const positive = normalized < 0 ? normalized + 360 : normalized;
  const index = Math.min(11, Math.max(0, Math.floor(positive / 30)));
  return ALL_ZODIAC_SIGNS[index];
}

export interface PlanetPlacement {
  planet: Planet;
  eclipticLongitude: number;
  isRetrograde: boolean;
}

export function placementSign(p: { eclipticLongitude: number }): ZodiacSign {
  return zodiacSignFromLongitude(p.eclipticLongitude);
}

export interface SensitivePointPlacement {
  point: SensitivePoint;
  eclipticLongitude: number;
  isRetrograde: boolean;
}

export enum AspectCategory {
  CONJUNCTION = "CONJUNCTION",
  SOFT = "SOFT",
  HARD = "HARD",
  MINOR = "MINOR",
}

export enum AspectType {
  CONJUNCTION = "CONJUNCTION",
  SEXTILE = "SEXTILE",
  SQUARE = "SQUARE",
  TRINE = "TRINE",
  OPPOSITION = "OPPOSITION",
  SEMISEXTILE = "SEMISEXTILE",
  SEMISQUARE = "SEMISQUARE",
  SESQUIQUADRATE = "SESQUIQUADRATE",
  QUINCUNX = "QUINCUNX",
}

export const ASPECT_JAPANESE_NAME: Record<AspectType, string> = {
  [AspectType.CONJUNCTION]: "コンジャンクション",
  [AspectType.SEXTILE]: "セクスタイル",
  [AspectType.SQUARE]: "スクエア",
  [AspectType.TRINE]: "トライン",
  [AspectType.OPPOSITION]: "オポジション",
  [AspectType.SEMISEXTILE]: "セミセクスタイル",
  [AspectType.SEMISQUARE]: "セミスクエア",
  [AspectType.SESQUIQUADRATE]: "セスキコードレイト",
  [AspectType.QUINCUNX]: "クインカンクス",
};

export const ASPECT_CATEGORY: Record<AspectType, AspectCategory> = {
  [AspectType.CONJUNCTION]: AspectCategory.CONJUNCTION,
  [AspectType.SEXTILE]: AspectCategory.SOFT,
  [AspectType.SQUARE]: AspectCategory.HARD,
  [AspectType.TRINE]: AspectCategory.SOFT,
  [AspectType.OPPOSITION]: AspectCategory.HARD,
  [AspectType.SEMISEXTILE]: AspectCategory.MINOR,
  [AspectType.SEMISQUARE]: AspectCategory.MINOR,
  [AspectType.SESQUIQUADRATE]: AspectCategory.MINOR,
  [AspectType.QUINCUNX]: AspectCategory.MINOR,
};

export interface Aspect {
  bodyA: Planet;
  bodyB: Planet;
  type: AspectType;
  orb: number;
}

/** ハウスカスプ（12個、度数）とASC/MC。 */
export interface HouseCusps {
  ascendant: number;
  midheaven: number;
  cuspDegrees: number[];
}

export interface ChartResult {
  planets: PlanetPlacement[];
  sensitivePoints: SensitivePointPlacement[];
  aspects: Aspect[];
  houses: HouseCusps | null;
}

export function chartSun(chart: ChartResult): PlanetPlacement | undefined {
  return chart.planets.find((p) => p.planet === Planet.SUN);
}

export function chartMoon(chart: ChartResult): PlanetPlacement | undefined {
  return chart.planets.find((p) => p.planet === Planet.MOON);
}

/** ビッグ3（太陽・月・アセンダント）。ASCはハウス計算ONの場合のみ取得可能。 */
export function bigThree(chart: ChartResult): {
  sun: ZodiacSign | null;
  moon: ZodiacSign | null;
  ascendant: ZodiacSign | null;
} {
  const sun = chartSun(chart);
  const moon = chartMoon(chart);
  return {
    sun: sun ? placementSign(sun) : null,
    moon: moon ? placementSign(moon) : null,
    ascendant: chart.houses ? zodiacSignFromLongitude(chart.houses.ascendant) : null,
  };
}

/**
 * 生年月日・出生時刻・出生地。ブラウザのlocalStorageにのみ保存し、サーバーには送信しない。
 * utcOffsetHoursは出生地のタイムゾーン（UTC+、標準時。夏時間は手動で+1する運用はiOS/Android版と同じ）。
 * isBirthTimeUnknownがtrueのときは birthHour/Minute に正午(12:00)を入れ、ASC・ハウスはUI側で非表示にする。
 */
/** アストロマップの線の種類（MC/IC＝南中/北中、ASC/DSC＝昇る/沈む）。 */
export enum AstroLineType {
  MC = "MC",
  IC = "IC",
  ASC = "ASC",
  DSC = "DSC",
}

export const ALL_ASTRO_LINE_TYPES: AstroLineType[] = [AstroLineType.MC, AstroLineType.IC, AstroLineType.ASC, AstroLineType.DSC];

export const ASTRO_LINE_TYPE_LABEL: Record<AstroLineType, string> = {
  [AstroLineType.MC]: "MC",
  [AstroLineType.IC]: "IC",
  [AstroLineType.ASC]: "ASC",
  [AstroLineType.DSC]: "DSC",
};

/** スライムキャラクター（陰陽五行×キャラ対応表）。 */
export enum CharacterPortrait {
  ATEN = "aten",
  SESHE = "seshe",
  KESUBE = "kesube",
  JEFUTI = "jefuti",
  SEBEK = "sebek",
}

export const CHARACTER_JAPANESE_NAME: Record<CharacterPortrait, string> = {
  [CharacterPortrait.ATEN]: "アテン",
  [CharacterPortrait.SESHE]: "セシェ",
  [CharacterPortrait.KESUBE]: "ケスベ",
  [CharacterPortrait.JEFUTI]: "ジェフティ",
  [CharacterPortrait.SEBEK]: "セベク",
};

export function characterAssetPath(portrait: CharacterPortrait): string {
  return `${import.meta.env.BASE_URL}content/characters/${portrait}.png`;
}

/** 天体をどのスライムキャラが担当するか（アテン=太陽・火星、セシェ=月・金星、ジェフティ=水星・天王星、
 * セベク=木星・海王星、ケスベ=土星・冥王星）。 */
export function slimeCharacterFor(planet: Planet): CharacterPortrait {
  switch (planet) {
    case Planet.SUN:
    case Planet.MARS:
      return CharacterPortrait.ATEN;
    case Planet.MOON:
    case Planet.VENUS:
      return CharacterPortrait.SESHE;
    case Planet.MERCURY:
    case Planet.URANUS:
      return CharacterPortrait.JEFUTI;
    case Planet.JUPITER:
    case Planet.NEPTUNE:
      return CharacterPortrait.SEBEK;
    case Planet.SATURN:
    case Planet.PLUTO:
      return CharacterPortrait.KESUBE;
  }
}

export interface BirthProfile {
  id: string;
  name: string;
  year: number;
  month: number;
  day: number;
  birthHour: number;
  birthMinute: number;
  utcOffsetHours: number;
  placeName: string;
  latitude: number;
  longitude: number;
  isBirthTimeUnknown: boolean;
}
