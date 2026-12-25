// Shows the reminders that the API sends, and opens the app. It caches nothing.

self.addEventListener('push', (event) => {
  const { title, body, tag } = event.data.json();
  event.waitUntil(self.registration.showNotification(title, { body, tag, renotify: true, icon: '/icon-192.png' }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(openDashboard());
});

const openDashboard = async () => {
  const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  const dashboard = windows.find(({ url }) => new URL(url).pathname === '/dashboard');
  // From another page of the app, the shelf is one tap away
  const open = dashboard ?? windows[0];
  return open ? open.focus() : self.clients.openWindow('/dashboard');
};
