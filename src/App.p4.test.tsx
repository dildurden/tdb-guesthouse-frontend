import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import * as api from "./api";

// Wrap the real cancelBooking in a spy so single calls can be replaced in a test.
vi.mock("./api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("./api")>();
  return { ...actual, cancelBooking: vi.fn(actual.cancelBooking) };
});

const NOW = Date.parse("2026-12-22T10:00:00+05:30");
const AFTER_FIRST_CHECKIN = Date.parse("2026-12-23T13:00:00+05:30");
const PHONE = "9400018972";

beforeEach(async () => {
  api.configureMockApi({
    minDelay: 0,
    maxDelay: 0,
    failureRate: 0,
    now: () => NOW,
  });
  api.resetMockApi();
  // B1: night of 23 Dec (check-in 12:00 IST). B2: night of 25 Dec.
  await api.createBooking({
    roomTypeId: "sannidhanam-2026-12-23-1",
    name: "Anil Kumar",
    phone: PHONE,
    rooms: 1,
    idempotencyKey: "a",
  });
  await api.createBooking({
    roomTypeId: "sannidhanam-2026-12-25-0",
    name: "Anil Kumar",
    phone: PHONE,
    rooms: 1,
    idempotencyKey: "b",
  });
});

async function openBookings() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={["/bookings"]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  await userEvent.type(screen.getByLabelText("Phone number"), PHONE);
  await userEvent.click(screen.getByRole("button", { name: "Show bookings" }));
}

const cancelFlow = async (card: HTMLElement) => {
  await userEvent.click(
    within(card).getByRole("button", { name: "Cancel booking" }),
  );
  await userEvent.click(
    within(card).getByRole("button", { name: "Yes, cancel booking" }),
  );
};

describe("P4 my bookings and cancellation", () => {
  it("lists bookings in IST, and a past check-in has no active cancel action and shows why", async () => {
    api.configureMockApi({ now: () => AFTER_FIRST_CHECKIN });
    await openBookings();

    const past = await screen.findByRole("listitem", { name: "Booking B1" });
    expect(
      within(past).getByText(/Check-in: 23 Dec 2026, 12:00\s?pm/i),
    ).toBeInTheDocument();
    expect(
      within(past).getByRole("button", { name: "Cancel booking" }),
    ).toBeDisabled();
    expect(
      within(past).getByText(/Cannot cancel: the check-in time has passed/),
    ).toBeInTheDocument();
    expect(within(past).getByText("Booked by: Anil Kumar")).toBeInTheDocument();

    const active = screen.getByRole("listitem", { name: "Booking B2" });
    expect(
      within(active).getByRole("button", { name: "Cancel booking" }),
    ).toBeEnabled();
  });

  it("shows the booking as cancelled at once, before the API answers", async () => {
    await openBookings();
    const card = await screen.findByRole("listitem", { name: "Booking B2" });

    api.configureMockApi({ minDelay: 600, maxDelay: 600 });
    await cancelFlow(card);
    const started = performance.now();
    expect(await within(card).findByText("Cancelled")).toBeInTheDocument();
    expect(performance.now() - started).toBeLessThan(300); // well before the 600 ms API call ends

    api.configureMockApi({ minDelay: 0, maxDelay: 0 });
    await waitFor(
      async () => {
        const mine = await api.getBookings(PHONE);
        expect(mine.find((b) => b.id === "B2")?.status).toBe("cancelled");
      },
      { timeout: 3000 },
    );
  });

  it("restores the booking and shows an error when the cancel call fails", async () => {
    await openBookings();
    const card = await screen.findByRole("listitem", { name: "Booking B2" });

    vi.mocked(api.cancelBooking).mockImplementationOnce(
      () =>
        new Promise((_, reject) =>
          setTimeout(
            () =>
              reject(
                new api.ApiError("NETWORK", "Network error. Please try again."),
              ),
            300,
          ),
        ),
    );
    await cancelFlow(card);

    expect(await within(card).findByText("Cancelled")).toBeInTheDocument(); // optimistic
    expect(await screen.findByRole("alert")).toHaveTextContent(
      /Could not cancel booking B2/,
    );
    expect(await within(card).findByText("Confirmed")).toBeInTheDocument(); // rolled back
  });
});
