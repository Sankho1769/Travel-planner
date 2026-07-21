import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import PublicLayout from "./layouts/PublicLayout.jsx";
import AuthLayout from "./layouts/AuthLayout.jsx";
import DashboardLayout from "./layouts/DashboardLayout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { PageLoader } from "./components/PageLoader.jsx";

// Route-level code splitting: each page is its own chunk, fetched on
// first navigation rather than bundled into the initial load.
const Login = lazy(() => import("./pages/Login.jsx"));
const Register = lazy(() => import("./pages/Register.jsx"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword.jsx"));
const ResetPassword = lazy(() => import("./pages/ResetPassword.jsx"));
const Dashboard = lazy(() => import("./pages/Dashboard.jsx"));
const Profile = lazy(() => import("./pages/Profile.jsx"));
const Trips = lazy(() => import("./pages/Trips.jsx"));
const TripPlanner = lazy(() => import("./pages/TripPlanner.jsx"));
const TripDetail = lazy(() => import("./pages/TripDetail.jsx"));
const TripMapPage = lazy(() => import("./pages/TripMap.jsx"));
const Flights = lazy(() => import("./pages/Flights.jsx"));
const Hotels = lazy(() => import("./pages/Hotels.jsx"));
const SharedTrip = lazy(() => import("./pages/SharedTrip.jsx"));
const NotFound = lazy(() => import("./pages/NotFound.jsx"));

function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
      <div className="text-center">
        <h1 className="text-3xl font-semibold">AI Travel Planner</h1>
        <p className="mt-2 text-muted-foreground">
          <a href="/login" className="text-primary hover:underline">Log in</a> or{" "}
          <a href="/register" className="text-primary hover:underline">create an account</a> to get started.
        </p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/trips/shared/:token" element={<SharedTrip />} />
        </Route>

        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/trips" element={<Trips />} />
            <Route path="/trips/new" element={<TripPlanner />} />
            <Route path="/trips/:id" element={<TripDetail />} />
            <Route path="/trips/:id/map" element={<TripMapPage />} />
            <Route path="/flights" element={<Flights />} />
            <Route path="/hotels" element={<Hotels />} />
          </Route>
        </Route>

        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </Suspense>
  );
}
