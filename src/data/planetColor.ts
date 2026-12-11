// 地図上のライン色分け。iOS/Android版 AstroMapView の`color(for:)`/`planetColor()`と同一。
import { Planet } from "../model/models";

export const PLANET_COLOR: Record<Planet, string> = {
  [Planet.SUN]: "#FF9500",
  [Planet.MOON]: "#007AFF",
  [Planet.MERCURY]: "#30B0C7",
  [Planet.VENUS]: "#FFCC00",
  [Planet.MARS]: "#FF3B30",
  [Planet.JUPITER]: "#AF52DE",
  [Planet.SATURN]: "#A2845E",
  [Planet.URANUS]: "#34C759",
  [Planet.NEPTUNE]: "#5856D6",
  [Planet.PLUTO]: "#8E8E93",
};
