import datetime
from django.db import transaction, IntegrityError, OperationalError
from rest_framework.exceptions import ValidationError
from .models import Appointment, DoctorProfile, DoctorAvailability


class SlotConflictException(Exception):
    """Raised when another patient booked the slot concurrently."""
    pass


def book_slot_concurrency_safe(
    doctor_id: int,
    patient,
    date: datetime.date,
    start_time: datetime.time,
    patient_notes: str = "",
    symptoms: str = "",
    ip_address: str = ""
):
    """
    Concurrency-Safe Slot Booking Algorithm.
    
    1. Uses Django `transaction.atomic()` to guarantee all-or-nothing atomicity.
    2. Uses `select_for_update()` row locking on the `DoctorProfile` row to serialize concurrent booking
       attempts for the same doctor.
    3. Checks active appointment slot availability.
    4. Relies additionally on database-level `UniqueConstraint(fields=['doctor', 'date', 'start_time'])`
       and lock error handling as a second line of defense against race conditions.
    """
    try:
        with transaction.atomic():
            # Lock the doctor profile row during this transaction to serialize concurrent slot requests
            try:
                doctor = DoctorProfile.objects.select_for_update().get(id=doctor_id, is_approved=True)
            except DoctorProfile.DoesNotExist:
                raise ValidationError("Doctor does not exist or has not been approved by an administrator.")

            # Ensure date is today or future
            today = datetime.date.today()
            if date < today:
                raise ValidationError("Cannot book appointments for past dates.")

            # Check day of week availability
            day_of_week = date.weekday()  # Monday = 0, Sunday = 6
            availability = DoctorAvailability.objects.filter(
                doctor=doctor,
                day_of_week=day_of_week,
                is_active=True,
                start_time__lte=start_time,
                end_time__gt=start_time
            ).first()

            if not availability:
                raise ValidationError(f"Dr. {doctor.user.get_full_name()} is not scheduled to work on this day and time.")

            # Compute slot end time using doctor's slot_duration_minutes
            duration_delta = datetime.timedelta(minutes=doctor.slot_duration_minutes)
            dummy_dt = datetime.datetime.combine(date, start_time)
            end_dt = dummy_dt + duration_delta
            end_time = end_dt.time()

            # Check if patient already has another appointment at this same time
            patient_conflict = Appointment.objects.filter(
                patient=patient,
                date=date,
                start_time=start_time
            ).exclude(status='CANCELLED').exists()

            if patient_conflict:
                raise ValidationError("You already have an appointment scheduled at this exact time.")

            # Check if slot is already taken for this doctor
            slot_taken = Appointment.objects.filter(
                doctor=doctor,
                date=date,
                start_time=start_time
            ).exclude(status='CANCELLED').exists()

            if slot_taken:
                raise SlotConflictException("This slot was just claimed by another patient. Please choose another slot.")

            appointment = Appointment.objects.create(
                doctor=doctor,
                patient=patient,
                date=date,
                start_time=start_time,
                end_time=end_time,
                status='CONFIRMED',
                patient_notes=patient_notes,
                symptoms=symptoms
            )
            return appointment
    except (IntegrityError, OperationalError):
        # Database lock timeout, table lock contention, or unique constraint violation
        raise SlotConflictException("Conflict detected: This slot has already been reserved.")
