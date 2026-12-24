import type { Plant, PlantInput } from "../types";
import api from "./client";

export const plantsApi = {
  getAll: (): Promise<Plant[]> => 
    api.get<Plant[]>('/plants') as unknown as Promise<Plant[]>,

  create: (plant: PlantInput): Promise<Plant> =>
    api.post<Plant>('/plants', plant) as unknown as Promise<Plant>,

  rename: (id: string, name: string): Promise<Plant> =>
    api.patch<Plant>(`/plants/${id}/name`, { name }) as unknown as Promise<Plant>,

  setWateringInterval: (id: string, wateringIntervalDays: number | null): Promise<Plant> =>
    api.patch<Plant>(`/plants/${id}/watering-interval`, { wateringIntervalDays }) as unknown as Promise<Plant>,

  move: (plantIds: string[], householdId: string): Promise<void> =>
    api.post('/plants/move', { plantIds, householdId }) as unknown as Promise<void>,

  delete: (id: string): Promise<void> =>
    api.delete(`/plants/${id}`) as unknown as Promise<void>
}