import datetime
from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from .models import DoctorProfile, DoctorAvailability, Appointment
from .forms import AppointmentBookingForm

User = get_user_model()


class AppointmentModelFormTest(TestCase):
    def setUp(self):
        self.doc_user = User.objects.create_user(
            username='doc1', password='password123', role='doctor', first_name='John', last_name='Smith'
        )
        self.doctor = DoctorProfile.objects.create(
            user=self.doc_user,
            specialty='Cardiology',
            license_number='LIC-001',
            consultation_fee=100,
            slot_duration_minutes=30,
            is_approved=True,
        )
        DoctorAvailability.objects.create(
            doctor=self.doctor,
            day_of_week=0,  # Monday
            start_time=datetime.time(9, 0),
            end_time=datetime.time(12, 0),
        )
        self.patient1 = User.objects.create_user(username='pat1', password='password123', role='patient')
        self.patient2 = User.objects.create_user(username='pat2', password='password123', role='patient')

        today = datetime.date.today()
        days_ahead = (0 - today.weekday()) % 7
        if days_ahead == 0:
            days_ahead = 7
        self.next_monday = today + datetime.timedelta(days=days_ahead)

    def test_booking_form_valid_and_prevents_double_booking(self):
        data = {
            'doctor': self.doctor.id,
            'date': self.next_monday,
            'start_time': '09:00',
            'symptoms': 'Checkup',
            'patient_notes': '',
        }
        form1 = AppointmentBookingForm(data, patient=self.patient1)
        self.assertTrue(form1.is_valid(), form1.errors)
        appt = form1.save()
        self.assertEqual(appt.end_time, datetime.time(9, 30))

        # Second booking on same slot should fail validation
        form2 = AppointmentBookingForm(data, patient=self.patient2)
        self.assertFalse(form2.is_valid())

    def test_api_token_auth_and_booking(self):
        client = APIClient()
        login_res = client.post('/api/auth/login/', {'username': 'pat1', 'password': 'password123'})
        self.assertEqual(login_res.status_code, 200)
        token = login_res.data['token']

        client.credentials(HTTP_AUTHORIZATION=f'Token {token}')
        res = client.post('/api/appointments/', {
            'doctor': self.doctor.id,
            'date': str(self.next_monday),
            'start_time': '10:00',
            'symptoms': 'Fever',
        })
        self.assertEqual(res.status_code, 201)
        self.assertEqual(Appointment.objects.count(), 1)
