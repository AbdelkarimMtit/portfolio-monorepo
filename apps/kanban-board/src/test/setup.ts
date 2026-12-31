import 'fake-indexeddb/auto';
import '@testing-library/jest-dom/vitest';
import { cleanup, configure } from '@testing-library/react';
import { afterEach } from 'vitest';

// The whole page in every error message hides the message itself.
configure({
  getElementError: (message) => new Error(message ?? 'Element not found'),
});

/** Missing in jsdom. The drawing on the empty board waits for it, so it stays still here. */
class SilentObserver implements IntersectionObserver {
  readonly root = null;
  readonly rootMargin = '';
  readonly scrollMargin = '';
  readonly thresholds = [];
  observe = () => undefined;
  unobserve = () => undefined;
  disconnect = () => undefined;
  takeRecords = () => [];
}

globalThis.IntersectionObserver = SilentObserver;

afterEach(cleanup);
