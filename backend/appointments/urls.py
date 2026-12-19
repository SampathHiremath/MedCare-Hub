from django.urls import path
from .views import (
    specialty_list_view,
    doctor_list_view,
    doctor_detail_view,
    doctor_slots_view,
    doctor_profile_manage_view,
    doctor_availability_manage_view,
    doctor_stats_view,
    doctor_patients_view,
    appointment_list_create_view,
    appointment_detail_view,
    admin_stats_view,
    admin_doctor_approval_view,
)

urlpatterns = [
    # Public doctor discovery
    path('specialties/', specialty_list_view, name='specialty-list'),
    path('doctors/', doctor_list_view, name='doctor-list'),
    path('doctors/<int:pk>/', doctor_detail_view, name='doctor-detail'),
    path('doctors/<int:doctor_id>/slots/', doctor_slots_view, name='doctor-slots'),

    # Doctor portal
    path('doctor/profile/', doctor_profile_manage_view, name='doctor-profile-manage'),
    path('doctor/availabilities/', doctor_availability_manage_view, name='doctor-availabilities-manage'),
    path('doctor/stats/', doctor_stats_view, name='doctor-stats'),
    path('doctor/patients/', doctor_patients_view, name='doctor-patients'),

    # Appointments
    path('appointments/', appointment_list_create_view, name='appointment-list-create'),
    path('appointments/<int:pk>/', appointment_detail_view, name='appointment-detail'),

    # Admin
    path('admin/stats/', admin_stats_view, name='admin-stats'),
    path('admin/doctors/<int:doctor_id>/action/', admin_doctor_approval_view, name='admin-doctor-approval'),
]
