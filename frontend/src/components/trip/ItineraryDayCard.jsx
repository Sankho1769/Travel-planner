import { Sunrise, Sun, Sunset, Clock, DollarSign } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/Card.jsx";

function Slot({ icon: Icon, label, text }) {
  if (!text) return null;
  return (
    <div className="flex gap-2">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
      <div>
        <p className="text-xs font-medium uppercase text-muted-foreground">{label}</p>
        <p className="text-sm">{text}</p>
      </div>
    </div>
  );
}

export function ItineraryDayCard({ day }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base">
          <span>Day {day.day_number}</span>
          <span className="flex items-center gap-3 text-xs font-normal text-muted-foreground">
            {day.estimated_cost != null && (
              <span className="flex items-center gap-1">
                <DollarSign className="h-3 w-3" /> {Number(day.estimated_cost).toLocaleString()}
              </span>
            )}
            {day.travel_time && (
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" /> {day.travel_time}
              </span>
            )}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Slot icon={Sunrise} label="Morning" text={day.morning} />
        <Slot icon={Sun} label="Afternoon" text={day.afternoon} />
        <Slot icon={Sunset} label="Evening" text={day.evening} />
      </CardContent>
    </Card>
  );
}
