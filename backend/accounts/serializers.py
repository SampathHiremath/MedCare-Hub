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
            'address',
            'is_staff',
            'doctor_profile_id',
            'is_doctor_approved',
        ]

    def get_doctor_profile_id(self, obj):
        if hasattr(obj, 'doctor_profile'):
            return obj.doctor_profile.id
        return None

    def get_is_doctor_approved(self, obj):
        if hasattr(obj, 'doctor_profile'):
            return obj.doctor_profile.is_approved
        return None
