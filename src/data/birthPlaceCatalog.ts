// 出生地の候補地点（プルダウン用）。緯度は北緯+、経度は東経+。
// utcOffsetHoursは標準時（サマータイムは含めない。DSTがある地域の夏生まれは手動で+1する）。
// iOS版 BirthPlacePicker.swift / Android版 BirthPlaceCatalog.kt のカタログ（日本47都道府県＋海外主要都市）と同一。
export interface BirthPlace {
  name: string;
  latitude: number;
  longitude: number;
  utcOffsetHours: number;
}

/** 日本の47都道府県（代表都市）。すべてUTC+9。 */
export const JAPAN_PLACES: BirthPlace[] = [
  { name: "北海道（札幌市）", latitude: 43.0642, longitude: 141.3469, utcOffsetHours: 9.0 },
  { name: "青森県（青森市）", latitude: 40.8244, longitude: 140.74, utcOffsetHours: 9.0 },
  { name: "岩手県（盛岡市）", latitude: 39.7036, longitude: 141.1527, utcOffsetHours: 9.0 },
  { name: "宮城県（仙台市）", latitude: 38.2688, longitude: 140.8721, utcOffsetHours: 9.0 },
  { name: "秋田県（秋田市）", latitude: 39.7186, longitude: 140.1024, utcOffsetHours: 9.0 },
  { name: "山形県（山形市）", latitude: 38.2404, longitude: 140.3633, utcOffsetHours: 9.0 },
  { name: "福島県（福島市）", latitude: 37.75, longitude: 140.4678, utcOffsetHours: 9.0 },
  { name: "茨城県（水戸市）", latitude: 36.3418, longitude: 140.4468, utcOffsetHours: 9.0 },
  { name: "栃木県（宇都宮市）", latitude: 36.5658, longitude: 139.8836, utcOffsetHours: 9.0 },
  { name: "群馬県（前橋市）", latitude: 36.3906, longitude: 139.0608, utcOffsetHours: 9.0 },
  { name: "埼玉県（さいたま市）", latitude: 35.8617, longitude: 139.6455, utcOffsetHours: 9.0 },
  { name: "千葉県（千葉市）", latitude: 35.6073, longitude: 140.1063, utcOffsetHours: 9.0 },
  { name: "東京都（東京）", latitude: 35.6812, longitude: 139.7671, utcOffsetHours: 9.0 },
  { name: "神奈川県（横浜市）", latitude: 35.4478, longitude: 139.6425, utcOffsetHours: 9.0 },
  { name: "新潟県（新潟市）", latitude: 37.9161, longitude: 139.0364, utcOffsetHours: 9.0 },
  { name: "富山県（富山市）", latitude: 36.6953, longitude: 137.2113, utcOffsetHours: 9.0 },
  { name: "石川県（金沢市）", latitude: 36.5947, longitude: 136.6256, utcOffsetHours: 9.0 },
  { name: "福井県（福井市）", latitude: 36.0652, longitude: 136.2216, utcOffsetHours: 9.0 },
  { name: "山梨県（甲府市）", latitude: 35.6642, longitude: 138.5686, utcOffsetHours: 9.0 },
  { name: "長野県（長野市）", latitude: 36.6513, longitude: 138.181, utcOffsetHours: 9.0 },
  { name: "岐阜県（岐阜市）", latitude: 35.3912, longitude: 136.7223, utcOffsetHours: 9.0 },
  { name: "静岡県（静岡市）", latitude: 34.9769, longitude: 138.3831, utcOffsetHours: 9.0 },
  { name: "愛知県（名古屋市）", latitude: 35.1815, longitude: 136.9066, utcOffsetHours: 9.0 },
  { name: "三重県（津市）", latitude: 34.7303, longitude: 136.5086, utcOffsetHours: 9.0 },
  { name: "滋賀県（大津市）", latitude: 35.0045, longitude: 135.8686, utcOffsetHours: 9.0 },
  { name: "京都府（京都市）", latitude: 35.0116, longitude: 135.7681, utcOffsetHours: 9.0 },
  { name: "大阪府（大阪市）", latitude: 34.6937, longitude: 135.5023, utcOffsetHours: 9.0 },
  { name: "兵庫県（神戸市）", latitude: 34.6913, longitude: 135.183, utcOffsetHours: 9.0 },
  { name: "奈良県（奈良市）", latitude: 34.6851, longitude: 135.8048, utcOffsetHours: 9.0 },
  { name: "和歌山県（和歌山市）", latitude: 34.2261, longitude: 135.1675, utcOffsetHours: 9.0 },
  { name: "鳥取県（鳥取市）", latitude: 35.5039, longitude: 134.2381, utcOffsetHours: 9.0 },
  { name: "島根県（松江市）", latitude: 35.4723, longitude: 133.0505, utcOffsetHours: 9.0 },
  { name: "岡山県（岡山市）", latitude: 34.6618, longitude: 133.9344, utcOffsetHours: 9.0 },
  { name: "広島県（広島市）", latitude: 34.3963, longitude: 132.4596, utcOffsetHours: 9.0 },
  { name: "山口県（山口市）", latitude: 34.1858, longitude: 131.4714, utcOffsetHours: 9.0 },
  { name: "徳島県（徳島市）", latitude: 34.0658, longitude: 134.5593, utcOffsetHours: 9.0 },
  { name: "香川県（高松市）", latitude: 34.3401, longitude: 134.0434, utcOffsetHours: 9.0 },
  { name: "愛媛県（松山市）", latitude: 33.8417, longitude: 132.7657, utcOffsetHours: 9.0 },
  { name: "高知県（高知市）", latitude: 33.5597, longitude: 133.5311, utcOffsetHours: 9.0 },
  { name: "福岡県（福岡市）", latitude: 33.6064, longitude: 130.4181, utcOffsetHours: 9.0 },
  { name: "佐賀県（佐賀市）", latitude: 33.2494, longitude: 130.2988, utcOffsetHours: 9.0 },
  { name: "長崎県（長崎市）", latitude: 32.7448, longitude: 129.8737, utcOffsetHours: 9.0 },
  { name: "熊本県（熊本市）", latitude: 32.7898, longitude: 130.7417, utcOffsetHours: 9.0 },
  { name: "大分県（大分市）", latitude: 33.2382, longitude: 131.6126, utcOffsetHours: 9.0 },
  { name: "宮崎県（宮崎市）", latitude: 31.9077, longitude: 131.4202, utcOffsetHours: 9.0 },
  { name: "鹿児島県（鹿児島市）", latitude: 31.5602, longitude: 130.5581, utcOffsetHours: 9.0 },
  { name: "沖縄県（那覇市）", latitude: 26.2124, longitude: 127.6809, utcOffsetHours: 9.0 },
];

/** 海外の主要都市。utcOffsetHoursは標準時（DST非適用）。 */
export const OVERSEAS_PLACES: BirthPlace[] = [
  // アジア
  { name: "ソウル（韓国）", latitude: 37.5665, longitude: 126.978, utcOffsetHours: 9.0 },
  { name: "台北（台湾）", latitude: 25.033, longitude: 121.5654, utcOffsetHours: 8.0 },
  { name: "北京（中国）", latitude: 39.9042, longitude: 116.4074, utcOffsetHours: 8.0 },
  { name: "上海（中国）", latitude: 31.2304, longitude: 121.4737, utcOffsetHours: 8.0 },
  { name: "香港", latitude: 22.3193, longitude: 114.1694, utcOffsetHours: 8.0 },
  { name: "シンガポール", latitude: 1.3521, longitude: 103.8198, utcOffsetHours: 8.0 },
  { name: "バンコク（タイ）", latitude: 13.7563, longitude: 100.5018, utcOffsetHours: 7.0 },
  { name: "ジャカルタ（インドネシア）", latitude: -6.2088, longitude: 106.8456, utcOffsetHours: 7.0 },
  { name: "ニューデリー（インド）", latitude: 28.6139, longitude: 77.209, utcOffsetHours: 5.5 },
  { name: "ドバイ（UAE）", latitude: 25.2048, longitude: 55.2708, utcOffsetHours: 4.0 },
  // オセアニア
  { name: "シドニー（オーストラリア）", latitude: -33.8688, longitude: 151.2093, utcOffsetHours: 10.0 },
  { name: "メルボルン（オーストラリア）", latitude: -37.8136, longitude: 144.9631, utcOffsetHours: 10.0 },
  { name: "オークランド（ニュージーランド）", latitude: -36.8485, longitude: 174.7633, utcOffsetHours: 12.0 },
  // ヨーロッパ
  { name: "ロンドン（イギリス）", latitude: 51.5074, longitude: -0.1278, utcOffsetHours: 0.0 },
  { name: "パリ（フランス）", latitude: 48.8566, longitude: 2.3522, utcOffsetHours: 1.0 },
  { name: "ベルリン（ドイツ）", latitude: 52.52, longitude: 13.405, utcOffsetHours: 1.0 },
  { name: "ローマ（イタリア）", latitude: 41.9028, longitude: 12.4964, utcOffsetHours: 1.0 },
  { name: "マドリード（スペイン）", latitude: 40.4168, longitude: -3.7038, utcOffsetHours: 1.0 },
  { name: "アムステルダム（オランダ）", latitude: 52.3676, longitude: 4.9041, utcOffsetHours: 1.0 },
  { name: "モスクワ（ロシア）", latitude: 55.7558, longitude: 37.6173, utcOffsetHours: 3.0 },
  { name: "イスタンブール（トルコ）", latitude: 41.0082, longitude: 28.9784, utcOffsetHours: 3.0 },
  // 北米
  { name: "ニューヨーク（アメリカ）", latitude: 40.7128, longitude: -74.006, utcOffsetHours: -5.0 },
  { name: "シカゴ（アメリカ）", latitude: 41.8781, longitude: -87.6298, utcOffsetHours: -6.0 },
  { name: "ロサンゼルス（アメリカ）", latitude: 34.0522, longitude: -118.2437, utcOffsetHours: -8.0 },
  { name: "ホノルル（アメリカ・ハワイ）", latitude: 21.3069, longitude: -157.8583, utcOffsetHours: -10.0 },
  { name: "トロント（カナダ）", latitude: 43.6532, longitude: -79.3832, utcOffsetHours: -5.0 },
  { name: "バンクーバー（カナダ）", latitude: 49.2827, longitude: -123.1207, utcOffsetHours: -8.0 },
  { name: "メキシコシティ（メキシコ）", latitude: 19.4326, longitude: -99.1332, utcOffsetHours: -6.0 },
  // 南米
  { name: "サンパウロ（ブラジル）", latitude: -23.5505, longitude: -46.6333, utcOffsetHours: -3.0 },
  { name: "ブエノスアイレス（アルゼンチン）", latitude: -34.6037, longitude: -58.3816, utcOffsetHours: -3.0 },
  // 中東・アフリカ
  { name: "カイロ（エジプト）", latitude: 30.0444, longitude: 31.2357, utcOffsetHours: 2.0 },
  { name: "ケープタウン（南アフリカ）", latitude: -33.9249, longitude: 18.4241, utcOffsetHours: 2.0 },
];

export const ALL_BIRTH_PLACES: BirthPlace[] = [...JAPAN_PLACES, ...OVERSEAS_PLACES];
