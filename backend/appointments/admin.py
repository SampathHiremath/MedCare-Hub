from django.contrib import admin
from .models import DoctorProfile, DoctorAvailability, Appointment


@admin.register(DoctorProfile)
class DoctorProfileAdmin(admin.ModelAdmin):
    list_display = ['full_name', 'specialty', 'experience_years', 'consultation_fee', 'is_approved']
    list_filter = ['is_approved', 'specialty']
    search_fields = ['user__username', 'user__first_name', 'user__last_name', 'specialty']


@admin.register(DoctorAvailability)
class DoctorAvailabilityAdmin(admin.ModelAdmin):
    list_display = ['doctor', 'day_of_week', 'start_time', 'end_time', 'is_active']
    list_filter = ['day_of_week', 'is_active']


@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = ['id', 'doctor', 'patient', 'date', 'start_time', 'end_time', 'status']
    list_filter = ['status', 'date']
    search_fields = ['doctor__user__username', 'patient__username']
