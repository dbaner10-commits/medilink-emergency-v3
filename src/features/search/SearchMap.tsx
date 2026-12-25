import { useEffect } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import type { HospitalAnchor, SearchResultRow } from '../../types/medilink';
import { formatDistance, formatINR } from '../../utils/geo';

function createHospitalIcon() {
  return L.divIcon({
    className: '',
    html: `<div style="width:34px;height:34px;border-radius:9999px;background:#0A4F62;color:#fff;border:3px solid #fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;box-shadow:0 4px 12px rgba(0,0,0,0.3);">H</div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
  });
}

function createStoreIcon(row: SearchResultRow, selected: boolean) {
  const bg = row.stockQty === 0 ? '#64748B' : !row.exactMatch ? '#D97706' : '#117A3D';
  const label = row.stockQty === 0 ? '0' : !row.exactMatch ? 'Alt' : String(row.stockQty);
  const size = selected ? 38 : 30;
  return L.divIcon({
    className: '',
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${bg};color:#fff;border:3px solid #fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:${row.exactMatch ? 12 : 10}px;box-shadow:${selected ? '0 0 0 4px rgba(10,79,98,0.28), 0 6px 14px rgba(0,0,0,0.35)' : '0 4px 10px rgba(0,0,0,0.26)'};">${label}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function MapController({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom(), { animate: true });
  }, [map, center]);
  return null;
}

export default function SearchMap({
  hospital,
  rows,
  selectedStoreId,
  onSelectStore,
}: {
  hospital: HospitalAnchor;
  rows: SearchResultRow[];
  selectedStoreId: string;
  onSelectStore: (storeId: string) => void;
}) {
  const selectedRow = rows.find((r) => r.store.id === selectedStoreId);
  const center: [number, number] = selectedRow
    ? [selectedRow.store.lat, selectedRow.store.lng]
    : [hospital.lat, hospital.lng];

  return (
    <div className="h-[440px] w-full relative">
      <MapContainer center={[hospital.lat, hospital.lng]} zoom={14} className="h-full w-full" scrollWheelZoom={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapController center={center} />

        <Marker position={[hospital.lat, hospital.lng]} icon={createHospitalIcon()}>
          <Popup>
            <strong>{hospital.name}</strong>
            <br />
            {hospital.zone} (Auto-GPS Anchor)
          </Popup>
        </Marker>

        {rows.map((row) => (
          <Marker
            key={row.store.id}
            position={[row.store.lat, row.store.lng]}
            icon={createStoreIcon(row, row.store.id === selectedStoreId)}
            eventHandlers={{
              click: () => onSelectStore(row.store.id),
            }}
          >
            <Popup>
              <strong>{row.store.name}</strong>
              <br />
              {row.stockQty === 0
                ? 'Out of Stock'
                : `${row.exactMatch ? 'In Stock' : 'AI Salt Alt'}: ${row.stockQty} units`}
              <br />
              {formatDistance(row.distanceMeters)} · {formatINR(row.price)}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
