import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getGuestHouses, mockNow } from './api'
import BookingForm from './components/BookingForm'
import RoomList, { unavailableReason } from './components/RoomList'
import { useRooms } from './hooks/useRooms'
import { nextNights } from './lib/dates'
import { formatNight } from './lib/format'

export default function App() {
  const nights = useMemo(() => nextNights(mockNow()), [])
  const [guestHouseId, setGuestHouseId] = useState('')
  const [date, setDate] = useState(nights[0])
  const [roomTypeId, setRoomTypeId] = useState<string | null>(null)

  const houses = useQuery({ queryKey: ['guestHouses'], queryFn: getGuestHouses })
  const rooms = useRooms(guestHouseId, date)

  const selectedRoom = rooms.data?.find((r) => r.id === roomTypeId)
  const bookable = selectedRoom && unavailableReason(selectedRoom) === null

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-4">
      <h1 className="text-xl font-semibold">Guest house booking</h1>

      {houses.isError ? (
        <div role="alert">
          <p>Could not load guest houses. {houses.error.message}</p>
          <button type="button" className="underline" onClick={() => houses.refetch()}>
            Try again
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="guestHouse">Guest house</label>
            <select
              id="guestHouse"
              className="w-full rounded border p-2"
              value={guestHouseId}
              disabled={houses.isPending}
              onChange={(e) => {
                setGuestHouseId(e.target.value)
                setRoomTypeId(null)
              }}
            >
              <option value="">{houses.isPending ? 'Loading...' : 'Choose a guest house'}</option>
              {houses.data?.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="night">Night</label>
            <select
              id="night"
              className="w-full rounded border p-2"
              value={date}
              onChange={(e) => {
                setDate(e.target.value)
                setRoomTypeId(null)
              }}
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

      {guestHouseId === '' ? (
        <p>Choose a guest house to see its rooms.</p>
      ) : (
        <RoomList rooms={rooms} selectedId={roomTypeId} onSelect={setRoomTypeId} />
      )}

      {selectedRoom && bookable && <BookingForm key={selectedRoom.id} room={selectedRoom} />}
    </div>
  )
}
