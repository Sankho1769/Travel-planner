import { useState } from "react";
import { useAirportSearch } from "../../hooks/useFlights.js";
import { Input } from "../ui/Input.jsx";
import { Label } from "../ui/Label.jsx";

export function AirportInput({ label, value, onChange }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const { data: airports, isFetching } = useAirportSearch(query);

  return (
    <div className="relative">
      <Label>{label}</Label>
      <Input
        placeholder="City or airport name"
        value={value ? `${value.cityName || value.name} (${value.iataCode})` : query}
        onChange={(e) => {
          setQuery(e.target.value);
          onChange(null);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
      />
      {open && query.trim().length >= 2 && (
        <div className="absolute z-10 mt-1 w-full rounded-md border bg-card shadow-lg">
          {isFetching && <p className="p-2 text-sm text-muted-foreground">Searching…</p>}
          {!isFetching && airports?.length === 0 && (
            <p className="p-2 text-sm text-muted-foreground">No matches</p>
          )}
          {!isFetching &&
            airports?.map((airport) => (
              <button
                type="button"
                key={airport.iataCode}
                className="block w-full px-3 py-2 text-left text-sm hover:bg-accent"
                onMouseDown={() => {
                  onChange(airport);
                  setQuery("");
                  setOpen(false);
                }}
              >
                <span className="font-medium">{airport.iataCode}</span> — {airport.cityName || airport.name}
                {airport.countryName ? `, ${airport.countryName}` : ""}
              </button>
            ))}
        </div>
      )}
    </div>
  );
}
