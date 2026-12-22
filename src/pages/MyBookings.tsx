import { useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cancelBooking, getBookings, mockNow } from "../api";
import type { Booking } from "../api";
import { formatCheckIn, formatNight } from "../lib/format";

export default function MyBookings() {
  const queryClient = useQueryClient();
  const [phoneInput, setPhoneInput] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const queryKey = ["bookings", phone];
  const bookings = useQuery({
    queryKey,
    queryFn: () => getBookings(phone),
    enabled: phone !== "",
  });

  const cancel = useMutation({
    mutationFn: cancelBooking,
    // Optimistic: show the booking as cancelled at once, remembering what it was.
    onMutate: async (id: string) => {
      setCancelError(null);
      await queryClient.cancelQueries({ queryKey });
      const previousStatus = queryClient
        .getQueryData<Booking[]>(queryKey)
        ?.find((b) => b.id === id)?.status;
      queryClient.setQueryData<Booking[]>(queryKey, (old) =>
        old?.map((b) => (b.id === id ? { ...b, status: "cancelled" } : b)),
      );
      return { previousStatus };
    },
    // Roll back only this booking, so other bookings changed meanwhile are untouched.
    onError: (error, id, context) => {
      queryClient.setQueryData<Booking[]>(queryKey, (old) =>
        old?.map((b) =>
          b.id === id && context?.previousStatus
            ? { ...b, status: context.previousStatus }
            : b,
        ),
      );
      setCancelError(`Could not cancel booking ${id}. ${error.message}`);
    },
    // Either way, trust the server afterwards.
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
    },
  });

  const onLookup = (e: FormEvent) => {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(phoneInput)) {
      setPhoneError("Enter a valid 10-digit mobile number.");
      return;
    }
    setPhoneError(null);
    setConfirmingId(null);
    setCancelError(null);
    setPhone(phoneInput);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={onLookup} noValidate className="space-y-2">
        <label htmlFor="lookupPhone">Phone number</label>
        <div className="flex gap-2">
          <input
            id="lookupPhone"
            type="tel"
            inputMode="numeric"
            className="w-full rounded border p-2"
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value)}
            aria-invalid={phoneError ? "true" : "false"}
            aria-describedby={phoneError ? "lookupPhone-error" : undefined}
          />
          <button
            type="submit"
            className="rounded bg-blue-600 px-4 py-2 text-white"
          >
            Show bookings
          </button>
        </div>
        {phoneError && (
          <p id="lookupPhone-error" className="text-sm text-red-600">
            {phoneError}
          </p>
        )}
      </form>

      {cancelError && (
        <p
          role="alert"
          className="rounded border border-red-300 bg-red-50 p-3 text-red-700"
        >
          {cancelError}
        </p>
      )}

      {phone === "" ? (
        <p>Enter your phone number to see your bookings.</p>
      ) : bookings.isPending ? (
        <p role="status">Loading bookings...</p>
      ) : !bookings.data ? (
        <div role="alert">
          <p>Could not load bookings. {bookings.error?.message}</p>
          <button
            type="button"
            className="underline"
            onClick={() => bookings.refetch()}
          >
            Try again
          </button>
        </div>
      ) : bookings.data.length === 0 ? (
        <p>No bookings found for this number.</p>
      ) : (
        <ul className="space-y-3">
          {bookings.data.map((b) => {
            const passed = Date.parse(b.checkInTime) <= mockNow();
            const canCancel = b.status === "confirmed" && !passed;
            return (
              <li
                key={b.id}
                aria-label={`Booking ${b.id}`}
                className="space-y-1 rounded border p-4"
              >
                <p className="font-medium">
                  {b.guestHouseName}, {b.roomTypeName}
                </p>
                <p>Booked by: {b.name}</p>
                <p>Night: {formatNight(b.date)}</p>
                <p>Check-in: {formatCheckIn(b.checkInTime)}</p>
                <p>Rooms: {b.rooms}</p>
                <p>{b.status === "confirmed" ? "Confirmed" : "Cancelled"}</p>

                {b.status === "confirmed" &&
                  !passed &&
                  confirmingId !== b.id && (
                    <button
                      type="button"
                      className="underline"
                      onClick={() => setConfirmingId(b.id)}
                    >
                      Cancel booking
                    </button>
                  )}

                {b.status === "confirmed" && passed && (
                  <>
                    <button
                      type="button"
                      disabled
                      aria-describedby={`why-${b.id}`}
                      className="text-gray-500 underline"
                    >
                      Cancel booking
                    </button>
                    <p id={`why-${b.id}`} className="text-sm">
                      Cannot cancel: the check-in time has passed.
                    </p>
                  </>
                )}

                {canCancel && confirmingId === b.id && (
                  <div
                    role="group"
                    aria-label="Confirm cancellation"
                    className="space-y-2"
                  >
                    <p>
                      Cancel booking {b.id}? Its {b.rooms} room
                      {b.rooms === 1 ? "" : "s"} will be released.
                    </p>
                    <button
                      type="button"
                      className="rounded bg-red-600 px-3 py-1 text-white"
                      onClick={() => {
                        setConfirmingId(null);
                        cancel.mutate(b.id);
                      }}
                    >
                      Yes, cancel booking
                    </button>{" "}
                    <button
                      type="button"
                      className="underline"
                      onClick={() => setConfirmingId(null)}
                    >
                      No, keep it
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
