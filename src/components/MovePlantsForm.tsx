import { useState } from "react";
import type { Household, Plant } from "../types";
import { plantsApi } from "../api";
import "./MovePlantsForm.css";

interface MovePlantsFormProps {
  plants: Plant[];
  households: Household[];
  onSuccess: () => void;
}

export const MovePlantsForm = ({ plants, households, onSuccess }: MovePlantsFormProps) => {

  const [chosenSourceId, setSourceId] = useState(households[0].id);
  const [targetId, setTargetId] = useState('');
  const [tickedIds, setTickedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The plants and households can change while the form is open, so choices that are gone are ignored
  const source = households.find(h => h.id === chosenSourceId) ?? households[0];
  const sourcePlants = plants.filter(p => p.householdId === source.id);
  const plantIds = sourcePlants.map(p => p.id).filter(id => tickedIds.includes(id));
  const target = households.find(h => h.id === targetId && h.id !== source.id);
  const losingAccess = target
    ? source.members.filter(m => !target.members.some(other => other.userId === m.userId))
    : [];

  const changeSource = (id: string) => {
    setSourceId(id);
    setTargetId('');
    setTickedIds([]);
  }

  const togglePlant = (id: string) => {
    setTickedIds(ids => ids.includes(id) ? ids.filter(other => other !== id) : [...ids, id]);
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!target) return;
    setLoading(true);
    setError(null);

    try {
      await plantsApi.move(plantIds, target.id);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Moving the plants failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h2>Move plants</h2>
      <form onSubmit={handleSubmit}>
        <label className="input-name" htmlFor="move-source">From:</label>
        <select id="move-source" value={source.id} onChange={(e) => changeSource(e.target.value)}>
          {households.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
        </select>

        <fieldset className="move-plants">
          <legend>Plants</legend>
          {sourcePlants.length === 0 && 'This household has no plants'}
          {sourcePlants.map(p =>
            <label key={p.id}>
              <input type="checkbox" checked={plantIds.includes(p.id)} onChange={() => togglePlant(p.id)} />
              {p.name}
            </label>)}
        </fieldset>

        <label className="input-name" htmlFor="move-target">To:</label>
        <select id="move-target" value={target?.id ?? ''} onChange={(e) => setTargetId(e.target.value)}>
          <option value="" disabled>Choose a household</option>
          {households.filter(h => h.id !== source.id).map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
        </select>

        {target && losingAccess.length > 0 && <p>
          Not in "{target.name}", so they will no longer see these plants: {losingAccess.map(m => m.name).join(', ')}
        </p>}

        <button type="submit" className="button-primary" disabled={loading || !target || plantIds.length === 0}>
          {loading ? 'Moving...' : 'Move'}
        </button>
        {error && <div className="error">{error}</div>}
      </form>
    </div>
  )
}
