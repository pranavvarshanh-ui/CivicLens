
"use client";

import "leaflet/dist/leaflet.css";

import {
  MapContainer,
  TileLayer,
  CircleMarker,
  useMapEvents,
} from "react-leaflet";

function MapClickHandler({ onSelect }) {
  useMapEvents({
    click(event) {
      onSelect({
        lat: event.latlng.lat,
        lng: event.latlng.lng,
      });
    },
  });

  return null;
}

export default function LocationPicker({ selectedPosition, onSelect }) {
  const defaultCenter = [13.0850, 80.2101];

  return (
    <div className="overflow-hidden rounded-xl border border-[#DDE6DF]">
      <div className="bg-[#F0F7F2] px-4 py-3">
        <p className="text-sm font-bold text-[#28766A]">
          Click anywhere on the map to select the issue location.
        </p>

        <p className="mt-1 text-xs text-[#718078]">
          The map starts around Anna Nagar. You can move and zoom it.
        </p>
      </div>

      <div className="relative z-0 w-full">
        <MapContainer
          center={selectedPosition || defaultCenter}
          zoom={14}
          scrollWheelZoom={true}
          style={{
            height: "380px",
            width: "100%",
            zIndex: 0,
          }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapClickHandler onSelect={onSelect} />

          {selectedPosition && (
            <CircleMarker
              center={selectedPosition}
              radius={10}
              pathOptions={{
                color: "#ffffff",
                weight: 3,
                fillColor: "#16877B",
                fillOpacity: 1,
              }}
            />
          )}
        </MapContainer>
      </div>
    </div>
  );
}

