import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ApiError, createBooking } from "../api";
import type { Booking, RoomType } from "../api";
import { useI18n } from "../i18n/context";
import { newKey } from "../lib/id";
import {
  alertBox,
  errorText,
  inputClass,
  labelClass,
  panel,
  primaryButton,
} from "../styles";
import Spinner from "./Spinner";

interface Props {
  room: RoomType;
}

interface Errors {
  name?: "name";
  phone?: "phone";
  rooms?: "invalid" | "max";
}

/** Returns error codes, not text, so the messages can follow the chosen language. */
export function validate(
  name: string,
  phone: string,
  rooms: string,
  remaining: number,
): Errors {
  const errors: Errors = {};
  if (name.trim().length < 2) errors.name = "name";
  if (!/^[6-9]\d{9}$/.test(phone)) errors.phone = "phone";
  const count = Number(rooms);
  if (rooms.trim() === "" || !Number.isInteger(count) || count < 1)
    errors.rooms = "invalid";
  else if (count > remaining) errors.rooms = "max";
  return errors;
}

export default function BookingForm({ room }: Props) {
  const { t, describeError, localizeHouse, localizeRoomType } = useI18n();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [rooms, setRooms] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [confirmed, setConfirmed] = useState<Booking | null>(null);

  const confirmationRef = useRef<HTMLParagraphElement>(null);
  const inFlight = useRef(false);
  const attempt = useRef<{ signature: string; key: string } | null>(null);

  const mutation = useMutation({
    mutationFn: createBooking,
    onSuccess: (booking) => {
      attempt.current = null;
      setConfirmed(booking);
      setRooms("");
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
    },
    onSettled: () => {
      inFlight.current = false;
    },
  });

  // After a successful booking, move focus to the confirmation so keyboard and screen
  // reader users land on the result instead of being left on a button that did its job.
  useEffect(() => {
    if (confirmed) confirmationRef.current?.focus();
  }, [confirmed]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (inFlight.current) return;
    setConfirmed(null);
    const found = validate(name, phone, rooms, room.remainingRooms);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const payload = {
      roomTypeId: room.id,
      name: name.trim(),
      phone,
      rooms: Number(rooms),
    };
    const signature = JSON.stringify(payload);
    if (attempt.current?.signature !== signature)
      attempt.current = { signature, key: newKey() };

    inFlight.current = true;
    mutation.mutate({ ...payload, idempotencyKey: attempt.current.key });
  };

  const isNetworkError =
    mutation.error instanceof ApiError && mutation.error.code === "NETWORK";
  const nameError = errors.name ? t.errName : null;
  const phoneError = errors.phone ? t.errPhone : null;
  const roomsError = errors.rooms
    ? errors.rooms === "max"
      ? t.errRoomsMax(room.remainingRooms)
      : t.errRoomsInvalid
    : null;

  return (
    <form onSubmit={onSubmit} noValidate className={`${panel} space-y-5`}>
      <h2 className="text-xl font-bold">
        {t.bookRoom(localizeRoomType(room.name))}
      </h2>

      <div>
        <label htmlFor="name" className={labelClass}>
          {t.name}
        </label>
        <input
          id="name"
          className={inputClass}
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
          aria-required="true"
          aria-invalid={nameError ? "true" : "false"}
          aria-describedby={nameError ? "name-error" : undefined}
        />
        {nameError && (
          <p id="name-error" className={errorText}>
            {nameError}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="phone" className={labelClass}>
          {t.phone}
        </label>
        <input
          id="phone"
          type="tel"
          inputMode="numeric"
          className={inputClass}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          autoComplete="tel-national"
          aria-required="true"
          aria-invalid={phoneError ? "true" : "false"}
          aria-describedby={phoneError ? "phone-error" : undefined}
        />
        {phoneError && (
          <p id="phone-error" className={errorText}>
            {phoneError}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="rooms" className={labelClass}>
          {t.roomsCount}
        </label>
        <input
          id="rooms"
          type="number"
          min={1}
          max={room.remainingRooms}
          className={inputClass}
          value={rooms}
          onChange={(e) => setRooms(e.target.value)}
          aria-required="true"
          aria-invalid={roomsError ? "true" : "false"}
          aria-describedby={roomsError ? "rooms-error" : "rooms-hint"}
        />
        <p id="rooms-hint" className="mt-1 text-sm text-ink/75">
          {t.upToAvailable(room.remainingRooms)}
        </p>
        {roomsError && (
          <p id="rooms-error" className={errorText}>
            {roomsError}
          </p>
        )}
      </div>

      {mutation.isError && (
        <div role="alert" className={alertBox}>
          <p>{describeError(mutation.error)}</p>
          <p className="mt-1 text-sm">
            {isNetworkError ? t.retryHint : t.detailsKept}
          </p>
        </div>
      )}
      {confirmed && (
        <p
          ref={confirmationRef}
          tabIndex={-1}
          role="status"
          className="rounded-md border-l-4 border-forest bg-mist p-3 font-bold text-forest"
        >
          {t.confirmed(
            confirmed.id,
            confirmed.rooms,
            localizeRoomType(confirmed.roomTypeName),
            localizeHouse(confirmed.guestHouseId, confirmed.guestHouseName),
          )}
        </p>
      )}

      <button
        type="submit"
        disabled={mutation.isPending}
        className={primaryButton}
      >
        {mutation.isPending && <Spinner className="size-4" />}
        {mutation.isPending ? t.booking : t.bookRooms}
      </button>
    </form>
  );
}
