// 出生地を選ぶと、緯度経度とタイムゾーンが自動でセットされる。本家アプリ（iOS/Android）の
// 出生地選択と同じカタログ（JAPAN_PLACES + OVERSEAS_PLACES）を使う。
import { JAPAN_PLACES, OVERSEAS_PLACES, ALL_BIRTH_PLACES } from "../data/birthPlaceCatalog";

export { ALL_BIRTH_PLACES };

export function BirthPlaceSelect({
  placeIndex,
  onChange,
}: {
  placeIndex: number;
  onChange: (index: number) => void;
}) {
  return (
    <select
      value={placeIndex}
      onChange={(e) => onChange(parseInt(e.target.value, 10))}
      style={{
        width: "100%",
        padding: "9px 8px",
        borderRadius: 8,
        border: "1px solid var(--card-border)",
        background: "var(--card)",
        color: "var(--ink)",
      }}
    >
      <optgroup label="日本">
        {JAPAN_PLACES.map((place) => {
          const index = ALL_BIRTH_PLACES.indexOf(place);
          return (
            <option key={place.name} value={index}>
              {place.name}
            </option>
          );
        })}
      </optgroup>
      <optgroup label="海外">
        {OVERSEAS_PLACES.map((place) => {
          const index = ALL_BIRTH_PLACES.indexOf(place);
          return (
            <option key={place.name} value={index}>
              {place.name}
            </option>
          );
        })}
      </optgroup>
    </select>
  );
}
