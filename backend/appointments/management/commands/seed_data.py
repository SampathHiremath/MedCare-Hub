import datetime
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from appointments.models import DoctorProfile, DoctorAvailability, Appointment

User = get_user_model()


class Command(BaseCommand):
    help = 'Seed MySQL database with Indian sample accounts, doctors, clinics, and appointments'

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
                'email': 'admin@medcare.in',
                'first_name': 'Priya',
                'last_name': 'Nair',
                'role': 'admin',
                'is_staff': True,
                'is_superuser': True,
            },
        )
        admin_user.first_name = 'Priya'
        admin_user.last_name = 'Nair'
        admin_user.email = 'admin@medcare.in'
        admin_user.role = 'admin'
        admin_user.is_staff = True
        admin_user.is_superuser = True
        admin_user.set_password('Admin123!')
        admin_user.save()

        # 2. Patients (Indian cities & villages)
        arjun = User.objects.create_user(
            username='arjun_kumar',
            email='arjun.kumar@example.in',
            first_name='Arjun',
            last_name='Kumar',
            role='patient',
            phone='+91 98765 43210',
            gender='male',
            date_of_birth='1992-05-14',
            address='Kuvempunagar, Mysuru, Karnataka',
            password='Patient123!',
        )
        lakshmi = User.objects.create_user(
            username='lakshmi_devi',
            email='lakshmi.devi@example.in',
            first_name='Lakshmi',
            last_name='Devi',
            role='patient',
            phone='+91 91234 56780',
            gender='female',
            date_of_birth='1988-09-21',
            address='Rampur Village, Sitapur District, Uttar Pradesh',
            password='Patient123!',
        )
        rohan = User.objects.create_user(
            username='rohan_patil',
            email='rohan.patil@example.in',
            first_name='Rohan',
            last_name='Patil',
            role='patient',
            phone='+91 97654 32109',
            gender='male',
            date_of_birth='1995-02-11',
            address='Koregaon Village, Satara, Maharashtra',
            password='Patient123!',
        )

        # 3. Doctors (mix of Indian metro cities, towns, and village health centres)
        doctors_data = [
            {
                'username': 'dr_rajesh',
                'first_name': 'Rajesh',
                'last_name': 'Sharma',
                'email': 'rajesh.sharma@medcare.in',
                'specialty': 'Cardiology',
                'license_number': 'MCI-KA-45210',
                'experience_years': 15,
                'consultation_fee': 700.00,
                'slot_duration_minutes': 30,
                'clinic_address': 'Indiranagar Heart Clinic, Bengaluru, Karnataka',
                'bio': 'Senior cardiologist specializing in preventive heart care, blood pressure, and ECG checkups.',
                'is_approved': True,
            },
            {
                'username': 'dr_ananya',
                'first_name': 'Ananya',
                'last_name': 'Iyer',
                'email': 'ananya.iyer@medcare.in',
                'specialty': 'General Medicine',
                'license_number': 'MCI-TN-31892',
                'experience_years': 10,
                'consultation_fee': 350.00,
                'slot_duration_minutes': 30,
                'clinic_address': 'Primary Health Centre, Kumbakonam Village, Tamil Nadu',
                'bio': 'General physician serving families across rural and town communities for fever, diabetes, and checkups.',
                'is_approved': True,
            },
            {
                'username': 'dr_vikram',
                'first_name': 'Vikram',
                'last_name': 'Deshmukh',
                'email': 'vikram.deshmukh@medcare.in',
                'specialty': 'Dermatology',
                'license_number': 'MCI-MH-52741',
                'experience_years': 8,
                'consultation_fee': 500.00,
                'slot_duration_minutes': 30,
                'clinic_address': 'Care Skin Clinic, Kothrud, Pune, Maharashtra',
                'bio': 'Dermatologist treating skin allergies, rashes, eczema, acne, and hair problems.',
                'is_approved': True,
            },
            {
                'username': 'dr_meera',
                'first_name': 'Meera',
                'last_name': 'Patel',
                'email': 'meera.patel@medcare.in',
                'specialty': 'Pediatrics',
                'license_number': 'MCI-GJ-28419',
                'experience_years': 9,
                'consultation_fee': 300.00,
                'slot_duration_minutes': 30,
                'clinic_address': 'Gramin Child Care Clinic, Anand, Gujarat',
                'bio': 'Child specialist focused on newborn wellness, vaccinations, and pediatric care for nearby villages.',
                'is_approved': True,
            },
            {
                'username': 'dr_kavita',
                'first_name': 'Kavita',
                'last_name': 'Kulkarni',
                'email': 'kavita.kulkarni@medcare.in',
                'specialty': 'Gynecology',
                'license_number': 'MCI-MH-39104',
                'experience_years': 12,
                'consultation_fee': 550.00,
                'slot_duration_minutes': 30,
                'clinic_address': 'Matoshree Women’s Clinic, Nashik, Maharashtra',
                'bio': 'Gynecologist supporting women’s health, prenatal care, and maternal wellness for city and rural families.',
                'is_approved': True,
            },
            {
                'username': 'dr_arvind',
                'first_name': 'Arvind',
                'last_name': 'Menon',
                'email': 'arvind.menon@medcare.in',
                'specialty': 'Neurology',
                'license_number': 'MCI-KL-44782',
                'experience_years': 14,
                'consultation_fee': 800.00,
                'slot_duration_minutes': 45,
                'clinic_address': 'Malabar Neuro Care, Edappally, Kochi, Kerala',
                'bio': 'Consultant neurologist treating migraines, epilepsy, nerve pain, and sleep disorders.',
                'is_approved': True,
            },
            {
                'username': 'dr_farhan',
                'first_name': 'Farhan',
                'last_name': 'Siddiqui',
                'email': 'farhan.siddiqui@medcare.in',
                'specialty': 'ENT',
                'license_number': 'MCI-UP-50318',
                'experience_years': 7,
                'consultation_fee': 400.00,
                'slot_duration_minutes': 30,
                'clinic_address': 'Hazratganj ENT Clinic, Lucknow, Uttar Pradesh',
                'bio': 'ENT specialist caring for sinus issues, ear infections, throat pain, and hearing checkups.',
                'is_approved': True,
            },
            {
                'username': 'dr_deepa',
                'first_name': 'Deepa',
                'last_name': 'Verma',
                'email': 'deepa.verma@medcare.in',
                'specialty': 'Ophthalmology',
                'license_number': 'MCI-MP-27653',
                'experience_years': 11,
                'consultation_fee': 250.00,
                'slot_duration_minutes': 30,
                'clinic_address': 'Gramin Eye Care Centre, Mandla Village, Madhya Pradesh',
                'bio': 'Eye specialist providing affordable cataract screening, vision checks, and eye infection treatment.',
                'is_approved': True,
            },
            {
                'username': 'dr_harpreet',
                'first_name': 'Harpreet',
                'last_name': 'Singh',
                'email': 'harpreet.singh@medcare.in',
                'specialty': 'Dentistry',
                'license_number': 'MCI-PB-33910',
                'experience_years': 8,
                'consultation_fee': 300.00,
                'slot_duration_minutes': 30,
                'clinic_address': 'Sewa Dental Clinic, Amritsar, Punjab',
                'bio': 'Dentist offering dental checkups, root canals, scaling, and affordable care for nearby villages.',
                'is_approved': True,
            },
            {
                'username': 'dr_suresh',
                'first_name': 'Suresh',
                'last_name': 'Reddy',
                'email': 'suresh.reddy@medcare.in',
                'specialty': 'Orthopedics',
                'license_number': 'MCI-TS-61028',
                'experience_years': 6,
                'consultation_fee': 600.00,
                'slot_duration_minutes': 30,
                'clinic_address': 'Sri Sai Ortho Centre, Hanamkonda, Warangal, Telangana',
                'bio': 'Orthopedic doctor treating joint pain, fractures, and sports injuries. Pending admin verification.',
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
                for day in range(0, 6):  # Mon-Sat
                    DoctorAvailability.objects.create(
                        doctor=profile,
                        day_of_week=day,
                        start_time=datetime.time(9, 0),
                        end_time=datetime.time(13, 0),
                    )
                    DoctorAvailability.objects.create(
                        doctor=profile,
                        day_of_week=day,
                        start_time=datetime.time(16, 0),
                        end_time=datetime.time(19, 0),
                    )

        # 4. Sample Appointments
        today = datetime.date.today()
        Appointment.objects.create(
            doctor=created_doctors[0],
            patient=arjun,
            date=today - datetime.timedelta(days=2),
            start_time=datetime.time(10, 0),
            end_time=datetime.time(10, 30),
            status='COMPLETED',
            symptoms='Mild chest discomfort after walking',
            doctor_prescription='Tab. Aspirin 75mg once daily after food. Follow-up ECG after 2 weeks.',
            doctor_notes='Blood pressure 128/82 mmHg. Advised light diet.',
        )
        Appointment.objects.create(
            doctor=created_doctors[1],
            patient=lakshmi,
            date=today + datetime.timedelta(days=1),
            start_time=datetime.time(11, 0),
            end_time=datetime.time(11, 30),
            status='CONFIRMED',
            symptoms='Seasonal fever and body pain',
            patient_notes='Fever for 2 days.',
        )
        Appointment.objects.create(
            doctor=created_doctors[2],
            patient=rohan,
            date=today + datetime.timedelta(days=2),
            start_time=datetime.time(16, 30),
            end_time=datetime.time(17, 0),
            status='CONFIRMED',
            symptoms='Itchy skin rash on forearm',
            patient_notes='Started last week.',
        )

        self.stdout.write(self.style.SUCCESS('Database seeded successfully with Indian demo data!'))
        self.stdout.write('Demo accounts:')
        self.stdout.write('  Admin:   admin / Admin123! (Priya Nair)')
        self.stdout.write('  Doctor:  dr_rajesh / Doctor123! (Bengaluru, Approved)')
        self.stdout.write('  Doctor:  dr_ananya / Doctor123! (Kumbakonam Village, Approved)')
        self.stdout.write('  Doctor:  dr_vikram / Doctor123! (Pune, Approved)')
        self.stdout.write('  Doctor:  dr_meera / Doctor123! (Anand, Approved)')
        self.stdout.write('  Doctor:  dr_kavita / Doctor123! (Nashik, Approved)')
        self.stdout.write('  Doctor:  dr_arvind / Doctor123! (Kochi, Approved)')
        self.stdout.write('  Doctor:  dr_farhan / Doctor123! (Lucknow, Approved)')
        self.stdout.write('  Doctor:  dr_deepa / Doctor123! (Mandla Village, Approved)')
        self.stdout.write('  Doctor:  dr_harpreet / Doctor123! (Amritsar, Approved)')
        self.stdout.write('  Doctor:  dr_suresh / Doctor123! (Warangal, Pending Approval)')
        self.stdout.write('  Patient: arjun_kumar / Patient123! (Mysuru)')
        self.stdout.write('  Patient: lakshmi_devi / Patient123! (Rampur Village)')
        self.stdout.write('  Patient: rohan_patil / Patient123! (Koregaon Village)')
