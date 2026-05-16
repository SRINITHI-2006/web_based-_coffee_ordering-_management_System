import Stomp from "stompjs";
import SockJS from "sockjs-client";

const WS_URL = (import.meta.env.VITE_API_BASE || "http://localhost:8081") + "/ws";
const RECONNECT_DELAY = 5000;

let stompClient = null;
let isConnecting = false;
const pendingSubscriptions = [];

/**
 * FIX: connect() now only connects when explicitly called (after login).
 * Previously it was called in main.jsx before authentication.
 * Now called from AuthContext after a successful login.
 */
export const connect = (onConnected) => {
  if (stompClient?.connected) {
    if (onConnected) onConnected();
    return;
  }

  if (isConnecting) return;
  isConnecting = true;

  const socket = new SockJS(WS_URL);
  stompClient = Stomp.over(socket);
  stompClient.debug = null; // suppress verbose logs in console

  stompClient.connect(
    {},
    () => {
      isConnecting = false;
      console.log("WebSocket connected.");
      if (onConnected) onConnected();

      // Flush any subscriptions that were queued before connection
      while (pendingSubscriptions.length > 0) {
        const { topic, callback } = pendingSubscriptions.shift();
        stompClient.subscribe(topic, (msg) => callback(safeParse(msg.body)));
      }
    },
    (error) => {
      isConnecting = false;
      console.error("WebSocket error:", error);
      setTimeout(() => connect(onConnected), RECONNECT_DELAY);
    }
  );
};

export const disconnect = () => {
  if (stompClient) {
    try {
      stompClient.disconnect();
    } catch {
      // ignore errors on disconnect
    }
    stompClient = null;
    console.log("WebSocket disconnected.");
  }
};

const safeParse = (body) => {
  try {
    return JSON.parse(body);
  } catch {
    return body;
  }
};

/**
 * Subscribe to a STOMP topic.
 * If not yet connected, queues the subscription until connection is ready.
 * Returns an unsubscribe function.
 */
const subscribeToTopic = (topic, callback) => {
  if (stompClient?.connected) {
    const sub = stompClient.subscribe(topic, (msg) => callback(safeParse(msg.body)));
    return () => {
      try { sub.unsubscribe(); } catch { /* ignore */ }
    };
  }

  // Queue it — will be executed once connected
  const entry = { topic, callback };
  pendingSubscriptions.push(entry);

  return () => {
    const idx = pendingSubscriptions.indexOf(entry);
    if (idx !== -1) pendingSubscriptions.splice(idx, 1);
  };
};

export const subscribeToUserNotifications = (username, callback) =>
  subscribeToTopic(`/user/${username}/queue/notifications`, callback);

export const subscribeToOrders = (callback) =>
  subscribeToTopic("/topic/orders", callback);

export const subscribeToWaiterOrders = (callback) =>
  subscribeToTopic("/topic/waiters/ready-orders", callback);