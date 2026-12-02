import "@testing-library/jest-dom";
import { vi } from "vitest";

/* ---------------------------------------------------------------- matchMedia */
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
});

/* ------------------------------------------------------------- Intersection */
// framer-motion's whileInView and useInView both need this.
class MockIntersectionObserver implements IntersectionObserver {
  readonly root = null;
  readonly rootMargin = "0px";
  readonly thresholds: ReadonlyArray<number> = [0];
  constructor(private cb: IntersectionObserverCallback) {}
  observe(target: Element) {
    // Report "in view" immediately so reveal animations resolve in tests.
    this.cb(
      [
        {
          isIntersecting: true,
          intersectionRatio: 1,
          target,
          boundingClientRect: target.getBoundingClientRect(),
          intersectionRect: target.getBoundingClientRect(),
          rootBounds: null,
          time: Date.now(),
        },
      ],
      this as unknown as IntersectionObserver,
    );
  }
  unobserve() {}
  disconnect() {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}
(globalThis as any).IntersectionObserver = MockIntersectionObserver;
(window as any).IntersectionObserver = MockIntersectionObserver;

/* ------------------------------------------------------------ ResizeObserver */
class MockResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
(globalThis as any).ResizeObserver = MockResizeObserver;
(window as any).ResizeObserver = MockResizeObserver;

/* --------------------------------------------------------- next/navigation */
// Page components read the router through the shim in src/lib/router.tsx,
// which delegates to next/navigation. jsdom has no Next runtime, so provide
// a minimal stand-in.
const mockRouter = {
  push: vi.fn(),
  replace: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
  refresh: vi.fn(),
  prefetch: vi.fn(),
};
vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useParams: () => ({}),
  useRouter: () => mockRouter,
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
  redirect: vi.fn(),
}));
