import type { UseQueryResult } from '@tanstack/react-query'
import { mockNow } from '../api'
import type { RoomType } from '../api'
import { formatCheckIn } from '../lib/format'

interface Props {
  rooms: UseQueryResult<RoomType[], Error>
  selectedId: string | null
  onSelect: (id: string) => void
}

export const unavailableReason = (room: RoomType): string | null => {
  if (Date.parse(room.checkInTime) <= mockNow()) return 'Check-in time has passed'
  if (room.remainingRooms === 0) return 'Fully booked'
  return null
}

export default function RoomList({ rooms, selectedId, onSelect }: Props) {
  if (rooms.isPending) return <p role="status">Loading rooms...</p>

  if (rooms.isError)
    return (
      <div role="alert" className="rounded border border-red-300 bg-red-50 p-3">
        <p>Could not load rooms. {rooms.error.message}</p>
        <button type="button" onClick={() => rooms.refetch()} className="mt-2 underline">
          Try again
        </button>
      </div>
    )

  if (rooms.data.length === 0) return <p>No room types are available for this night.</p>

  return (
    <fieldset className="space-y-2">
      <legend className="mb-1 font-medium">Room type</legend>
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
              <span className="block font-medium">{room.name}</span>
              <span className="block text-sm">Check-in: {formatCheckIn(room.checkInTime)}</span>
              <span className="block text-sm">
                {room.remainingRooms} of {room.totalRooms} rooms remaining
              </span>
              {reason && <span className="block text-sm font-medium">{reason}</span>}
            </span>
          </label>
        )
      })}
    </fieldset>
  )
}
