// クロスポイント（2天体のラインが重なる場所）の詳細。関わる2天体それぞれの担当スライムが、その場所で
// 強まるテーマを語る「ふたりがけ」のアドバイス形式。土星が関わる場合は「注意」ではなく「向き合うと力が
// つく場所」というひとことを追加する。iOS版 CrossingPointDetailView.swift / Android版
// CrossingPointDetailContent の移植。
import {
  ASTRO_LINE_TYPE_LABEL,
  CHARACTER_JAPANESE_NAME,
  PLANET_GLYPH,
  PLANET_JAPANESE_NAME,
  PLANET_LINE_MEANING,
  Planet,
  characterAssetPath,
  slimeCharacterFor,
} from "../model/models";
import { CrossingPoint } from "../engine/crossingPointCalculator";

export function CrossingPointDetail({ point }: { point: CrossingPoint }) {
  const placeText = point.nearbyPlaceName ?? `北緯${point.coordinate.latitude.toFixed(1)}度 東経${point.coordinate.longitude.toFixed(1)}度のあたり`;
  const involvesSaturn = point.planetA === Planet.SATURN || point.planetB === Planet.SATURN;

  return (
    <div className="stack">
      <div>
        <p className="caption gold-text" style={{ letterSpacing: 1.5 }}>
          クロスポイント
        </p>
        <h2 style={{ fontSize: "1.3rem", marginTop: 2 }}>{placeText}</h2>
        <p style={{ marginTop: 8 }}>
          {PLANET_GLYPH[point.planetA]}
          {PLANET_JAPANESE_NAME[point.planetA]}
          {ASTRO_LINE_TYPE_LABEL[point.typeA]} と {PLANET_GLYPH[point.planetB]}
          {PLANET_JAPANESE_NAME[point.planetB]}
          {ASTRO_LINE_TYPE_LABEL[point.typeB]} が重なる場所だよ。2つのテーマが両方強まるぶん、意味が強調される場所って言われてるんじゃないかな。
        </p>
      </div>

      <CharacterVoiceCard planet={point.planetA} />
      {slimeCharacterFor(point.planetA) !== slimeCharacterFor(point.planetB) && <CharacterVoiceCard planet={point.planetB} />}

      {involvesSaturn && (
        <div className="antique-card" style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
          <img src={characterAssetPath(slimeCharacterFor(Planet.SATURN))} alt="" style={{ width: 40, height: 40, objectFit: "contain" }} />
          <div>
            <p style={{ fontFamily: "var(--font-serif)", fontWeight: 600 }}>ケスベのひとこと</p>
            <p style={{ marginTop: 2, fontSize: "0.9rem" }}>
              土星が絡む場所は「注意」っていうより、ちゃんと向き合うと力がつく場所、っていう意味合いの方が近いんじゃないかな。楽な場所じゃないかもしれないけど、ここで積んだ経験は本物の実力になるよ。
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function CharacterVoiceCard({ planet }: { planet: Planet }) {
  const portrait = slimeCharacterFor(planet);
  return (
    <div className="antique-card" style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
      <img src={characterAssetPath(portrait)} alt="" style={{ width: 56, height: 56, objectFit: "contain" }} />
      <div>
        <p style={{ fontFamily: "var(--font-serif)", fontWeight: 600 }}>{CHARACTER_JAPANESE_NAME[portrait]}</p>
        <p style={{ marginTop: 2 }}>
          ここは「{PLANET_LINE_MEANING[planet]}」の力が強まる場所だよ。{PLANET_JAPANESE_NAME[planet]}が得意なテーマに、自分から飛び込んでみるのもいいんじゃないかな。
        </p>
      </div>
    </div>
  );
}
