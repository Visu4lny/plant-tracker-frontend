export type Plant =  {
    id: string; // UUID
    name: string;
    lastWateredAt?: string;
    householdId: string;
}

export type PlantInput = {
    name: string;
    householdId: string;
}

export type HouseholdMember = {
    userId: string;
    name: string;
    owner: boolean;
    self: boolean; // Whether this is the logged-in user
}

export type Household = {
    id: string; // UUID
    name: string;
    members: HouseholdMember[];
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