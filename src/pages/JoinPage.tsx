import "./JoinPage.css";
import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { householdsApi } from "../api";
import { inviteCode } from "../inviteCode";
import type { Household } from "../types";

export const JoinPage = () => {

  const navigate = useNavigate();
  const { hash } = useLocation();

  const [joined, setJoined] = useState<Household | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Take the code out of the address bar
  useEffect(() => {
    if (!hash) return;
    inviteCode.save(hash.slice(1));
    setJoined(null);
    setError(null);
    navigate('/join', { replace: true });
  }, [hash, navigate]);

  if (hash) return null;

  if (joined) return (
    <div className="JoinPage">
      <h2>You joined "{joined.name}"</h2>
      <Link to="/dashboard">See the plants</Link>
    </div>
  );

  const code = inviteCode.get();

  if (!code) return (
    <div className="JoinPage">
      <h2>This invite link is incomplete</h2>
      <p>Ask for a new one.</p>
      <Link to="/dashboard">My plants</Link>
    </div>
  );

  if (!localStorage.getItem('authToken')) return <Navigate to="/login" replace />;

  const join = async () => {
    setLoading(true);
    setError(null);
    try {
      setJoined(await householdsApi.join(code));
      inviteCode.clear();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Joining failed');
    } finally {
      setLoading(false);
    }
  }

  const cancel = () => {
    inviteCode.clear();
    navigate('/dashboard');
  }

  return (
    <div className="JoinPage">
      <h2>Join a household?</h2>
      <p>You will see and care for its plants together with its members. Your own plants stay where they are.</p>
      <div className="join-toolbar">
        <button className="button-primary" onClick={join} disabled={loading}>{loading ? 'Joining...' : 'Join'}</button>
        <button onClick={cancel}>Not now</button>
      </div>
      {error && <p className="error">{error}</p>}
    </div>
  )
}
