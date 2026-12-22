import { useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cancelBooking, getBookings, mockNow } from "../api";
import type { Booking } from "../api";
import { useI18n } from "../i18n/context";
import Loading from "../components/Loading";
import {
  alertBox,
  dangerButton,
  dangerOutlineButton,
  emptyBox,
  errorText,
  inputClass,
  labelClass,
  panel,
  pill,
  primaryButton,
  secondaryButton,
  textButton,
} from "../styles";

export default function MyBookings() {
  const {
    t,
    formatCheckIn,
    formatNight,
    describeError,
    localizeHouse,
    localizeRoomType,
  } = useI18n();
  const queryClient = useQueryClient();
  const [phoneInput, setPhoneInput] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneInvalid, setPhoneInvalid] = useState(false);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState<{
    id: string;
    error: Error;
  } | null>(null);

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
      setCancelError({ id, error });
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
      setPhoneInvalid(true);
      return;
    }
    setPhoneInvalid(false);
    setConfirmingId(null);
    setCancelError(null);
    setPhone(phoneInput);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={onLookup} noValidate className={`${panel} space-y-2`}>
        <label htmlFor="lookupPhone" className={labelClass}>
          {t.phone}
        </label>
        <div className="flex flex-wrap gap-3">
          <input
            id="lookupPhone"
            type="tel"
            inputMode="numeric"
            className={`${inputClass} min-w-0 flex-1`}
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value)}
            aria-required="true"
            autoComplete="tel-national"
            aria-invalid={phoneInvalid ? "true" : "false"}
            aria-describedby={phoneInvalid ? "lookupPhone-error" : undefined}
          />
          <button type="submit" className={primaryButton}>
            {t.showBookings}
          </button>
        </div>
        {phoneInvalid && (
          <p id="lookupPhone-error" className={errorText}>
            {t.errPhone}
          </p>
        )}
      </form>

      {cancelError && (
        <p role="alert" className={alertBox}>
          {t.couldNotCancel(cancelError.id)} {describeError(cancelError.error)}
        </p>
      )}

      {phone === "" ? (
        <p className={emptyBox}>{t.enterPhone}</p>
      ) : bookings.isPending ? (
        <Loading>{t.loadingBookings}</Loading>
      ) : !bookings.data ? (
        <div role="alert" className={alertBox}>
          <p>
            {t.couldNotLoadBookings}{" "}
            {bookings.error ? describeError(bookings.error) : ""}
          </p>
          <button
            type="button"
            className={`${textButton} mt-2`}
            onClick={() => bookings.refetch()}
          >
            {t.tryAgain}
          </button>
        </div>
      ) : bookings.data.length === 0 ? (
        <p className={emptyBox}>{t.noBookings}</p>
      ) : (
        <ul className="space-y-4">
          {bookings.data.map((b) => {
            const passed = Date.parse(b.checkInTime) <= mockNow();
            const canCancel = b.status === "confirmed" && !passed;
            return (
              <li
                key={b.id}
                aria-label={`Booking ${b.id}`}
                className={`rounded-lg border border-l-8 border-line bg-white p-4 sm:p-5 ${
                  b.status === "confirmed" ? "border-l-forest" : "border-l-line"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="text-lg font-bold">
                    {localizeHouse(b.guestHouseId, b.guestHouseName)},{" "}
                    {localizeRoomType(b.roomTypeName)}
                  </p>
                  <span
                    className={`${pill} ${
                      b.status === "confirmed"
                        ? "bg-mist text-forest"
                        : "bg-line/50 text-ink/70"
                    }`}
                  >
                    {b.status === "confirmed"
                      ? t.statusConfirmed
                      : t.statusCancelled}
                  </span>
                </div>

                <div className="mt-2 space-y-0.5 text-ink/80">
                  <p>
                    {t.bookedBy} {b.name}
                  </p>
                  <p>
                    {t.nightLabel} {formatNight(b.date)}
                  </p>
                  <p>
                    {t.checkIn} {formatCheckIn(b.checkInTime)}
                  </p>
                  <p>
                    {t.roomsLabel} {b.rooms}
                  </p>
                </div>

                {b.status === "confirmed" &&
                  !passed &&
                  confirmingId !== b.id && (
                    <button
                      type="button"
                      className={`${dangerOutlineButton} mt-4`}
                      onClick={() => setConfirmingId(b.id)}
                    >
                      {t.cancelBooking}
                    </button>
                  )}

                {b.status === "confirmed" && passed && (
                  <div className="mt-4 space-y-1">
                    <button
                      type="button"
                      disabled
                      aria-describedby={`why-${b.id}`}
                      className={dangerOutlineButton}
                    >
                      {t.cancelBooking}
                    </button>
                    <p id={`why-${b.id}`} className="text-sm text-ink/80">
                      {t.cannotCancel}
                    </p>
                  </div>
                )}

                {canCancel && confirmingId === b.id && (
                  <div
                    role="group"
                    aria-label={t.confirmCancellation}
                    className="mt-4 space-y-3 rounded-md bg-lamp-tint p-3"
                  >
                    <p className="font-bold">{t.cancelPrompt(b.id, b.rooms)}</p>
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        className={dangerButton}
                        onClick={() => {
                          setConfirmingId(null);
                          cancel.mutate(b.id);
                        }}
                      >
                        {t.yesCancel}
                      </button>
                      <button
                        type="button"
                        className={secondaryButton}
                        onClick={() => setConfirmingId(null)}
                      >
                        {t.noKeep}
                      </button>
                    </div>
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
