import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { tripApi } from "../api/tripApi.js";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card.jsx";
import { Skeleton } from "../components/ui/Skeleton.jsx";

export default function SharedTrip() {
  const { token } = useParams();
  const [trip, setTrip] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    tripApi
      .getShared(token)
      .then((res) => setTrip(res.data.data.trip))
      .catch(() => setError("This shared trip link is invalid or has expired."));
  }, [token]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      {error && <p className="text-destructive">{error}</p>}
      {!trip && !error && <Skeleton className="h-40 w-full" />}
      {trip && (
        <Card>
          <CardHeader>
            <CardTitle>{trip.destination}</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            {new Date(trip.start_date).toLocaleDateString()} –{" "}
            {new Date(trip.end_date).toLocaleDateString()} · {trip.travelers} traveler
            {trip.travelers > 1 ? "s" : ""}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
