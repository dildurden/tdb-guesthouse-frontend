import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getGuestHouses, mockNow } from "../api";
import BookingForm from "../components/BookingForm";
import RoomList, { unavailableReason } from "../components/RoomList";
import { useRooms } from "../hooks/useRooms";
import { nextNights } from "../lib/dates";
import { useI18n } from "../i18n/context";
import {
  alertBox,
  emptyBox,
  labelClass,
  selectClass,
  textButton,
} from "../styles";

export default function BookRooms() {
  const { t, formatNight, describeError, localizeHouse } = useI18n();
  const nights = useMemo(() => nextNights(mockNow()), []);
  const [params, setParams] = useSearchParams();
  const [roomTypeId, setRoomTypeId] = useState<string | null>(null);

  const houses = useQuery({
    queryKey: ["guestHouses"],
    queryFn: getGuestHouses,
  });

  // The URL is the source of truth for the selection. Unknown values fall back to defaults.
  const requestedHouse = params.get("house") ?? "";
  const guestHouseId = houses.data?.some((h) => h.id === requestedHouse)
    ? requestedHouse
    : "";
  const requestedDate = params.get("date");
  const date =
    requestedDate && nights.includes(requestedDate) ? requestedDate : nights[0];

  // Make sure the address bar always carries the night, so a copied link is complete.
  // `replace` keeps this correction out of the Back button history.
  useEffect(() => {
    if (requestedDate !== date) {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set("date", date);
          return next;
        },
        { replace: true },
      );
    }
  }, [requestedDate, date, setParams]);

  // A normal (push) navigation, so the browser Back button returns to the previous selection.
  const select = (key: "house" | "date", value: string) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    });

  const rooms = useRooms(guestHouseId, date);
  const selectedRoom = rooms.data?.find((r) => r.id === roomTypeId);
  const bookable = selectedRoom && unavailableReason(selectedRoom) === null;

  return (
    <div className="space-y-6">
      {houses.isError ? (
        <div role="alert" className={alertBox}>
          <p>
            {t.couldNotLoadHouses} {describeError(houses.error)}
          </p>
          <button
            type="button"
            className={`${textButton} mt-2`}
            onClick={() => houses.refetch()}
          >
            {t.tryAgain}
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="guestHouse" className={labelClass}>
              {t.guestHouse}
            </label>
            <select
              id="guestHouse"
              className={selectClass}
              value={guestHouseId}
              disabled={houses.isPending}
              onChange={(e) => select("house", e.target.value)}
            >
              <option value="">
                {houses.isPending ? t.loading : t.chooseHouse}
              </option>
              {houses.data?.map((h) => (
                <option key={h.id} value={h.id}>
                  {localizeHouse(h.id, h.name)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="night" className={labelClass}>
              {t.night}
            </label>
            <select
              id="night"
              className={selectClass}
              value={date}
              onChange={(e) => select("date", e.target.value)}
            >
              {nights.map((n) => (
                <option key={n} value={n}>
                  {formatNight(n)}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {guestHouseId === "" ? (
        <p className={emptyBox}>{t.chooseHouseToSeeRooms}</p>
      ) : (
        <RoomList
          rooms={rooms}
          selectedId={roomTypeId}
          onSelect={setRoomTypeId}
        />
      )}

      {selectedRoom && bookable && (
        <BookingForm key={selectedRoom.id} room={selectedRoom} />
      )}
    </div>
  );
}
