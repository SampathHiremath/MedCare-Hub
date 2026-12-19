from rest_framework import serializers
from accounts.serializers import UserSerializer
from .models import DoctorProfile, DoctorAvailability, Appointment


class DoctorAvailabilitySerializer(serializers.ModelSerializer):
    day_name = serializers.CharField(source='get_day_of_week_display', read_only=True)

    class Meta:
        model = DoctorAvailability
        fields = ['id', 'doctor', 'day_of_week', 'day_name', 'start_time', 'end_time', 'is_active']


class DoctorProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    full_name = serializers.CharField(read_only=True)
    availabilities = DoctorAvailabilitySerializer(many=True, read_only=True)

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
            'is_approved',
            'availabilities',
            'created_at',
        ]


class AppointmentSerializer(serializers.ModelSerializer):
    doctor_name = serializers.CharField(source='doctor.full_name', read_only=True)
    doctor_specialty = serializers.CharField(source='doctor.specialty', read_only=True)
    doctor_fee = serializers.DecimalField(
        source='doctor.consultation_fee', max_digits=10, decimal_places=2, read_only=True
    )
    patient_name = serializers.SerializerMethodField()
    patient_email = serializers.CharField(source='patient.email', read_only=True)
    patient_phone = serializers.CharField(source='patient.phone', read_only=True)
    patient_address = serializers.CharField(source='patient.address', read_only=True)
    patient_gender = serializers.CharField(source='patient.gender', read_only=True)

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
            'patient_address',
            'patient_gender',
            'date',
            'start_time',
            'end_time',
            'status',
            'symptoms',
            'patient_notes',
            'doctor_prescription',
            'doctor_notes',
            'cancellation_reason',
            'created_at',
            'updated_at',
        ]

    def get_patient_name(self, obj):
        return obj.patient.get_full_name() or obj.patient.username
