from django.urls import path
from .views import (
    SpecialtyListView,
    DoctorListView,
    DoctorDetailView,
    DoctorProfileManageView,
    DoctorAvailabilityManageView,
    DoctorAvailableSlotsView,
    AppointmentListCreateView,
    AppointmentDetailView,
    AppointmentCalendarExportView,
    WaitlistListCreateView,
    ReviewCreateView,
    AISymptomCheckView,
    AdminDashboardStatsView,
    AdminDoctorApprovalView,
    AdminAuditLogView,
    trigger_reminders
)

urlpatterns = [
    # Doctor discovery & public endpoints
    path('specialties/', SpecialtyListView.as_view(), name='specialty-list'),
    path('doctors/', DoctorListView.as_view(), name='doctor-list'),
    path('doctors/<int:pk>/', DoctorDetailView.as_view(), name='doctor-detail'),
    path('doctors/<int:doctor_id>/slots/', DoctorAvailableSlotsView.as_view(), name='doctor-slots'),

    # Doctor schedule & profile management
    path('doctor/profile/', DoctorProfileManageView.as_view(), name='doctor-profile-manage'),
    path('doctor/availabilities/', DoctorAvailabilityManageView.as_view(), name='doctor-availabilities-manage'),

    # Appointments
    path('appointments/', AppointmentListCreateView.as_view(), name='appointment-list-create'),
    path('appointments/<int:pk>/', AppointmentDetailView.as_view(), name='appointment-detail'),
    path('appointments/<int:pk>/calendar/<str:export_format>/', AppointmentCalendarExportView.as_view(), name='appointment-calendar-export'),

    # Waitlist & Reviews
    path('waitlist/', WaitlistListCreateView.as_view(), name='waitlist-list-create'),
    path('reviews/', ReviewCreateView.as_view(), name='review-create'),

    # AI Feature
    path('ai-symptom-check/', AISymptomCheckView.as_view(), name='ai-symptom-check'),

    # Admin Operations & Analytics
    path('admin/stats/', AdminDashboardStatsView.as_view(), name='admin-stats'),
    path('admin/doctors/<int:doctor_id>/action/', AdminDoctorApprovalView.as_view(), name='admin-doctor-approval'),
    path('admin/audit-logs/', AdminAuditLogView.as_view(), name='admin-audit-logs'),
    path('admin/trigger-reminders/', trigger_reminders, name='admin-trigger-reminders'),
]
