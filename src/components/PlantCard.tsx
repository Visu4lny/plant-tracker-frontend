import "./PlantCard.css"

interface PlantCardProps {
  name: string;
  householdName?: string;
  lastWateredAt?: string;
  onWater: () => void;
  onRename: () => void;
  onDelete: () => void;
}

export const PlantCard = ({ name, householdName, lastWateredAt, onWater, onRename, onDelete }: PlantCardProps) => (
  <div className="plant-container">
    <h3>{name}</h3>
    {householdName && <p>{householdName}</p>}
    {lastWateredAt && <p>Last watered: {new Date(lastWateredAt).toLocaleDateString()}</p>}
    <div className="plant-toolbar">
      <button onClick={onWater}>Water</button>
      <button onClick={onRename}>Rename</button>
      <button onClick={onDelete}>Delete</button>
    </div>
  </div>
);
