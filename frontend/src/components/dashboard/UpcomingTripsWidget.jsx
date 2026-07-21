import { Plane, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useTrips } from "../../hooks/useTrips.js";
import { WidgetCard, EmptyState } from "./WidgetCard.jsx";
import { Button } from "../ui/Button.jsx";
import { Skeleton } from "../ui/Skeleton.jsx";

export function UpcomingTripsWidget() {
  const { data: trips, isLoading } = useTrips({ filter: "upcoming", limit: 3 });

  return (
    <WidgetCard title="Upcoming Trips" icon={Plane}>
      {isLoading && <Skeleton className="h-16 w-full" />}

      {!isLoading && trips?.length === 0 && (
        <EmptyState message="No upcoming trips yet." />
      )}

      {!isLoading && trips?.length > 0 && (
        <ul className="space-y-2">
          {trips.map((trip) => (
            <li key={trip.id}>
              <Link
                to={`/trips/${trip.id}`}
                className="flex items-center justify-between rounded-md border px-3 py-2 text-sm hover:bg-accent"
              >
                <span className="truncate font-medium">{trip.destination}</span>
                <span className="whitespace-nowrap text-xs text-muted-foreground">
                  {new Date(trip.start_date).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Link to="/trips/new">
        <Button variant="outline" size="sm" className="mt-3 w-full">
          <Plus className="mr-1 h-4 w-4" /> Plan a trip
        </Button>
      </Link>
    </WidgetCard>
  );
}
