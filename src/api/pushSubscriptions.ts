import api from "./client";

// Logging out waits for these, so a slow server must not hold it up for long
const timeout = 3000;

export const pushSubscriptionsApi = {
  // A 404 means that the server doesn't send notifications, so there is no key
  getPublicKey: (): Promise<{ publicKey?: string }> =>
    api.get('/push-subscriptions/public-key', {
      timeout,
      validateStatus: (status) => status === 200 || status === 404
    }) as unknown as Promise<{ publicKey?: string }>,

  save: (subscription: PushSubscription): Promise<void> => {
    const { endpoint, keys } = subscription.toJSON();
    return api.post('/push-subscriptions', { endpoint, keys }, { timeout }) as unknown as Promise<void>;
  }
}
