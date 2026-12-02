/**
 * Frontend smoke tests for the Next.js app.
 *
 * Each page is rendered in jsdom with the real providers and the real
 * API client. Network calls fail fast in the test environment (no API
 * running), which exercises every page's loading/error state — the same
 * class of bug the original Vite suite caught: a page that throws during
 * render or a hook that fires an unhandled promise.
 */
import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import Index from "@/views/Index";
import History from "@/views/History";
import Culture from "@/views/Culture";
import Gallery from "@/views/Gallery";
import Login from "@/views/Login";
import Feed from "@/views/Feed";
import Marketplace from "@/views/Marketplace";

function renderPage(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0, staleTime: 0 } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>{ui}</TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>,
  );
}

describe("page smoke", () => {
  const cases: Array<[string, React.ReactElement]> = [
    ["Index", <Index />],
    ["History", <History />],
    ["Culture", <Culture />],
    ["Gallery", <Gallery />],
    ["Login", <Login />],
    ["Marketplace", <Marketplace />],
  ];

  for (const [name, ui] of cases) {
    it(`${name} renders without crashing`, () => {
      const { unmount } = renderPage(ui);
      expect(document.body.textContent?.length ?? 0).toBeGreaterThan(0);
      unmount();
    });
  }

  it("Feed renders without crashing (null until authenticated)", () => {
    const { unmount } = renderPage(<Feed />);
    unmount();
  });
});
