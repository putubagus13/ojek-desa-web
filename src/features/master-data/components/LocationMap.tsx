import 'leaflet/dist/leaflet.css';
import { useEffect, useState } from 'react';
import { CircleMarker, MapContainer, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { initialView, PIN_ZOOM, type Point } from '../coordinates';

interface LocationMapProps {
  selected: Point | null;
  others: readonly Point[];
  onPick: (point: Point) => void;
}

/** Menangkap klik, dan membawa peta ke titik yang diketik bila belum terlihat jelas. */
function MapBehaviour({ selected, onPick }: Pick<LocationMapProps, 'selected' | 'onPick'>) {
  const map = useMap();
  useMapEvents({ click: (event) => onPick(event.latlng.wrap()) });

  useEffect(() => {
    map.getContainer().setAttribute('role', 'application');
    map.getContainer().setAttribute('aria-label', 'Peta lokasi');
  }, [map]);

  const lat = selected?.lat;
  const lng = selected?.lng;
  useEffect(() => {
    if (lat === undefined || lng === undefined) return;
    if (map.getZoom() >= PIN_ZOOM && map.getBounds().contains([lat, lng])) return;
    map.setView([lat, lng], Math.max(map.getZoom(), PIN_ZOOM));
  }, [map, lat, lng]);

  return null;
}

export function LocationMap({ selected, others, onPick }: LocationMapProps) {
  const [view] = useState(() => initialView(selected, others));

  return (
    <MapContainer
      center={view.center}
      zoom={view.zoom}
      // Leaflet tidak membatalkan timer akhir animasi zoom saat peta dibongkar: menutup dialog
      // sesaat setelah klik peta melempar TypeError.
      zoomAnimation={false}
      className="isolate h-64 w-full rounded-md border"
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap"
      />
      <MapBehaviour selected={selected} onPick={onPick} />
      {/* Lingkaran, bukan ikon bawaan Leaflet: ikon itu butuh berkas gambar terpisah. */}
      {selected && (
        <CircleMarker
          center={[selected.lat, selected.lng]}
          radius={8}
          className="fill-primary stroke-primary"
        />
      )}
    </MapContainer>
  );
}
