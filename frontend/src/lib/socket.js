import { API_URL } from '../api/client.js';

let connection;

export function subscribeToSocket(events) {
  if (!API_URL) return () => {};
  connection ??= import('socket.io-client').then(({ io }) => io(API_URL, {
    transports: ['websocket', 'polling'],
    timeout: 8000,
    reconnectionDelayMax: 30000,
  }));
  let active = true;
  let socket;
  connection.then(client => {
    if (!active) return;
    socket = client;
    for (const [event, listener] of Object.entries(events)) socket.on(event, listener);
  }).catch(() => { connection = undefined; });
  return () => {
    active = false;
    if (socket) for (const [event, listener] of Object.entries(events)) socket.off(event, listener);
  };
}
