import { useState } from "react";
import { Plane } from "lucide-react";
import { AirportInput } from "../components/flight/AirportInput.jsx";
import { FlightOfferCard } from "../components/flight/FlightOfferCard.jsx";
import { useFlightSearch } from "../hooks/useFlights.js";
import { Button } from "../components/ui/Button.jsx";
import { Input } from "../components/ui/Input.jsx";
import { Label } from "../components/ui/Label.jsx";
import { Card, CardContent } from "../components/ui/Card.jsx";
import { Skeleton } from "../components/ui/Skeleton.jsx";
import { cn } from "../utils/cn.js";

const TABS = [
  { key: "bestValue", label: "Best Value" },
  { key: "cheapest", label: "Cheapest" },
  { key: "fastest", label: "Fastest" },
  { key: "all", label: "All results" },
];

export default function Flights() {
  const [origin, setOrigin] = useState(null);
  const [destination, setDestination] = useState(null);
  const [departureDate, setDepartureDate] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [adults, setAdults] = useState(1);
  const [activeTab, setActiveTab] = useState("bestValue");
  const [submitted, setSubmitted] = useState(false);

  const canSearch = Boolean(origin && destination && departureDate);

  const { data, isLoading, isError, error } = useFlightSearch(
    {
      origin: origin?.iataCode,
      destination: destination?.iataCode,
      departureDate,
      ...(returnDate ? { returnDate } : {}),
      adults,
    },
    { enabled: submitted && canSearch }
  );

  function handleSubmit(e) {
    e.preventDefault();
    if (canSearch) setSubmitted(true);
  }

  const listForTab =
    activeTab === "all" ? data?.offers : data?.[activeTab] ? [data[activeTab]] : [];

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="flex items-center gap-2 text-2xl font-semibold">
        <Plane className="h-5 w-5" /> Search flights
      </h1>

      <Card className="mt-4">
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <AirportInput label="From" value={origin} onChange={setOrigin} />
              <AirportInput label="To" value={destination} onChange={setDestination} />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="departureDate">Departure</Label>
                <Input
                  id="departureDate"
                  type="date"
                  value={departureDate}
                  onChange={(e) => setDepartureDate(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="returnDate">Return (optional)</Label>
                <Input
                  id="returnDate"
                  type="date"
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="adults">Travelers</Label>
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
              Search flights
            </Button>
          </form>
        </CardContent>
      </Card>

      {submitted && (
        <div className="mt-6">
          {isLoading && (
            <div className="space-y-3">
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-28 w-full" />
            </div>
          )}

          {isError && (
            <p className="text-sm text-destructive">
              {error?.response?.data?.message || "Flight search failed. Try different dates or airports."}
            </p>
          )}

          {data && (
            <>
              <div className="flex gap-1 border-b">
                {TABS.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={cn(
                      "border-b-2 px-3 py-2 text-sm font-medium",
                      activeTab === tab.key
                        ? "border-primary text-primary"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="mt-4 space-y-3">
                {listForTab?.length === 0 && (
                  <p className="text-sm text-muted-foreground">No flights found for this route.</p>
                )}
                {listForTab?.map((offer) => (
                  <FlightOfferCard
                    key={offer.id}
                    offer={offer}
                    badge={
                      activeTab !== "all"
                        ? TABS.find((t) => t.key === activeTab)?.label
                        : undefined
                    }
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
