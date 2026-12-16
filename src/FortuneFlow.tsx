// スライム占い〜あなたのパワースポット診断〜。誕生日だけ入れると、太陽の担当スライムが「運命の天体」を
// 発表し、さらに「もう1枚引く」でカードを増やしていけるタロット風の簡易モード。本格的な40本ライン選択・
// 地図操作は AdvancedMap 側に残し、こちらは最初の一歩を気軽に楽しんでもらうための入り口。
import { useMemo, useState } from "react";
import { computeAstroMapLines } from "./engine/astroMapCalculator";
import { bestPowerSpotForPlanet, PowerSpotResult } from "./engine/powerSpotPicker";
import {
  ALL_PLANETS,
  ASTRO_LINE_TYPE_LABEL,
  BirthProfile,
  PLANET_GLYPH,
  PLANET_JAPANESE_NAME,
  Planet,
  characterAssetPath,
  slimeCharacterFor,
} from "./model/models";
import { LINE_READING, LINE_TYPE_EMOJI } from "./data/lineReading";

type Phase = "input" | "shuffling" | "revealed";

interface Card {
  planet: Planet;
  spot: PowerSpotResult;
  mood: "confident" | "surprised" | "dreamy" | "serious";
}

const MOODS: Card["mood"][] = ["confident", "surprised", "dreamy", "serious"];

const MOOD_LABEL: Record<Card["mood"], string> = {
  confident: "ドヤ顔",
  surprised: "びっくり",
  dreamy: "うっとり",
  serious: "真剣",
};

function pickMood(seed: number): Card["mood"] {
  return MOODS[seed % MOODS.length];
}

export function FortuneFlow({ onOpenAdvanced }: { onOpenAdvanced: () => void }) {
  const [year, setYear] = useState(2000);
  const [month, setMonth] = useState(1);
  const [day, setDay] = useState(1);
  const [hour, setHour] = useState(12);
  const [minute, setMinute] = useState(0);
  const [utcOffsetHours, setUtcOffsetHours] = useState(9);
  const [showTimeDetail, setShowTimeDetail] = useState(false);

  const [phase, setPhase] = useState<Phase>("input");
  const [cards, setCards] = useState<Card[]>([]);

  const profile: BirthProfile = useMemo(
    () => ({
      id: "local",
      name: "",
      year,
      month,
      day,
      birthHour: showTimeDetail ? hour : 12,
      birthMinute: showTimeDetail ? minute : 0,
      utcOffsetHours,
      placeName: "",
      latitude: 0,
      longitude: 0,
      isBirthTimeUnknown: false,
    }),
    [year, month, day, hour, minute, utcOffsetHours, showTimeDetail],
  );

  function drawCard(planet: Planet, moodSeed: number) {
    const lines = computeAstroMapLines(profile);
    const line = lines.find((l) => l.planet === planet)!;
    const spot = bestPowerSpotForPlanet(line);
    return { planet, spot, mood: pickMood(moodSeed) };
  }

  function startFortune() {
    setPhase("shuffling");
    window.setTimeout(() => {
      setCards([drawCard(Planet.SUN, 0)]);
      setPhase("revealed");
    }, 1200);
  }

  function drawAnother() {
    const remaining = ALL_PLANETS.filter((p) => !cards.some((c) => c.planet === p));
    if (remaining.length === 0) return;
    const next = remaining[Math.floor(Math.random() * remaining.length)];
    setCards((prev) => [...prev, drawCard(next, prev.length)]);
  }

  function reset() {
    setPhase("input");
    setCards([]);
  }

  return (
    <div className="stack fortune-shell">
      <div className="fortune-title">
        <p className="eyebrow">SLIME FORTUNE</p>
        <h1>スライム占い</h1>
        <p className="caption">あなたのパワースポット診断</p>
      </div>

      {phase === "input" && (
        <div className="antique-card fortune-card-in">
          <p style={{ fontFamily: "var(--font-serif)", fontWeight: 600 }}>誕生日を教えてね</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 10 }}>
            <DateField label="年" value={year} onChange={setYear} min={1} max={2100} />
            <DateField label="月" value={month} onChange={setMonth} min={1} max={12} />
            <DateField label="日" value={day} onChange={setDay} min={1} max={31} />
          </div>

          <button className="btn-plain" style={{ marginTop: 12, fontSize: "0.8rem" }} onClick={() => setShowTimeDetail((v) => !v)}>
            {showTimeDetail ? "▲ 時刻を閉じる" : "▼ 生まれた時刻・タイムゾーンがわかる方はこちら（任意）"}
          </button>
          {showTimeDetail && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1.6fr", gap: 8, marginTop: 8 }}>
              <DateField label="時" value={hour} onChange={setHour} min={0} max={23} />
              <DateField label="分" value={minute} onChange={setMinute} min={0} max={59} />
              <div>
                <label className="field-label">タイムゾーン</label>
                <select
                  value={utcOffsetHours}
                  onChange={(e) => setUtcOffsetHours(parseFloat(e.target.value))}
                  style={{ width: "100%", padding: "9px 8px", borderRadius: 8, border: "1px solid var(--card-border)", background: "var(--card)", color: "var(--ink)" }}
                >
                  <option value={9}>UTC+09:00（日本）</option>
                  <option value={0}>UTC+00:00（イギリス）</option>
                  <option value={-5}>UTC-05:00（アメリカ東部）</option>
                  <option value={-8}>UTC-08:00（アメリカ太平洋）</option>
                  <option value={8}>UTC+08:00（中国）</option>
                  <option value={5.5}>UTC+05:30（インド）</option>
                </select>
              </div>
            </div>
          )}
          {!showTimeDetail && <p className="caption" style={{ marginTop: 8 }}>※時刻がわからなくても大丈夫。正午生まれとして占うよ。</p>}

          <button className="btn btn-primary fortune-start-btn" onClick={startFortune} style={{ marginTop: 16, width: "100%" }}>
            🔮 占ってもらう
          </button>
        </div>
      )}

      {phase === "shuffling" && (
        <div className="fortune-shuffle">
          <div className="fortune-shuffle-glow" />
          <p className="caption" style={{ marginTop: 14 }}>スライムたちが占っているよ…</p>
        </div>
      )}

      {phase === "revealed" && (
        <div className="stack">
          {cards.map((card, i) => (
            <FortuneCard key={card.planet} card={card} isNewest={i === cards.length - 1} />
          ))}

          {cards.length < ALL_PLANETS.length && (
            <button className="btn btn-primary" onClick={drawAnother}>
              🃏 もう1枚引く
            </button>
          )}
          <button className="btn-plain" onClick={reset} style={{ alignSelf: "center" }}>
            もう一度最初から占う
          </button>
        </div>
      )}

      <button className="btn" onClick={onOpenAdvanced}>
        🗺️ 本格的な地図モードを見る（全40本のライン）
      </button>

      <p className="caption" style={{ textAlign: "center", paddingBottom: 8 }}>
        <span className="gold-text" style={{ fontWeight: 600 }}>セレスティアルマップ</span>（Android版、Google Play公開中）が使っている
        パワースポット機能と同じ計算ロジックです。
      </p>
    </div>
  );
}

function FortuneCard({ card, isNewest }: { card: Card; isNewest: boolean }) {
  const portrait = slimeCharacterFor(card.planet);
  const reading = LINE_READING[card.planet][card.spot.type];
  return (
    <div className={`fortune-card ${isNewest ? "fortune-card-in" : ""}`}>
      <div className={`fortune-portrait-wrap mood-${card.mood}`}>
        <img src={characterAssetPath(portrait)} alt="" className="fortune-portrait" />
        <span className="fortune-sparkle fortune-sparkle-a">✦</span>
        <span className="fortune-sparkle fortune-sparkle-b">✧</span>
      </div>
      <p className="fortune-mood-tag">{MOOD_LABEL[card.mood]}</p>
      <h2 className="fortune-planet-title">
        {PLANET_GLYPH[card.planet]} {PLANET_JAPANESE_NAME[card.planet]}のパワースポット
      </h2>
      <p className="fortune-place">
        {LINE_TYPE_EMOJI[card.spot.type]} {card.spot.placeName}
        <span className="caption" style={{ marginLeft: 6 }}>
          （{ASTRO_LINE_TYPE_LABEL[card.spot.type]}線まで約{Math.round(card.spot.distanceKm)}km）
        </span>
      </p>
      <p style={{ marginTop: 8 }}>{reading}</p>
    </div>
  );
}

function DateField({ label, value, onChange, min, max }: { label: string; value: number; onChange: (v: number) => void; min: number; max: number }) {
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
