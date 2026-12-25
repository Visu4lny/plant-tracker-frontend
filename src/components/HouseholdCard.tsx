import { useState } from "react";
import type { Household, HouseholdMember, Invite } from "../types";
import { householdsApi } from "../api";
import { inviteLink } from "../inviteCode";
import "./HouseholdCard.css";

interface HouseholdCardProps {
  household: Household;
  onRename: () => void;
  onEditReminder: () => void;
  onChange: () => void; // The members changed
}

export const HouseholdCard = ({ household, onRename, onEditReminder, onChange }: HouseholdCardProps) => {

  const [invite, setInvite] = useState<Invite & { members: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Joining, leaving and removing all end the invite
  const members = household.members.map(m => m.userId).join();
  if (invite && invite.members !== members) setInvite(null);

  const isOwner = household.members.some(m => m.self && m.owner);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  }

  const createInvite = () => run(async () => {
    setInvite({ ...await householdsApi.createInvite(household.id), members });
    setCopied(false);
  });

  const copyLink = (code: string) => run(async () => {
    await navigator.clipboard.writeText(inviteLink(code));
    setCopied(true);
  });

  const leave = () => {
    if (!window.confirm(`Leave "${household.name}"? Its plants stay there, and you will no longer see them.`)) return;
    run(async () => {
      await householdsApi.leave(household.id);
      onChange();
    });
  }

  const removeMember = (member: HouseholdMember) => {
    if (!window.confirm(`Remove ${member.name} from "${household.name}"? The plants stay in the household.`)) return;
    run(async () => {
      await householdsApi.removeMember(household.id, member.userId);
      onChange();
    });
  }

  return (
    <section className="household-container">
      <h2>{household.name}</h2>
      <ul className="household-members">
        {household.members.map(m =>
          <li key={m.userId}>
            <span>{m.name}{m.self && ' (you)'}{m.owner && ' - owner'}</span>
            {isOwner && !m.self && <button onClick={() => removeMember(m)} disabled={busy}>Remove</button>}
          </li>)}
      </ul>

      <p>
        {household.reminder
          ? `Daily reminder at ${household.reminder.time} (${household.reminder.timeZone})`
          : 'No daily reminder'}
      </p>

      <div className="household-toolbar">
        <button onClick={createInvite} disabled={busy}>Create invite link</button>
        <button onClick={onEditReminder}>Reminder</button>
        <button onClick={onRename}>Rename</button>
        <button onClick={leave} disabled={busy}>Leave</button>
      </div>

      {invite && <div className="household-invite">
        <input
          readOnly
          aria-label="Invite link"
          value={inviteLink(invite.code)}
          onFocus={(e) => e.target.select()}
        />
        {/* Browsers offer the clipboard only over HTTPS or on localhost */}
        {navigator.clipboard && <button onClick={() => copyLink(invite.code)} disabled={busy}>{copied ? 'Copied' : 'Copy link'}</button>}
        <p>
          Works for one person, until {new Date(invite.expiresAt).toLocaleDateString()}.
          Creating a new link ends this one.
        </p>
      </div>}

      {error && <div className="error">{error}</div>}
    </section>
  )
}
