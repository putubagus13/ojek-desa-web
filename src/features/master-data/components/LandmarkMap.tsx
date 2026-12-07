import 'leaflet/dist/leaflet.css';
import { useEffect, useState } from 'react';
import { CircleMarker, MapContainer, TileLayer, Tooltip, useMap } from 'react-leaflet';
import type { Landmark } from '../api';
import { initialView, PIN_ZOOM } from '../coordinates';

const MARKER_RADIUS = 7;
const SELECTED_RADIUS = 11;
const FIT_PADDING: [number, number] = [32, 32];

/** Menjaga peta tetap pas: mengikuti titik yang ditampilkan dan ukuran wadahnya. */
function FitToPoints({ positions }: { positions: string }) {
  const map = useMap();

  useEffect(() => {
    map.getContainer().setAttribute('role', 'application');
    map.getContainer().setAttribute('aria-label', 'Peta patokan');
    // Peta yang diukur saat tabnya tersembunyi akan salah ukuran saat ditampilkan lagi.
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);

  useEffect(() => {
    if (!positions) return;
    const points = positions.split(';').map((pair) => pair.split(',').map(Number));
    map.fitBounds(points as [number, number][], { padding: FIT_PADDING, maxZoom: PIN_ZOOM });
  }, [map, positions]);

  return null;
}

interface LandmarkMapProps {
  landmarks: Landmark[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export function LandmarkMap({ landmarks, selectedId, onSelect }: LandmarkMapProps) {
  const [view] = useState(() => initialView(null, landmarks));
  const selected = landmarks.find((item) => item.id === selectedId);
  const positions = (selected ? [selected] : landmarks)
    .map((item) => `${item.lat},${item.lng}`)
    .join(';');

  return (
    <MapContainer
      center={view.center}
      zoom={view.zoom}
      // Lihat LocationMap: animasi zoom Leaflet melempar galat bila peta dibongkar di tengahnya.
      zoomAnimation={false}
      className="isolate h-56 w-full rounded-xl border lg:h-[calc(100dvh-12rem)] lg:max-h-[36rem]"
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap"
      />
      <FitToPoints positions={positions} />
      {landmarks.map((item) => (
        <CircleMarker
          key={`${item.id}-${item.id === selectedId}`}
          center={[item.lat, item.lng]}
          radius={item.id === selectedId ? SELECTED_RADIUS : MARKER_RADIUS}
          className="fill-primary stroke-primary"
          eventHandlers={{ click: () => onSelect(item.id) }}
        >
          <Tooltip permanent={item.id === selectedId}>{item.name}</Tooltip>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
