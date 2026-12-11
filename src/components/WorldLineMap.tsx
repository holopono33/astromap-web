// アストロカートグラフィ・ローカルスペースの線を重ねる世界地図。Leaflet + OpenStreetMapを使用
// （iOS版はMapKit、Android版はGoogle Maps、Web版は無料で使えるOSMタイルに置き換えている）。
import { CircleMarker, MapContainer, Polyline, TileLayer } from "react-leaflet";
import { LatLngExpression } from "leaflet";

export interface MapLineSpec {
  points: { latitude: number; longitude: number }[];
  color: string;
  dashed?: boolean;
  opacity?: number;
  weight?: number;
}

export interface MapMarkerSpec {
  latitude: number;
  longitude: number;
  onClick?: () => void;
  color?: string;
}

export function WorldLineMap({
  lines,
  markers = [],
  center = [36.2, 138.3],
  zoom = 2.6,
  height = 340,
}: {
  lines: MapLineSpec[];
  markers?: MapMarkerSpec[];
  center?: LatLngExpression;
  zoom?: number;
  height?: number;
}) {
  return (
    <div style={{ height, borderRadius: 14, overflow: "hidden", border: "1px solid var(--card-border)" }}>
      <MapContainer center={center} zoom={zoom} minZoom={2} worldCopyJump style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {lines.map((line, i) => (
          <Polyline
            key={i}
            positions={line.points.map((p) => [p.latitude, p.longitude] as LatLngExpression)}
            pathOptions={{
              color: line.color,
              weight: line.weight ?? 3,
              opacity: line.opacity ?? 0.9,
              dashArray: line.dashed ? "8,6" : undefined,
            }}
          />
        ))}
        {markers.map((m, i) => (
          <CircleMarker
            key={i}
            center={[m.latitude, m.longitude]}
            radius={7}
            pathOptions={{ color: "#fff", weight: 1.5, fillColor: m.color ?? "#B38C42", fillOpacity: 1 }}
            eventHandlers={m.onClick ? { click: m.onClick } : undefined}
          />
        ))}
      </MapContainer>
    </div>
  );
}
