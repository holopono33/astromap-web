// 40本（10天体×4種類）それぞれの読み方。iOS版/Android版 AstroMapView の`lineReading`/`lineTypeEmoji`と同一
// （2026-10-17改訂版：開運旅行テーマに近い具体的な言い回し、2026-10-29のIC表現修正まで反映済み）。
import { AstroLineType, Planet } from "../model/models";

export const LINE_TYPE_EMOJI: Record<AstroLineType, string> = {
  [AstroLineType.ASC]: "🌅",
  [AstroLineType.DSC]: "🤝",
  [AstroLineType.MC]: "👑",
  [AstroLineType.IC]: "🏠",
};

export const LINE_READING: Record<Planet, Record<AstroLineType, string>> = {
  [Planet.SUN]: {
    [AstroLineType.ASC]: "🌞 自分らしく輝く",
    [AstroLineType.DSC]: "💕 自分を輝かせてくれる人と出会う",
    [AstroLineType.MC]: "👑 仕事で成功する・評価される",
    [AstroLineType.IC]: "🏡 自分の居場所を作る",
  },
  [Planet.MOON]: {
    [AstroLineType.ASC]: "🌙 自分の感情・感受性が強まる",
    [AstroLineType.DSC]: "💞 親密な人とのつながり",
    [AstroLineType.MC]: "👥 人から親しまれる・人気",
    [AstroLineType.IC]: "🏡 心から安心できる場所に出会う",
  },
  [Planet.MERCURY]: {
    [AstroLineType.ASC]: "🗣️ 学ぶ・話す・発信する",
    [AstroLineType.DSC]: "💬 話が合う人と出会える",
    [AstroLineType.MC]: "📱 言葉・知識を仕事にする",
    [AstroLineType.IC]: "📚 家を学び・仕事の拠点にする",
  },
  [Planet.VENUS]: {
    [AstroLineType.ASC]: "💐 自分の魅力が高まる",
    [AstroLineType.DSC]: "💗 恋愛・結婚・良縁",
    [AstroLineType.MC]: "🎨 美・才能・人気が評価される",
    [AstroLineType.IC]: "🌸 心地よく楽しく暮らす",
  },
  [Planet.MARS]: {
    [AstroLineType.ASC]: "🔥 自分から行動・挑戦する",
    [AstroLineType.DSC]: "⚡ 熱い人間関係・刺激的な出会い",
    [AstroLineType.MC]: "🚀 仕事で勝負・成果を出す",
    [AstroLineType.IC]: "🏃 生活・環境を積極的に変える",
  },
  [Planet.JUPITER]: {
    [AstroLineType.ASC]: "🍀 自分の可能性が広がる",
    [AstroLineType.DSC]: "🤝 幸運な人との出会い",
    [AstroLineType.MC]: "🏆 仕事で成功のチャンスが広がる",
    [AstroLineType.IC]: "🌿 家庭が豊かになる・居心地のいい住まいに恵まれる",
  },
  [Planet.SATURN]: {
    [AstroLineType.ASC]: "🪨 自分を鍛え・成熟する",
    [AstroLineType.DSC]: "🔗 長く信頼できるパートナーと出会う",
    [AstroLineType.MC]: "🏢 努力して社会的地位を築く",
    [AstroLineType.IC]: "🏠 人生の土台を作る",
  },
  [Planet.URANUS]: {
    [AstroLineType.ASC]: "⚡ 新しい自分になる・自由になる",
    [AstroLineType.DSC]: "🌀 突然の出会い・型破りな関係",
    [AstroLineType.MC]: "💡 キャリアが大きく変わるきっかけが起きる",
    [AstroLineType.IC]: "🚚 暮らし・住環境を変える",
  },
  [Planet.NEPTUNE]: {
    [AstroLineType.ASC]: "🌊 直感・夢・想像力が高まる",
    [AstroLineType.DSC]: "💭 夢のような恋・理想的な出会い",
    [AstroLineType.MC]: "🎬 夢・芸術・癒しを仕事にする",
    [AstroLineType.IC]: "🌙 静かに心を癒せる場所に出会う",
  },
  [Planet.PLUTO]: {
    [AstroLineType.ASC]: "🦋 自分を根本から変える",
    [AstroLineType.DSC]: "🧲 強烈・運命的な人との出会い",
    [AstroLineType.MC]: "🌋 キャリアや社会的立場が大きく変わる",
    [AstroLineType.IC]: "🌳 家族・ルーツ・心を深く変える",
  },
};
