import type { Watering, WateringHistory } from "../types";
import api from "./client";

export const wateringsApi = {
  create: (plantId: string): Promise<Watering> =>
    api.post<Watering>(`/plants/${plantId}/waterings`) as unknown as Promise<Watering>,

  getPage: (plantId: string, page: number): Promise<WateringHistory> =>
    api.get<WateringHistory>(`/plants/${plantId}/waterings`, { params: { page } }) as unknown as Promise<WateringHistory>,

  // A 404 is fine: someone else already deleted it
  delete: (plantId: string, id: string): Promise<void> =>
    api.delete(`/plants/${plantId}/waterings/${id}`, {
      validateStatus: (status) => status === 204 || status === 404
    }) as unknown as Promise<void>
}
