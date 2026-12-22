import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { cancelBooking, getBookings, mockNow } from '../api'
import type { Booking } from '../api'
import { useI18n } from '../i18n/context'

export default function MyBookings() {
  const { t, formatCheckIn, formatNight, describeError, localizeHouse, localizeRoomType } = useI18n()
  const queryClient = useQueryClient()
  const [phoneInput, setPhoneInput] = useState('')
  const [phone, setPhone] = useState('')
  const [phoneInvalid, setPhoneInvalid] = useState(false)
  const [confirmingId, setConfirmingId] = useState<string | null>(null)
  const [cancelError, setCancelError] = useState<{ id: string; error: Error } | null>(null)

  const queryKey = ['bookings', phone]
  const bookings = useQuery({
    queryKey,
    queryFn: () => getBookings(phone),
    enabled: phone !== '',
  })

  const cancel = useMutation({
    mutationFn: cancelBooking,
    // Optimistic: show the booking as cancelled at once, remembering what it was.
    onMutate: async (id: string) => {
      setCancelError(null)
      await queryClient.cancelQueries({ queryKey })
      const previousStatus = queryClient
        .getQueryData<Booking[]>(queryKey)
        ?.find((b) => b.id === id)?.status
      queryClient.setQueryData<Booking[]>(queryKey, (old) =>
        old?.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b)),
      )
      return { previousStatus }
    },
    // Roll back only this booking, so other bookings changed meanwhile are untouched.
    onError: (error, id, context) => {
      queryClient.setQueryData<Booking[]>(queryKey, (old) =>
        old?.map((b) =>
          b.id === id && context?.previousStatus ? { ...b, status: context.previousStatus } : b,
        ),
      )
      setCancelError({ id, error })
    },
    // Either way, trust the server afterwards.
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey })
      queryClient.invalidateQueries({ queryKey: ['rooms'] })
    },
  })

  const onLookup = (e: FormEvent) => {
    e.preventDefault()
    if (!/^[6-9]\d{9}$/.test(phoneInput)) {
      setPhoneInvalid(true)
      return
    }
    setPhoneInvalid(false)
    setConfirmingId(null)
    setCancelError(null)
    setPhone(phoneInput)
  }

  return (
    <div className="space-y-6">
      <form onSubmit={onLookup} noValidate className="space-y-2">
        <label htmlFor="lookupPhone">{t.phone}</label>
        <div className="flex gap-2">
          <input
            id="lookupPhone"
            type="tel"
            inputMode="numeric"
            className="w-full rounded border p-2"
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value)}
            aria-required="true"
            autoComplete="tel-national"
            aria-invalid={phoneInvalid ? 'true' : 'false'}
            aria-describedby={phoneInvalid ? 'lookupPhone-error' : undefined}
          />
          <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-white">
            {t.showBookings}
          </button>
        </div>
        {phoneInvalid && (
          <p id="lookupPhone-error" className="text-sm text-red-600">
            {t.errPhone}
          </p>
        )}
      </form>

      {cancelError && (
        <p role="alert" className="rounded border border-red-300 bg-red-50 p-3 text-red-700">
          {t.couldNotCancel(cancelError.id)} {describeError(cancelError.error)}
        </p>
      )}

      {phone === '' ? (
        <p>{t.enterPhone}</p>
      ) : bookings.isPending ? (
        <p role="status">{t.loadingBookings}</p>
      ) : !bookings.data ? (
        <div role="alert">
          <p>
            {t.couldNotLoadBookings} {bookings.error ? describeError(bookings.error) : ''}
          </p>
          <button type="button" className="underline" onClick={() => bookings.refetch()}>
            {t.tryAgain}
          </button>
        </div>
      ) : bookings.data.length === 0 ? (
        <p>{t.noBookings}</p>
      ) : (
        <ul className="space-y-3">
          {bookings.data.map((b) => {
            const passed = Date.parse(b.checkInTime) <= mockNow()
            const canCancel = b.status === 'confirmed' && !passed
            return (
              <li key={b.id} aria-label={`Booking ${b.id}`} className="space-y-1 rounded border p-4">
                <p className="font-medium">
                  {localizeHouse(b.guestHouseId, b.guestHouseName)}, {localizeRoomType(b.roomTypeName)}
                </p>
                <p>
                  {t.bookedBy} {b.name}
                </p>
                <p>
                  {t.nightLabel} {formatNight(b.date)}
                </p>
                <p>
                  {t.checkIn} {formatCheckIn(b.checkInTime)}
                </p>
                <p>
                  {t.roomsLabel} {b.rooms}
                </p>
                <p>{b.status === 'confirmed' ? t.statusConfirmed : t.statusCancelled}</p>

                {b.status === 'confirmed' && !passed && confirmingId !== b.id && (
                  <button type="button" className="underline" onClick={() => setConfirmingId(b.id)}>
                    {t.cancelBooking}
                  </button>
                )}

                {b.status === 'confirmed' && passed && (
                  <>
                    <button type="button" disabled aria-describedby={`why-${b.id}`} className="text-gray-500 underline">
                      {t.cancelBooking}
                    </button>
                    <p id={`why-${b.id}`} className="text-sm">
                      {t.cannotCancel}
                    </p>
                  </>
                )}

                {canCancel && confirmingId === b.id && (
                  <div role="group" aria-label={t.confirmCancellation} className="space-y-2">
                    <p>{t.cancelPrompt(b.id, b.rooms)}</p>
                    <button
                      type="button"
                      className="rounded bg-red-600 px-3 py-1 text-white"
                      onClick={() => {
                        setConfirmingId(null)
                        cancel.mutate(b.id)
                      }}
                    >
                      {t.yesCancel}
                    </button>{' '}
                    <button type="button" className="underline" onClick={() => setConfirmingId(null)}>
                      {t.noKeep}
                    </button>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
