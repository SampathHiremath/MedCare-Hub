import datetime
from django import forms
from .models import DoctorProfile, DoctorAvailability, Appointment


class DoctorProfileForm(forms.ModelForm):
    """Django ModelForm for creating/updating a doctor's profile."""

    class Meta:
        model = DoctorProfile
        fields = [
            'specialty',
            'license_number',
            'experience_years',
            'consultation_fee',
            'slot_duration_minutes',
            'clinic_address',
            'bio',
        ]

    def clean_slot_duration_minutes(self):
        duration = self.cleaned_data.get('slot_duration_minutes')
        if duration not in (15, 30, 45, 60):
            raise forms.ValidationError("Slot duration must be 15, 30, 45, or 60 minutes.")
        return duration

    def clean_consultation_fee(self):
        fee = self.cleaned_data.get('consultation_fee')
        if fee is not None and fee < 0:
            raise forms.ValidationError("Consultation fee cannot be negative.")
        return fee


class DoctorAvailabilityForm(forms.ModelForm):
    """Django ModelForm for adding a doctor's weekly working window."""

    class Meta:
        model = DoctorAvailability
        fields = ['day_of_week', 'start_time', 'end_time', 'is_active']

    def __init__(self, *args, doctor=None, **kwargs):
        self.doctor = doctor
        super().__init__(*args, **kwargs)

    def clean(self):
        cleaned_data = super().clean()
        day = cleaned_data.get('day_of_week')
        start = cleaned_data.get('start_time')
        end = cleaned_data.get('end_time')

        if start and end and start >= end:
            raise forms.ValidationError("End time must be after start time.")

        if self.doctor and day is not None and start and end:
            exists = DoctorAvailability.objects.filter(
                doctor=self.doctor,
                day_of_week=day,
                start_time=start,
                end_time=end,
            ).exists()
            if exists:
                raise forms.ValidationError("This schedule window already exists.")

        return cleaned_data


class AppointmentBookingForm(forms.ModelForm):
    """Django ModelForm for validating and booking an appointment."""

    class Meta:
        model = Appointment
        fields = ['doctor', 'date', 'start_time', 'symptoms', 'patient_notes']

    def __init__(self, *args, patient=None, **kwargs):
        self.patient = patient
        super().__init__(*args, **kwargs)

    def clean(self):
        cleaned_data = super().clean()
        doctor = cleaned_data.get('doctor')
        date = cleaned_data.get('date')
        start_time = cleaned_data.get('start_time')

        if not doctor or not date or not start_time:
            return cleaned_data

        if not doctor.is_approved:
            raise forms.ValidationError("This doctor is not approved yet.")

        if date < datetime.date.today():
            raise forms.ValidationError("Cannot book an appointment for a past date.")

        # Ensure doctor works on this weekday and time
        availability = DoctorAvailability.objects.filter(
            doctor=doctor,
            day_of_week=date.weekday(),
            is_active=True,
            start_time__lte=start_time,
            end_time__gt=start_time,
        ).first()
        if not availability:
            raise forms.ValidationError("Doctor is not available on this day and time.")

        # Prevent double booking the same slot
        slot_taken = Appointment.objects.filter(
            doctor=doctor,
            date=date,
            start_time=start_time,
        ).exclude(status='CANCELLED').exists()
        if slot_taken:
            raise forms.ValidationError("This time slot is already booked. Please choose another slot.")

        # Prevent patient booking two appointments at the same time
        if self.patient:
            patient_busy = Appointment.objects.filter(
                patient=self.patient,
                date=date,
                start_time=start_time,
            ).exclude(status='CANCELLED').exists()
            if patient_busy:
                raise forms.ValidationError("You already have an appointment at this date and time.")

        return cleaned_data

    def save(self, commit=True):
        appointment = super().save(commit=False)
        appointment.patient = self.patient
        appointment.status = 'CONFIRMED'

        # Calculate end_time from doctor's slot_duration_minutes
        start_dt = datetime.datetime.combine(appointment.date, appointment.start_time)
        end_dt = start_dt + datetime.timedelta(minutes=appointment.doctor.slot_duration_minutes)
        appointment.end_time = end_dt.time()

        if commit:
            appointment.save()
        return appointment


class AppointmentCompleteForm(forms.ModelForm):
    """Django ModelForm for a doctor completing a consultation with a prescription."""

    class Meta:
        model = Appointment
        fields = ['doctor_prescription', 'doctor_notes']
