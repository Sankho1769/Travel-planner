import { Star, MapPin, ExternalLink } from "lucide-react";
import { Card } from "../ui/Card.jsx";
import { Button } from "../ui/Button.jsx";

export function HotelCard({ hotel }) {
  return (
    <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="truncate font-medium">{hotel.name}</p>
        <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          {hotel.rating != null && (
            <span className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-current text-amber-500" /> {hotel.rating}
            </span>
          )}
          {hotel.distance && (
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" /> {hotel.distance.value} {hotel.distance.unit} from center
            </span>
          )}
          {hotel.roomType && <span className="capitalize">{hotel.roomType.toLowerCase()}</span>}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-4">
        <div className="text-right">
          <p className="text-xl font-semibold">
            ${hotel.price.toLocaleString()} <span className="text-xs font-normal text-muted-foreground">{hotel.currency}</span>
          </p>
          <p className="text-xs text-muted-foreground">per night</p>
        </div>
        <a href={hotel.bookNowUrl} target="_blank" rel="noopener noreferrer">
          <Button size="sm">
            Book now <ExternalLink className="ml-1 h-3.5 w-3.5" />
          </Button>
        </a>
      </div>
    </Card>
  );
}
