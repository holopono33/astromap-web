// 「開運旅行」のテーマ一覧。アストロマップ画面でテーマをタップすると地図フィルタに反映する。
// iOS版 TravelTheme.swift / Android版 TravelTheme.kt と同一。
import { AstroLineType, Planet } from "../model/models";

export interface TravelTheme {
  id: string;
  emoji: string;
  title: string;
  /** 地図フィルタに使う構造化データ（天体→表示する線の種類）。 */
  lines: { planet: Planet; types: AstroLineType[] }[];
  /** カードに表示する元テキスト。 */
  displayLineText: string;
}

const { MC, IC, ASC, DSC } = AstroLineType;

export const TRAVEL_THEME_CATALOG: TravelTheme[] = [
  {
    id: "love",
    emoji: "💕",
    title: "恋愛・結婚したい",
    lines: [
      { planet: Planet.VENUS, types: [DSC] },
      { planet: Planet.JUPITER, types: [DSC] },
      { planet: Planet.SUN, types: [DSC] },
      { planet: Planet.MOON, types: [DSC] },
    ],
    displayLineText: "金星DSC・木星DSC・太陽DSC・月DSC",
  },
  {
    id: "career",
    emoji: "💼",
    title: "仕事で成功したい",
    lines: [
      { planet: Planet.SUN, types: [MC] },
      { planet: Planet.JUPITER, types: [MC] },
      { planet: Planet.VENUS, types: [MC] },
      { planet: Planet.MERCURY, types: [MC] },
      { planet: Planet.MARS, types: [MC] },
      { planet: Planet.SATURN, types: [MC] },
    ],
    displayLineText: "太陽MC・木星MC・金星MC・水星MC・火星MC・土星MC",
  },
  {
    id: "creative",
    emoji: "🎨",
    title: "創作・芸術をしたい",
    lines: [
      { planet: Planet.VENUS, types: [ASC, MC] },
      { planet: Planet.NEPTUNE, types: [ASC, MC] },
      { planet: Planet.MERCURY, types: [ASC, MC] },
    ],
    displayLineText: "金星ASC/MC・海王星ASC/MC・水星ASC/MC",
  },
  {
    id: "transform",
    emoji: "🚀",
    title: "人生を変えたい",
    lines: [
      { planet: Planet.URANUS, types: [ASC, MC] },
      { planet: Planet.PLUTO, types: [ASC, MC] },
      { planet: Planet.MARS, types: [ASC, MC] },
    ],
    displayLineText: "天王星ASC/MC・冥王星ASC/MC・火星ASC/MC",
  },
  {
    id: "calm",
    emoji: "🏠",
    title: "穏やかに暮らしたい",
    lines: [
      { planet: Planet.MOON, types: [IC] },
      { planet: Planet.VENUS, types: [IC] },
      { planet: Planet.JUPITER, types: [IC] },
      { planet: Planet.SUN, types: [IC] },
    ],
    displayLineText: "月IC・金星IC・木星IC・太陽IC",
  },
  {
    id: "challenge",
    emoji: "🔥",
    title: "何かに挑戦したい",
    lines: [
      { planet: Planet.MARS, types: [ASC, MC] },
      { planet: Planet.URANUS, types: [ASC] },
      { planet: Planet.SUN, types: [ASC] },
    ],
    displayLineText: "火星ASC・火星MC・天王星ASC・太陽ASC",
  },
  {
    id: "heal",
    emoji: "🧘‍♀️",
    title: "癒されたい・心を整えたい",
    lines: [
      { planet: Planet.MOON, types: [IC] },
      { planet: Planet.VENUS, types: [IC] },
      { planet: Planet.NEPTUNE, types: [IC] },
      { planet: Planet.JUPITER, types: [IC] },
    ],
    displayLineText: "月IC・金星IC・海王星IC・木星IC",
  },
  {
    id: "learn",
    emoji: "📚",
    title: "勉強・知識・発信をしたい",
    lines: [
      { planet: Planet.MERCURY, types: [ASC, MC, DSC] },
      { planet: Planet.JUPITER, types: [ASC] },
    ],
    displayLineText: "水星ASC・水星MC・木星ASC・水星DSC",
  },
  {
    id: "travel",
    emoji: "🌏",
    title: "海外・旅行・世界を広げたい",
    lines: [
      { planet: Planet.JUPITER, types: [ASC, MC] },
      { planet: Planet.MERCURY, types: [ASC] },
      { planet: Planet.URANUS, types: [ASC] },
    ],
    displayLineText: "木星ASC・木星MC・水星ASC・天王星ASC",
  },
];
