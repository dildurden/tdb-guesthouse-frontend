export interface GuestHouse {
  id: string
  name: string
}

export interface RoomType {
  id: string
  guestHouseId: string
  name: string
  /** Night, as YYYY-MM-DD in IST */
  date: string
  /** ISO string with +05:30 offset */
  checkInTime: string
  totalRooms: number
  remainingRooms: number
}

export interface BookingRequest {
  roomTypeId: string
  name: string
  phone: string
  rooms: number
  /** Same key => same booking. Generate once per booking attempt and reuse on retry. */
  idempotencyKey: string
}

export type BookingStatus = 'confirmed' | 'cancelled'

export interface Booking {
  id: string
  roomTypeId: string
  guestHouseId: string
  guestHouseName: string
  roomTypeName: string
  date: string
  checkInTime: string
  name: string
  phone: string
  rooms: number
  status: BookingStatus
  idempotencyKey: string
}

export type ApiErrorCode = 'NETWORK' | 'NOT_FOUND' | 'INVALID' | 'NOT_ENOUGH_ROOMS' | 'CHECKIN_PASSED'
