import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase", () => ({ supabase: null }));
vi.mock("@tanstack/react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-router")>();
  return {
    ...actual,
    useNavigate: () => vi.fn(),
    Link: ({ to, children, ...props }: { to: string; children: ReactNode }) => (
      <a href={to} {...props}>
        {children}
      </a>
    ),
  };
});

import { QuestProvider } from "@/components/quest/provider";
import { Route as IndexRoute } from "@/routes/index";
import { Route as TamagotchiRoute } from "@/routes/tamagotchi";
import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  it("matches a page for / instead of falling back to not found", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

    const matches = router.matchRoutes("/");

    expect(matches.at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("renders the tavern without the debug button, with Caminhada 20m, and starts at 0 XP", () => {
    const IndexComponent = IndexRoute.options.component!;
    render(
      <QuestProvider>
        <IndexComponent />
      </QuestProvider>,
    );

    expect(screen.queryByText(/Simular \+1 dia/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Pular Corda/i)).not.toBeInTheDocument();
    expect(screen.getByText("Caminhada")).toBeInTheDocument();
    expect(screen.getByText("20 minutos")).toBeInTheDocument();
    expect(screen.getByText("0 / 300 XP")).toBeInTheDocument();
    expect(screen.getByText("EM EQUILÍBRIO")).toBeInTheDocument();
    expect(screen.getByText("0 eventos no grimório")).toBeInTheDocument();
  });

  it("renders Tamagotchi mode with Caminhada 20m and link to Ficha Detalhada", () => {
    const TamagotchiComponent = TamagotchiRoute.options.component!;
    render(
      <QuestProvider>
        <TamagotchiComponent />
      </QuestProvider>,
    );

    expect(screen.queryByText(/Corda 15m/i)).not.toBeInTheDocument();
    expect(screen.getByText("Caminhada 20m")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ficha Detalhada/i })).toHaveAttribute("href", "/");
  });
});
