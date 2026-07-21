import { Bookmark } from "lucide-react";
import { Link } from "react-router-dom";
import { useTrips } from "../../hooks/useTrips.js";
import { WidgetCard, EmptyState } from "./WidgetCard.jsx";
import { Skeleton } from "../ui/Skeleton.jsx";

export function SavedTripsWidget() {
  const { data: trips, isLoading } = useTrips({ filter: "all", limit: 3 });

  return (
    <WidgetCard title="Saved Trips" icon={Bookmark}>
      {isLoading && <Skeleton className="h-16 w-full" />}

      {!isLoading && trips?.length === 0 && (
        <EmptyState message="You haven't saved any trips yet." />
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
                <span className="whitespace-nowrap text-xs capitalize text-muted-foreground">
                  {trip.status}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Link to="/trips" className="mt-3 block text-center text-sm text-primary hover:underline">
        View all trips
      </Link>
    </WidgetCard>
  );
}
