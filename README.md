# VehicleHub — Vehicle PreBooking Application

A full-stack DBMS mini project built with Node.js, Express.js, and SQLite. This application enables users to browse, prebook, and manage vehicle rentals, while giving administrators complete control over the fleet and bookings.

---

## Tech Stack

| Layer     | Technology                      |
|-----------|---------------------------------|
| Frontend  | HTML5, CSS3, Vanilla JavaScript |
| Backend   | Node.js + Express.js            |
| Database  | SQLite (via sqlite3 npm package) |
| Auth      | Express-session + bcryptjs      |

---

## Project Structure

```
vehicle-prebooking-app/
├── public/
│   ├── css/style.css           → Global stylesheet
│   ├── js/script.js            → Shared JS utilities
│   └── pages/
│       ├── index.html          → Homepage
│       ├── login.html          → User login
│       ├── register.html       → User registration
│       ├── dashboard.html      → User dashboard & profile
│       ├── vehicles.html       → Browse vehicles
│       ├── booking.html        → Book a vehicle
│       ├── history.html        → Booking history
│       ├── feedback.html       → Submit feedback
│       ├── admin-login.html    → Admin login
│       └── admin-dashboard.html→ Admin control panel
├── server/
│   ├── db.js                   → SQLite connection
│   ├── initDB.js               → DB schema + seed data
│   ├── server.js               → Express entry point
│   └── routes/
│       ├── authRoutes.js       → Register, login, profile
│       ├── vehicleRoutes.js    → List, filter, search
│       ├── bookingRoutes.js    → Create, view, cancel
│       ├── feedbackRoutes.js   → Submit, view reviews
│       └── adminRoutes.js      → Admin CRUD operations
├── package.json
└── README.md
```

---

## Setup and Installation

### Prerequisites
- Node.js v16 or higher
- npm v8 or higher
- VS Code (recommended)

### Step 1 — Clone or Download

Place all project files in a folder called `vehicle-prebooking-app`.

### Step 2 — Install Dependencies

Open a terminal in the project root and run:

```bash
npm install
```

This installs: express, sqlite3, bcryptjs, express-session, cors, body-parser, and nodemon.

### Step 3 — Initialize the Database

Run the database setup script to create all tables and insert seed data:

```bash
npm run init
```

This creates `server/database/vehicle_prebooking.db` and inserts:
- 1 admin account
- 1 demo user account
- 10 sample vehicles

### Step 4 — Start the Server

```bash
npm start
```

The server starts at: **http://localhost:3000**

For development with auto-reload:
```bash
npm run dev
```

### Step 5 — Open in Browser

Navigate to:
```
http://localhost:3000/pages/index.html
```

---

## Default Login Credentials

### Admin Account
| Field    | Value                     |
|----------|---------------------------|
| Email    | admin@vehiclehub.com      |
| Password | admin123                  |
| URL      | /pages/admin-login.html   |

### Demo User Account
| Field    | Value                   |
|----------|-------------------------|
| Email    | arjun@example.com       |
| Password | user123                 |
| URL      | /pages/login.html       |

---

## Module Descriptions

### 1. User Module
Handles user registration, login, logout, session management, and profile updates. Passwords are hashed with bcryptjs before storage. Express-session maintains login state across page navigations.

### 2. Vehicle Module
Displays all available vehicles with dynamic loading from the SQLite database. Supports filtering by vehicle type and real-time search by name or brand. Each vehicle card shows image, specs, price, and average rating.

### 3. PreBooking Module
Users select a vehicle, choose pickup/return dates, and enter a pickup location. The system checks for booking conflicts with existing reservations, calculates total cost based on duration, and stores confirmed bookings in the database. A receipt is shown on confirmation.

### 4. Booking History Module
Displays all bookings made by the logged-in user, sorted by latest first. Supports status filtering (pending, confirmed, completed, cancelled). Users can cancel pending or confirmed bookings directly from this page.

### 5. Feedback & Rating Module
Users can rate vehicles they have previously booked. The system checks booking eligibility before allowing feedback submission. Star ratings (1–5) and text comments are stored and displayed as per-vehicle average ratings.

### 6. Admin Module
Admins have access to a dedicated dashboard with:
- Real-time statistics (users, vehicles, bookings, revenue)
- Full vehicle CRUD (add, edit, delete)
- View all bookings and update their status
- View all registered users
- View all submitted feedback

---

## API Endpoints Summary

### Auth (`/api/auth`)
| Method | Endpoint           | Description           |
|--------|--------------------|-----------------------|
| POST   | /register          | Register new user     |
| POST   | /login             | User/Admin login      |
| POST   | /logout            | Destroy session       |
| GET    | /me                | Get session user      |
| PUT    | /profile           | Update profile        |
| PUT    | /change-password   | Change password       |

### Vehicles (`/api/vehicles`)
| Method | Endpoint       | Description                |
|--------|----------------|----------------------------|
| GET    | /              | Get all vehicles (filter)  |
| GET    | /:id           | Get single vehicle         |

### Bookings (`/api/bookings`)
| Method | Endpoint              | Description              |
|--------|-----------------------|--------------------------|
| POST   | /                     | Create booking           |
| GET    | /my                   | Get user's bookings      |
| GET    | /check-availability   | Check date availability  |
| GET    | /:id                  | Get booking by ID        |
| PUT    | /:id/cancel           | Cancel a booking         |

### Feedback (`/api/feedback`)
| Method | Endpoint             | Description                  |
|--------|----------------------|------------------------------|
| POST   | /                    | Submit feedback              |
| GET    | /vehicle/:id         | Get vehicle reviews          |
| GET    | /my                  | Get user's reviews           |
| GET    | /eligible-bookings   | Get bookings eligible review |

### Admin (`/api/admin`)
| Method | Endpoint          | Description              |
|--------|-------------------|--------------------------|
| GET    | /stats            | Dashboard statistics     |
| GET    | /vehicles         | All vehicles             |
| POST   | /vehicles         | Add vehicle              |
| PUT    | /vehicles/:id     | Edit vehicle             |
| DELETE | /vehicles/:id     | Delete vehicle           |
| GET    | /bookings         | All bookings             |
| PUT    | /bookings/:id     | Update booking status    |
| GET    | /users            | All users                |
| GET    | /feedback         | All feedback             |

---

## Database Schema

### users
```sql
id, full_name, email (unique), phone, password (hashed), role, created_at
```

### vehicles
```sql
id, vehicle_name, vehicle_type, brand, model, price_per_day,
fuel_type, seating_capacity, vehicle_number (unique), image_url,
availability_status, description
```

### bookings
```sql
id, user_id (FK), vehicle_id (FK), pickup_date, return_date,
pickup_location, total_amount, booking_status, created_at
```

### feedback
```sql
id, user_id (FK), vehicle_id (FK), booking_id, rating, comments, created_at
```

---

## Sample Output

- **Homepage**: Full-screen hero section with a live vehicle grid loaded from the database, features section, about, contact, and footer.
- **Vehicles Page**: 10 sample vehicles in a responsive grid with working type filters and live search.
- **Booking Page**: Vehicle detail card, date selector with automatic price calculation and availability check. Confirmation receipt on success.
- **Dashboard**: Stats cards, editable profile, recent bookings table.
- **Admin Dashboard**: 5-tab panel with real-time stats, full vehicle management (add/edit/delete), booking status updates, user list, and feedback log.

---

## Future Enhancements

1. **Payment Gateway Integration** — Integrate Razorpay or Stripe for online payment collection at booking.
2. **Email Notifications** — Send booking confirmation and cancellation emails via Nodemailer.
3. **PDF Invoice Generation** — Allow users to download booking receipts as PDF files.
4. **GPS / Location Picker** — Integrate Google Maps API for pickup location selection.
5. **Vehicle Availability Calendar** — Show a visual calendar indicating booked and available date ranges per vehicle.
6. **OTP Verification** — Add phone number verification during registration via SMS.
7. **Admin Analytics Charts** — Visual revenue and booking trend charts using Chart.js.
8. **Driver Assignment Module** — Allow admin to assign a driver to bookings that require one.
9. **Loyalty Points System** — Reward repeat customers with points redeemable on future bookings.
10. **Progressive Web App (PWA)** — Enable offline capabilities and home screen installation.

---

## Notes for Submission

- The database file (`vehicle_prebooking.db`) is auto-generated by `npm run init`.
- No external database server (MySQL, MongoDB) is required.
- All API calls use `fetch()` with sessions for authentication.
- The project runs entirely on localhost — no deployment needed for evaluation.

---

*Developed as a DBMS Mini Project — Department of Computer Science*
