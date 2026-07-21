import { useMemo, useState } from "react";
import { GoogleMap, MarkerF, InfoWindowF, useJsApiLoader } from "@react-google-maps/api";
import { CATEGORY_META } from "../../utils/placeCategories.js";
import { Skeleton } from "../ui/Skeleton.jsx";

const containerStyle = { width: "100%", height: "500px", borderRadius: "0.5rem" };

export function TripMap({ center, categories }) {
  const { isLoaded } = useJsApiLoader({
    id: "google-map-script",
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "",
  });

  const [visible, setVisible] = useState(() => Object.fromEntries(Object.keys(categories).map((k) => [k, true])));
  const [selected, setSelected] = useState(null);

  const allPlaces = useMemo(() => {
    return Object.entries(categories).flatMap(([key, places]) =>
      visible[key] ? places.map((p) => ({ ...p, category: key })) : []
    );
  }, [categories, visible]);

  if (!import.meta.env.VITE_GOOGLE_MAPS_API_KEY) {
    return (
      <div className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
        Set VITE_GOOGLE_MAPS_API_KEY in the frontend .env to enable the map.
      </div>
    );
  }

  if (!isLoaded) return <Skeleton className="h-[500px] w-full" />;

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        {Object.entries(CATEGORY_META)
          .filter(([key]) => key in categories)
          .map(([key, meta]) => (
            <button
              key={key}
              onClick={() => setVisible((v) => ({ ...v, [key]: !v[key] }))}
              className="flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium"
              style={{
                borderColor: meta.color,
                backgroundColor: visible[key] ? `${meta.color}1a` : "transparent",
                color: visible[key] ? meta.color : "var(--muted-foreground)",
              }}
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: meta.color }} />
              {meta.label} ({categories[key]?.length ?? 0})
            </button>
          ))}
      </div>

      <GoogleMap mapContainerStyle={containerStyle} center={center} zoom={13}>
        {allPlaces.map((place) => (
          <MarkerF
            key={place.placeId}
            position={place.location}
            icon={{
              url: `https://maps.google.com/mapfiles/ms/icons/${colorName(place.category)}-dot.png`,
            }}
            onClick={() => setSelected(place)}
          />
        ))}

        {selected && (
          <InfoWindowF position={selected.location} onCloseClick={() => setSelected(null)}>
            <div className="text-sm text-slate-900">
              <p className="font-medium">{selected.name}</p>
              {selected.rating && (
                <p className="text-xs text-slate-600">
                  ★ {selected.rating} ({selected.userRatingsTotal ?? 0})
                </p>
              )}
              {selected.address && <p className="text-xs text-slate-600">{selected.address}</p>}
            </div>
          </InfoWindowF>
        )}
      </GoogleMap>
    </div>
  );
}

// Google's static marker icon set only ships a handful of named colors —
// map each category to the closest match rather than the hex value.
function colorName(category) {
  const map = {
    hotels: "blue",
    restaurants: "red",
    tourist_attractions: "purple",
    hospitals: "green",
    atms: "orange",
    police: "ltblue",
    cafes: "yellow",
    metro: "pink",
    gas_stations: "yellow",
  };
  return map[category] || "red";
}
