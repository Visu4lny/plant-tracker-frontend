import { useEffect } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { householdsApi, plantsApi } from "../api";
import { useFreshData } from "../hooks/useFreshData";
import { usePlantCare } from "../hooks/usePlantCare";
import type { PlantsContext } from "../hooks/usePlants";
import { loadPush } from "../push";
import { timeZoneOf } from "../timeZone";
import type { Household, Plant } from "../types";
import { arrange } from "../wateringSchedule";
import { Icon } from "./Icon";
import { LogOutButton } from "./LogOutButton";
import "./PlantsLayout.css";

/**
 * Loads the data of all pages behind the login, and stays when switching between them, so that a recent
 * watering can be undone on each.
 */
export const PlantsLayout = () => {

  // Keeps the reminders of this device working. The page doesn't show a failure, because the next visit tries again
  useEffect(() => {
    loadPush().catch(console.warn);
  }, []);

  const { data, setData, loading, error, reload } = useFreshData<[Plant[], Household[]]>(
    () => Promise.all([plantsApi.getAll(), householdsApi.getAll()])
  );
  const [plants, households] = data ?? [[], []];

  const householdOf = (plant: Plant) => households.find(h => h.id === plant.householdId);
  const timeZone = (plant: Plant) => timeZoneOf(householdOf(plant));
  const care = usePlantCare(arrange(plants, timeZone), timeZone, reload);

  const context: PlantsContext = {
    plants,
    households,
    // With a single household, its name would only repeat itself on every plant
    householdName: (plant) => households.length > 1 ? householdOf(plant)?.name : undefined,
    timeZone,
    reload,
    addPlant: (plant) => setData(current => current && [[...current[0], plant], current[1]]),
    care
  };

  return (
    <>
      {error && <p className="error" role="alert">{error}</p>}
      {loading && <p>Loading plants...</p>}
      {data ? <Outlet context={context} /> : !loading && <LogOutButton />}
      <p className="visually-hidden" role="status">
        {plants.filter(care.isWatered).map(plant => `Watered ${plant.name}`).join(', ')}
      </p>
      <nav className="navigation">
        <NavLink to="/dashboard"><Icon name="shelf" />Shelf</NavLink>
        <NavLink to="/plants/new"><Icon name="add" />Add plant</NavLink>
        <NavLink to="/households"><Icon name="home" />Households</NavLink>
      </nav>
    </>
  );
}
