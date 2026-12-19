from django.conf import settings
from django.db import models


SPECIALTY_CHOICES = (
    ('General Medicine', 'General Medicine'),
    ('Cardiology', 'Cardiology'),
    ('Dermatology', 'Dermatology'),
    ('Pediatrics', 'Pediatrics'),
    ('Orthopedics', 'Orthopedics'),
    ('Neurology', 'Neurology'),
    ('Psychiatry', 'Psychiatry'),
    ('Ophthalmology', 'Ophthalmology'),
    ('Gynecology', 'Gynecology'),
    ('ENT', 'ENT (Ear, Nose, Throat)'),
    ('Dentistry', 'Dentistry'),
)

DAY_CHOICES = (
    (0, 'Monday'),
    (1, 'Tuesday'),
    (2, 'Wednesday'),
    (3, 'Thursday'),
    (4, 'Friday'),
    (5, 'Saturday'),
    (6, 'Sunday'),
)


class DoctorProfile(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='doctor_profile',
    )
    specialty = models.CharField(max_length=100, choices=SPECIALTY_CHOICES, default='General Medicine')
    license_number = models.CharField(max_length=100)
    experience_years = models.PositiveIntegerField(default=1)
    consultation_fee = models.DecimalField(max_digits=10, decimal_places=2, default=500.00)
    slot_duration_minutes = models.PositiveIntegerField(default=30)
    clinic_address = models.TextField(blank=True)
    bio = models.TextField(blank=True)
    is_approved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.full_name} ({self.specialty})"

    @property
    def full_name(self):
        name = self.user.get_full_name()
        return f"Dr. {name}" if name else f"Dr. {self.user.username}"


class DoctorAvailability(models.Model):
    doctor = models.ForeignKey(
        DoctorProfile,
        on_delete=models.CASCADE,
        related_name='availabilities',
    )
    day_of_week = models.IntegerField(choices=DAY_CHOICES)
    start_time = models.TimeField()
    end_time = models.TimeField()
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name_plural = 'Doctor Availabilities'
        ordering = ['day_of_week', 'start_time']
        unique_together = ('doctor', 'day_of_week', 'start_time', 'end_time')

    def __str__(self):
        return f"{self.doctor.full_name} - {self.get_day_of_week_display()} {self.start_time.strftime('%H:%M')}-{self.end_time.strftime('%H:%M')}"


class Appointment(models.Model):
    STATUS_CHOICES = (
        ('CONFIRMED', 'Confirmed'),
        ('COMPLETED', 'Completed'),
        ('CANCELLED', 'Cancelled'),
    )

    doctor = models.ForeignKey(
        DoctorProfile,
        on_delete=models.CASCADE,
        related_name='appointments',
    )
    patient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='patient_appointments',
    )
    date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='CONFIRMED')
    symptoms = models.TextField(blank=True)
    patient_notes = models.TextField(blank=True)
    doctor_prescription = models.TextField(blank=True)
    doctor_notes = models.TextField(blank=True)
    cancellation_reason = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-date', '-start_time']

    def __str__(self):
        return f"{self.date} {self.start_time.strftime('%H:%M')} | {self.patient.username} with {self.doctor.full_name} [{self.status}]"
