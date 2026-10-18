from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import (
    DoctorProfile,
    DoctorAvailability,
    Appointment,
    Waitlist,
    Review,
    AuditLog,
    DAY_CHOICES
)
from accounts.serializers import UserSerializer

User = get_user_model()


class DoctorAvailabilitySerializer(serializers.ModelSerializer):
    day_name = serializers.CharField(source='get_day_of_week_display', read_only=True)

    class Meta:
        model = DoctorAvailability
        fields = ['id', 'doctor', 'day_of_week', 'day_name', 'start_time', 'end_time', 'is_active']
        read_only_fields = ['id']


class DoctorProfileListSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    full_name = serializers.CharField(read_only=True)
    average_rating = serializers.FloatField(read_only=True)
    total_reviews = serializers.IntegerField(read_only=True)

    class Meta:
        model = DoctorProfile
        fields = [
            'id',
            'user',
            'full_name',
            'specialty',
            'license_number',
            'experience_years',
            'consultation_fee',
            'slot_duration_minutes',
            'clinic_address',
            'bio',
            'education',
            'hospital_affiliation',
            'is_approved',
            'average_rating',
            'total_reviews',
            'created_at',
        ]


class ReviewSerializer(serializers.ModelSerializer):
    patient_name = serializers.SerializerMethodField()

    class Meta:
        model = Review
        fields = ['id', 'doctor', 'patient', 'patient_name', 'appointment', 'rating', 'comment', 'created_at']
        read_only_fields = ['id', 'patient', 'created_at']

    def get_patient_name(self, obj):
        return obj.patient.get_full_name() or obj.patient.username


class DoctorProfileDetailSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    full_name = serializers.CharField(read_only=True)
    availabilities = DoctorAvailabilitySerializer(many=True, read_only=True)
    reviews = ReviewSerializer(many=True, read_only=True)
    average_rating = serializers.FloatField(read_only=True)
    total_reviews = serializers.IntegerField(read_only=True)

    class Meta:
        model = DoctorProfile
        fields = [
            'id',
            'user',
            'full_name',
            'specialty',
            'license_number',
            'experience_years',
            'consultation_fee',
            'slot_duration_minutes',
            'clinic_address',
            'bio',
            'education',
            'hospital_affiliation',
            'is_approved',
            'availabilities',
            'reviews',
            'average_rating',
            'total_reviews',
            'created_at',
        ]


class DoctorProfileUpdateSerializer(serializers.ModelSerializer):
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
            'education',
            'hospital_affiliation',
        ]


class AppointmentSerializer(serializers.ModelSerializer):
    doctor_name = serializers.CharField(source='doctor.full_name', read_only=True)
    doctor_specialty = serializers.CharField(source='doctor.specialty', read_only=True)
    doctor_fee = serializers.DecimalField(source='doctor.consultation_fee', max_digits=10, decimal_places=2, read_only=True)
    patient_name = serializers.SerializerMethodField()
    patient_email = serializers.CharField(source='patient.email', read_only=True)
    patient_phone = serializers.CharField(source='patient.phone', read_only=True)
    has_review = serializers.SerializerMethodField()

    class Meta:
        model = Appointment
        fields = [
            'id',
            'doctor',
            'doctor_name',
            'doctor_specialty',
            'doctor_fee',
            'patient',
            'patient_name',
            'patient_email',
            'patient_phone',
            'date',
            'start_time',
            'end_time',
            'status',
            'patient_notes',
            'symptoms',
            'doctor_prescription',
            'doctor_notes',
            'video_meeting_link',
            'cancellation_reason',
            'has_review',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'patient',
            'end_time',
            'video_meeting_link',
            'created_at',
            'updated_at',
        ]

    def get_patient_name(self, obj):
        return obj.patient.get_full_name() or obj.patient.username

    def get_has_review(self, obj):
        return hasattr(obj, 'review') and obj.review is not None


class BookAppointmentInputSerializer(serializers.Serializer):
    doctor_id = serializers.IntegerField()
    date = serializers.DateField()
    start_time = serializers.TimeField()
    patient_notes = serializers.CharField(required=False, allow_blank=True, default='')
    symptoms = serializers.CharField(required=False, allow_blank=True, default='')


class WaitlistSerializer(serializers.ModelSerializer):
    doctor_name = serializers.CharField(source='doctor.full_name', read_only=True)
    doctor_specialty = serializers.CharField(source='doctor.specialty', read_only=True)
    patient_name = serializers.SerializerMethodField()

    class Meta:
        model = Waitlist
        fields = [
            'id',
            'doctor',
            'doctor_name',
            'doctor_specialty',
            'patient',
            'patient_name',
            'date',
            'preferred_time_range',
            'status',
            'notified_at',
            'created_at'
        ]
        read_only_fields = ['id', 'patient', 'status', 'notified_at', 'created_at']

    def get_patient_name(self, obj):
        return obj.patient.get_full_name() or obj.patient.username


class AuditLogSerializer(serializers.ModelSerializer):
    user_name = serializers.SerializerMethodField()

    class Meta:
        model = AuditLog
        fields = ['id', 'user', 'user_name', 'action', 'ip_address', 'details', 'timestamp']

    def get_user_name(self, obj):
        if obj.user:
            return obj.user.get_full_name() or obj.user.username
        return "System"
