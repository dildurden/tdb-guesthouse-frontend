import { useQuery } from '@tanstack/react-query'
import { getRooms } from '../api'

/** The key includes both selections, so each guest house + night has its own cache entry. */
export function useRooms(guestHouseId: string, date: string) {
  return useQuery({
    queryKey: ['rooms', guestHouseId, date],
    queryFn: () => getRooms(guestHouseId, date),
    enabled: guestHouseId !== '' && date !== '',
  })
}
