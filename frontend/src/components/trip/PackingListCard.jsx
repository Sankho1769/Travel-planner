import { Luggage } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/Card.jsx";

export function PackingListCard({ items }) {
  if (!items?.length) return null;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Luggage className="h-4 w-4 text-muted-foreground" /> Packing list
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
          {items.map((item) => (
            <li key={item} className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              {item}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
