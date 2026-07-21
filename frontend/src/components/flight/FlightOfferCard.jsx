import { Plane, Clock } from "lucide-react";
import { Card } from "../ui/Card.jsx";

function formatDuration(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
}

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}

export function FlightOfferCard({ offer, badge }) {
  return (
    <Card className="p-4">
      {badge && (
        <span className="mb-2 inline-block rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
          {badge}
        </span>
      )}
      <div className="flex items-center justify-between">
        <p className="text-2xl font-semibold">
          ${offer.price.toLocaleString()} <span className="text-sm font-normal text-muted-foreground">{offer.currency}</span>
        </p>
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {formatDuration(offer.durationMinutes)}
          </span>
          <span>{offer.stops === 0 ? "Nonstop" : `${offer.stops} stop${offer.stops > 1 ? "s" : ""}`}</span>
        </div>
      </div>

      <div className="mt-3 space-y-2">
        {offer.itineraries.map((itinerary, i) => {
          const first = itinerary.segments[0];
          const last = itinerary.segments[itinerary.segments.length - 1];
          return (
            <div key={i} className="flex items-center gap-2 text-sm">
              <Plane className="h-4 w-4 shrink-0 text-muted-foreground" />
              <span>
                {first.departureAirport} {formatTime(first.departureTime)} &rarr; {last.arrivalAirport}{" "}
                {formatTime(last.arrivalTime)}
              </span>
              <span className="text-xs text-muted-foreground">
                ({first.carrierCode} {first.flightNumber})
              </span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
