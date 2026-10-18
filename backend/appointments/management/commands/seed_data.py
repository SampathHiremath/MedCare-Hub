import datetime
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from appointments.models import (
    DoctorProfile,
    DoctorAvailability,
    Appointment,
    Waitlist,
    Review,
    AuditLog
)

User = get_user_model()


class Command(BaseCommand):
    help = 'Seeds database with realistic dummy data for testing and demonstrations'

    def handle(self, *args, **options):
        self.stdout.write(self.style.NOTICE("Clearing existing sample data (if any)..."))
        Appointment.objects.all().delete()
        Waitlist.objects.all().delete()
        Review.objects.all().delete()
        DoctorAvailability.objects.all().delete()
        DoctorProfile.objects.all().delete()
        User.objects.exclude(is_superuser=True).delete()

        # 1. Create Superuser / Admin
        admin_user, created = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@medcare.com',
                'first_name': 'Sarah',
                'last_name': 'Connor',
                'role': 'admin',
                'is_staff': True,
                'is_superuser': True
            }
        )
        admin_user.set_password('Admin123!')
        admin_user.save()
        self.stdout.write(self.style.SUCCESS(f"Created Admin: admin / Admin123!"))

        # 2. Create Patient Accounts
        patients_data = [
            {
                'username': 'john_doe',
                'email': 'john.doe@example.com',
                'first_name': 'John',
                'last_name': 'Doe',
                'phone': '+1 (555) 234-5678',
                'blood_group': 'O+',
                'gender': 'male',
                'date_of_birth': '1988-04-12',
                'address': '742 Evergreen Terrace, Springfield',
            },
            {
                'username': 'emma_watson',
                'email': 'emma.watson@example.com',
                'first_name': 'Emma',
                'last_name': 'Watson',
                'phone': '+1 (555) 876-5432',
                'blood_group': 'A+',
                'gender': 'female',
                'date_of_birth': '1995-09-21',
                'address': '221B Baker Street, London',
            },
            {
                'username': 'michael_chen',
                'email': 'michael.chen@example.com',
                'first_name': 'Michael',
                'last_name': 'Chen',
                'phone': '+1 (555) 345-6789',
                'blood_group': 'B-',
                'gender': 'male',
                'date_of_birth': '1982-11-03',
                'address': '450 Sutter St, San Francisco',
            }
        ]

        created_patients = []
        for p_data in patients_data:
            p_user = User.objects.create_user(
                username=p_data['username'],
                email=p_data['email'],
                first_name=p_data['first_name'],
                last_name=p_data['last_name'],
                role='patient',
                phone=p_data['phone'],
                blood_group=p_data['blood_group'],
                gender=p_data['gender'],
                date_of_birth=p_data['date_of_birth'],
                address=p_data['address']
            )
            p_user.set_password('Patient123!')
            p_user.save()
            created_patients.append(p_user)
            self.stdout.write(self.style.SUCCESS(f"Created Patient: {p_user.username} / Patient123!"))

        # 3. Create Doctors with Profiles and Availabilities
        doctors_info = [
            {
                'username': 'dr_house',
                'first_name': 'Gregory',
                'last_name': 'House',
                'email': 'house@princeton-plainsboro.org',
                'specialty': 'Cardiology',
                'license_number': 'MD-CARDIO-88219',
                'experience_years': 18,
                'consultation_fee': 150.00,
                'slot_duration_minutes': 30,
                'clinic_address': 'Princeton-Plainsboro Teaching Hospital, Suite 401',
                'hospital_affiliation': 'Princeton Teaching Hospital',
                'bio': 'Board-certified cardiologist specializing in preventive cardiology, complex arrhythmias, and interventional evaluations.',
                'education': 'M.D. Johns Hopkins School of Medicine, Residency at Mayo Clinic',
                'avatar': 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=300&h=300&fit=crop&crop=faces'
            },
            {
                'username': 'dr_meredith',
                'first_name': 'Meredith',
                'last_name': 'Grey',
                'email': 'meredith@grey-sloan.org',
                'specialty': 'General Medicine',
                'license_number': 'MD-GENMED-44120',
                'experience_years': 12,
                'consultation_fee': 90.00,
                'slot_duration_minutes': 30,
                'clinic_address': 'Grey Sloan Memorial Clinic, Building B',
                'hospital_affiliation': 'Grey Sloan Memorial',
                'bio': 'Compassionate general physician focusing on comprehensive health screenings, chronic disease management, and family health.',
                'education': 'M.D. Harvard Medical School',
                'avatar': 'https://images.unsplash.com/photo-1594824813583-04987f2824cf?w=300&h=300&fit=crop&crop=faces'
            },
            {
                'username': 'dr_alvarez',
                'first_name': 'Elena',
                'last_name': 'Alvarez',
                'email': 'elena.alvarez@skincare.com',
                'specialty': 'Dermatology',
                'license_number': 'MD-DERM-99381',
                'experience_years': 9,
                'consultation_fee': 120.00,
                'slot_duration_minutes': 30,
                'clinic_address': 'DermaCare Institute, 5th Avenue Suite 200',
                'hospital_affiliation': 'New York Presbyterian',
                'bio': 'Specialist in clinical and cosmetic dermatology, psoriasis therapy, mole screening, and advanced eczema treatments.',
                'education': 'M.D. Columbia University Vagelos College of Physicians and Surgeons',
                'avatar': 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=300&h=300&fit=crop&crop=faces'
            },
            {
                'username': 'dr_sharma',
                'first_name': 'Raj',
                'last_name': 'Sharma',
                'email': 'raj.sharma@neurologycare.com',
                'specialty': 'Neurology',
                'license_number': 'MD-NEURO-77123',
                'experience_years': 15,
                'consultation_fee': 140.00,
                'slot_duration_minutes': 45,
                'clinic_address': 'Bayfront Neuroscience Center, Suite 105',
                'hospital_affiliation': 'Bayfront Medical Center',
                'bio': 'Consultant neurologist with deep clinical interest in migraines, peripheral neuropathy, cognitive disorders, and sleep health.',
                'education': 'M.D. Stanford University School of Medicine',
                'avatar': 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=300&h=300&fit=crop&crop=faces'
            },
            {
                'username': 'dr_patel',
                'first_name': 'Anita',
                'last_name': 'Patel',
                'email': 'anita.patel@pediatrics.org',
                'specialty': 'Pediatrics',
                'license_number': 'MD-PED-55210',
                'experience_years': 10,
                'consultation_fee': 85.00,
                'slot_duration_minutes': 30,
                'clinic_address': 'Sunflower Childrens Health, 100 Park Ave',
                'hospital_affiliation': 'Childrens National Hospital',
                'bio': 'Dedicated pediatrician passionate about newborn wellness, childhood milestones, immunizations, and pediatric allergy management.',
                'education': 'M.D. University of California, San Francisco (UCSF)',
                'avatar': 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?w=300&h=300&fit=crop&crop=faces'
            },
            {
                'username': 'dr_pending',
                'first_name': 'Marcus',
                'last_name': 'Vance',
                'email': 'marcus.vance@pendingdocs.com',
                'specialty': 'Orthopedics',
                'license_number': 'MD-ORTHO-11990',
                'experience_years': 4,
                'consultation_fee': 110.00,
                'slot_duration_minutes': 30,
                'clinic_address': 'Metro Sports Orthopedic Clinic',
                'hospital_affiliation': 'Metro General Hospital',
                'bio': 'Sports medicine fellow and orthopedic surgeon specializing in knee reconstruction and arthroscopy.',
                'education': 'M.D. Northwestern University',
                'avatar': 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=300&h=300&fit=crop&crop=faces'
            }
        ]

        created_doctors = []
        for idx, doc_info in enumerate(doctors_info):
            doc_user = User.objects.create_user(
                username=doc_info['username'],
                email=doc_info['email'],
                first_name=doc_info['first_name'],
                last_name=doc_info['last_name'],
                role='doctor',
                avatar_url=doc_info['avatar']
            )
            doc_user.set_password('Doctor123!')
            doc_user.save()

            # Leave the last doctor unapproved to demonstrate admin approval workflow
            is_approved = False if doc_info['username'] == 'dr_pending' else True

            profile = DoctorProfile.objects.create(
                user=doc_user,
                specialty=doc_info['specialty'],
                license_number=doc_info['license_number'],
                experience_years=doc_info['experience_years'],
                consultation_fee=doc_info['consultation_fee'],
                slot_duration_minutes=doc_info['slot_duration_minutes'],
                clinic_address=doc_info['clinic_address'],
                hospital_affiliation=doc_info['hospital_affiliation'],
                bio=doc_info['bio'],
                education=doc_info['education'],
                is_approved=is_approved
            )
            created_doctors.append(profile)

            # Create weekly working schedule (Monday through Friday, 09:00 - 13:00 and 14:00 - 17:00)
            if is_approved:
                for day in range(0, 5):  # Mon-Fri
                    DoctorAvailability.objects.create(
                        doctor=profile,
                        day_of_week=day,
                        start_time=datetime.time(9, 0),
                        end_time=datetime.time(13, 0),
                        is_active=True
                    )
                    DoctorAvailability.objects.create(
                        doctor=profile,
                        day_of_week=day,
                        start_time=datetime.time(14, 0),
                        end_time=datetime.time(17, 0),
                        is_active=True
                    )
                # Saturday morning schedule
                DoctorAvailability.objects.create(
                    doctor=profile,
                    day_of_week=5,
                    start_time=datetime.time(10, 0),
                    end_time=datetime.time(13, 0),
                    is_active=True
                )

            status_str = "APPROVED" if is_approved else "PENDING APPROVAL"
            self.stdout.write(self.style.SUCCESS(f"Created Doctor: {doc_user.username} ({profile.specialty}) [{status_str}] / Doctor123!"))

        # 4. Create Appointments (Past completed with reviews, upcoming confirmed, and cancelled)
        today = datetime.date.today()
        doc_house = created_doctors[0]
        doc_meredith = created_doctors[1]
        doc_alvarez = created_doctors[2]

        patient_john = created_patients[0]
        patient_emma = created_patients[1]
        patient_michael = created_patients[2]

        # Past Completed Appointment
        past_date = today - datetime.timedelta(days=3)
        appt1 = Appointment.objects.create(
            doctor=doc_house,
            patient=patient_john,
            date=past_date,
            start_time=datetime.time(10, 0),
            end_time=datetime.time(10, 30),
            status='COMPLETED',
            patient_notes='Occasional chest palpitations after morning workouts',
            symptoms='Heart palpitations, mild shortness of breath',
            doctor_prescription='Prescribed Metoprolol 25mg daily. Scheduled 24-hr Holter monitor.',
            doctor_notes='Patient presented with benign sinus tachycardia. ECG normal, vitals stable.'
        )

        Review.objects.create(
            doctor=doc_house,
            patient=patient_john,
            appointment=appt1,
            rating=5,
            comment='Dr. House was exceptionally thorough. Clarified all my questions regarding heart palpitations and reassured me!'
        )

        # Another Past Completed Appointment
        appt2 = Appointment.objects.create(
            doctor=doc_meredith,
            patient=patient_emma,
            date=today - datetime.timedelta(days=7),
            start_time=datetime.time(11, 0),
            end_time=datetime.time(11, 30),
            status='COMPLETED',
            patient_notes='Annual health checkup and routine blood tests review',
            doctor_prescription='Vitamin D3 2000 IU supplements daily.',
            doctor_notes='All lab panels within normal ranges. Vitamin D marginally low.'
        )

        Review.objects.create(
            doctor=doc_meredith,
            patient=patient_emma,
            appointment=appt2,
            rating=5,
            comment='Dr. Grey is empathetic and an active listener. Highly recommend for general care!'
        )

        # Upcoming Appointments for Today and Tomorrow
        upcoming_tomorrow = today + datetime.timedelta(days=1)
        Appointment.objects.create(
            doctor=doc_house,
            patient=patient_emma,
            date=upcoming_tomorrow,
            start_time=datetime.time(10, 0),
            end_time=datetime.time(10, 30),
            status='CONFIRMED',
            patient_notes='Follow-up on blood pressure monitoring logs',
            symptoms='Elevated resting blood pressure'
        )

        Appointment.objects.create(
            doctor=doc_alvarez,
            patient=patient_john,
            date=upcoming_tomorrow,
            start_time=datetime.time(14, 30),
            end_time=datetime.time(15, 0),
            status='CONFIRMED',
            patient_notes='Persistent itchy skin rash on forearm',
            symptoms='Eczema flare-up, dryness, itching'
        )

        # A Cancelled Appointment with Waitlist demonstration
        cancelled_appt = Appointment.objects.create(
            doctor=doc_house,
            patient=patient_michael,
            date=upcoming_tomorrow,
            start_time=datetime.time(11, 0),
            end_time=datetime.time(11, 30),
            status='CANCELLED',
            cancellation_reason='Conflict with business travel',
            cancelled_by=patient_michael
        )

        # Patient Emma waiting on waitlist for House
        Waitlist.objects.create(
            doctor=doc_house,
            patient=patient_john,
            date=upcoming_tomorrow,
            preferred_time_range='Morning',
            status='NOTIFIED',
            notified_at=datetime.datetime.now()
        )

        # Audit logs
        AuditLog.objects.create(
            user=admin_user,
            action='SYSTEM_SEEDED',
            ip_address='127.0.0.1',
            details={'message': 'Demo dataset initialized successfully.'}
        )

        self.stdout.write(self.style.SUCCESS("\n=============================================="))
        self.stdout.write(self.style.SUCCESS("Database seeded successfully with dummy data!"))
        self.stdout.write(self.style.SUCCESS("Demo Accounts available:"))
        self.stdout.write(self.style.NOTICE("  Admin:   admin / Admin123!"))
        self.stdout.write(self.style.NOTICE("  Doctor:  dr_house / Doctor123! (Cardiology, Approved)"))
        self.stdout.write(self.style.NOTICE("  Doctor:  dr_meredith / Doctor123! (General Medicine, Approved)"))
        self.stdout.write(self.style.NOTICE("  Doctor:  dr_pending / Doctor123! (Orthopedics, Pending Approval)"))
        self.stdout.write(self.style.NOTICE("  Patient: john_doe / Patient123!"))
        self.stdout.write(self.style.NOTICE("  Patient: emma_watson / Patient123!"))
        self.stdout.write(self.style.SUCCESS("==============================================\n"))
