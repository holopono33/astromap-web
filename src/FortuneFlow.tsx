// パワースポット診断〜アストロカートグラフィー〜。誕生日だけ入れると、10天体ぶんの「導きのカード」が
// 一斉にくるくる回って現れる。本格的な40本ライン選択・地図操作は AdvancedMap（あなたのパワースポット）
// 側に残し、こちらは最初の一歩を気軽に楽しんでもらうための入り口。TOP/結果画面とも、ページ自体はスクロール
// させない固定ステージとして表示する。
import { useEffect, useMemo, useState } from "react";
import { computeAstroMapLines } from "./engine/astroMapCalculator";
import { bestPowerSpotForPlanet, PowerSpotResult } from "./engine/powerSpotPicker";
import { ASTRO_LINE_TYPE_LABEL, BirthProfile, PLANET_GLYPH, PLANET_JAPANESE_NAME, Planet } from "./model/models";
import { DESTINY_THEME_TAG, LINE_READING_DETAIL } from "./data/destinyCardContent";
import { BirthPlaceSelect, ALL_BIRTH_PLACES } from "./components/BirthPlaceSelect";

const TOKYO_PLACE_INDEX = ALL_BIRTH_PLACES.findIndex((p) => p.name === "東京都（東京）");

type Phase = "input" | "shuffling" | "revealed";

interface DestinyCard {
  planet: Planet;
  spot: PowerSpotResult;
}

export function FortuneFlow({ onOpenAdvanced }: { onOpenAdvanced: () => void }) {
  const [year, setYear] = useState(2000);
  const [month, setMonth] = useState(1);
  const [day, setDay] = useState(1);
  const [hour, setHour] = useState(12);
  const [minute, setMinute] = useState(0);
  const [placeIndex, setPlaceIndex] = useState(TOKYO_PLACE_INDEX);

  const [phase, setPhase] = useState<Phase>("input");
  const [cards, setCards] = useState<DestinyCard[]>([]);

  const place = ALL_BIRTH_PLACES[placeIndex];

  const profile: BirthProfile = useMemo(
    () => ({
      id: "local",
      name: "",
      year,
      month,
      day,
      birthHour: hour,
      birthMinute: minute,
      utcOffsetHours: place.utcOffsetHours,
      placeName: place.name,
      latitude: place.latitude,
      longitude: place.longitude,
      isBirthTimeUnknown: false,
    }),
    [year, month, day, hour, minute, place],
  );

  function startFortune() {
    setPhase("shuffling");
    window.setTimeout(() => {
      const lines = computeAstroMapLines(profile);
      setCards(lines.map((line) => ({ planet: line.planet, spot: bestPowerSpotForPlanet(line) })));
      setPhase("revealed");
    }, 1800);
  }

  function reset() {
    setPhase("input");
    setCards([]);
  }

  useEffect(() => {
    const html = document.documentElement;
    const prevHtml = html.style.overflow;
    const prevBody = document.body.style.overflow;
    html.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      html.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, []);

  if (phase === "revealed") {
    return <DestinyGrid cards={cards} onReset={reset} onOpenAdvanced={onOpenAdvanced} />;
  }

  return (
    <div className="fortune-dark-stage">
    <div className="stack fortune-shell">
      <img
        src={`${import.meta.env.BASE_URL}content/astro-eye-banner.jpg`}
        alt=""
        className="fortune-top-banner"
      />
      <div className="fortune-title">
        <p className="eyebrow">SLIME FORTUNE</p>
        <h1>パワースポット診断</h1>
        <p className="caption">～アストロカートグラフィー～</p>
      </div>

      {phase === "input" && (
        <div className="antique-card fortune-card-in">
          <p style={{ fontFamily: "var(--font-serif)", fontWeight: 600 }}>誕生日を教えてね</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginTop: 10 }}>
            <DateField label="年" value={year} onChange={setYear} min={1} max={2100} />
            <DateField label="月" value={month} onChange={setMonth} min={1} max={12} />
            <DateField label="日" value={day} onChange={setDay} min={1} max={31} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 8 }}>
            <DateField label="時" value={hour} onChange={setHour} min={0} max={23} />
            <DateField label="分" value={minute} onChange={setMinute} min={0} max={59} />
          </div>
          <p className="caption" style={{ marginTop: 6 }}>
            ※わからない場合は12:00のままでOK。ただし時刻が不確かだと、診断結果の場所が大きくズレることがあるよ。
          </p>

          <div style={{ marginTop: 10 }}>
            <label className="field-label">出生地</label>
            <BirthPlaceSelect placeIndex={placeIndex} onChange={setPlaceIndex} />
          </div>

          <button className="btn btn-primary fortune-start-btn" onClick={startFortune} style={{ marginTop: 16, width: "100%" }}>
            🔮 診断する
          </button>
        </div>
      )}

      {phase === "shuffling" && (
        <div className="fortune-shuffle">
          <div className="fortune-shuffle-portrait-wrap">
            <div className="fortune-shuffle-glow" />
            <img
              src={`${import.meta.env.BASE_URL}content/shuffle-slimes.jpg`}
              alt=""
              className="fortune-shuffle-portrait"
            />
          </div>
          <p className="caption" style={{ marginTop: 14 }}>スライムたちが診断しているよ…</p>
        </div>
      )}

      <button className="btn" onClick={onOpenAdvanced}>
        🗺️ あなたのパワースポットを見る（全40本のライン）
      </button>

      <p className="caption" style={{ textAlign: "center", paddingBottom: 8 }}>
        <span className="gold-text" style={{ fontWeight: 600 }}>セレスティアルマップ</span>（Android版、Google Play公開中）が使っている
        パワースポット機能と同じ計算ロジックです。
      </p>
    </div>
    </div>
  );
}

/** 占い結果：10天体ぶんの「導きのカード」を5×2の固定ステージに一斉に見せる（ページはスクロールしない）。 */
function DestinyGrid({ cards, onReset, onOpenAdvanced }: { cards: DestinyCard[]; onReset: () => void; onOpenAdvanced: () => void }) {
  return (
    <div className="destiny-stage">
      <div className="destiny-header">
        <p className="destiny-eyebrow">YOUR DESTINY</p>
        <h1 className="destiny-title">
          {cards.length}枚の導きのカード <span className="destiny-tap-hint">（カードをタップしてね）</span>
        </h1>
      </div>

      <div className="destiny-grid">
        {cards.map((card, i) => (
          <DestinyCardView key={card.planet} card={card} index={i} />
        ))}
      </div>

      <div className="destiny-actions">
        <button className="btn btn-primary destiny-btn-sm" onClick={onReset}>
          もう一度診断する
        </button>
        <button className="btn destiny-btn-outline destiny-btn-sm" onClick={onOpenAdvanced}>
          🗺️ あなたのパワースポットを見る
        </button>
      </div>
    </div>
  );
}

/** カードをタップすると、くるっと回って裏面に詳しい解説が出る。 */
function DestinyCardView({ card, index }: { card: DestinyCard; index: number }) {
  const [flipped, setFlipped] = useState(false);
  const number = String(index + 1).padStart(2, "0");
  const detail = LINE_READING_DETAIL[card.planet][card.spot.type];
  return (
    <div
      className="destiny-card-flip"
      style={{ animationDelay: `${index * 0.1}s` }}
      onClick={() => setFlipped((v) => !v)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") setFlipped((v) => !v);
      }}
    >
      <div className={`destiny-card-inner${flipped ? " is-flipped" : ""}`}>
        <div className="destiny-card destiny-card-front">
          <p className="destiny-card-no">{number}</p>
          <div className="destiny-card-glyph">{PLANET_GLYPH[card.planet]}</div>
          <p className="destiny-card-title">{PLANET_JAPANESE_NAME[card.planet]}</p>
          <p className="destiny-card-tag">{DESTINY_THEME_TAG[card.planet]}</p>
          <p className="destiny-card-place">{card.spot.placeName}</p>
        </div>
        <div className="destiny-card destiny-card-back">
          <p className="destiny-card-no">{number}　{PLANET_JAPANESE_NAME[card.planet]}の聖地</p>
          <p className="destiny-card-sub">
            {ASTRO_LINE_TYPE_LABEL[card.spot.type]}線まで約{Math.round(card.spot.distanceKm)}km
          </p>
          <p className="destiny-card-detail">{detail}</p>
        </div>
      </div>
    </div>
  );
}

function DateField({ label, value, onChange, min, max }: { label: string; value: number; onChange: (v: number) => void; min: number; max: number }) {
  const [text, setText] = useState(String(value));

  useEffect(() => {
    setText(String(value));
  }, [value]);

  return (
    <div>
      <label className="field-label">{label}</label>
      <input
        type="number"
        inputMode="numeric"
        value={text}
        min={min}
        max={max}
        onChange={(e) => {
          const raw = e.target.value;
          setText(raw);
          const v = parseInt(raw, 10);
          if (!Number.isNaN(v)) onChange(v);
        }}
        onBlur={() => {
          const v = parseInt(text, 10);
          if (Number.isNaN(v)) {
            setText(String(value));
            return;
          }
          const clamped = Math.min(max, Math.max(min, v));
          setText(String(clamped));
          onChange(clamped);
        }}
        style={{ width: "100%", padding: "9px 8px", borderRadius: 8, border: "1px solid var(--card-border)", background: "var(--card)", color: "var(--ink)", fontVariantNumeric: "tabular-nums" }}
      />
    </div>
  );
}
