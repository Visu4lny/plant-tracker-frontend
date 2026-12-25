import { useState } from "react";
import type { Household } from "../types";
import { HouseholdCard } from "../components/HouseholdCard";
import { HouseholdForm } from "../components/HouseholdForm";
import { LogOutButton } from "../components/LogOutButton";
import { Modal } from "../components/Modal";
import { MovePlantsForm } from "../components/MovePlantsForm";
import { NotificationSettings } from "../components/NotificationSettings";
import { ReminderForm } from "../components/ReminderForm";
import { usePlants } from "../hooks/usePlants";

export const HouseholdsPage = () => {

  const { plants, households, reload } = usePlants();

  const [isNameOpen, setIsNameOpen] = useState(false);
  const [isMoveOpen, setIsMoveOpen] = useState(false);
  const [householdToRename, setHouseholdToRename] = useState<Household>();
  const [householdToRemind, setHouseholdToRemind] = useState<Household>();

  const openHouseholdForm = (household?: Household) => {
    setHouseholdToRename(household);
    setIsNameOpen(true);
  }

  const handleSuccess = () => {
    reload();
    setIsNameOpen(false);
    setIsMoveOpen(false);
    setHouseholdToRemind(undefined);
  }

  return (
    <main className="page">
      <h1>Households</h1>
      <div className="household-toolbar">
        <button onClick={() => openHouseholdForm()}>Create household</button>
        {households.length > 1 && <button onClick={() => setIsMoveOpen(true)}>Move plants</button>}
      </div>

      {households.map(h =>
        <HouseholdCard
          key={h.id}
          household={h}
          onRename={() => openHouseholdForm(h)}
          onEditReminder={() => setHouseholdToRemind(h)}
          onChange={reload}
        />)}
      <NotificationSettings />
      <LogOutButton />

      <Modal
        isOpen={isMoveOpen}
        onClose={() => setIsMoveOpen(false)}
      >
        <MovePlantsForm plants={plants} households={households} onSuccess={handleSuccess} />
      </Modal>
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
    </main>
  )
}
