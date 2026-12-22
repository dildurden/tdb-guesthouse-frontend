# TDB Guest House Frontend

Guest-house room booking app for a temple board. React 18, TypeScript (strict), Vite, Tailwind CSS, TanStack Query, Vitest and React Testing Library.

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

## Mock API

`src/api/` is an in-memory mock API. Every call takes 200-1500 ms and fails 20% of the time (configurable with `configureMockApi`). `createBooking` takes an `idempotencyKey`, and some failures happen after the booking was saved, to simulate a lost response.

## Pull Requests

- P1:
- P2:
- P3:
- P4:
- P5:
