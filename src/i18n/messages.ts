export type Lang = 'en' | 'ml'

const en = {
  appTitle: 'Guest house booking',
  navLabel: 'Main',
  navBook: 'Book a room',
  navBookings: 'My bookings',
  language: 'Language',
  pageNotFound: 'Page not found.',

  guestHouse: 'Guest house',
  night: 'Night',
  chooseHouse: 'Choose a guest house',
  loading: 'Loading...',
  couldNotLoadHouses: 'Could not load guest houses.',
  tryAgain: 'Try again',
  chooseHouseToSeeRooms: 'Choose a guest house to see its rooms.',

  loadingRooms: 'Loading rooms...',
  couldNotLoadRooms: 'Could not load rooms.',
  noRoomTypes: 'No room types are available for this night.',
  roomType: 'Room type',
  checkIn: 'Check-in:',
  roomsRemaining: (remaining: number, total: number) => `${remaining} of ${total} rooms remaining`,
  fullyBooked: 'Fully booked',
  checkInPassed: 'Check-in time has passed',

  bookRoom: (name: string) => `Book ${name}`,
  name: 'Name',
  phone: 'Phone number',
  roomsCount: 'Number of rooms',
  upToAvailable: (n: number) => `Up to ${n} available`,
  bookRooms: 'Book rooms',
  booking: 'Booking...',
  errName: 'Enter the devotee name (at least 2 characters).',
  errPhone: 'Enter a valid 10-digit mobile number.',
  errRoomsInvalid: 'Enter a whole number of rooms, at least 1.',
  errRoomsMax: (n: number) => `You can book at most ${n} room${n === 1 ? '' : 's'}.`,
  confirmed: (id: string, rooms: number, type: string, house: string) =>
    `Booking ${id} confirmed: ${rooms} x ${type} at ${house}.`,
  retryHint:
    'Your details are still filled in. Press Book rooms to try again. A retry will not book twice.',
  detailsKept: 'Your details are still filled in.',

  showBookings: 'Show bookings',
  enterPhone: 'Enter your phone number to see your bookings.',
  loadingBookings: 'Loading bookings...',
  couldNotLoadBookings: 'Could not load bookings.',
  noBookings: 'No bookings found for this number.',
  bookedBy: 'Booked by:',
  nightLabel: 'Night:',
  roomsLabel: 'Rooms:',
  statusConfirmed: 'Confirmed',
  statusCancelled: 'Cancelled',
  cancelBooking: 'Cancel booking',
  cannotCancel: 'Cannot cancel: the check-in time has passed.',
  confirmCancellation: 'Confirm cancellation',
  cancelPrompt: (id: string, n: number) =>
    `Cancel booking ${id}? Its ${n} room${n === 1 ? '' : 's'} will be released.`,
  yesCancel: 'Yes, cancel booking',
  noKeep: 'No, keep it',
  couldNotCancel: (id: string) => `Could not cancel booking ${id}.`,

  // Names that come from the API, keyed by guest house id / English room type name.
  // Empty in English: the API's own names are shown.
  guestHouseNames: {} as Record<string, string>,
  roomTypeNames: {} as Record<string, string>,

  apiErrors: {
    NETWORK: 'Network error. Please try again.',
    NOT_FOUND: 'Not found.',
    INVALID: 'The details are not valid.',
    NOT_ENOUGH_ROOMS: 'Not enough rooms remain.',
    CHECKIN_PASSED: 'The check-in time has passed.',
    UNKNOWN: 'Something went wrong. Please try again.',
  },
}

export type Messages = typeof en

const ml: Messages = {
  appTitle: 'അതിഥി മന്ദിരം ബുക്കിംഗ്',
  navLabel: 'പ്രധാന മെനു',
  navBook: 'മുറി ബുക്ക് ചെയ്യുക',
  navBookings: 'എന്റെ ബുക്കിംഗുകൾ',
  language: 'ഭാഷ',
  pageNotFound: 'പേജ് കണ്ടെത്താനായില്ല.',

  guestHouse: 'അതിഥി മന്ദിരം',
  night: 'രാത്രി',
  chooseHouse: 'ഒരു അതിഥി മന്ദിരം തിരഞ്ഞെടുക്കുക',
  loading: 'ലോഡ് ചെയ്യുന്നു...',
  couldNotLoadHouses: 'അതിഥി മന്ദിരങ്ങൾ ലോഡ് ചെയ്യാനായില്ല.',
  tryAgain: 'വീണ്ടും ശ്രമിക്കുക',
  chooseHouseToSeeRooms: 'മുറികൾ കാണാൻ ഒരു അതിഥി മന്ദിരം തിരഞ്ഞെടുക്കുക.',

  loadingRooms: 'മുറികൾ ലോഡ് ചെയ്യുന്നു...',
  couldNotLoadRooms: 'മുറികൾ ലോഡ് ചെയ്യാനായില്ല.',
  noRoomTypes: 'ഈ രാത്രിയിൽ മുറികൾ ലഭ്യമല്ല.',
  roomType: 'മുറിയുടെ തരം',
  checkIn: 'ചെക്ക്-ഇൻ:',
  roomsRemaining: (remaining: number, total: number) => `${total} മുറികളിൽ ${remaining} എണ്ണം ബാക്കി`,
  fullyBooked: 'പൂർണ്ണമായും ബുക്ക് ചെയ്തു',
  checkInPassed: 'ചെക്ക്-ഇൻ സമയം കഴിഞ്ഞു',

  bookRoom: (name: string) => `${name} ബുക്ക് ചെയ്യുക`,
  name: 'പേര്',
  phone: 'ഫോൺ നമ്പർ',
  roomsCount: 'മുറികളുടെ എണ്ണം',
  upToAvailable: (n: number) => `${n} വരെ ലഭ്യമാണ്`,
  bookRooms: 'മുറികൾ ബുക്ക് ചെയ്യുക',
  booking: 'ബുക്ക് ചെയ്യുന്നു...',
  errName: 'ഭക്തന്റെ പേര് നൽകുക (കുറഞ്ഞത് 2 അക്ഷരം).',
  errPhone: 'സാധുവായ 10 അക്ക മൊബൈൽ നമ്പർ നൽകുക.',
  errRoomsInvalid: 'കുറഞ്ഞത് 1 എന്ന പൂർണ്ണസംഖ്യ നൽകുക.',
  errRoomsMax: (n: number) => `പരമാവധി ${n} മുറി മാത്രമേ ബുക്ക് ചെയ്യാനാകൂ.`,
  confirmed: (id: string, rooms: number, type: string, house: string) =>
    `ബുക്കിംഗ് ${id} സ്ഥിരീകരിച്ചു: ${house}, ${type} - ${rooms} മുറി.`,
  retryHint:
    'നിങ്ങളുടെ വിവരങ്ങൾ അതേപടി ഉണ്ട്. വീണ്ടും ശ്രമിക്കാൻ "മുറികൾ ബുക്ക് ചെയ്യുക" അമർത്തുക. വീണ്ടും ശ്രമിച്ചാലും രണ്ടുതവണ ബുക്ക് ആകില്ല.',
  detailsKept: 'നിങ്ങളുടെ വിവരങ്ങൾ അതേപടി ഉണ്ട്.',

  showBookings: 'ബുക്കിംഗുകൾ കാണിക്കുക',
  enterPhone: 'ബുക്കിംഗുകൾ കാണാൻ ഫോൺ നമ്പർ നൽകുക.',
  loadingBookings: 'ബുക്കിംഗുകൾ ലോഡ് ചെയ്യുന്നു...',
  couldNotLoadBookings: 'ബുക്കിംഗുകൾ ലോഡ് ചെയ്യാനായില്ല.',
  noBookings: 'ഈ നമ്പറിൽ ബുക്കിംഗുകൾ കണ്ടെത്തിയില്ല.',
  bookedBy: 'ബുക്ക് ചെയ്തത്:',
  nightLabel: 'രാത്രി:',
  roomsLabel: 'മുറികൾ:',
  statusConfirmed: 'സ്ഥിരീകരിച്ചു',
  statusCancelled: 'റദ്ദാക്കി',
  cancelBooking: 'ബുക്കിംഗ് റദ്ദാക്കുക',
  cannotCancel: 'റദ്ദാക്കാനാകില്ല: ചെക്ക്-ഇൻ സമയം കഴിഞ്ഞു.',
  confirmCancellation: 'റദ്ദാക്കൽ സ്ഥിരീകരിക്കുക',
  cancelPrompt: (id: string, n: number) => `ബുക്കിംഗ് ${id} റദ്ദാക്കണോ? ${n} മുറി തിരികെ ലഭ്യമാകും.`,
  yesCancel: 'അതെ, റദ്ദാക്കുക',
  noKeep: 'വേണ്ട, നിലനിർത്തുക',
  couldNotCancel: (id: string) => `ബുക്കിംഗ് ${id} റദ്ദാക്കാനായില്ല.`,

  guestHouseNames: {
    sannidhanam: 'സന്നിധാനം അതിഥി മന്ദിരം',
    pamba: 'പമ്പ അതിഥി മന്ദിരം',
    nilackal: 'നിലയ്ക്കൽ അതിഥി മന്ദിരം',
  },
  roomTypeNames: {
    'Standard Non-AC': 'സാധാരണ നോൺ-എസി',
    'Deluxe AC': 'ഡീലക്സ് എസി',
    'Family Suite': 'ഫാമിലി സ്യൂട്ട്',
  },

  apiErrors: {
    NETWORK: 'നെറ്റ്‌വർക്ക് പിശക്. ദയവായി വീണ്ടും ശ്രമിക്കുക.',
    NOT_FOUND: 'ആവശ്യപ്പെട്ട വിവരം കണ്ടെത്താനായില്ല.',
    INVALID: 'നൽകിയ വിവരങ്ങൾ സാധുവല്ല.',
    NOT_ENOUGH_ROOMS: 'ആവശ്യത്തിനു മുറികൾ ബാക്കിയില്ല.',
    CHECKIN_PASSED: 'ചെക്ക്-ഇൻ സമയം കഴിഞ്ഞു.',
    UNKNOWN: 'എന്തോ കുഴപ്പം സംഭവിച്ചു. ദയവായി വീണ്ടും ശ്രമിക്കുക.',
  },
}

export const messages: Record<Lang, Messages> = { en, ml }
