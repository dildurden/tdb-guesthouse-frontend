import type { UseQueryResult } from "@tanstack/react-query";
import { mockNow } from "../api";
import type { RoomType } from "../api";
import { useI18n } from "../i18n/context";
import { alertBox, emptyBox, pill, textButton } from "../styles";
import Loading from "./Loading";

interface Props {
  rooms: UseQueryResult<RoomType[], Error>;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export type Unavailable = "passed" | "full";

export const unavailableReason = (room: RoomType): Unavailable | null => {
  if (Date.parse(room.checkInTime) <= mockNow()) return "passed";
  if (room.remainingRooms === 0) return "full";
  return null;
};

export default function RoomList({ rooms, selectedId, onSelect }: Props) {
  const { t, formatCheckIn, describeError, localizeRoomType } = useI18n();

  if (rooms.isPending) return <Loading>{t.loadingRooms}</Loading>;

  if (rooms.isError)
    return (
      <div role="alert" className={alertBox}>
        <p>
          {t.couldNotLoadRooms} {describeError(rooms.error)}
        </p>
        <button
          type="button"
          onClick={() => rooms.refetch()}
          className={`${textButton} mt-2`}
        >
          {t.tryAgain}
        </button>
      </div>
    );

  if (rooms.data.length === 0)
    return <p className={emptyBox}>{t.noRoomTypes}</p>;

  return (
    <fieldset className="space-y-3">
      <legend className="mb-2 text-lg font-bold">{t.roomType}</legend>
      {rooms.data.map((room) => {
        const reason = unavailableReason(room);
        return (
          <label
            key={room.id}
            className="flex cursor-pointer items-start gap-3 rounded-lg border border-line bg-white p-4 transition-colors hover:border-forest has-[:checked]:border-forest has-[:checked]:bg-mist has-[:checked]:ring-1 has-[:checked]:ring-forest has-[:disabled]:cursor-not-allowed has-[:disabled]:bg-paper has-[:disabled]:text-ink/60 has-[:disabled]:hover:border-line"
          >
            <input
              type="radio"
              name="roomType"
              value={room.id}
              checked={selectedId === room.id}
              disabled={reason !== null}
              onChange={() => onSelect(room.id)}
              className="mt-1.5 size-4 accent-forest"
            />
            <span>
              <span className="block text-base font-bold">
                {localizeRoomType(room.name)}
              </span>
              <span className="block text-sm text-ink/80">
                {t.checkIn} {formatCheckIn(room.checkInTime)}
              </span>
              <span
                className={`mt-1 ${pill} ${reason ? "bg-line/50 text-ink/70" : "border border-forest/30 bg-white text-forest"}`}
              >
                {t.roomsRemaining(room.remainingRooms, room.totalRooms)}
              </span>
              {reason && (
                <span className="mt-1 block text-sm font-bold text-ink">
                  {reason === "passed" ? t.checkInPassed : t.fullyBooked}
                </span>
              )}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}
