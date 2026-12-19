// アストロマップ単機能版。celestial-map-web の AstroMapScreen から、プロフィール管理機能を外し、
// その場で生年月日時刻を入力するだけで使えるようにしたスタンドアロン版。
import { useMemo, useState } from "react";
import { PageHeader } from "./components/PageHeader";
import { WorldLineMap, MapLineSpec, MapMarkerSpec } from "./components/WorldLineMap";
import { PlanetLineRow } from "./components/PlanetLineRow";
import { BottomSheet } from "./components/BottomSheet";
import { CrossingPointDetail } from "./components/CrossingPointDetail";
import { computeAstroMapLines } from "./engine/astroMapCalculator";
import { computeCrossingPoints, CrossingPoint, lineKey } from "./engine/crossingPointCalculator";
import { ALL_ASTRO_LINE_TYPES, ALL_PLANETS, AstroLineType, BirthProfile, CharacterPortrait, Planet } from "./model/models";
import { PLANET_COLOR } from "./data/planetColor";
import { TRAVEL_THEME_CATALOG, TravelTheme } from "./data/travelTheme";

function defaultLineKeys(): Set<string> {
  const defaults = [Planet.SUN, Planet.MOON, Planet.VENUS, Planet.MARS];
  const keys = new Set<string>();
  for (const p of defaults) for (const t of ALL_ASTRO_LINE_TYPES) keys.add(lineKey(p, t));
  return keys;
}

const TIMEZONES: { label: string; value: number }[] = [
  { label: "UTC-12:00", value: -12 }, { label: "UTC-11:00", value: -11 }, { label: "UTC-10:00", value: -10 },
  { label: "UTC-09:30", value: -9.5 }, { label: "UTC-09:00", value: -9 },
  { label: "UTC-08:00（アメリカ太平洋）", value: -8 }, { label: "UTC-07:00（アメリカ山地）", value: -7 },
  { label: "UTC-06:00（アメリカ中部）", value: -6 }, { label: "UTC-05:00（アメリカ東部）", value: -5 },
  { label: "UTC-04:00", value: -4 }, { label: "UTC-03:30", value: -3.5 }, { label: "UTC-03:00（ブラジル）", value: -3 },
  { label: "UTC-02:00", value: -2 }, { label: "UTC-01:00", value: -1 }, { label: "UTC+00:00（イギリス）", value: 0 },
  { label: "UTC+01:00（ドイツ・フランス）", value: 1 }, { label: "UTC+02:00", value: 2 }, { label: "UTC+03:00", value: 3 },
  { label: "UTC+03:30", value: 3.5 }, { label: "UTC+04:00", value: 4 }, { label: "UTC+04:30", value: 4.5 },
  { label: "UTC+05:00", value: 5 }, { label: "UTC+05:30（インド）", value: 5.5 }, { label: "UTC+05:45", value: 5.75 },
  { label: "UTC+06:00", value: 6 }, { label: "UTC+06:30", value: 6.5 }, { label: "UTC+07:00", value: 7 },
  { label: "UTC+08:00（中国）", value: 8 }, { label: "UTC+09:00（日本・韓国）", value: 9 }, { label: "UTC+09:30", value: 9.5 },
  { label: "UTC+10:00（オーストラリア東部）", value: 10 }, { label: "UTC+10:30", value: 10.5 }, { label: "UTC+11:00", value: 11 },
  { label: "UTC+12:00（ニュージーランド）", value: 12 }, { label: "UTC+12:45", value: 12.75 }, { label: "UTC+13:00", value: 13 },
  { label: "UTC+14:00", value: 14 },
];

function useBirthForm() {
  const [year, setYear] = useState(2000);
  const [month, setMonth] = useState(1);
  const [day, setDay] = useState(1);
  const [hour, setHour] = useState(12);
  const [minute, setMinute] = useState(0);
  const [utcOffsetHours, setUtcOffsetHours] = useState(9);

  const profile: BirthProfile = useMemo(
    () => ({
      id: "local",
      name: "",
      year,
      month,
      day,
      birthHour: hour,
      birthMinute: minute,
      utcOffsetHours,
      placeName: "",
      latitude: 0,
      longitude: 0,
      isBirthTimeUnknown: false,
    }),
    [year, month, day, hour, minute, utcOffsetHours],
  );

  return { year, setYear, month, setMonth, day, setDay, hour, setHour, minute, setMinute, utcOffsetHours, setUtcOffsetHours, profile };
}

export function AdvancedMap({ onBack }: { onBack: () => void }) {
  const form = useBirthForm();
  const [enabled, setEnabled] = useState<Set<string>>(defaultLineKeys());
  const [expandedPlanets, setExpandedPlanets] = useState<Set<Planet>>(new Set());
  const [selectedThemeId, setSelectedThemeId] = useState<string | null>(null);
  const [showCrossingPoints, setShowCrossingPoints] = useState(true);
  const [selectedCrossingPoint, setSelectedCrossingPoint] = useState<CrossingPoint | null>(null);
  const [isIntroExpanded, setIsIntroExpanded] = useState(true);
  const [isDisclaimerExpanded, setIsDisclaimerExpanded] = useState(false);
  const [isThemeExpanded, setIsThemeExpanded] = useState(false);

  const lines = useMemo(() => computeAstroMapLines(form.profile), [form.profile]);

  const mapLines: MapLineSpec[] = useMemo(() => {
    const specs: MapLineSpec[] = [];
    for (const line of lines) {
      const color = PLANET_COLOR[line.planet];
      if (enabled.has(lineKey(line.planet, AstroLineType.MC))) {
        specs.push({ points: [{ latitude: 85, longitude: line.mcLongitude }, { latitude: -85, longitude: line.mcLongitude }], color });
      }
      if (enabled.has(lineKey(line.planet, AstroLineType.IC))) {
        specs.push({ points: [{ latitude: 85, longitude: line.icLongitude }, { latitude: -85, longitude: line.icLongitude }], color, opacity: 0.5 });
      }
      if (enabled.has(lineKey(line.planet, AstroLineType.ASC))) {
        for (const seg of line.ascendingSegments) specs.push({ points: seg, color });
      }
      if (enabled.has(lineKey(line.planet, AstroLineType.DSC))) {
        for (const seg of line.descendingSegments) specs.push({ points: seg, color, dashed: true });
      }
    }
    return specs;
  }, [lines, enabled]);

  const crossingPoints = useMemo(() => (showCrossingPoints ? computeCrossingPoints(lines, enabled) : []), [lines, enabled, showCrossingPoints]);

  const mapMarkers: MapMarkerSpec[] = crossingPoints.map((cp) => ({
    latitude: cp.coordinate.latitude,
    longitude: cp.coordinate.longitude,
    onClick: () => setSelectedCrossingPoint(cp),
  }));

  function applyTheme(theme: TravelTheme) {
    if (selectedThemeId === theme.id) {
      setSelectedThemeId(null);
      setEnabled(defaultLineKeys());
      setExpandedPlanets(new Set());
    } else {
      setSelectedThemeId(theme.id);
      const next = new Set<string>();
      for (const entry of theme.lines) for (const t of entry.types) next.add(lineKey(entry.planet, t));
      setEnabled(next);
      setExpandedPlanets(new Set(theme.lines.map((l) => l.planet)));
    }
  }

  return (
    <div className="advanced-dark-stage">
      <div className="stack">
        <button onClick={onBack} className="btn btn-plain" style={{ alignSelf: "flex-start" }}>
            ‹ パワースポット診断へ戻る
          </button>
          <PageHeader portrait={CharacterPortrait.SEBEK} title="あなたのパワースポット" />
          <p className="caption">
            生まれた瞬間の星の配置を、世界地図の上に線として描き出すよ。太陽・月・水星〜冥王星が、地球上のどこで南中・北中（MC/IC）するか、
            どこで昇る・沈む（ASC/DSC）かを教えてくれる、アストロカートグラフィーっていう技法だよ。出生地の入力はいらなくて、生まれた日時だけでOK。
          </p>

          <div className="antique-card">
            <p style={{ fontFamily: "var(--font-serif)", fontWeight: 600, fontSize: "1.05rem" }}>生まれた日時を入力</p>
            <hr className="antique-divider" />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8 }}>
              <NumberField label="年" value={form.year} onChange={form.setYear} min={1} max={2100} />
              <NumberField label="月" value={form.month} onChange={form.setMonth} min={1} max={12} />
              <NumberField label="日" value={form.day} onChange={form.setDay} min={1} max={31} />
              <NumberField label="時" value={form.hour} onChange={form.setHour} min={0} max={23} />
              <NumberField label="分" value={form.minute} onChange={form.setMinute} min={0} max={59} />
            </div>
            <div style={{ marginTop: 10 }}>
              <label className="field-label">タイムゾーン（生まれた場所の標準時）</label>
              <select
                value={form.utcOffsetHours}
                onChange={(e) => form.setUtcOffsetHours(parseFloat(e.target.value))}
                style={{ width: "100%", padding: "9px 8px", borderRadius: 8, border: "1px solid var(--card-border)", background: "var(--card)", color: "var(--ink)" }}
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz.value} value={tz.value}>{tz.label}</option>
                ))}
              </select>
            </div>
            <p className="caption" style={{ marginTop: 8 }}>
              ※サマータイム（夏時間）は含まないよ。該当する地域・期間に生まれた人は、標準時から1時間引いた時刻を入力してね。
            </p>
          </div>

          <WorldLineMap lines={mapLines} markers={mapMarkers} />

          {/* セベクの説明 */}
          <div className="antique-card">
            <button onClick={() => setIsIntroExpanded((v) => !v)} style={{ all: "unset", cursor: "pointer", display: "flex", width: "100%", alignItems: "center", gap: 10 }}>
              <img src={`${import.meta.env.BASE_URL}content/characters/sebek.png`} alt="" style={{ width: 40, height: 40, objectFit: "contain" }} />
              <span style={{ fontFamily: "var(--font-serif)", fontWeight: 600, flex: 1 }}>セベクの説明</span>
              <span className="gold-text">{isIntroExpanded ? "▲" : "▼"}</span>
            </button>
            {isIntroExpanded && (
              <p style={{ marginTop: 8 }}>
                ここでは天体ごとのパワースポットを地図で探せるよ。下から気になる天体を選んでみてね。🟤（2本以上の線が重なる場所）をタップすると詳細が出るよ！ライン上が一番強くて、そこから300kmくらいまでは影響があるって言われてるよ。「どこから始めたらいいかわからない」という人は、下の「開運旅行のテーマ」から気分で選ぶのもおすすめだよ。
              </p>
            )}
          </div>

          {/* 天体のラインを選ぶ（全40本） */}
          <div className="antique-card">
            <p style={{ fontFamily: "var(--font-serif)", fontWeight: 600, fontSize: "1.05rem" }}>天体のラインを選ぶ（全40本）</p>
            <hr className="antique-divider" />
            <p>気になる天体にチェックを入れると、まず4本の線が全部表示されるよ。天体の名前をタップすると、1本ずつの意味を見ながら要らない線だけ外せるよ（複数の天体を同時に選べるよ）。</p>
            <div className="stack" style={{ gap: 10, marginTop: 10 }}>
              {ALL_PLANETS.map((planet) => (
                <PlanetLineRow
                  key={planet}
                  planet={planet}
                  enabled={enabled}
                  expandedPlanets={expandedPlanets}
                  onEnabledChange={(next) => {
                    setEnabled(next);
                    setSelectedThemeId(null);
                  }}
                  onExpandedChange={setExpandedPlanets}
                  onEdited={() => setSelectedThemeId(null)}
                />
              ))}
            </div>

            <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, fontSize: "0.85rem", fontWeight: 600 }}>
              <input type="checkbox" checked={showCrossingPoints} onChange={(e) => setShowCrossingPoints(e.target.checked)} />
              🟤 クロスポイントを表示（2本以上の線が重なる場所）
            </label>

            <hr className="antique-divider" />
            <LineStyleLegend />
          </div>

          {/* アストロカートグラフィーとは？ */}
          <div className="antique-card">
            <button onClick={() => setIsDisclaimerExpanded((v) => !v)} style={{ all: "unset", cursor: "pointer", display: "flex", width: "100%", alignItems: "center", gap: 10 }}>
              <img
                src={`${import.meta.env.BASE_URL}content/astro-eye-icon.jpg`}
                alt=""
                className="astro-explainer-icon"
              />
              <span style={{ fontFamily: "var(--font-serif)", fontWeight: 600, flex: 1 }}>アストロカートグラフィーとは？</span>
              <span className="gold-text">{isDisclaimerExpanded ? "▲" : "▼"}</span>
            </button>
            {isDisclaimerExpanded && (
              <div className="stack" style={{ marginTop: 8, gap: 8 }}>
                <img
                  src={`${import.meta.env.BASE_URL}content/astro-forest-banner.jpg`}
                  alt=""
                  className="astro-explainer-banner"
                />
                <p className="caption">
                  1970年代にアメリカの占星術師ジム・ルイスが考案した占星術の技法だよ。生まれた瞬間の天体配置をもとに、地球上のいろんな場所で天体が「昇る」「沈む」「南中する」「北中する」地点を線で結んで、地図に表したものだよ。線の通る土地では、その天体の性質が強まるって言われてるよ。
                </p>
                <p className="caption">「クロスポイント」は2本以上の線が重なる場所。2つのテーマが両方強まるぶん、意味が強調される場所って言われてるよ。</p>
                <p className="caption">科学的に効果が証明されたものじゃないから、あくまで占い・エンターテインメントとして楽しんでね。</p>
              </div>
            )}
          </div>

          {/* 開運旅行のテーマ */}
          <div className="antique-card">
            <button onClick={() => setIsThemeExpanded((v) => !v)} style={{ all: "unset", cursor: "pointer", display: "flex", width: "100%", alignItems: "center" }}>
              <span style={{ fontFamily: "var(--font-serif)", fontWeight: 600, fontSize: "1.05rem", flex: 1 }}>開運旅行のテーマ</span>
              <span className="gold-text">{isThemeExpanded ? "▲" : "▼"}</span>
            </button>
            {isThemeExpanded && (
              <div className="stack" style={{ marginTop: 8, gap: 4 }}>
                <p>気分に合うテーマをタップすると、上の「天体のラインを選ぶ」の組み合わせをそのテーマの内容に自動でセットするよ。</p>
                {TRAVEL_THEME_CATALOG.map((theme) => (
                  <button
                    key={theme.id}
                    onClick={() => applyTheme(theme)}
                    style={{
                      all: "unset",
                      cursor: "pointer",
                      display: "flex",
                      gap: 10,
                      padding: "8px 10px",
                      borderRadius: 10,
                      background: selectedThemeId === theme.id ? "rgba(212,175,90,0.22)" : "transparent",
                      border: selectedThemeId === theme.id ? "1.2px solid var(--card-border)" : "1.2px solid transparent",
                    }}
                  >
                    <span style={{ fontSize: "1.3rem" }}>{theme.emoji}</span>
                    <div>
                      <p style={{ fontWeight: 600 }}>{theme.title}</p>
                      <p className="caption">{theme.displayLineText}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <p className="caption" style={{ textAlign: "center", paddingBottom: 8 }}>
            <span className="gold-text" style={{ fontWeight: 600 }}>セレスティアルマップ</span>（Android版、Google Play公開中）が使っている
            「世界で探す」パワースポット機能と同じ内容・同じ計算ロジックの、ブラウザだけで試せるWeb版です。
          </p>
      </div>

      {selectedCrossingPoint && (
        <BottomSheet onClose={() => setSelectedCrossingPoint(null)}>
          <CrossingPointDetail point={selectedCrossingPoint} />
        </BottomSheet>
      )}
    </div>
  );
}

function NumberField({ label, value, onChange, min, max }: { label: string; value: number; onChange: (v: number) => void; min: number; max: number }) {
  return (
    <div>
      <label className="field-label">{label}</label>
      <input
        type="number"
        inputMode="numeric"
        value={value}
        min={min}
        max={max}
        onChange={(e) => {
          const v = parseInt(e.target.value, 10);
          if (!Number.isNaN(v)) onChange(v);
        }}
        style={{ width: "100%", padding: "9px 8px", borderRadius: 8, border: "1px solid var(--card-border)", background: "var(--card)", color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}
      />
    </div>
  );
}

function LineStyleLegend() {
  const items = [
    { dashed: false, opacity: 1, label: "MC（南中）", meaning: "社会での自分が変わる" },
    { dashed: false, opacity: 0.5, label: "IC（北中）", meaning: "自分の居場所が変わる" },
    { dashed: false, opacity: 1, label: "ASC（上昇）", meaning: "自分が変わる" },
    { dashed: true, opacity: 1, label: "DSC（下降）", meaning: "人との関係が変わる" },
  ];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, fontSize: "0.72rem", color: "var(--ink-secondary)" }}>
      {items.map((it) => (
        <div key={it.label}>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <svg width="16" height="4">
              <line x1={0} y1={2} x2={16} y2={2} stroke="var(--ink-secondary)" strokeOpacity={it.opacity} strokeWidth={2} strokeDasharray={it.dashed ? "4,3" : undefined} />
            </svg>
            <span>{it.label}</span>
          </div>
          <span>「{it.meaning}」</span>
        </div>
      ))}
    </div>
  );
}
