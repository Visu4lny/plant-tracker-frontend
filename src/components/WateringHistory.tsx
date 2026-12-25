import { useState } from "react";
import type { Plant, Watering } from "../types";
import { wateringsApi } from "../api";
import { formatWatering } from "../formatWatering";
import { useFreshData } from "../hooks/useFreshData";
import "./WateringHistory.css";

interface WateringHistoryProps {
  plant: Plant;
  timeZone?: string;
  onDelete: (wateringId: string) => void;
}

export const WateringHistory = ({ plant, timeZone, onDelete }: WateringHistoryProps) => {
  const [page, setPage] = useState(0);

  return (
    <div>
      <h2>Waterings of {plant.name}</h2>
      {/* The key loads the new page when the page changes */}
      <HistoryPage key={page} plantId={plant.id} timeZone={timeZone} page={page} onPageChange={setPage} onDelete={onDelete} />
    </div>
  )
}

interface HistoryPageProps {
  plantId: string;
  timeZone?: string;
  page: number;
  onPageChange: (page: number) => void;
  onDelete: (wateringId: string) => void;
}

const HistoryPage = ({ plantId, timeZone, page, onPageChange, onDelete }: HistoryPageProps) => {
  const { data, loading, error, setError, reload } = useFreshData(() => wateringsApi.getPage(plantId, page));
  const [deleting, setDeleting] = useState(false);
  const waterings = data?.waterings ?? [];

  const deleteWatering = async (watering: Watering) => {
    setDeleting(true);
    try {
      await wateringsApi.delete(plantId, watering.id);
      onDelete(watering.id);
      if (waterings.length === 1 && page > 0) {
        onPageChange(page - 1);
      } else {
        await reload();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete the watering');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      {loading && <p>Loading waterings...</p>}
      {error && <div className="error">{error}</div>}
      {data && waterings.length === 0 && <p>{page === 0 ? 'Never watered' : 'No more waterings'}</p>}
      <ul className="history-waterings">
        {waterings.map(w =>
          <li key={w.id}>
            <span>{formatWatering(w.wateredAt, w.wateredBy, timeZone)}</span>
            <button onClick={() => deleteWatering(w)} disabled={deleting}>Delete</button>
          </li>)}
      </ul>
      {(page > 0 || data?.hasNext) && <div className="history-pages">
        <button onClick={() => onPageChange(page - 1)} disabled={page === 0}>Newer</button>
        <button onClick={() => onPageChange(page + 1)} disabled={!data?.hasNext}>Older</button>
      </div>}
    </>
  )
}
