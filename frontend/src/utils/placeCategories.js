import { Hotel, UtensilsCrossed, Landmark, Cross, Banknote, Shield, Coffee, TrainFront, Fuel } from "lucide-react";

export const MAP_CATEGORIES = ["hotels", "restaurants", "tourist_attractions", "hospitals", "atms", "police"];
export const NEARBY_CATEGORIES = ["restaurants", "cafes", "hospitals", "metro", "gas_stations"];

export const CATEGORY_META = {
  hotels: { label: "Hotels", color: "#2563eb", icon: Hotel },
  restaurants: { label: "Restaurants", color: "#dc2626", icon: UtensilsCrossed },
  tourist_attractions: { label: "Tourist Places", color: "#7c3aed", icon: Landmark },
  hospitals: { label: "Hospitals", color: "#059669", icon: Cross },
  atms: { label: "ATMs", color: "#d97706", icon: Banknote },
  police: { label: "Police Stations", color: "#334155", icon: Shield },
  cafes: { label: "Cafes", color: "#92400e", icon: Coffee },
  metro: { label: "Metro", color: "#0891b2", icon: TrainFront },
  gas_stations: { label: "Gas Stations", color: "#65a30d", icon: Fuel },
};
