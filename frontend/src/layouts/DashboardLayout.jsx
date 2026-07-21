import { Link, Outlet } from "react-router-dom";
import { Moon, Sun, LogOut, User } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import { Button } from "../components/ui/Button.jsx";
import { ChatWidget } from "../components/chat/ChatWidget.jsx";

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-6">
            <Link to="/dashboard" className="text-lg font-semibold">
              AI Travel Planner
            </Link>
            <Link to="/trips" className="text-sm text-muted-foreground hover:text-foreground">
              Trips
            </Link>
            <Link to="/flights" className="text-sm text-muted-foreground hover:text-foreground">
              Flights
            </Link>
            <Link to="/hotels" className="text-sm text-muted-foreground hover:text-foreground">
              Hotels
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={toggleTheme} aria-label="Toggle dark mode">
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>

            <div className="relative">
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-secondary-foreground"
              >
                {user?.avatar_url ? (
                  <img src={user.avatar_url} alt="" className="h-9 w-9 rounded-full object-cover" />
                ) : (
                  <User className="h-4 w-4" />
                )}
              </button>

              {menuOpen && (
                <div
                  className="absolute right-0 z-10 mt-2 w-48 rounded-md border bg-card p-1 shadow-lg"
                  onMouseLeave={() => setMenuOpen(false)}
                >
                  <p className="truncate px-3 py-2 text-sm font-medium">{user?.full_name}</p>
                  <p className="truncate px-3 pb-2 text-xs text-muted-foreground">{user?.email}</p>
                  <Link
                    to="/profile"
                    className="block rounded-sm px-3 py-2 text-sm hover:bg-accent"
                    onClick={() => setMenuOpen(false)}
                  >
                    Edit profile
                  </Link>
                  <button
                    onClick={logout}
                    className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-left text-sm text-destructive hover:bg-accent"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main>
        <Outlet />
      </main>

      <ChatWidget />
    </div>
  );
}
