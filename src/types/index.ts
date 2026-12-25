export type Plant =  {
    id: string; // UUID
    name: string;
    lastWateredAt: string | null; // Null if never watered
    lastWateredBy: string | null; // Null if never watered or unknown
    wateringIntervalDays: number | null; // Null without a schedule
    householdId: string;
    illustration: string | null; // Key of a drawing, or null without a choice
    photoId: string | null; // Null without a photo. Changes with every new one
}

export type Watering = {
    id: string; // UUID
    wateredAt: string;
    wateredBy: string | null; // Null if unknown
}

export type WateringHistory = {
    waterings: Watering[];
    hasNext: boolean;
}

export type PlantInput = {
    name: string;
    householdId: string;
    wateringIntervalDays: number | null;
    illustration: string | null;
}

export type HouseholdMember = {
    userId: string;
    name: string;
    owner: boolean;
    self: boolean; // Whether this is the logged-in user
}

export type Reminder = {
    time: string; // For example "09:00"
    timeZone: string; // IANA name
}

export type Household = {
    id: string; // UUID
    name: string;
    members: HouseholdMember[];
    reminder: Reminder | null; // Null without reminders
}

export type Invite = {
    code: string;
    expiresAt: string;
}

export type User = {
    id: string; // UUID
    email: string;
    username: string;
    password: string;
}

export type LoginCredentials = {
    email: string;
    password: string;
}

export type RegisterCredentials = {
    email: string;
    username: string;
    password: string;
    confirmedPassword: string;
}