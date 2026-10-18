from django.contrib import admin
from .models import (
    DoctorProfile,
    DoctorAvailability,
    Appointment,
    Waitlist,
    Review,
    AuditLog
)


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


@admin.register(Waitlist)
class WaitlistAdmin(admin.ModelAdmin):
    list_display = ['doctor', 'patient', 'date', 'preferred_time_range', 'status', 'created_at']
    list_filter = ['status', 'date']


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ['doctor', 'patient', 'rating', 'created_at']
    list_filter = ['rating']


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ['timestamp', 'user', 'action', 'ip_address']
    list_filter = ['action']
    readonly_fields = ['timestamp', 'user', 'action', 'ip_address', 'details']
