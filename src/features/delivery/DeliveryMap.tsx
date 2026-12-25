import L from 'leaflet';
import { MapContainer, Marker, Polyline, Popup, TileLayer } from 'react-leaflet';
import { DELIVERY_STAGES } from '../../data/seedData';
import type { DeliveryOrder } from '../../types/medilink';

function makePin(text: string, bg: string, size = 34) {
  return L.divIcon({
    className: '',
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${bg};color:#fff;border:3px solid #fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:11px;box-shadow:0 4px 12px rgba(0,0,0,0.3);">${text}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

export default function DeliveryMap({ order }: { order: DeliveryOrder }) {
  const stageMeta = DELIVERY_STAGES.find((s) => s.key === order.status) ?? DELIVERY_STAGES[0];
  const progress = stageMeta.progress;
  const riderLat = order.storeLat + (order.destLat - order.storeLat) * progress;
  const riderLng = order.storeLng + (order.destLng - order.storeLng) * progress;
  const centerLat = (order.storeLat + order.destLat) / 2;
  const centerLng = (order.storeLng + order.destLng) / 2;

  return (
    <div className="h-72 sm:h-80 w-full">
      <MapContainer center={[centerLat, centerLng]} zoom={14} className="h-full w-full" scrollWheelZoom={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Polyline
          positions={[
            [order.storeLat, order.storeLng],
            [order.destLat, order.destLng],
          ]}
          pathOptions={{ color: '#0A4F62', weight: 4, dashArray: '8 6' }}
        />
        <Marker position={[order.storeLat, order.storeLng]} icon={makePin('Rx', '#0A4F62')}>
          <Popup>{order.storeName}</Popup>
        </Marker>
        <Marker position={[order.destLat, order.destLng]} icon={makePin('H', '#117A3D')}>
          <Popup>{order.destination}</Popup>
        </Marker>
        <Marker position={[riderLat, riderLng]} icon={makePin('Bike', '#A65107', 38)}>
          <Popup>
            <strong>{order.riderName}</strong> ({order.vehicleNo})
            <br />
            {stageMeta.title}
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
