// 天体1件分の行（iOS/Android版 2026-10-17統合版「天体のラインを選ぶ」のWeb移植）。左のチェックボックスで
// 4本まとめてON/OFF（ONにした瞬間は自動で展開もする）、天体名をタップすると展開/折りたたみだけ切り替える。
import { ALL_ASTRO_LINE_TYPES, ASTRO_LINE_TYPE_LABEL, AstroLineType, PLANET_GLYPH, PLANET_JAPANESE_NAME, Planet } from "../model/models";
import { LINE_READING, LINE_TYPE_EMOJI } from "../data/lineReading";
import { PLANET_COLOR } from "../data/planetColor";
import { lineKey } from "../engine/crossingPointCalculator";

export function PlanetLineRow({
  planet,
  enabled,
  expandedPlanets,
  onEnabledChange,
  onExpandedChange,
  onEdited,
}: {
  planet: Planet;
  enabled: Set<string>;
  expandedPlanets: Set<Planet>;
  onEnabledChange: (next: Set<string>) => void;
  onExpandedChange: (next: Set<Planet>) => void;
  onEdited: () => void;
}) {
  const keys = ALL_ASTRO_LINE_TYPES.map((t) => lineKey(planet, t));
  const onCount = keys.filter((k) => enabled.has(k)).length;
  const isExpanded = expandedPlanets.has(planet);

  function toggleMaster() {
    const next = new Set(enabled);
    if (onCount === 0) {
      keys.forEach((k) => next.add(k));
      const nextExpanded = new Set(expandedPlanets);
      nextExpanded.add(planet);
      onExpandedChange(nextExpanded);
    } else {
      keys.forEach((k) => next.delete(k));
    }
    onEnabledChange(next);
    onEdited();
  }

  function toggleExpand() {
    const next = new Set(expandedPlanets);
    if (isExpanded) next.delete(planet);
    else next.add(planet);
    onExpandedChange(next);
  }

  function toggleLine(type: AstroLineType) {
    const key = lineKey(planet, type);
    const next = new Set(enabled);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    onEnabledChange(next);
    onEdited();
  }

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <button
          onClick={toggleMaster}
          style={{ all: "unset", cursor: "pointer", fontSize: "1.1rem", color: onCount === 0 ? "var(--ink-secondary)" : "var(--gold)" }}
        >
          {onCount === 0 ? "☐" : onCount === keys.length ? "☑" : "◪"}
        </button>
        <button onClick={toggleExpand} style={{ all: "unset", cursor: "pointer", display: "flex", alignItems: "center", gap: 6, flex: 1 }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: PLANET_COLOR[planet], display: "inline-block" }} />
          <span>{PLANET_GLYPH[planet]}</span>
          <span style={{ fontWeight: 600 }}>{PLANET_JAPANESE_NAME[planet]}</span>
          <span style={{ flex: 1 }} />
          {onCount > 0 && (
            <span className="caption" style={{ fontSize: "0.72rem" }}>
              {onCount}/4本
            </span>
          )}
          <span className="gold-text" style={{ fontSize: "0.72rem" }}>
            {isExpanded ? "▲" : "▼"}
          </span>
        </button>
      </div>

      {isExpanded && (
        <div style={{ paddingLeft: 28, marginTop: 4, display: "flex", flexDirection: "column", gap: 4 }}>
          {ALL_ASTRO_LINE_TYPES.map((type) => {
            const key = lineKey(planet, type);
            const isOn = enabled.has(key);
            return (
              <button
                key={type}
                onClick={() => toggleLine(type)}
                style={{ all: "unset", cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}
              >
                <span style={{ color: isOn ? "var(--gold)" : "var(--ink-secondary)" }}>{isOn ? "☑" : "☐"}</span>
                <span style={{ width: 56, fontSize: "0.8rem", fontWeight: 500 }}>
                  {LINE_TYPE_EMOJI[type]}
                  {ASTRO_LINE_TYPE_LABEL[type]}
                </span>
                <span style={{ fontSize: "0.8rem" }}>{LINE_READING[planet][type]}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
