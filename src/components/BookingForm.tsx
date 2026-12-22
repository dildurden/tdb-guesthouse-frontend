import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ApiError, createBooking } from '../api'
import type { RoomType } from '../api'
import { newKey } from '../lib/id'

interface Props {
  room: RoomType
}

interface Errors {
  name?: string
  phone?: string
  rooms?: string
}

export function validate(name: string, phone: string, rooms: string, remaining: number): Errors {
  const errors: Errors = {}
  if (name.trim().length < 2) errors.name = 'Enter the devotee name (at least 2 characters).'
  if (!/^[6-9]\d{9}$/.test(phone)) errors.phone = 'Enter a valid 10-digit mobile number.'
  const count = Number(rooms)
  if (rooms.trim() === '' || !Number.isInteger(count) || count < 1)
    errors.rooms = 'Enter a whole number of rooms, at least 1.'
  else if (count > remaining)
    errors.rooms = `You can book at most ${remaining} room${remaining === 1 ? '' : 's'}.`
  return errors
}

export default function BookingForm({ room }: Props) {
  const queryClient = useQueryClient()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [rooms, setRooms] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [confirmation, setConfirmation] = useState<string | null>(null)

  // True from the moment a request starts until it settles. A ref changes immediately,
  // unlike state, so a second tap in the same tick is still blocked.
  const inFlight = useRef(false)
  // The idempotency key of the current booking attempt, tied to what is being booked.
  // Retrying the same details reuses the key; changed details get a new one.
  const attempt = useRef<{ signature: string; key: string } | null>(null)

  const mutation = useMutation({
    mutationFn: createBooking,
    onSuccess: (booking) => {
      attempt.current = null // the next booking is a new attempt
      setConfirmation(
        `Booking ${booking.id} confirmed: ${booking.rooms} x ${booking.roomTypeName} at ${booking.guestHouseName}.`,
      )
      setRooms('')
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
    },
    onSettled: () => {
      inFlight.current = false
    },
  })

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (inFlight.current) return
    setConfirmation(null)
    const found = validate(name, phone, rooms, room.remainingRooms)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    const payload = { roomTypeId: room.id, name: name.trim(), phone, rooms: Number(rooms) }
    const signature = JSON.stringify(payload)
    if (attempt.current?.signature !== signature) attempt.current = { signature, key: newKey() }

    inFlight.current = true
    mutation.mutate({ ...payload, idempotencyKey: attempt.current.key })
  }

  const isNetworkError = mutation.error instanceof ApiError && mutation.error.code === 'NETWORK'
  const inputClass = 'w-full rounded border p-2'

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <h2 className="text-lg font-semibold">Book {room.name}</h2>

      <div>
        <label htmlFor="name">Name</label>
        <input id="name" className={inputClass} value={name} onChange={(e) => setName(e.target.value)}
          aria-invalid={errors.name ? 'true' : 'false'} aria-describedby={errors.name ? 'name-error' : undefined} />
        {errors.name && <p id="name-error" className="text-sm text-red-600">{errors.name}</p>}
      </div>

      <div>
        <label htmlFor="phone">Phone number</label>
        <input id="phone" type="tel" inputMode="numeric" className={inputClass} value={phone}
          onChange={(e) => setPhone(e.target.value)}
          aria-invalid={errors.phone ? 'true' : 'false'} aria-describedby={errors.phone ? 'phone-error' : undefined} />
        {errors.phone && <p id="phone-error" className="text-sm text-red-600">{errors.phone}</p>}
      </div>

      <div>
        <label htmlFor="rooms">Number of rooms</label>
        <input id="rooms" type="number" min={1} max={room.remainingRooms} className={inputClass} value={rooms}
          onChange={(e) => setRooms(e.target.value)}
          aria-invalid={errors.rooms ? 'true' : 'false'}
          aria-describedby={errors.rooms ? 'rooms-error' : 'rooms-hint'} />
        <p id="rooms-hint" className="text-sm text-gray-600">Up to {room.remainingRooms} available</p>
        {errors.rooms && <p id="rooms-error" className="text-sm text-red-600">{errors.rooms}</p>}
      </div>

      {mutation.isError && (
        <div role="alert" className="text-red-600">
          <p>{mutation.error.message}</p>
          <p className="text-sm">
            {isNetworkError
              ? 'Your details are still filled in. Press Book rooms to try again. A retry will not book twice.'
              : 'Your details are still filled in.'}
          </p>
        </div>
      )}
      {confirmation && <p role="status" className="text-green-700">{confirmation}</p>}

      <button type="submit" disabled={mutation.isPending}
        className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50">
        {mutation.isPending ? 'Booking...' : 'Book rooms'}
      </button>
    </form>
  )
}
