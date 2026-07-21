import { History } from "lucide-react";
import { Link } from "react-router-dom";
import { useTrips } from "../../hooks/useTrips.js";
import { WidgetCard, EmptyState } from "./WidgetCard.jsx";
import { Skeleton } from "../ui/Skeleton.jsx";

export function RecentSearchesWidget() {
  const { data: trips, isLoading } = useTrips({ filter: "all", limit: 10 });
  const recent = [...(trips || [])]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 4);

  return (
    <WidgetCard title="Recent Searches" icon={History}>
      {isLoading && <Skeleton className="h-16 w-full" />}

      {!isLoading && recent.length === 0 && (
        <EmptyState message="Your recent destination searches will appear here." />
      )}

      {!isLoading && recent.length > 0 && (
        <ul className="space-y-1.5">
          {recent.map((trip) => (
            <li key={trip.id}>
              <Link
                to={`/trips/${trip.id}`}
                className="block truncate rounded-md px-2 py-1.5 text-sm hover:bg-accent"
              >
                {trip.destination}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </WidgetCard>
  );
}
