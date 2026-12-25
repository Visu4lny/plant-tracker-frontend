import "./HouseholdsPage.css";
import { useState } from "react";
import { Link } from "react-router-dom";
import type { Household } from "../types";
import { householdsApi } from "../api";
import { HouseholdCard } from "../components/HouseholdCard";
import { HouseholdForm } from "../components/HouseholdForm";
import { Modal } from "../components/Modal";
import { NotificationSettings } from "../components/NotificationSettings";
import { ReminderForm } from "../components/ReminderForm";
import { useFreshData } from "../hooks/useFreshData";

export const HouseholdsPage = () => {

  const { data: households = [], loading, error, reload } = useFreshData(householdsApi.getAll);

  const [isNameOpen, setIsNameOpen] = useState(false);
  const [householdToRename, setHouseholdToRename] = useState<Household>();
  const [householdToRemind, setHouseholdToRemind] = useState<Household>();

  const openHouseholdForm = (household?: Household) => {
    setHouseholdToRename(household);
    setIsNameOpen(true);
  }

  const handleSuccess = () => {
    reload();
    setIsNameOpen(false);
    setHouseholdToRemind(undefined);
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>My Households</h1>
        <Link to="/dashboard">My plants</Link>
      </header>

      <div className="toolbar">
        <button onClick={() => openHouseholdForm()}>Create household</button>
      </div>

      {error && <div className="toolbar error">{error}</div>}

      <main>
        {loading && <div>Loading households...</div>}
        <div className="households-list">
          {households.map(h =>
            <HouseholdCard
              key={h.id}
              household={h}
              onRename={() => openHouseholdForm(h)}
              onEditReminder={() => setHouseholdToRemind(h)}
              onChange={reload}
            />)}
        </div>
        <NotificationSettings />
      </main>
      <Modal
        isOpen={isNameOpen}
        onClose={() => setIsNameOpen(false)}
      >
        <HouseholdForm household={householdToRename} onSuccess={handleSuccess} />
      </Modal>
      <Modal
        isOpen={!!householdToRemind}
        onClose={() => setHouseholdToRemind(undefined)}
      >
        {householdToRemind && <ReminderForm household={householdToRemind} onSuccess={handleSuccess} />}
      </Modal>
    </div>
  )
}
