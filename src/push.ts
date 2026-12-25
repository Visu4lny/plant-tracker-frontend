import { pushSubscriptionsApi } from "./api";

/** iPhones and iPads offer this only to an app that was opened from the home screen. */
const isSupported = () => 'serviceWorker' in navigator && 'PushManager' in window;

const subscribe = (registration: ServiceWorkerRegistration, publicKey: string) =>
  registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKey });

const isFor = (publicKey: string, { options }: PushSubscription) => {
  const key = String.fromCharCode(...new Uint8Array(options.applicationServerKey ?? new ArrayBuffer()));
  return btoa(key).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '') === publicKey;
}

const load = async () => {
  const { publicKey } = await pushSubscriptionsApi.getPublicKey();
  if (!publicKey) return { status: 'unavailable' } as const;
  if (!isSupported()) return { status: 'unsupported' } as const;

  await navigator.serviceWorker.register('/sw.js');
  const registration = await navigator.serviceWorker.ready;
  let subscription = await registration.pushManager.getSubscription();
  if (subscription && !isFor(publicKey, subscription)) {
    await subscription.unsubscribe();
    subscription = await subscribe(registration, publicKey);
  }
  if (subscription) await pushSubscriptionsApi.save(subscription);
  return { status: subscription ? 'on' : 'off', registration, publicKey } as const;
}

let loading: ReturnType<typeof load> | undefined;

const loadingSettled = () => Promise.allSettled([loading]);

/**
 * Finds out whether this device gets notifications. If it does, it now gets those of the logged-in user, also when
 * the server has a new key. Loads all that turning on needs, because Safari asks for permission only right after a tap.
 */
export const loadPush = () => loading ??= load().finally(() => { loading = undefined; });

/** Call it directly after a tap, see loadPush. */
export const turnOnPush = async (registration: ServiceWorkerRegistration, publicKey: string) => {
  const subscription = await subscribe(registration, publicKey);
  await loadingSettled(); // Otherwise loading again could still return the state from before
  await pushSubscriptionsApi.save(subscription);
}

/** The push service then refuses messages to this device, and the API deletes the subscription. */
export const turnOffPush = async () => {
  if (!isSupported()) return;
  await loadingSettled(); // It could subscribe again

  const registration = await navigator.serviceWorker.getRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  if (subscription && !await subscription.unsubscribe().catch(() => false)) {
    await registration?.unregister(); // Also ends the subscription
  }
}
