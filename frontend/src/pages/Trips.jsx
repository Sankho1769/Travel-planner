import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { useTrips } from "../hooks/useTrips.js";
import { TripCard } from "../components/trip/TripCard.jsx";
import { Button } from "../components/ui/Button.jsx";
import { Skeleton } from "../components/ui/Skeleton.jsx";

export default function Trips() {
  const { data: trips, isLoading, isError } = useTrips({ filter: "all" });

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Your trips</h1>
        <Link to="/trips/new">
          <Button size="sm">
            <Plus className="mr-1 h-4 w-4" /> New trip
          </Button>
        </Link>
      </div>

      {isLoading && (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      )}

      {isError && (
        <p className="mt-6 text-sm text-destructive">
          Couldn't load your trips. Try refreshing the page.
        </p>
      )}

      {trips && trips.length === 0 && (
        <div className="mt-10 rounded-md border border-dashed p-8 text-center text-muted-foreground">
          <p>You haven't planned any trips yet.</p>
          <Link to="/trips/new">
            <Button variant="outline" size="sm" className="mt-3">
              Plan your first trip
            </Button>
          </Link>
        </div>
      )}

      {trips && trips.length > 0 && (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {trips.map((trip) => (
            <TripCard key={trip.id} trip={trip} />
          ))}
        </div>
      )}
    </div>
  );
}
