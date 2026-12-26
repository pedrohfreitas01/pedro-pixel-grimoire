import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase", () => ({ supabase: null }));

import { QuestProvider } from "@/components/quest/provider";
import { Route as IndexRoute } from "@/routes/index";
import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("renders the tavern without the debug day simulation button and starts at 0 XP", () => {
    const IndexComponent = IndexRoute.options.component!;
    render(
      <QuestProvider>
        <IndexComponent />
      </QuestProvider>,
    );

    expect(screen.queryByText(/Simular \+1 dia/i)).not.toBeInTheDocument();
    expect(screen.getByText("0 / 300 XP")).toBeInTheDocument();
    expect(screen.getByText("EM EQUILÍBRIO")).toBeInTheDocument();
    expect(screen.getByText("0 eventos no grimório")).toBeInTheDocument();
  });
});
