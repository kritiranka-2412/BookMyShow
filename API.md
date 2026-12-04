# REST API Documentation

Base URL: `http://localhost:8080/api`
Auth: send header `Authorization: Bearer <jwt>` (obtained from login/register).

## Authentication

| Method | Path | Auth | Body | Response |
|---|---|---|---|---|
| POST | `/auth/register` | — | `{name, email, password, phone}` | `201 {token, email, name, role}` |
| POST | `/auth/login` | — | `{email, password}` | `200 {token, email, name, role}` |
| GET | `/auth/me` | ✔ | — | `200 {id, name, email, phone, role, createdAt}` |
| PUT | `/auth/me` | ✔ | `{name, phone}` | `200` updated profile |

Errors: `400` with per-field messages (validation), `401` invalid credentials,
`409` duplicate email.

## Movies (public GET, admin write)

| Method | Path | Notes |
|---|---|---|
| GET | `/movies?title=&genre=&language=&status=` | search + filters |
| GET | `/movies/now-showing` · `/movies/trending` · `/movies/upcoming` | lists |
| GET | `/movies/{id}` | full detail incl. cast, reviews avg |
| POST | `/movies` | ADMIN. Body: see below |
| PUT | `/movies/{id}` | ADMIN |
| DELETE | `/movies/{id}` | ADMIN |

Movie create/update body:
```json
{
  "title": "New Movie", "description": "...", "duration": 140,
  "releaseDate": "2026-12-20", "certificate": "UA", "rating": 8.2,
  "posterUrl": "https://...", "trailerUrl": "https://youtube.com/embed/x",
  "language": "Hindi", "status": "NOW_SHOWING",
  "genreIds": [1, 2],
  "cast": [{"personName": "Nolan Prince", "role": "DIRECTOR", "characterName": null}]
}
```

## Theatres & Cities (public)

| Method | Path | Notes |
|---|---|---|
| GET | `/theatres` | all theatres |
| GET | `/theatres/city/{city}` | by city |
| GET | `/theatres/{id}/screens` | screens + seat counts |
| GET | `/cities` | distinct cities |
| POST/PUT/DELETE | `/admin/theatres[...]` | ADMIN; create auto-generates screens + 108 seats each |

Theatre body: `{name, address, city, state, totalScreens}`

## Shows (public)

| Method | Path | Notes |
|---|---|---|
| GET | `/shows/movie/{movieId}?city=Mumbai` | active shows |
| GET | `/shows/{showId}/seats` | seat map: `[{showSeatId, row, number, label, category, status, price}]` |
| POST | `/admin/shows` | ADMIN `{movieId, theatreId, screenId, showDate, showTime, ticketPrice}` — generates priced seat map |
| PUT | `/admin/shows/{id}` | ADMIN `{showDate?, showTime?, ticketPrice?}` — reprices available seats |
| DELETE | `/admin/shows/{id}` | ADMIN |

## Bookings (auth required)

| Method | Path | Notes |
|---|---|---|
| POST | `/bookings` | `{showId, showSeatIds: [12, 13]}` → `201` PENDING booking, seats HELD 10 min |
| GET | `/bookings/my` | user's booking history |
| GET | `/bookings/{id}` | one booking (owner or admin) |
| PUT | `/bookings/{id}/cancel` | only CONFIRMED; releases seats |

Booking response: `{bookingId, movieTitle, theatreName, screenNumber, showDate,
showTime, numberOfSeats, totalAmount, bookingStatus, paymentStatus, expiresAt,
seatLabels, qrCode}`.

Errors: `400` seat unavailable / max 10 seats, `409` optimistic-lock retry.

## Payments (auth required)

| Method | Path | Notes |
|---|---|---|
| POST | `/payments/process` | body below. Success → booking CONFIRMED, seats BOOKED |
| GET | `/payments/{id}` | payment record |
| GET | `/payments/booking/{bookingId}` | payment for a booking |

```json
{ "bookingId": "BMS-2026-000123", "method": "UPI", "upiVpa": "aarav@okicici" }
{ "bookingId": "BMS-2026-000123", "method": "CREDIT_CARD",
  "cardNumber": "4111111111111111", "cardExpiry": "12/28", "cardCvv": "123" }
{ "bookingId": "BMS-2026-000123", "method": "NET_BANKING", "bankName": "HDFC Bank" }
```
Failure → `400 {message: "Payment declined by simulated gateway: ..."}` and seats released.

## Events (public GET, admin write)

`GET /events?city=&category=`, `GET /events/{id}`,
`POST /events`, `DELETE /events/{id}` (admin).

## Reviews (auth to write)

`POST /reviews/movie/{movieId}` `{rating: 1-5, comment}` (one per user/movie),
`GET /reviews/movie/{movieId}`, `DELETE /reviews/{id}`.

## Admin

| Method | Path | Notes |
|---|---|---|
| GET | `/admin/dashboard` | `{totalUsers, totalMovies, totalTheatres, totalShows, totalBookings, confirmedBookings, totalRevenue, occupancyRate, topMovies[]}` |
| GET | `/admin/bookings` | all bookings |
| PUT | `/admin/bookings/{id}/cancel` | admin cancel |

## Status codes
`200` OK · `201` created · `204` deleted · `400` validation/bad request ·
`401` unauthenticated/invalid credentials · `403` non-admin on admin route ·
`404` not found · `409` conflict (double booking, duplicate, lost race) ·
`500` unexpected.
