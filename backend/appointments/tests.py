import datetime
import concurrent.futures
from django.test import TestCase, TransactionTestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status

from appointments.models import DoctorProfile, DoctorAvailability, Appointment, Waitlist
from appointments.concurrency import book_slot_concurrency_safe, SlotConflictException
from appointments.calendar_utils import generate_ics_content, generate_google_calendar_url
from appointments.ai_symptom import analyze_symptoms

User = get_user_model()


class ConcurrencyAndBookingTestCase(TransactionTestCase):
    """
    Tests concurrency-safety using TransactionTestCase so real database transactions
    and row-locks are committed and isolated properly.
    """

    def setUp(self):
        self.doc_user = User.objects.create_user(
            username='test_doctor',
            email='doctor@test.com',
            password='password123',
            role='doctor',
            first_name='Albert',
            last_name='Schweitzer'
        )
        self.doctor = DoctorProfile.objects.create(
            user=self.doc_user,
            specialty='Cardiology',
            license_number='LIC-12345',
            consultation_fee=100.00,
            slot_duration_minutes=30,
            is_approved=True
        )

        # Set up availability for Monday (day_of_week=0)
        DoctorAvailability.objects.create(
            doctor=self.doctor,
            day_of_week=0,
            start_time=datetime.time(9, 0),
            end_time=datetime.time(12, 0),
            is_active=True
        )

        self.patient1 = User.objects.create_user(
            username='patient_one',
            email='p1@test.com',
            password='password123',
            role='patient'
        )
        self.patient2 = User.objects.create_user(
            username='patient_two',
            email='p2@test.com',
            password='password123',
            role='patient'
        )

        # Find next upcoming Monday
        today = datetime.date.today()
        days_ahead = 0 - today.weekday()
        if days_ahead <= 0:
            days_ahead += 7
        self.target_monday = today + datetime.timedelta(days=days_ahead)
        self.slot_time = datetime.time(9, 0)

    def test_single_slot_booking_success(self):
        appt = book_slot_concurrency_safe(
            doctor_id=self.doctor.id,
            patient=self.patient1,
            date=self.target_monday,
            start_time=self.slot_time,
            patient_notes="Routine checkup"
        )
        self.assertIsNotNone(appt.id)
        self.assertEqual(appt.status, 'CONFIRMED')
        self.assertEqual(appt.end_time, datetime.time(9, 30))
        self.assertTrue(appt.video_meeting_link.startswith("https://meet.jit.si/"))

    def test_sequential_double_booking_prevention(self):
        # First booking succeeds
        book_slot_concurrency_safe(
            doctor_id=self.doctor.id,
            patient=self.patient1,
            date=self.target_monday,
            start_time=self.slot_time
        )

        # Second booking for the same slot fails with SlotConflictException
        with self.assertRaises(SlotConflictException):
            book_slot_concurrency_safe(
                doctor_id=self.doctor.id,
                patient=self.patient2,
                date=self.target_monday,
                start_time=self.slot_time
            )

    def test_concurrent_slot_booking_race_condition(self):
        """
        Simulates two threads trying to book the exact same slot concurrently.
        Guarantees that exactly 1 succeeds and 1 fails.
        """
        successes = []
        conflicts = []

        errors = []

        def attempt_booking(patient):
            try:
                appt = book_slot_concurrency_safe(
                    doctor_id=self.doctor.id,
                    patient=patient,
                    date=self.target_monday,
                    start_time=self.slot_time
                )
                successes.append(appt.id)
            except SlotConflictException:
                conflicts.append("Conflict")
            except Exception as e:
                errors.append(f"{type(e).__name__}: {e}")

        with concurrent.futures.ThreadPoolExecutor(max_workers=2) as executor:
            fut1 = executor.submit(attempt_booking, self.patient1)
            fut2 = executor.submit(attempt_booking, self.patient2)
            concurrent.futures.wait([fut1, fut2])

        if errors:
            print("Concurrent test caught exceptions:", errors)

        self.assertEqual(len(successes), 1, f"Exactly one booking must succeed. Successes: {successes}, conflicts: {conflicts}, errors: {errors}")
        self.assertEqual(len(conflicts), 1, "The competing concurrent booking must be rejected with Conflict")

        # Verify exactly one active record exists in DB
        active_count = Appointment.objects.filter(
            doctor=self.doctor,
            date=self.target_monday,
            start_time=self.slot_time,
            status='CONFIRMED'
        ).count()
        self.assertEqual(active_count, 1)


class AISymptomCheckerTestCase(TestCase):
    def test_cardiology_triage(self):
        res = analyze_symptoms("I have severe chest pain and heart palpitations")
        self.assertEqual(res['primary_specialty'], 'Cardiology')
        self.assertIn('chest pain', res['matched_symptoms'])
        self.assertEqual(res['urgency_level'], 'EMERGENCY')
        self.assertIn("DISCLAIMER", res['disclaimer'])
        self.assertTrue(len(res['suggested_questions']) > 0)

    def test_dermatology_triage(self):
        res = analyze_symptoms("I have an itchy red skin rash and eczema on my arm")
        self.assertEqual(res['primary_specialty'], 'Dermatology')
        self.assertEqual(res['urgency_level'], 'ROUTINE')

    def test_neurology_triage(self):
        res = analyze_symptoms("Severe migraine headache and dizziness with vertigo")
        self.assertEqual(res['primary_specialty'], 'Neurology')


class CalendarExportTestCase(TestCase):
    def setUp(self):
        user_doc = User.objects.create_user(username='doc', role='doctor')
        self.doctor = DoctorProfile.objects.create(
            user=user_doc,
            specialty='Cardiology',
            license_number='LIC-999',
            is_approved=True
        )
        self.patient = User.objects.create_user(username='pat', role='patient')
        self.appt = Appointment.objects.create(
            doctor=self.doctor,
            patient=self.patient,
            date=datetime.date(2026, 11, 20),
            start_time=datetime.time(10, 0),
            end_time=datetime.time(10, 30),
            status='CONFIRMED',
            video_meeting_link='https://meet.jit.si/medcare-test-room'
        )

    def test_ics_export_generation(self):
        ics = generate_ics_content(self.appt)
        self.assertIn("BEGIN:VCALENDAR", ics)
        self.assertIn("BEGIN:VEVENT", ics)
        self.assertIn("DTSTART:20261120T100000", ics)
        self.assertIn("DTEND:20261120T103000", ics)
        self.assertIn("https://meet.jit.si/medcare-test-room", ics)
        self.assertIn("END:VCALENDAR", ics)

    def test_google_calendar_url(self):
        url = generate_google_calendar_url(self.appt)
        self.assertTrue(url.startswith("https://calendar.google.com/calendar/render?"))
        self.assertIn("action=TEMPLATE", url)
