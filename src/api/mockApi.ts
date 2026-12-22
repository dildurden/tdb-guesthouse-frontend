import type {
  ApiErrorCode,
  Booking,
  BookingRequest,
  GuestHouse,
  RoomType,
} from './types'

export class ApiError extends Error {
  code: ApiErrorCode
  constructor(code: ApiErrorCode, message: string) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}

interface MockApiConfig {
  minDelay: number
  maxDelay: number
  /** 0 to 1. Chance that a call fails. */
  failureRate: number
  /**
   * 0 to 1. For createBooking only: of the calls that fail, the share where the
   * server DID create the booking but the response was lost. A retry without an
   * idempotency key would double-book.
   */
  lostResponseRatio: number
  now: () => number
  random: () => number
}

const defaults: MockApiConfig = {
  minDelay: 200,
  maxDelay: 1500,
  failureRate: 0.2,
  lostResponseRatio: 0.5,
  now: () => Date.now(),
  random: () => Math.random(),
}

let config: MockApiConfig = { ...defaults }

export function configureMockApi(partial: Partial<MockApiConfig>) {
  config = { ...config, ...partial }
}

// ---------- in-memory data ----------

const guestHouses: GuestHouse[] = [
  { id: 'sannidhanam', name: 'Sannidhanam Guest House' },
  { id: 'pamba', name: 'Pamba Guest House' },
  { id: 'nilackal', name: 'Nilackal Guest House' },
]

let roomTypes: RoomType[] = []
let bookings: Booking[] = []
let keyToBookingId = new Map<string, string>()
let seq = 0

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000

function istDate(offsetDays: number): string {
  return new Date(config.now() + IST_OFFSET_MS + offsetDays * DAY_MS).toISOString().slice(0, 10)
}

function seed() {
  const types = [
    { name: 'Standard Non-AC', total: 10 },
    { name: 'Deluxe AC', total: 8 },
    { name: 'Family Suite', total: 4 },
  ]
  const result: RoomType[] = []
  guestHouses.forEach((house, h) => {
    for (let n = 0; n < 7; n++) {
      const date = istDate(n)
      types.forEach((type, t) => {
        let checkIn = '12:00'
        // Night 0 check-ins are early so they have usually already passed.
        if (n === 0) checkIn = h === 1 ? '00:00' : '06:00'
        let remaining: number
        if ((n + t + h) % 5 === 0) remaining = 0 // fully booked
        else remaining = Math.max(1, type.total - ((n * 3 + t * 2 + h) % type.total))
        if (h === 0 && n === 1 && t === 0) remaining = 8 // 10 total, 8 left
        result.push({
          id: `${house.id}-${date}-${t}`,
          guestHouseId: house.id,
          name: type.name,
          date,
          checkInTime: `${date}T${checkIn}:00+05:30`,
          totalRooms: type.total,
          remainingRooms: remaining,
        })
      })
    }
  })
  roomTypes = result
}

/** Clears bookings and re-seeds using config.now(). Call after configureMockApi in tests. */
export function resetMockApi() {
  bookings = []
  keyToBookingId = new Map()
  seq = 0
  seed()
}

seed()

// ---------- helpers ----------

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

async function delay() {
  const { minDelay, maxDelay, random } = config
  await sleep(minDelay + random() * (maxDelay - minDelay))
}

const shouldFail = () => config.random() < config.failureRate
const networkError = (msg = 'Network error. Please try again.') => new ApiError('NETWORK', msg)
const clone = <T>(value: T): T => structuredClone(value)
const hasPassed = (checkInTime: string) => Date.parse(checkInTime) <= config.now()

// ---------- public API ----------

export async function getGuestHouses(): Promise<GuestHouse[]> {
  await delay()
  if (shouldFail()) throw networkError()
  return clone(guestHouses)
}

export async function getRooms(guestHouseId: string, date: string): Promise<RoomType[]> {
  await delay()
  if (shouldFail()) throw networkError()
  return clone(roomTypes.filter((r) => r.guestHouseId === guestHouseId && r.date === date))
}

function createBookingOnServer(request: BookingRequest): Booking {
  // Idempotent replay: same key returns the booking already created.
  const existingId = keyToBookingId.get(request.idempotencyKey)
  if (existingId) return bookings.find((b) => b.id === existingId)!

  const roomType = roomTypes.find((r) => r.id === request.roomTypeId)
  if (!roomType) throw new ApiError('NOT_FOUND', 'Room type not found.')
  if (!Number.isInteger(request.rooms) || request.rooms < 1)
    throw new ApiError('INVALID', 'Number of rooms must be at least 1.')
  if (hasPassed(roomType.checkInTime))
    throw new ApiError('CHECKIN_PASSED', 'Check-in time for this night has passed.')
  if (request.rooms > roomType.remainingRooms)
    throw new ApiError('NOT_ENOUGH_ROOMS', `Only ${roomType.remainingRooms} rooms remain.`)

  roomType.remainingRooms -= request.rooms
  const house = guestHouses.find((g) => g.id === roomType.guestHouseId)!
  const booking: Booking = {
    id: `B${++seq}`,
    roomTypeId: roomType.id,
    guestHouseId: house.id,
    guestHouseName: house.name,
    roomTypeName: roomType.name,
    date: roomType.date,
    checkInTime: roomType.checkInTime,
    name: request.name,
    phone: request.phone,
    rooms: request.rooms,
    status: 'confirmed',
    idempotencyKey: request.idempotencyKey,
  }
  bookings.push(booking)
  keyToBookingId.set(request.idempotencyKey, booking.id)
  return booking
}

export async function createBooking(request: BookingRequest): Promise<Booking> {
  await delay()
  const fails = shouldFail()
  const responseLost = fails && config.random() < config.lostResponseRatio
  if (fails && !responseLost) throw networkError() // never reached the server
  const booking = createBookingOnServer(request)
  if (responseLost) throw networkError('Network error. Your booking may have gone through.')
  return clone(booking)
}

export async function getBookings(phone: string): Promise<Booking[]> {
  await delay()
  if (shouldFail()) throw networkError()
  return clone(bookings.filter((b) => b.phone === phone).sort((a, b) => a.date.localeCompare(b.date)))
}

export async function cancelBooking(bookingId: string): Promise<Booking> {
  await delay()
  if (shouldFail()) throw networkError()
  const booking = bookings.find((b) => b.id === bookingId)
  if (!booking) throw new ApiError('NOT_FOUND', 'Booking not found.')
  if (booking.status === 'cancelled') return clone(booking)
  if (hasPassed(booking.checkInTime))
    throw new ApiError('CHECKIN_PASSED', 'Check-in time has passed, so this booking cannot be cancelled.')
  booking.status = 'cancelled'
  const roomType = roomTypes.find((r) => r.id === booking.roomTypeId)!
  roomType.remainingRooms += booking.rooms
  return clone(booking)
}

/** Current time according to the mock API clock (so the UI and the mock agree). */
export const mockNow = () => config.now()
