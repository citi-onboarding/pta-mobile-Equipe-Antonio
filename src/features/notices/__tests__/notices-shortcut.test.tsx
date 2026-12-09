import { act, renderWithProviders, screen } from "@test/render";
import { setConnection } from "@test/mocks/connection";
import { manualAsync } from "@test/mocks/manual-async";

import { NoticesShortcut } from "../components/notices-shortcut";
import type { NoticesReading } from "../types";

beforeEach(() => setConnection(true));

describe("NoticesShortcut", () => {
  it("uses a plain label after the notice read fails", async () => {
    const { fn: source, call } = manualAsync<NoticesReading>();
    await renderWithProviders(
      <NoticesShortcut source={source} focused onPress={jest.fn()} />,
    );

    await act(async () => call(0).reject(new Error("Request failed")));

    expect(screen.getByRole("button", { name: "Avisos" })).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: /Avisos \(\d+\)/ })).toBeNull();
  });

  it("shows the count of valid notices after a successful read", async () => {
    const source = jest.fn(async () => ({
      notices: [
        {
          kind: "contract_notice" as const,
          title: "Prazo de aviso de contrato",
          detail:
            "Contrato CF-2026-031 de Obras Exemplo: avisar até 20/12/2026.",
          referenceDate: "2026-12-20",
        },
      ],
      rejected: 3,
      isSample: false,
      fetchedAt: new Date(2026, 11, 8, 9, 10),
    }));

    await renderWithProviders(
      <NoticesShortcut source={source} focused onPress={jest.fn()} />,
    );

    expect(
      await screen.findByRole("button", { name: "Avisos (1)" }),
    ).toBeOnTheScreen();
  });

  it("does not read while the manager home is not focused", async () => {
    const source = jest.fn<Promise<NoticesReading>, []>();

    await renderWithProviders(
      <NoticesShortcut source={source} focused={false} onPress={jest.fn()} />,
    );

    expect(screen.getByRole("button", { name: "Avisos" })).toBeOnTheScreen();
    expect(source).not.toHaveBeenCalled();
  });

  it("identifies sample data in visible text and the accessible name", async () => {
    const source = jest.fn(async (): Promise<NoticesReading> => ({
      notices: [
        {
          kind: "contract_notice",
          title: "Prazo de aviso de contrato",
          detail:
            "Contrato CF-2026-031 de Obras Exemplo: avisar até 20/12/2026.",
          referenceDate: "2026-12-20",
        },
      ],
      rejected: 0,
      isSample: true,
      fetchedAt: new Date(2026, 11, 8, 9, 10),
    }));
    await renderWithProviders(
      <NoticesShortcut source={source} focused onPress={jest.fn()} />,
    );

    expect(
      await screen.findByRole("button", {
        name: "Avisos (1), dados de exemplo",
      }),
    ).toBeOnTheScreen();
    expect(screen.getByText("dados de exemplo")).toBeOnTheScreen();
  });

  it("uses a plain label without a count while loading", async () => {
    const { fn: source } = manualAsync<NoticesReading>();
    await renderWithProviders(
      <NoticesShortcut source={source} focused onPress={jest.fn()} />,
    );
    expect(screen.getByRole("button", { name: "Avisos" })).toBeOnTheScreen();
  });

  it("uses a plain label without a count and avoids reading while offline", async () => {
    setConnection(false);
    const source = jest.fn<Promise<NoticesReading>, []>();
    await renderWithProviders(
      <NoticesShortcut source={source} focused onPress={jest.fn()} />,
    );

    expect(screen.getByRole("button", { name: "Avisos" })).toBeOnTheScreen();
    expect(source).not.toHaveBeenCalled();
  });
});
