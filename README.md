# MedCare Hub — Simple Medical Appointment Booking System

A clean, interview-friendly full-stack web application built strictly with:
- **Django** + **Django ModelForms** (validation & saving)
- **Django REST Framework** (REST API + simple Token Authentication)
- **MySQL** (relational database)
- **React.js** (frontend SPA built with Vite & Tailwind CSS)

Everything extra (Celery, Redis, Docker, PostgreSQL, SQLite, JWT, AI Symptom Checker, Video Calls, Calendar Export, Waitlists, Reviews, Audit Logs) has been removed so the codebase is easy to understand and explain in an interview.

---

## Project Structure

```text
Medcare Hub/
├── backend/
│   ├── manage.py
│   ├── requirements.txt
│   ├── .env.example
│   ├── medical_system/        # Django project settings & root URLs
│   ├── accounts/              # Custom User model, ModelForms, Auth API (Token)
│   └── appointments/          # DoctorProfile, DoctorAvailability, Appointment models, ModelForms & API
└── frontend/
    ├── package.json
    ├── vite.config.js         # Proxies /api -> http://127.0.0.1:8000
    └── src/
        ├── api/client.js      # Axios client with Token auth header
        ├── context/AuthContext.jsx
        ├── components/        # Navbar, Footer, DoctorCard, ProtectedRoute
        └── pages/             # Home, Login, Register, DoctorsList, DoctorDetail, Dashboards
```

---

## How to Explain This Project in an Interview

1. **Models (`models.py`)**:
   - `accounts.User` — Extends `AbstractUser` with `role` (`patient`, `doctor`, `admin`), `phone`, `date_of_birth`, `gender`, `address`.
   - `appointments.DoctorProfile` — One-to-one with `User`, stores specialty, license number, experience, consultation fee, slot duration, clinic address, and `is_approved`.
   - `appointments.DoctorAvailability` — Stores weekly working windows (`day_of_week`, `start_time`, `end_time`) per doctor.
   - `appointments.Appointment` — Connects a `patient` and `doctor` on a `date` and time slot with `status` (`CONFIRMED`, `COMPLETED`, `CANCELLED`), symptoms, notes, and prescription.

2. **Django ModelForms (`forms.py`)**:
   - `RegisterForm` — Validates registration data, prevents self-registering as admin, checks matching passwords, and hashes the password in `save()`.
   - `ProfileUpdateForm` — Updates user profile details.
   - `DoctorProfileForm` — Validates slot duration (`15/30/45/60` mins) and non-negative fee.
   - `DoctorAvailabilityForm` — Ensures end time is after start time and blocks duplicate schedule windows.
   - `AppointmentBookingForm` — Checks doctor approval, future date, doctor availability on that weekday/time, prevents double booking the same slot, and auto-computes `end_time`.
   - `AppointmentCompleteForm` — Saves doctor prescription and clinical notes.

3. **Django REST API (`views.py` + `serializers.py`)**:
   - Uses DRF `ModelSerializer`s to convert Django model objects to JSON for React.
   - Uses DRF built-in `TokenAuthentication` — `/api/auth/login/` returns a token that React sends in `Authorization: Token <key>`.
   - Reuses Django `ModelForm`s inside API views for validation and saving.

4. **MySQL Database**:
   - Connected using `mysqlclient` (`django.db.backends.mysql`) configured via environment variables in `.env`.

5. **React.js Frontend**:
   - Uses `react-router-dom` for routing and `ProtectedRoute` for role-based dashboards.
   - Stores the auth token and user in `localStorage` via `AuthContext`.
   - Displays form validation errors returned by Django ModelForms directly in the UI.

---

## Setup Instructions

### 1. Create MySQL Database
Log into MySQL and run:
```sql
CREATE DATABASE medcare_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Backend Setup
Create `backend/.env` (copy from `backend/.env.example`) and set your MySQL credentials:
```env
DJANGO_SECRET_KEY=your-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

MYSQL_DATABASE=medcare_db
MYSQL_USER=root
MYSQL_PASSWORD=your_mysql_password
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
```

Then run:
```powershell
# Activate virtual environment
.\venv\Scripts\activate

# Install backend dependencies
pip install -r backend/requirements.txt

# Generate & apply migrations to MySQL
cd backend
python manage.py makemigrations
python manage.py migrate

# Seed sample data
python manage.py seed_data

# Run Django server
python manage.py runserver
```

### 3. Frontend Setup
Open a new terminal:
```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Demo Accounts (after `seed_data`)

| Role | Username | Password |
| :--- | :--- | :--- |
| **Admin** | `admin` | `Admin123!` |
| **Doctor (Bengaluru, Approved)** | `dr_rajesh` | `Doctor123!` |
| **Doctor (Kumbakonam Village, Approved)** | `dr_ananya` | `Doctor123!` |
| **Doctor (Pune, Approved)** | `dr_vikram` | `Doctor123!` |
| **Doctor (Anand, Approved)** | `dr_meera` | `Doctor123!` |
| **Doctor (Warangal, Pending)** | `dr_suresh` | `Doctor123!` |
| **Patient (Mysuru)** | `arjun_kumar` | `Patient123!` |
| **Patient (Rampur Village)** | `lakshmi_devi` | `Patient123!` |
| **Patient (Koregaon Village)** | `rohan_patil` | `Patient123!` |

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register/` | Register patient or doctor (`RegisterForm`, `DoctorProfileForm`) |
| `POST` | `/api/auth/login/` | Login and get DRF Token |
| `POST` | `/api/auth/logout/` | Logout (deletes token) |
| `GET/PATCH` | `/api/auth/profile/` | Get or update user profile (`ProfileUpdateForm`) |
| `GET` | `/api/specialties/` | List medical specialties |
| `GET` | `/api/doctors/` | List/filter doctors |
| `GET` | `/api/doctors/<id>/` | Doctor details & weekly schedule |
| `GET` | `/api/doctors/<id>/slots/?date=YYYY-MM-DD` | Available time slots for a date |
| `GET/PATCH` | `/api/doctor/profile/` | Doctor updates own profile (`DoctorProfileForm`) |
| `GET/POST/DELETE` | `/api/doctor/availabilities/` | Doctor manages schedule (`DoctorAvailabilityForm`) |
| `GET/POST` | `/api/appointments/` | List or book appointment (`AppointmentBookingForm`) |
| `GET/PATCH` | `/api/appointments/<id>/` | View, cancel, or complete appointment (`AppointmentCompleteForm`) |
| `GET` | `/api/admin/stats/` | Summary counts & revenue |
| `POST` | `/api/admin/doctors/<id>/action/` | Approve or suspend doctor |
