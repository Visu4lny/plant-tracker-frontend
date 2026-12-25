import { useState } from "react";
import type { Household, Plant } from "../types";
import { PlantForm } from "./PlantForm";
import { PlantStatus } from "./PlantStatus";
import { WateringHistory } from "./WateringHistory";
import { WateringIntervalForm } from "./WateringIntervalForm";
import "./PlantDetails.css";

interface PlantDetailsProps {
  plant: Plant;
  households: Household[];
  householdName?: string;
  timeZone?: string;
  onChange: () => void;
  onDelete: () => void;
  onWateringDelete: (wateringId: string) => void;
}

/** Shows a plant with its less frequent actions, each of which opens in place. */
export const PlantDetails = ({
  plant, households, householdName, timeZone, onChange, onDelete, onWateringDelete
}: PlantDetailsProps) => {
  const [view, setView] = useState<'overview' | 'history' | 'schedule' | 'rename'>('overview');

  const handleSaved = () => {
    onChange();
    setView('overview');
  }

  if (view !== 'overview') return (
    <>
      {view === 'history' && <WateringHistory plant={plant} timeZone={timeZone} onDelete={onWateringDelete} />}
      {view === 'schedule' && <WateringIntervalForm plant={plant} onSuccess={handleSaved} />}
      {view === 'rename' && <PlantForm plant={plant} households={households} onSuccess={handleSaved} />}
      <button className="details-back" onClick={() => setView('overview')}>Back</button>
    </>
  );

  return (
    <>
      <h2>{plant.name}</h2>
      <PlantStatus plant={plant} householdName={householdName} timeZone={timeZone} />
      <div className="details-toolbar">
        <button onClick={() => setView('history')}>History</button>
        <button onClick={() => setView('schedule')}>Schedule</button>
        <button onClick={() => setView('rename')}>Rename</button>
        <button className="button-danger" onClick={onDelete}>Delete</button>
      </div>
    </>
  );
}
