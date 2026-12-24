import "./Dashboard.css";
import { Link, useNavigate } from "react-router-dom";
import { PlantList } from "../components/PlantList";
import type { Plant } from "../types";
import { useRef, useState } from "react";
import { householdsApi, plantsApi, wateringsApi } from "../api";
import { Modal } from "../components/Modal";
import { MovePlantsForm } from "../components/MovePlantsForm";
import { PlantForm } from "../components/PlantForm";
import { UndoWatering } from "../components/UndoWatering";
import { WateringHistory } from "../components/WateringHistory";
import { WateringIntervalForm } from "../components/WateringIntervalForm";
import { inviteCode } from "../inviteCode";
import { useFreshData } from "../hooks/useFreshData";

const MIN_WATERING_MS = 1000;

export const DashboardPage = () => {

  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    inviteCode.clear();
    navigate('/login');
  }

  const { data, loading, error, setError, reload } = useFreshData(
    () => Promise.all([plantsApi.getAll(), householdsApi.getAll()])
  );
  const [plants, households] = data ?? [[], []];

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [plantToRename, setPlantToRename] = useState<Plant>();
  const [plantToSchedule, setPlantToSchedule] = useState<Plant>();
  const [isMoveOpen, setIsMoveOpen] = useState(false);
  const [historyPlantId, setHistoryPlantId] = useState<string>();
  const [undoable, setUndoable] = useState<{ id: string, plantId: string }[]>([]);
  const pendingWaterings = useRef(0);
  const wateringError = useRef<string | null>(null);

  // Looked up again, because the plant can be renamed or gone after a reload
  const historyPlant = plants.find(p => p.id === historyPlantId);

  const openPlantForm = (plant?: Plant) => {
    setPlantToRename(plant);
    setIsModalOpen(true);
  }

  // Watering moves the plant to another group. The list waits for a second, and for other waterings, before
  // it reloads, so that the second tap of a double tap doesn't water the plant that takes its place
  const waterPlant = async (id: string) => {
    pendingWaterings.current++;
    try {
      const [watering] = await Promise.all([
        wateringsApi.create(id),
        new Promise(resolve => setTimeout(resolve, MIN_WATERING_MS))
      ]);
      setUndoable(waterings => [...waterings, { id: watering.id, plantId: id }]);
    } catch (err) {
      wateringError.current = err instanceof Error ? err.message : 'Failed to water plant';
    }
    pendingWaterings.current--;
    if (pendingWaterings.current > 0) return;

    const failure = wateringError.current;
    wateringError.current = null;
    await reload();
    // Last, because a successful reload clears the error
    if (failure) setError(failure);
  }

  const stopOfferingUndo = (wateringId: string) =>
    setUndoable(waterings => waterings.filter(w => w.id !== wateringId));

  const handleWateringDeleted = (wateringId: string) => {
    stopOfferingUndo(wateringId);
    reload();
  }

  const undoWatering = async (plantId: string, wateringId: string) => {
    try {
      await wateringsApi.delete(plantId, wateringId);
      handleWateringDeleted(wateringId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to undo the watering');
    }
  }

  const deletePlant = async (id: string) => {
    try {
      await plantsApi.delete(id);
      reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete plant');
    }
  }

  const handleSuccess = () => {
    reload();
    setIsModalOpen(false);
    setPlantToSchedule(undefined);
    setIsMoveOpen(false);
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>My Plants</h1>
        <nav className="dashboard-nav">
          <Link to="/households">Households</Link>
          <button onClick={handleLogout}>Logout</button>
        </nav>
      </header>

      <div className="toolbar">
        <button onClick={() => openPlantForm()} disabled={!data}>Add Plant</button>
        {households.length > 1 && <button onClick={() => setIsMoveOpen(true)}>Move plants</button>}
      </div>

      {error && <div className="toolbar error">{error}</div>}

      <main>
        {loading && <div>Loading plants...</div>}
        {!loading && <PlantList
          plants={plants}
          households={households}
          onWater={waterPlant}
          onHistory={(plant) => setHistoryPlantId(plant.id)}
          onSchedule={setPlantToSchedule}
          onRename={openPlantForm}
          onDelete={deletePlant}
        />}
      </main>
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      >
        <PlantForm plant={plantToRename} households={households} onSuccess={handleSuccess} />
      </Modal>
      <Modal
        isOpen={!!plantToSchedule}
        onClose={() => setPlantToSchedule(undefined)}
      >
        {plantToSchedule && <WateringIntervalForm plant={plantToSchedule} onSuccess={handleSuccess} />}
      </Modal>
      <Modal
        isOpen={isMoveOpen}
        onClose={() => setIsMoveOpen(false)}
      >
        <MovePlantsForm plants={plants} households={households} onSuccess={handleSuccess} />
      </Modal>
      <Modal
        isOpen={!!historyPlant}
        onClose={() => setHistoryPlantId(undefined)}
      >
        {historyPlant && <WateringHistory plant={historyPlant} onDelete={handleWateringDeleted} />}
      </Modal>

      <div role="status">
        <ul className="undo-list">
          {undoable.map(({ id, plantId }) => {
            const plant = plants.find(p => p.id === plantId);
            return plant && <UndoWatering
              key={id}
              plantName={plant.name}
              onUndo={() => undoWatering(plantId, id)}
              onExpire={() => stopOfferingUndo(id)}
            />;
          })}
        </ul>
      </div>
    </div>
  )
}
