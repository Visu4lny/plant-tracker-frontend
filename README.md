# Plant Tracker – Frontend (React + Vite)

A simple plant-tracking dashboard built with **React**, **TypeScript**, and **Vite**. This frontend connects to a Spring Boot REST API ([plant-tracker](https://github.com/Visu4lny/plant-tracker)) to help users manage their houseplants.

## Features
- User registration and login, with a JWT that is valid for 30 days
- Protected dashboard that returns to the login page when the login has expired
- A shelf with a picture of each plant. The plants that need water are at the top and droop
- 12 illustrations to choose from, or a photo, which is cropped and freed of its metadata before the upload
- Add, rename, water and delete plants
- A watering interval for each plant
- Undo a watering, and a history of who watered each plant and when
- Layouts for phones from 360 px wide, with one tap to water a thirsty plant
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
- **Styling**: Plain CSS, with the font Bricolage Grotesque from Fontsource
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
│   ├── ShelfPage.tsx          # Main view after login
│   ├── PlantPage.tsx          # Watering, schedule, history, rename and delete of a plant
│   ├── ChangePicturePage.tsx
│   ├── AddPlantPage.tsx
│   ├── HouseholdsPage.tsx     # Members, invite links, moving plants and logging out
│   └── JoinPage.tsx           # Opened by an invite link
├── components/
│   ├── PrivateRoute.tsx       # Sends visitors without a token to the login page
│   ├── PlantsLayout.tsx       # Loads the data for the pages behind the login, with the navigation bar
│   ├── PlantRoute.tsx         # Finds the plant of the address
│   ├── AuthPage.tsx           # Layout of the login, register and join pages
│   ├── Shelf.tsx              # Plants on boards
│   ├── Picture.tsx            # A photo or illustration, which shows how thirsty the plant is
│   ├── PlantPicture.tsx       # The saved picture of a plant
│   ├── PictureChooser.tsx     # Chooses an illustration or a photo
│   ├── PhotoFramer.tsx        # Drags and zooms a photo into its frame
│   ├── PlantStatus.tsx        # When a plant is due, or what went wrong
│   ├── WaterButton.tsx        # Waters a plant, and offers undo for a short time
│   ├── RenamePlantForm.tsx
│   ├── WateringIntervalForm.tsx  # Sets or removes the watering interval of a plant
│   ├── WateringIntervalInput.tsx
│   ├── WateringHistory.tsx    # Lists and deletes the waterings of a plant
│   ├── MovePlantsForm.tsx     # Moves plants to another household
│   ├── HouseholdCard.tsx      # Displays a single household
│   ├── HouseholdForm.tsx      # Creates or renames a household
│   ├── ReminderForm.tsx       # Sets or removes the daily reminder of a household
│   ├── NotificationSettings.tsx  # Turns notifications on and off for this device
│   ├── LogOutButton.tsx
│   ├── Icon.tsx
│   └── Modal.tsx
├── illustrations/
│   └── drawings.tsx           # The illustrations, by the key that the API stores
├── hooks/
│   ├── useFreshData.ts        # Loads data, and again when the user returns to the app
│   ├── usePlants.ts           # The data that PlantsLayout has loaded
│   ├── usePlantCare.ts        # Watering and undo, and which shelf each plant is on
│   ├── usePhoto.ts            # Loads the photo of a plant
│   ├── useLeavePage.ts        # Leaves a page after a request
│   └── useSettled.ts          # Ignores the second tap of a double tap
├── types/
│   └── index.ts               # e.g., Plant, User type
├── formatWatering.ts          # Shows when a plant was watered and by whom
├── photoCrop.ts               # Which part of a photo is in the frame
├── photoFile.ts               # Opens a photo, and saves the framed part as a new JPEG
├── plantName.ts
├── push.ts                    # Turns notifications on and off for this device
├── timeZone.ts
├── wateringSchedule.ts        # Works out when a plant is due and arranges the shelves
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
