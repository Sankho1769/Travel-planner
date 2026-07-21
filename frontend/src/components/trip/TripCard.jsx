import { Link } from "react-router-dom";
import { Users, Wallet } from "lucide-react";
import { Card } from "../ui/Card.jsx";

function formatDateRange(start, end) {
  const opts = { month: "short", day: "numeric" };
  const s = new Date(start).toLocaleDateString(undefined, opts);
  const e = new Date(end).toLocaleDateString(undefined, opts);
  return `${s} – ${e}`;
}

export function TripCard({ trip }) {
  return (
    <Link to={`/trips/${trip.id}`}>
      <Card className="p-4 transition-colors hover:bg-accent">
        <div className="flex items-start justify-between">
          <div>
            <p className="font-medium">{trip.destination}</p>
            <p className="text-sm text-muted-foreground">
              {formatDateRange(trip.start_date, trip.end_date)}
            </p>
          </div>
          <span className="rounded-full bg-secondary px-2 py-0.5 text-xs capitalize text-secondary-foreground">
            {trip.status}
          </span>
        </div>
        <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Users className="h-3 w-3" /> {trip.travelers}
          </span>
          {trip.budget != null && (
            <span className="flex items-center gap-1">
              <Wallet className="h-3 w-3" /> ${Number(trip.budget).toLocaleString()}
            </span>
          )}
        </div>
      </Card>
    </Link>
  );
}
