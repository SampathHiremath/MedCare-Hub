import datetime
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from appointments.models import DoctorProfile, DoctorAvailability, Appointment

User = get_user_model()


class Command(BaseCommand):
    help = 'Seed MySQL database with sample accounts, doctors, schedules, and appointments'

    def handle(self, *args, **options):
        self.stdout.write('Clearing existing sample data...')
        Appointment.objects.all().delete()
        DoctorAvailability.objects.all().delete()
        DoctorProfile.objects.all().delete()
        User.objects.exclude(is_superuser=True).delete()

        # 1. Admin account
        admin_user, _ = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@medcare.com',
                'first_name': 'Sarah',
                'last_name': 'Connor',
                'role': 'admin',
                'is_staff': True,
                'is_superuser': True,
            },
        )
        admin_user.role = 'admin'
        admin_user.is_staff = True
        admin_user.is_superuser = True
        admin_user.set_password('Admin123!')
        admin_user.save()

        # 2. Patients
        john = User.objects.create_user(
            username='john_doe',
            email='john.doe@example.com',
            first_name='John',
            last_name='Doe',
            role='patient',
            phone='9876543210',
            gender='male',
            date_of_birth='1990-05-14',
            address='123 Main Street',
            password='Patient123!',
        )
        emma = User.objects.create_user(
            username='emma_watson',
            email='emma.watson@example.com',
            first_name='Emma',
            last_name='Watson',
            role='patient',
            phone='9123456780',
            gender='female',
            date_of_birth='1995-09-21',
            address='45 Park Avenue',
            password='Patient123!',
        )

        # 3. Doctors
        doctors_data = [
            {
                'username': 'dr_house',
                'first_name': 'Gregory',
                'last_name': 'House',
                'email': 'house@medcare.com',
                'specialty': 'Cardiology',
                'license_number': 'MD-CARDIO-101',
                'experience_years': 15,
                'consultation_fee': 150.00,
                'slot_duration_minutes': 30,
                'clinic_address': 'Heart Care Clinic, Block A',
                'bio': 'Experienced cardiologist specializing in preventive heart care and diagnostics.',
                'is_approved': True,
            },
            {
                'username': 'dr_meredith',
                'first_name': 'Meredith',
                'last_name': 'Grey',
                'email': 'meredith@medcare.com',
                'specialty': 'General Medicine',
                'license_number': 'MD-GEN-102',
                'experience_years': 10,
                'consultation_fee': 80.00,
                'slot_duration_minutes': 30,
                'clinic_address': 'City Health Center, Floor 2',
                'bio': 'General physician focused on primary care, checkups, and family health.',
                'is_approved': True,
            },
            {
                'username': 'dr_alvarez',
                'first_name': 'Elena',
                'last_name': 'Alvarez',
                'email': 'elena@medcare.com',
                'specialty': 'Dermatology',
                'license_number': 'MD-DERM-103',
                'experience_years': 8,
                'consultation_fee': 110.00,
                'slot_duration_minutes': 30,
                'clinic_address': 'Skin Care Institute, Suite 204',
                'bio': 'Clinical dermatologist treating acne, eczema, rashes, and skin allergies.',
                'is_approved': True,
            },
            {
                'username': 'dr_pending',
                'first_name': 'Marcus',
                'last_name': 'Vance',
                'email': 'marcus@medcare.com',
                'specialty': 'Orthopedics',
                'license_number': 'MD-ORTHO-104',
                'experience_years': 4,
                'consultation_fee': 100.00,
                'slot_duration_minutes': 30,
                'clinic_address': 'Metro Ortho Clinic',
                'bio': 'Orthopedic specialist awaiting admin verification.',
                'is_approved': False,
            },
        ]

        created_doctors = []
        for d in doctors_data:
            doc_user = User.objects.create_user(
                username=d['username'],
                email=d['email'],
                first_name=d['first_name'],
                last_name=d['last_name'],
                role='doctor',
                password='Doctor123!',
            )
            profile = DoctorProfile.objects.create(
                user=doc_user,
                specialty=d['specialty'],
                license_number=d['license_number'],
                experience_years=d['experience_years'],
                consultation_fee=d['consultation_fee'],
                slot_duration_minutes=d['slot_duration_minutes'],
                clinic_address=d['clinic_address'],
                bio=d['bio'],
                is_approved=d['is_approved'],
            )
            created_doctors.append(profile)

            if d['is_approved']:
                for day in range(0, 5):  # Mon-Fri
                    DoctorAvailability.objects.create(
                        doctor=profile,
                        day_of_week=day,
                        start_time=datetime.time(9, 0),
                        end_time=datetime.time(13, 0),
                    )
                    DoctorAvailability.objects.create(
                        doctor=profile,
                        day_of_week=day,
                        start_time=datetime.time(14, 0),
                        end_time=datetime.time(17, 0),
                    )

        # 4. Sample Appointments
        today = datetime.date.today()
        Appointment.objects.create(
            doctor=created_doctors[0],
            patient=john,
            date=today - datetime.timedelta(days=2),
            start_time=datetime.time(10, 0),
            end_time=datetime.time(10, 30),
            status='COMPLETED',
            symptoms='Mild chest discomfort',
            doctor_prescription='Rest and follow-up ECG in 2 weeks.',
            doctor_notes='Blood pressure normal.',
        )
        Appointment.objects.create(
            doctor=created_doctors[1],
            patient=emma,
            date=today + datetime.timedelta(days=1),
            start_time=datetime.time(11, 0),
            end_time=datetime.time(11, 30),
            status='CONFIRMED',
            symptoms='Annual health checkup',
            patient_notes='Routine blood report review.',
        )

        self.stdout.write(self.style.SUCCESS('Database seeded successfully!'))
        self.stdout.write('Demo accounts:')
        self.stdout.write('  Admin:   admin / Admin123!')
        self.stdout.write('  Doctor:  dr_house / Doctor123! (Approved)')
        self.stdout.write('  Doctor:  dr_meredith / Doctor123! (Approved)')
        self.stdout.write('  Doctor:  dr_pending / Doctor123! (Pending Approval)')
        self.stdout.write('  Patient: john_doe / Patient123!')
        self.stdout.write('  Patient: emma_watson / Patient123!')
