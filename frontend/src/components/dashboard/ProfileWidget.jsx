import { User } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { WidgetCard } from "./WidgetCard.jsx";
import { Button } from "../ui/Button.jsx";

export function ProfileWidget() {
  const { user } = useAuth();

  return (
    <WidgetCard title="Profile" icon={User}>
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-secondary">
          {user?.avatar_url ? (
            <img src={user.avatar_url} alt="" className="h-full w-full object-cover" />
          ) : (
            <User className="h-5 w-5 text-secondary-foreground" />
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate font-medium">{user?.full_name}</p>
          <p className="truncate text-sm text-muted-foreground">{user?.email}</p>
        </div>
      </div>
      <Link to="/profile">
        <Button variant="outline" size="sm" className="mt-4 w-full">
          Edit profile
        </Button>
      </Link>
    </WidgetCard>
  );
}
