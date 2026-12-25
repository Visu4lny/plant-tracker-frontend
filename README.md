# Plant Tracker – Frontend (React + Vite)

A simple plant-tracking dashboard built with **React**, **TypeScript**, and **Vite**. This frontend connects to a Spring Boot REST API ([plant-tracker](https://github.com/Visu4lny/plant-tracker)) to help users manage their houseplants.

## Features
- User registration and login, with a JWT that is valid for 30 days
- Protected dashboard that returns to the login page when the login has expired
- List of plants with who last watered them and when
- Add, rename, water and delete plants
- A watering interval for each plant, and a dashboard that shows overdue plants first
- Undo a watering, and a watering history for each plant
- Layouts for phones from 360 px wide, with one tap to water a plant
- Households whose members share their plants, with invite links, and moving plants between them
- Daily reminders for each household as push notifications, turned on per device
- Can be added to the home screen, which iPhones need for notifications
- Changes by others appear when returning to the app

What comes next is described in the [specs](https://github.com/Visu4lny/plant-tracker/tree/main/specs).

## Tech Stack
- **Framework**: React + TypeScript
- **Build Tool**: Vite
- **Routing**: React Router
- **Forms**: React Hook Form
- **HTTP client**: Axios
- **Styling**: Plain CSS
- **Tests**: Vitest

## Project Structure

```
src/
├── api/                       # Requests to the API
│   ├── client.ts              # Adds the token, handles errors and expired logins
│   ├── auth.ts
│   ├── households.ts
│   ├── pushSubscriptions.ts
│   ├── plants.ts
│   └── waterings.ts
├── pages/
│   ├── RegisterPage.tsx
│   ├── LoginPage.tsx
│   ├── Dashboard.tsx          # Main view after login
│   ├── HouseholdsPage.tsx     # Members, invite links, leaving and removing members
│   └── JoinPage.tsx           # Opened by an invite link
├── components/
│   ├── PrivateRoute.tsx       # Sends visitors without a token to the login page
│   ├── PlantList.tsx          # Renders a list of PlantCard
│   ├── PlantCard.tsx          # Displays a single plant
│   ├── PlantStatus.tsx        # Due date and last watering of a plant
│   ├── PlantDetails.tsx       # History, schedule, rename and delete of a plant
│   ├── PlantForm.tsx          # Adds or renames a plant
│   ├── WateringIntervalForm.tsx  # Sets or removes the watering interval of a plant
│   ├── WateringIntervalInput.tsx
│   ├── WateringHistory.tsx    # Lists and deletes the waterings of a plant
│   ├── UndoWatering.tsx       # Offers undo for a short time after watering
│   ├── MovePlantsForm.tsx     # Moves plants to another household
│   ├── HouseholdCard.tsx      # Displays a single household
│   ├── HouseholdForm.tsx      # Creates or renames a household
│   ├── ReminderForm.tsx       # Sets or removes the daily reminder of a household
│   ├── NotificationSettings.tsx  # Turns notifications on and off for this device
│   └── Modal.tsx
├── hooks/
│   └── useFreshData.ts        # Loads data, and again when the user returns to the app
├── types/
│   └── index.ts               # e.g., Plant, User type
├── formatWatering.ts          # Shows when a plant was watered and by whom
├── push.ts                    # Turns notifications on and off for this device
├── timeZone.ts
├── wateringSchedule.ts        # Works out when a plant is due and groups plants by it
├── inviteCode.ts              # Remembers an opened invite link while logging in
└── App.tsx                    # Routes
```

## Getting Started

Start the [API](https://github.com/Visu4lny/plant-tracker#getting-started) first. The frontend expects
it at `http://localhost:8080/api`. For another address, set `VITE_API_BASE_URL` in a `.env.local` file.

Node.js 22.12 or a later LTS version is required.

```bash
npm install
npm run dev
```
Open <http://localhost:5173>

The service worker that shows notifications is `public/sw.js`. Notifications need HTTPS or `localhost`, and
[keys in the API](https://github.com/Visu4lny/plant-tracker#notifications-optional).

Run the tests with:
```bash
npm test
```
