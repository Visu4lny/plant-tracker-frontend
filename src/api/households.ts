import type { Household, Invite, Reminder } from "../types";
import api from "./client";

export const householdsApi = {
  getAll: (): Promise<Household[]> =>
    api.get<Household[]>('/households') as unknown as Promise<Household[]>,

  create: (name: string): Promise<Household> =>
    api.post<Household>('/households', { name }) as unknown as Promise<Household>,

  rename: (id: string, name: string): Promise<Household> =>
    api.patch<Household>(`/households/${id}/name`, { name }) as unknown as Promise<Household>,

  setReminder: (id: string, reminder: Reminder | null): Promise<Household> =>
    api.patch<Household>(`/households/${id}/reminder`, reminder ?? { time: null, timeZone: null }) as unknown as Promise<Household>,

  createInvite: (id: string): Promise<Invite> =>
    api.post<Invite>(`/households/${id}/invites`) as unknown as Promise<Invite>,

  join: (code: string): Promise<Household> =>
    api.post<Household>('/households/join', { code }) as unknown as Promise<Household>,

  leave: (id: string): Promise<void> =>
    api.post(`/households/${id}/leave`) as unknown as Promise<void>,

  removeMember: (id: string, userId: string): Promise<void> =>
    api.delete(`/households/${id}/members/${userId}`) as unknown as Promise<void>
}
