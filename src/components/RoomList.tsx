import type { UseQueryResult } from '@tanstack/react-query'
import { mockNow } from '../api'
import type { RoomType } from '../api'
import { useI18n } from '../i18n/context'

interface Props {
  rooms: UseQueryResult<RoomType[], Error>
  selectedId: string | null
  onSelect: (id: string) => void
}

export type Unavailable = 'passed' | 'full'

export const unavailableReason = (room: RoomType): Unavailable | null => {
  if (Date.parse(room.checkInTime) <= mockNow()) return 'passed'
  if (room.remainingRooms === 0) return 'full'
  return null
}

export default function RoomList({ rooms, selectedId, onSelect }: Props) {
  const { t, formatCheckIn, describeError, localizeRoomType } = useI18n()

  if (rooms.isPending) return <p role="status">{t.loadingRooms}</p>

  if (rooms.isError)
    return (
      <div role="alert" className="rounded border border-red-300 bg-red-50 p-3">
        <p>
          {t.couldNotLoadRooms} {describeError(rooms.error)}
        </p>
        <button type="button" onClick={() => rooms.refetch()} className="mt-2 underline">
          {t.tryAgain}
        </button>
      </div>
    )

  if (rooms.data.length === 0) return <p>{t.noRoomTypes}</p>

  return (
    <fieldset className="space-y-2">
      <legend className="mb-1 font-medium">{t.roomType}</legend>
      {rooms.data.map((room) => {
        const reason = unavailableReason(room)
        return (
          <label
            key={room.id}
            className={`flex items-start gap-3 rounded border p-3 ${reason ? 'bg-gray-100 text-gray-500' : ''}`}
          >
            <input
              type="radio"
              name="roomType"
              value={room.id}
              checked={selectedId === room.id}
              disabled={reason !== null}
              onChange={() => onSelect(room.id)}
              className="mt-1"
            />
            <span>
              <span className="block font-medium">{localizeRoomType(room.name)}</span>
              <span className="block text-sm">
                {t.checkIn} {formatCheckIn(room.checkInTime)}
              </span>
              <span className="block text-sm">{t.roomsRemaining(room.remainingRooms, room.totalRooms)}</span>
              {reason && (
                <span className="block text-sm font-medium">
                  {reason === 'passed' ? t.checkInPassed : t.fullyBooked}
                </span>
              )}
            </span>
          </label>
        )
      })}
    </fieldset>
  )
}
