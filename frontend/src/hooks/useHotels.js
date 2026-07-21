import { useQuery } from "@tanstack/react-query";
import { hotelApi } from "../api/hotelApi.js";

export function useHotelSearch(params, { enabled = true } = {}) {
  return useQuery({
    queryKey: ["hotels", "search", params],
    queryFn: async () => (await hotelApi.search(params)).data.data.hotels,
    enabled: enabled && Boolean(params.cityCode && params.checkInDate && params.checkOutDate),
    retry: false,
  });
}
