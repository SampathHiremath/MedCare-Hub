from django.contrib.auth import get_user_model
from rest_framework import serializers

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    doctor_profile_id = serializers.SerializerMethodField()
    is_doctor_approved = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'role',
            'phone',
            'date_of_birth',
            'gender',
            'blood_group',
            'address',
            'emergency_contact',
            'timezone',
            'avatar_url',
            'is_staff',
            'doctor_profile_id',
            'is_doctor_approved',
        ]
        read_only_fields = ['id', 'is_staff']

    def get_doctor_profile_id(self, obj):
        if hasattr(obj, 'doctor_profile'):
            return obj.doctor_profile.id
        return None

    def get_is_doctor_approved(self, obj):
        if hasattr(obj, 'doctor_profile'):
            return obj.doctor_profile.is_approved
        return None


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    confirm_password = serializers.CharField(write_only=True, min_length=6)

    # Optional personal info
    date_of_birth = serializers.DateField(required=False, allow_null=True)

    # Doctor specific registration fields
    specialty = serializers.CharField(required=False, allow_blank=True)
    license_number = serializers.CharField(required=False, allow_blank=True)
    experience_years = serializers.IntegerField(required=False, default=1)
    consultation_fee = serializers.DecimalField(max_digits=10, decimal_places=2, required=False, default=50.00)
    slot_duration_minutes = serializers.IntegerField(required=False, default=30)
    clinic_address = serializers.CharField(required=False, allow_blank=True)
    bio = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = User
        fields = [
            'username',
            'email',
            'password',
            'confirm_password',
            'role',
            'first_name',
            'last_name',
            'phone',
            'date_of_birth',
            'gender',
            'specialty',
            'license_number',
            'experience_years',
            'consultation_fee',
            'slot_duration_minutes',
            'clinic_address',
            'bio',
        ]

    def to_internal_value(self, data):
        # Convert empty string date_of_birth to None
        if isinstance(data, dict) and data.get('date_of_birth') == '':
            data = data.copy()
            data['date_of_birth'] = None
        return super().to_internal_value(data)

    def validate(self, attrs):
        if attrs.get('password') != attrs.get('confirm_password'):
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})

        role = attrs.get('role', 'patient')
        if role == 'doctor':
            if not attrs.get('specialty'):
                raise serializers.ValidationError({"specialty": "Specialty is required for doctors."})
            if not attrs.get('license_number'):
                raise serializers.ValidationError({"license_number": "Medical License number is required for doctors."})

        return attrs

    def create(self, validated_data):
        from appointments.models import DoctorProfile

        validated_data.pop('confirm_password')
        specialty = validated_data.pop('specialty', 'General Medicine')
        license_number = validated_data.pop('license_number', '')
        experience_years = validated_data.pop('experience_years', 1)
        consultation_fee = validated_data.pop('consultation_fee', 50.00)
        slot_duration_minutes = validated_data.pop('slot_duration_minutes', 30)
        clinic_address = validated_data.pop('clinic_address', '')
        bio = validated_data.pop('bio', '')

        password = validated_data.pop('password')
        user = User.objects.create_user(**validated_data)
        user.set_password(password)
        user.save()

        if user.role == 'doctor':
            # Create doctor profile (requires admin approval)
            DoctorProfile.objects.create(
                user=user,
                specialty=specialty,
                license_number=license_number,
                experience_years=experience_years,
                consultation_fee=consultation_fee,
                slot_duration_minutes=slot_duration_minutes,
                clinic_address=clinic_address,
                bio=bio,
                is_approved=False,
            )

        return user
