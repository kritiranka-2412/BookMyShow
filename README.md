# BookMyShow Clone — Full-Stack Ticket Booking Platform

A complete, working movie & event ticket-booking platform inspired by BookMyShow.
Built as a DBMS major project: **Spring Boot 3 (Java 17) · React 18 · MySQL 8**.

## Features

- **Home**: trending, recommended and upcoming movies, live events, genre & language filters, search
- **Auth**: registration, login, JWT session, BCrypt password hashing, USER / ADMIN roles
- **Movies**: details, cast & crew, trailer link, reviews, now-showing / upcoming
- **Shows**: browse theatres by city, showtimes per movie and date
- **Seat selection**: interactive seat map (SILVER / GOLD / PLATINUM), 10-seat limit,
  live price total, booked seats locked
- **Booking**: transactional seat hold (pessimistic locking + optimistic version column),
  10-minute payment window, expiry sweeper, cancellation
- **Payment**: simulated gateway — UPI, Debit/Credit card (Luhn-validated), Net Banking;
  success and failure scenarios; seats released on failure/timeout
- **Digital ticket**: booking ID, movie, theatre, show, seats, QR code
- **User dashboard**: profile, upcoming / past / cancelled tickets, booking history
- **Admin dashboard**: stats (users, movies, theatres, shows, bookings, revenue, occupancy),
  movie CRUD, theatre CRUD (auto-creates screens + seats), show scheduling & repricing,
  booking monitoring and admin cancel
- **DBMS demos**: 4 SQL views, 3 stored procedures, 6 triggers, full constraint/normalized schema

## Project structure

```
BookMyShow/
├── backend/            Spring Boot app (Maven)
│   └── src/main/java/com/bookmyshow/
│       ├── controller/  REST controllers
│       ├── service/     business logic (transactional)
│       ├── repository/  Spring Data JPA repositories
│       ├── entity/      JPA entities (14 tables)
│       ├── dto/         request/response records
│       ├── security/    JWT service, filter, user details
│       ├── config/      security + CORS
│       └── exception/   global error handling
├── frontend/           React 18 (Vite) + Bootstrap
│   └── src/ (pages, components, services, context, styles)
├── database/
│   ├── schema.sql      tables, constraints, indexes, app user
│   ├── data.sql        15 movies, 5 theatres, 15 shows, users, reviews, events
│   ├── views.sql       MovieDetailsView, AvailableShowsView, BookingDetailsView, TheatreRevenueView
│   ├── procedures.sql  sp_book_ticket, sp_cancel_booking, sp_check_seat_availability
│   └── triggers.sql    payment/booking/seat/review triggers + audit log
├── API.md              REST API documentation
└── README.md
```

## Setup (step by step)

### 1. Prerequisites
- JDK 17+, Maven 3.8+, Node 18+, MySQL 8.0 running

### 2. Create the database (run as MySQL root)
```powershell
$mysql = "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
$ic = "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci"
Get-Content database\schema.sql     -Raw | & $mysql -u root --default-character-set=utf8mb4 --init-command=$ic
Get-Content database\data.sql       -Raw | & $mysql -u root --default-character-set=utf8mb4 --init-command=$ic
Get-Content database\views.sql      -Raw | & $mysql -u root --default-character-set=utf8mb4 --init-command=$ic
Get-Content database\procedures.sql -Raw | & $mysql -u root --default-character-set=utf8mb4 --init-command=$ic
Get-Content database\triggers.sql    -Raw | & $mysql -u root --default-character-set=utf8mb4 --init-command=$ic
```
(The `--init-command` avoids a collation clash between the connection and the
database. In cmd you can instead use `< database\schema.sql` redirection.)

The scripts create a dedicated application user `bms_user` (password `BmsUser@2026`).
If you prefer another user, edit `backend/src/main/resources/application.properties`
(`spring.datasource.username/password`).

### 3. Run the backend
```powershell
cd backend
mvn spring-boot:run
```
API at http://localhost:8080/api — Swagger-style docs in [API.md](API.md).

### 4. Run the frontend
```powershell
cd frontend
npm install
npm run dev
```
App at http://localhost:5173 (Vite proxies `/api` to the backend).

### 5. Demo accounts
| Role  | Email                  | Password   |
|-------|------------------------|------------|
| User  | aarav@example.com      | user123    |
| Admin | admin@bookmyshow.com   | admin123   |

### 6. Test the booking flow end-to-end
1. Sign in as `aarav@example.com`
2. Home → pick a now-showing movie → Book Tickets
3. Pick a date + theatre + showtime
4. Select seats (green/gold/… colored by category; dark = booked)
5. Pay → `aarav@okicici` (UPI) or card `4111 1111 1111 1111` / `12/28` / `123`
6. Ticket with QR appears; find it under My Bookings
7. To simulate failure: UPA `fail@upi`, or card `4000 0000 0000 0000` (ends 0000) —
   seats are released back

### 7. Test with Postman
See [API.md](API.md). Quick checks:
- `POST http://localhost:8080/api/auth/login` with `{"email":"aarav@example.com","password":"user123"}`
- Copy `token` → `Authorization: Bearer <token>` for booking/payment calls

## DBMS demonstration queries

After setup, run these in MySQL Workbench to demo views/procedures:

```sql
USE bookmyshow_db;
SELECT * FROM MovieDetailsView;
SELECT * FROM AvailableShowsView ORDER BY available_seats DESC;
SELECT * FROM BookingDetailsView;
SELECT * FROM TheatreRevenueView;

-- nested query + GROUP BY / HAVING
SELECT m.title, COUNT(b.booking_id) AS bookings, SUM(b.total_amount) AS revenue
FROM movies m JOIN shows s ON s.movie_id = m.movie_id
JOIN bookings b ON b.show_id = s.show_id
WHERE b.booking_status = 'CONFIRMED'
GROUP BY m.title HAVING COUNT(b.booking_id) >= 1
ORDER BY revenue DESC;

-- stored procedure
CALL sp_check_seat_availability(1);

-- audit trail (written by trigger)
SELECT * FROM audit_log ORDER BY logged_at DESC LIMIT 20;
```

## Payment simulation rules

| Method | Success | Failure |
|---|---|---|
| UPI | any valid VPA (`name@bank`) | `fail@upi` or malformed VPA |
| Card | Luhn-valid 16 digits, future expiry, CVV | ends `0000`, Luhn-fail, expired, bad CVV |
| Net Banking | any listed bank | bank `FAILED BANK` |

No real money is processed; no real credentials are stored.

## Notes

- `spring.jpa.hibernate.ddl-auto=none` — the app never touches the schema;
  schema.sql is the single source of truth.
- Seat map generation on show creation uses category multipliers
  (Silver 0.75×, Gold 1.0×, Platinum 1.35× of the base ticket price).
- Booking + payment are one JPA transaction each; show_seats rows are locked
  pessimistically while booking (double booking is impossible).

## Deployment

The project ships with Dockerfiles for backend and frontend, a `docker-compose.yml`
for the full stack (MySQL + API + web), and env-var driven configuration.
See **[DEPLOYMENT.md](DEPLOYMENT.md)** for Docker, Render/Vercel, and VPS steps.
