import "./HouseholdsPage.css";
import { useState } from "react";
import { Link } from "react-router-dom";
import type { Household } from "../types";
import { householdsApi } from "../api";
import { HouseholdCard } from "../components/HouseholdCard";
import { HouseholdForm } from "../components/HouseholdForm";
import { Modal } from "../components/Modal";
import { useFreshData } from "../hooks/useFreshData";

export const HouseholdsPage = () => {

  const { data: households = [], loading, error, reload } = useFreshData(householdsApi.getAll);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [householdToRename, setHouseholdToRename] = useState<Household>();

  const openHouseholdForm = (household?: Household) => {
    setHouseholdToRename(household);
    setIsModalOpen(true);
  }

  const handleSuccess = () => {
    reload();
    setIsModalOpen(false);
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
              onChange={reload}
            />)}
        </div>
      </main>
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      >
        <HouseholdForm household={householdToRename} onSuccess={handleSuccess} />
      </Modal>
    </div>
  )
}
