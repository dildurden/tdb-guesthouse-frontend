import { beforeEach, describe, expect, it } from 'vitest'
import {
  ApiError,
  cancelBooking,
  configureMockApi,
  createBooking,
  getBookings,
  getRooms,
  resetMockApi,
} from './index'

const NOW = Date.parse('2026-12-22T10:00:00+05:30')

beforeEach(() => {
  configureMockApi({ minDelay: 0, maxDelay: 0, failureRate: 0, now: () => NOW })
  resetMockApi()
})

async function bookableRoom() {
  const rooms = await getRooms('sannidhanam', '2026-12-24')
  const room = rooms.find((r) => r.remainingRooms >= 2)!
  return room
}

const request = (roomTypeId: string, rooms: number, key: string) => ({
  roomTypeId,
  name: 'Anil Kumar',
  phone: '9400018972',
  rooms,
  idempotencyKey: key,
})

describe('mock API', () => {
  it('books rooms and reduces remaining', async () => {
    const room = await bookableRoom()
    await createBooking(request(room.id, 2, 'k1'))
    const after = (await getRooms('sannidhanam', '2026-12-24')).find((r) => r.id === room.id)!
    expect(after.remainingRooms).toBe(room.remainingRooms - 2)
  })

  it('returns the same booking for the same idempotency key', async () => {
    const room = await bookableRoom()
    const first = await createBooking(request(room.id, 2, 'same-key'))
    const second = await createBooking(request(room.id, 2, 'same-key'))
    expect(second.id).toBe(first.id)
    expect(await getBookings('9400018972')).toHaveLength(1)
  })

  it('rejects more rooms than remain', async () => {
    const room = await bookableRoom()
    await expect(createBooking(request(room.id, room.remainingRooms + 1, 'k2'))).rejects.toMatchObject({
      code: 'NOT_ENOUGH_ROOMS',
    })
  })

  it('cancel releases rooms, and is rejected once check-in has passed', async () => {
    const room = await bookableRoom()
    const booking = await createBooking(request(room.id, 2, 'k3'))
    await cancelBooking(booking.id)
    const after = (await getRooms('sannidhanam', '2026-12-24')).find((r) => r.id === room.id)!
    expect(after.remainingRooms).toBe(room.remainingRooms)

    configureMockApi({ now: () => Date.parse('2026-12-30T10:00:00+05:30') })
    const other = await createBooking(request(room.id, 1, 'k4')).catch((e) => e)
    expect(other).toBeInstanceOf(ApiError)
    expect(other.code).toBe('CHECKIN_PASSED')
  })
})
