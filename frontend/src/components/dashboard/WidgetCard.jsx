import { Card, CardHeader, CardTitle } from "../ui/Card.jsx";

export function WidgetCard({ title, icon: Icon, children, action }) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="flex items-center gap-2 text-base font-medium">
          {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
          {title}
        </CardTitle>
        {action}
      </CardHeader>
      <div className="px-6 pb-6">{children}</div>
    </Card>
  );
}

export function EmptyState({ message, comingIn }) {
  return (
    <div className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
      <p>{message}</p>
      {comingIn && <p className="mt-1 text-xs">Coming in {comingIn}.</p>}
    </div>
  );
}
