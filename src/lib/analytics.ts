export type AnalyticsEventName =
  | 'view_item'
  | 'scroll_30'
  | 'cta_click_preorder'
  | 'begin_checkout'
  | 'generate_lead'
  | 'faq_open'
  | 'demo_interaction'
  | 'purchase';

type QueueEntry = {
  name: AnalyticsEventName;
  payload?: Record<string, unknown>;
  timestamp: number;
};

type Listener = (entry: QueueEntry) => void;

let readyState = false;
const queue: QueueEntry[] = [];
const listeners: Listener[] = [];

export function ready() {
  if (readyState) return;
  readyState = true;
  flush();
}

export function onDispatch(listener: Listener) {
  listeners.push(listener);
}

function dispatch(entry: QueueEntry) {
  if (typeof window !== 'undefined') {
    const dataLayer = (window as Window & { dataLayer?: unknown[] }).dataLayer;
    if (Array.isArray(dataLayer)) {
      dataLayer.push({ event: entry.name, ...entry.payload });
    }
    const fbq = (window as Window & { fbq?: ((...args: unknown[]) => void) | undefined }).fbq;
    if (typeof fbq === 'function') {
      fbq('trackCustom', entry.name, entry.payload ?? {});
    }
    if (process.env.NODE_ENV !== 'production') {
      console.debug('[analytics]', entry.name, entry.payload);
    }
  }
  listeners.forEach((l) => l(entry));
}

export function flush() {
  if (!readyState) return;
  while (queue.length) {
    const entry = queue.shift()!;
    dispatch(entry);
  }
}

export function track(name: AnalyticsEventName, payload?: Record<string, unknown>) {
  const entry: QueueEntry = { name, payload, timestamp: Date.now() };
  if (!readyState) {
    queue.push(entry);
    return;
  }
  dispatch(entry);
}

export function resetForTest() {
  queue.length = 0;
  listeners.length = 0;
  readyState = false;
}

export function getQueueSnapshot() {
  return [...queue];
}
