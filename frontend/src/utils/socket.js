import { io } from 'socket.io-client';

let socket = null;

export function getSocket() {
  if (!socket || socket.disconnected) {
    const token = localStorage.getItem('token');
    socket = io('http://localhost:3000', {
      auth: { token },
      autoConnect: false,
    });
  }
  return socket;
}

export function connectSocket() {
  const s = getSocket();
  if (!s.connected) s.connect();
  return s;
}

export function disconnectSocket() {
  if (socket?.connected) socket.disconnect();
}
