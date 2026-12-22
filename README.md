# TDB Guest House Frontend

Guest-house room booking app for a temple board. React 18, TypeScript (strict), Vite, Tailwind CSS, TanStack Query, React Router, Vitest and React Testing Library.

## Run the app

```bash
npm install
npm run dev
```

## Run the tests and build

```bash
npm test
npm run build
```

Tests run with `TZ=America/Los_Angeles` on purpose, to prove that times are shown in IST on any device.

## Mock API

`src/api/` is an in-memory mock API. Every call takes 200-1500 ms and fails 20% of the time (configurable with `configureMockApi`). `createBooking` takes an `idempotencyKey`, and some failures happen after the booking was saved, to simulate a lost response. `cancelBooking` rejects once check-in has passed.

## Features by problem

- **P1** Room list and booking form
- **P2** Shareable filters: guest house and night live in the URL; late responses for an old selection are never shown
- **P3** Safe submit: no double bookings, form kept on failure, safe retry with an idempotency key
- **P4** My bookings, with optimistic cancellation that rolls back on failure; times shown in IST
- **P5** Keyboard use, screen reader support and an English / Malayalam switch

## Pull Requests

- P1: [Feature P1 Room List and Booking Form](https://github.com/dildurden/tdb-guesthouse-frontend/pull/1)
- P2: [Feature P2 Shareable filters](https://github.com/dildurden/tdb-guesthouse-frontend/pull/2)
- P3: [Feature P3 Safe submit](https://github.com/dildurden/tdb-guesthouse-frontend/pull/3)
- P4: [Feature P4 My bookings](https://github.com/dildurden/tdb-guesthouse-frontend/pull/4)
- P5: [Feature P5 Accessibiltty and Malayalam](https://github.com/dildurden/tdb-guesthouse-frontend/pull/5)
