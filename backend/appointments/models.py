import uuid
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
    ('Pulmonology', 'Pulmonology'),
    ('Gastroenterology', 'Gastroenterology'),
    ('Endocrinology', 'Endocrinology'),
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
        related_name='doctor_profile'
    )
    specialty = models.CharField(max_length=100, choices=SPECIALTY_CHOICES, default='General Medicine')
    license_number = models.CharField(max_length=100)
    experience_years = models.PositiveIntegerField(default=1)
    consultation_fee = models.DecimalField(max_digits=10, decimal_places=2, default=50.00)
    slot_duration_minutes = models.PositiveIntegerField(
        default=30,
        help_text="Duration per appointment slot in minutes (15, 30, 45, 60)"
    )
    clinic_address = models.TextField(blank=True)
    bio = models.TextField(blank=True)
    education = models.TextField(blank=True)
    hospital_affiliation = models.CharField(max_length=255, blank=True)
    is_approved = models.BooleanField(
        default=False,
        help_text="Admin approval required before doctor appears in public search"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Dr. {self.user.get_full_name() or self.user.username} ({self.specialty})"

    @property
    def full_name(self):
        name = self.user.get_full_name()
        return f"Dr. {name}" if name else f"Dr. {self.user.username}"

    @property
    def average_rating(self):
        reviews = self.reviews.all()
        if not reviews.exists():
            return 5.0
        total = sum(r.rating for r in reviews)
        return round(total / reviews.count(), 1)

    @property
    def total_reviews(self):
        return self.reviews.count()


class DoctorAvailability(models.Model):
    doctor = models.ForeignKey(
        DoctorProfile,
        on_delete=models.CASCADE,
        related_name='availabilities'
    )
    day_of_week = models.IntegerField(choices=DAY_CHOICES)
    start_time = models.TimeField()
    end_time = models.TimeField()
    is_active = models.BooleanField(default=True)

    class Meta:
        verbose_name_plural = "Doctor Availabilities"
        ordering = ['day_of_week', 'start_time']
        constraints = [
            models.UniqueConstraint(
                fields=['doctor', 'day_of_week', 'start_time', 'end_time'],
                name='unique_doctor_schedule_window'
            )
        ]

    def __str__(self):
        return f"{self.doctor} - {self.get_day_of_week_display()} {self.start_time.strftime('%H:%M')}-{self.end_time.strftime('%H:%M')}"


class Appointment(models.Model):
    STATUS_CHOICES = (
        ('PENDING', 'Pending'),
        ('CONFIRMED', 'Confirmed'),
        ('COMPLETED', 'Completed'),
        ('CANCELLED', 'Cancelled'),
        ('NO_SHOW', 'No Show'),
    )

    doctor = models.ForeignKey(
        DoctorProfile,
        on_delete=models.CASCADE,
        related_name='appointments'
    )
    patient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='patient_appointments'
    )
    date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='CONFIRMED')
    patient_notes = models.TextField(blank=True, help_text="Notes/reason provided by patient")
    symptoms = models.TextField(blank=True)
    doctor_prescription = models.TextField(blank=True)
    doctor_notes = models.TextField(blank=True)
    video_meeting_link = models.CharField(max_length=255, blank=True)
    cancellation_reason = models.TextField(blank=True)
    cancelled_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name='cancelled_appointments'
    )
    reminder_24h_sent = models.BooleanField(default=False)
    reminder_1h_sent = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-date', '-start_time']
        constraints = [
            # Hard database constraint preventing double booking of the same slot for a doctor
            models.UniqueConstraint(
                fields=['doctor', 'date', 'start_time'],
                condition=~models.Q(status='CANCELLED'),
                name='unique_active_doctor_appointment_slot'
            )
        ]

    def __str__(self):
        return f"{self.date} {self.start_time.strftime('%H:%M')} | {self.patient.username} with {self.doctor.full_name} [{self.status}]"

    def save(self, *args, **kwargs):
        if not self.video_meeting_link:
            room_name = f"medcare-{uuid.uuid4().hex[:12]}"
            self.video_meeting_link = f"https://meet.jit.si/{room_name}"
        super().save(*args, **kwargs)


class Waitlist(models.Model):
    STATUS_CHOICES = (
        ('WAITING', 'Waiting'),
        ('NOTIFIED', 'Notified'),
        ('CLAIMED', 'Claimed'),
        ('EXPIRED', 'Expired'),
    )

    doctor = models.ForeignKey(
        DoctorProfile,
        on_delete=models.CASCADE,
        related_name='waitlists'
    )
    patient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='waitlist_entries'
    )
    date = models.DateField()
    preferred_time_range = models.CharField(max_length=50, default='any')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='WAITING')
    notified_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']
        constraints = [
            models.UniqueConstraint(
                fields=['doctor', 'patient', 'date'],
                condition=models.Q(status='WAITING'),
                name='unique_active_waitlist_per_day'
            )
        ]

    def __str__(self):
        return f"Waitlist: {self.patient.username} for {self.doctor.full_name} on {self.date} [{self.status}]"


class Review(models.Model):
    doctor = models.ForeignKey(
        DoctorProfile,
        on_delete=models.CASCADE,
        related_name='reviews'
    )
    patient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='given_reviews'
    )
    appointment = models.OneToOneField(
        Appointment,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='review'
    )
    rating = models.PositiveSmallIntegerField(default=5)
    comment = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.rating}★ by {self.patient.username} for {self.doctor.full_name}"


class AuditLog(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    action = models.CharField(max_length=100)
    ip_address = models.CharField(max_length=50, blank=True)
    details = models.JSONField(default=dict)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-timestamp']

    def __str__(self):
        return f"[{self.timestamp.strftime('%Y-%m-%d %H:%M:%S')}] {self.action} by {self.user}"
