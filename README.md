# MedCare Hub — Medical Appointment Booking System

A simple, interview-friendly full-stack web application for booking medical appointments across **Indian cities and villages**, with consultation fees in **Indian Rupees (₹)**.

Built strictly with:
- **Django 5.2 LTS** + **Django ModelForms** (validation & saving)
- **Django REST Framework** (REST API + built-in Token Authentication)
- **MySQL 8.0** (relational database)
- **React.js** (frontend SPA built with Vite & Tailwind CSS)

---

## Features

### Patient
- Register and log in with Token Authentication.
- Search and filter approved doctors by **name, specialty, city, or village**, and sort by fee (`₹`) or experience.
- View doctor details, clinic address, weekly working hours, and real-time open time slots.
- Book appointments (validated by Django `ModelForm` to prevent double booking).
- View upcoming/past appointments, read prescriptions, and cancel confirmed appointments with a reason.

### Doctor (Doctor Portal)
- Logged-in doctors stay strictly inside the **Doctor Portal** (automatically redirected away from patient booking pages).
- **Summary Cards:** Today's Visits, Upcoming, Completed, My Patients, and Total Earnings (`₹`).
- **Appointments Tab:** Filter (`All`, `Today`, `Confirmed`, `Completed`, `Cancelled`), search by patient/symptoms/village, **Complete & Prescribe**, or **Cancel** with a reason.
- **My Patients Tab:** List of unique patients assigned to the doctor with phone, email, city/village address, visit count, last visit date, and expandable **visit & prescription history**.
- **Weekly Schedule Tab:** Add or remove working time windows by weekday.
- **Profile Settings Tab:** Update consultation fee (`₹`), slot duration (`15/30/45/60` min), clinic address, and bio.

### Admin
- View platform summary counts (total, confirmed, completed, cancelled appointments, pending doctors, and revenue in `₹`).
- Approve or suspend registered doctors before they appear in public search.

---

## Project Structure

```text
Medcare Hub/
├── backend/
│   ├── manage.py
│   ├── requirements.txt
│   ├── .env.example
│   ├── medical_system/        # Django settings & root URLs
│   ├── accounts/              # Custom User model, ModelForms, Auth API (Token)
│   └── appointments/          # DoctorProfile, DoctorAvailability, Appointment models, ModelForms & API
└── frontend/
    ├── package.json
    ├── vite.config.js         # Proxies /api -> http://127.0.0.1:8000
    └── src/
        ├── api/client.js      # Axios client with DRF Token header
        ├── context/AuthContext.jsx
        ├── components/        # Navbar, Footer, DoctorCard, ProtectedRoute
        └── pages/             # Home, Login, Register, DoctorsList, DoctorDetail, Dashboards
```

---

## How to Explain This Project in an Interview

1. **Models (`models.py`)**
   - `accounts.User` — Extends `AbstractUser` with `role` (`patient`, `doctor`, `admin`), `phone`, `date_of_birth`, `gender`, and `address`.
   - `appointments.DoctorProfile` — One-to-one with `User`, stores specialty, license number, experience, consultation fee (`₹`), slot duration, clinic address, bio, and `is_approved`.
   - `appointments.DoctorAvailability` — Stores weekly working windows (`day_of_week`, `start_time`, `end_time`) per doctor.
   - `appointments.Appointment` — Connects a `patient` and `doctor` on a `date` and time slot with `status` (`CONFIRMED`, `COMPLETED`, `CANCELLED`), symptoms, notes, prescription, and cancellation reason.

2. **Django ModelForms (`forms.py`)**
   - `RegisterForm` — Validates registration data, blocks public self-registration as `admin`, checks matching passwords, and hashes the password in `save()`.
   - `ProfileUpdateForm` — Updates user profile details.
   - `DoctorProfileForm` — Validates slot duration (`15/30/45/60` mins) and non-negative consultation fee.
   - `DoctorAvailabilityForm` — Ensures end time is after start time and blocks duplicate schedule windows.
   - `AppointmentBookingForm` — Checks doctor approval, future date, doctor availability on that weekday/time, prevents double booking the same slot, and auto-computes `end_time`.
   - `AppointmentCompleteForm` — Saves doctor prescription and clinical notes.

3. **Django REST API (`views.py` + `serializers.py`)**
   - Uses DRF `ModelSerializer`s to convert Django model objects to JSON for React.
   - Uses DRF built-in `TokenAuthentication` — `/api/auth/login/` returns a token that React sends in `Authorization: Token <key>`.
   - Reuses Django `ModelForm`s inside API views for validation and saving.

4. **MySQL Database**
   - Connected using `mysqlclient` (`django.db.backends.mysql`) with credentials loaded from `.env`.
   - Pinned to **Django 5.2 LTS** (`Django>=5.2,<5.3`) for full MySQL 8.0 compatibility.

5. **React.js Frontend**
   - Role-based routing with `ProtectedRoute` (and `PatientAreaRoute` to keep doctors inside `/doctor/dashboard`).
   - Stores auth token and user in `localStorage` via `AuthContext`.
   - Displays Django `ModelForm` validation errors directly in the UI via `getApiErrorMessage()`.

---

## Setup Instructions

### 1. Create MySQL Database
Log into MySQL and run:
```sql
CREATE DATABASE medcare_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Backend Setup
Copy `backend/.env.example` to `backend/.env` and fill in your values (use single quotes `'...'` if your password or key has symbols like `#` or `$`):
```env
DJANGO_SECRET_KEY='your-generated-secret-key'
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

MYSQL_DATABASE=medcare_db
MYSQL_USER=root
MYSQL_PASSWORD='your-mysql-password'
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
```

Generate a secret key (optional):
```powershell
.\venv\Scripts\python.exe -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

Then run:
```powershell
.\venv\Scripts\activate
pip install -r backend/requirements.txt

cd backend
python manage.py migrate
python manage.py seed_data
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

| Role | Username | Password | Details |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin` | `Admin123!` | Priya Nair |
| **Doctor** | `dr_rajesh` | `Doctor123!` | Dr. Rajesh Sharma — Cardiology, Bengaluru (`₹700`, Approved) |
| **Doctor** | `dr_ananya` | `Doctor123!` | Dr. Ananya Iyer — General Medicine, Kumbakonam Village (`₹350`, Approved) |
| **Doctor** | `dr_vikram` | `Doctor123!` | Dr. Vikram Deshmukh — Dermatology, Pune (`₹500`, Approved) |
| **Doctor** | `dr_meera` | `Doctor123!` | Dr. Meera Patel — Pediatrics, Anand (`₹300`, Approved) |
| **Doctor** | `dr_kavita` | `Doctor123!` | Dr. Kavita Kulkarni — Gynecology, Nashik (`₹550`, Approved) |
| **Doctor** | `dr_arvind` | `Doctor123!` | Dr. Arvind Menon — Neurology, Kochi (`₹800`, Approved) |
| **Doctor** | `dr_farhan` | `Doctor123!` | Dr. Farhan Siddiqui — ENT, Lucknow (`₹400`, Approved) |
| **Doctor** | `dr_deepa` | `Doctor123!` | Dr. Deepa Verma — Ophthalmology, Mandla Village (`₹250`, Approved) |
| **Doctor** | `dr_harpreet` | `Doctor123!` | Dr. Harpreet Singh — Dentistry, Amritsar (`₹300`, Approved) |
| **Doctor** | `dr_suresh` | `Doctor123!` | Dr. Suresh Reddy — Orthopedics, Warangal (`₹600`, Pending Approval) |
| **Patient** | `arjun_kumar` | `Patient123!` | Arjun Kumar — Mysuru, Karnataka |
| **Patient** | `lakshmi_devi` | `Patient123!` | Lakshmi Devi — Rampur Village, Uttar Pradesh |
| **Patient** | `rohan_patil` | `Patient123!` | Rohan Patil — Koregaon Village, Maharashtra |

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register/` | Register patient or doctor (`RegisterForm`, `DoctorProfileForm`) |
| `POST` | `/api/auth/login/` | Login and receive DRF Token |
| `POST` | `/api/auth/logout/` | Logout (deletes token) |
| `GET/PATCH` | `/api/auth/profile/` | Get or update user profile (`ProfileUpdateForm`) |
| `GET` | `/api/specialties/` | List medical specialties |
| `GET` | `/api/doctors/` | List/filter approved doctors (admins see all) |
| `GET` | `/api/doctors/<id>/` | Doctor details & weekly schedule |
| `GET` | `/api/doctors/<id>/slots/?date=YYYY-MM-DD` | Available time slots for a date |
| `GET/PATCH` | `/api/doctor/profile/` | Doctor manages own profile (`DoctorProfileForm`) |
| `GET/POST/DELETE` | `/api/doctor/availabilities/` | Doctor manages weekly schedule (`DoctorAvailabilityForm`) |
| `GET` | `/api/doctor/stats/` | Doctor summary counts & earnings (`₹`) |
| `GET` | `/api/doctor/patients/` | Unique patients assigned to doctor + visit history |
| `GET/POST` | `/api/appointments/` | List or book appointment (`AppointmentBookingForm`) |
| `GET/PATCH` | `/api/appointments/<id>/` | View, cancel, or complete appointment (`AppointmentCompleteForm`) |
| `GET` | `/api/admin/stats/` | Platform summary counts & revenue (`₹`) |
| `POST` | `/api/admin/doctors/<id>/action/` | Approve or suspend doctor |

---

## Running Tests

```powershell
cd backend
python manage.py test appointments
```
