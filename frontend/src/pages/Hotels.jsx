import { useState, useMemo } from "react";
import { BedDouble } from "lucide-react";
import { AirportInput } from "../components/flight/AirportInput.jsx";
import { HotelCard } from "../components/hotel/HotelCard.jsx";
import { useHotelSearch } from "../hooks/useHotels.js";
import { Button } from "../components/ui/Button.jsx";
import { Input } from "../components/ui/Input.jsx";
import { Label } from "../components/ui/Label.jsx";
import { Select } from "../components/ui/Select.jsx";
import { Card, CardContent } from "../components/ui/Card.jsx";
import { Skeleton } from "../components/ui/Skeleton.jsx";

const SORT_OPTIONS = [
  { value: "price", label: "Price (low to high)" },
  { value: "rating", label: "Rating (high to low)" },
  { value: "distance", label: "Distance (near to far)" },
];

export default function Hotels() {
  const [destination, setDestination] = useState(null);
  const [checkInDate, setCheckInDate] = useState("");
  const [checkOutDate, setCheckOutDate] = useState("");
  const [adults, setAdults] = useState(1);
  const [sortBy, setSortBy] = useState("price");
  const [submitted, setSubmitted] = useState(false);

  const canSearch = Boolean(destination && checkInDate && checkOutDate);

  const { data: hotels, isLoading, isError, error } = useHotelSearch(
    {
      cityCode: destination?.iataCode,
      checkInDate,
      checkOutDate,
      adults,
    },
    { enabled: submitted && canSearch }
  );

  const sorted = useMemo(() => {
    if (!hotels) return [];
    const list = [...hotels];
    if (sortBy === "price") return list.sort((a, b) => a.price - b.price);
    if (sortBy === "rating") return list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    if (sortBy === "distance")
      return list.sort((a, b) => (a.distance?.value ?? Infinity) - (b.distance?.value ?? Infinity));
    return list;
  }, [hotels, sortBy]);

  function handleSubmit(e) {
    e.preventDefault();
    if (canSearch) setSubmitted(true);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="flex items-center gap-2 text-2xl font-semibold">
        <BedDouble className="h-5 w-5" /> Search hotels
      </h1>

      <Card className="mt-4">
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <AirportInput label="Destination city" value={destination} onChange={setDestination} />
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="checkInDate">Check-in</Label>
                <Input
                  id="checkInDate"
                  type="date"
                  value={checkInDate}
                  onChange={(e) => setCheckInDate(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="checkOutDate">Check-out</Label>
                <Input
                  id="checkOutDate"
                  type="date"
                  value={checkOutDate}
                  onChange={(e) => setCheckOutDate(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="adults">Guests</Label>
                <Input
                  id="adults"
                  type="number"
                  min="1"
                  max="9"
                  value={adults}
                  onChange={(e) => setAdults(Number(e.target.value))}
                />
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={!canSearch} isLoading={isLoading}>
              Search hotels
            </Button>
          </form>
        </CardContent>
      </Card>

      {submitted && (
        <div className="mt-6">
          {isLoading && (
            <div className="space-y-3">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          )}

          {isError && (
            <p className="text-sm text-destructive">
              {error?.response?.data?.message || "Hotel search failed. Try a different city or dates."}
            </p>
          )}

          {hotels && (
            <>
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{sorted.length} hotels found</p>
                <div className="w-56">
                  <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        Sort: {opt.label}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div className="mt-3 space-y-3">
                {sorted.length === 0 && (
                  <p className="text-sm text-muted-foreground">No hotels found for these dates.</p>
                )}
                {sorted.map((hotel) => (
                  <HotelCard key={hotel.hotelId} hotel={hotel} />
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
