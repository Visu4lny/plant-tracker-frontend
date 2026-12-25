import { useState } from "react";
import { useFreshData } from "../hooks/useFreshData";
import { loadPush, turnOffPush, turnOnPush } from "../push";
import "./NotificationSettings.css";

/** Turns the reminders on or off for this device. Shows nothing if the server doesn't send any. */
export const NotificationSettings = () => {

  const { data: push, error: loadError, reload } = useFreshData(loadPush);
  const [busy, setBusy] = useState(false);
  // Separate, because closing the permission prompt loads again, which clears the other error
  const [error, setError] = useState<string | null>(null);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
      await reload();
    } catch (err) {
      setError(Notification.permission === 'denied'
        ? 'Notifications are blocked. Allow them for this app in the settings of your browser or phone'
        : err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setBusy(false);
    }
  }

  if (push?.status === 'unavailable') return null;

  return (
    <section className="notification-settings">
      <h2>Notifications on this device</h2>
      {push?.status === 'unsupported' && <p>
        This browser can't show notifications. On an iPhone or iPad, tap Share, then Add to Home Screen. Open
        the app from there, log in, and turn them on here.
      </p>}
      {push?.status === 'off' && <>
        <p>Get the daily reminders of your households.</p>
        <button
          className="button-primary"
          onClick={() => run(() => turnOnPush(push.registration, push.publicKey))}
          disabled={busy}
        >
          Turn on
        </button>
      </>}
      {push?.status === 'on' && <>
        <p>This device gets the daily reminders of your households.</p>
        <button onClick={() => run(turnOffPush)} disabled={busy}>Turn off</button>
      </>}
      {(error ?? loadError) && <div className="error">{error ?? loadError}</div>}
    </section>
  )
}
