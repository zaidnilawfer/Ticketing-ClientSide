# Real-Time Event Ticketing System — Client

![CI](https://github.com/zaidnilawfer/Ticketing-ClientSide/actions/workflows/ci.yml/badge.svg)
![Angular](https://img.shields.io/badge/Angular-15-DD0031)
![TypeScript](https://img.shields.io/badge/TypeScript-4.9-3178C6)
![RxJS](https://img.shields.io/badge/RxJS-7-B7178C)

Angular frontend for a real-time ticketing platform. Customers buy tickets,
vendors release them, and admins tune the system, all with **live ticket
counts streamed over WebSockets**.

Backend: [Ticketing-Serverside](https://github.com/zaidnilawfer/Ticketing-Serverside) (Spring Boot)

## Features

- **Ticket portal** (`/ticket-portal`): browse events, buy tickets and watch
  stock update live
- **Vendor portal** (`/vendor-portal`): release ticket batches and see the pool
  fill in real time
- **Admin portal** (`/admin`): view and adjust pool capacity, thread pool
  size and batch size
- **Login modal** for customers and vendors
- RxJS `webSocket` subject for the live `/ws/tickets` stream, plus a shared
  state service for the ticket count

## Tech stack

Angular 15 · TypeScript · RxJS · SCSS · nginx · Docker · GitHub Actions

## Getting started

### Development

```bash
npm install
npm start
```

Open `http://localhost:4200`. The dev build talks to the backend on
`http://localhost:8080` (see `src/environments/environment.ts`).

### Production build

```bash
npx ng build --configuration production
```

Production builds use relative URLs (`/api`, `/ws`), so the app works
behind any reverse proxy.

### Docker

```bash
docker build -t ticketing-client .
```

The image serves the app with nginx and proxies `/api` and `/ws` to a
backend container named `api`.

## Project structure

```
src/app/
├── components/      # Login modal
├── pages/
│   ├── landing-page/
│   ├── ticket-portal/
│   ├── vendor-portal/
│   └── admin-portal/
└── services/        # Shared ticket state, login modal service
```

## Roadmap

- [x] Environment-based API configuration
- [x] Docker image with nginx and CI
- [ ] JWT auth with an HTTP interceptor and route guards
- [ ] Typed API service layer instead of HTTP calls inside components
- [ ] Unit tests for services and components
- [ ] Upgrade to Angular 18 with standalone components
- [ ] Live demo deployment
