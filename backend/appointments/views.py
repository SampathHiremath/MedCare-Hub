import datetime
from django.db.models import Q, Sum
from rest_framework import status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from .models import DoctorProfile, DoctorAvailability, Appointment, SPECIALTY_CHOICES
from .forms import (
    DoctorProfileForm,
    DoctorAvailabilityForm,
    AppointmentBookingForm,
    AppointmentCompleteForm,
)
from .serializers import (
    DoctorProfileSerializer,
    DoctorAvailabilitySerializer,
    AppointmentSerializer,
)


def is_admin_user(user):
    return user.is_authenticated and (user.role == 'admin' or user.is_staff)


def is_doctor_user(user):
    return user.is_authenticated and user.role == 'doctor' and hasattr(user, 'doctor_profile')


def form_errors_to_dict(form):
    return {field: [str(err) for err in errs] for field, errs in form.errors.items()}


# ---------------------------------------------------------
# Public Doctor Discovery
# ---------------------------------------------------------

@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def specialty_list_view(request):
    return Response([choice[0] for choice in SPECIALTY_CHOICES])


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def doctor_list_view(request):
    queryset = DoctorProfile.objects.select_related('user').prefetch_related('availabilities')

    # Only admins can view unapproved doctors
    if not is_admin_user(request.user):
        queryset = queryset.filter(is_approved=True)
    elif request.query_params.get('approved') == 'true':
        queryset = queryset.filter(is_approved=True)
    elif request.query_params.get('approved') == 'false':
        queryset = queryset.filter(is_approved=False)

    specialty = request.query_params.get('specialty')
    if specialty:
        queryset = queryset.filter(specialty__iexact=specialty)

    search = request.query_params.get('search')
    if search:
        queryset = queryset.filter(
            Q(user__first_name__icontains=search)
            | Q(user__last_name__icontains=search)
            | Q(specialty__icontains=search)
            | Q(clinic_address__icontains=search)
        )

    ordering = request.query_params.get('ordering')
    if ordering == 'fee_asc':
        queryset = queryset.order_by('consultation_fee')
    elif ordering == 'fee_desc':
        queryset = queryset.order_by('-consultation_fee')
    elif ordering == 'experience':
        queryset = queryset.order_by('-experience_years')
    else:
        queryset = queryset.order_by('-created_at')

    return Response(DoctorProfileSerializer(queryset, many=True).data)


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def doctor_detail_view(request, pk):
    try:
        doctor = DoctorProfile.objects.select_related('user').prefetch_related('availabilities').get(pk=pk)
    except DoctorProfile.DoesNotExist:
        return Response({'error': 'Doctor not found.'}, status=status.HTTP_404_NOT_FOUND)

    return Response(DoctorProfileSerializer(doctor).data)


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def doctor_slots_view(request, doctor_id):
    """Generate discrete time slots for a doctor on a given date (YYYY-MM-DD)."""
    date_str = request.query_params.get('date')
    if not date_str:
        return Response({'error': 'date parameter (YYYY-MM-DD) is required.'}, status=400)

    try:
        target_date = datetime.datetime.strptime(date_str, '%Y-%m-%d').date()
    except ValueError:
        return Response({'error': 'Invalid date format. Use YYYY-MM-DD.'}, status=400)

    today = datetime.date.today()
    if target_date < today:
        return Response({'slots': [], 'total_slots': 0, 'available_slots_count': 0})

    try:
        doctor = DoctorProfile.objects.get(id=doctor_id, is_approved=True)
    except DoctorProfile.DoesNotExist:
        return Response({'error': 'Doctor not found or not approved.'}, status=404)

    schedules = DoctorAvailability.objects.filter(
        doctor=doctor,
        day_of_week=target_date.weekday(),
        is_active=True,
    ).order_by('start_time')

    booked_times = set(
        Appointment.objects.filter(doctor=doctor, date=target_date)
        .exclude(status='CANCELLED')
        .values_list('start_time', flat=True)
    )

    slot_duration = datetime.timedelta(minutes=doctor.slot_duration_minutes)
    now_time = datetime.datetime.now().time() if target_date == today else None
    slots = []

    for schedule in schedules:
        current = datetime.datetime.combine(target_date, schedule.start_time)
        end_dt = datetime.datetime.combine(target_date, schedule.end_time)

        while current + slot_duration <= end_dt:
            start_t = current.time()
            end_t = (current + slot_duration).time()
            is_booked = start_t in booked_times
            is_past = target_date == today and start_t <= now_time

            slots.append({
                'start_time': start_t.strftime('%H:%M'),
                'end_time': end_t.strftime('%H:%M'),
                'is_booked': is_booked,
                'is_past': is_past,
                'is_available': (not is_booked) and (not is_past),
            })
            current += slot_duration

    return Response({
        'doctor_id': doctor.id,
        'doctor_name': doctor.full_name,
        'date': date_str,
        'slot_duration_minutes': doctor.slot_duration_minutes,
        'total_slots': len(slots),
        'available_slots_count': sum(1 for s in slots if s['is_available']),
        'slots': slots,
    })


# ---------------------------------------------------------
# Doctor Portal (Profile & Weekly Schedule)
# ---------------------------------------------------------

@api_view(['GET', 'PATCH'])
@permission_classes([permissions.IsAuthenticated])
def doctor_profile_manage_view(request):
    if not is_doctor_user(request.user):
        return Response({'error': 'Doctor access required.'}, status=status.HTTP_403_FORBIDDEN)

    doctor = request.user.doctor_profile
    if request.method == 'GET':
        return Response(DoctorProfileSerializer(doctor).data)

    # Merge partial updates with existing instance data so ModelForm validates cleanly
    data = {
        'specialty': request.data.get('specialty', doctor.specialty),
        'license_number': request.data.get('license_number', doctor.license_number),
        'experience_years': request.data.get('experience_years', doctor.experience_years),
        'consultation_fee': request.data.get('consultation_fee', doctor.consultation_fee),
        'slot_duration_minutes': request.data.get('slot_duration_minutes', doctor.slot_duration_minutes),
        'clinic_address': request.data.get('clinic_address', doctor.clinic_address),
        'bio': request.data.get('bio', doctor.bio),
    }
    form = DoctorProfileForm(data, instance=doctor)
    if form.is_valid():
        doctor = form.save()
        return Response(DoctorProfileSerializer(doctor).data)
    return Response(form_errors_to_dict(form), status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'POST', 'DELETE'])
@permission_classes([permissions.IsAuthenticated])
def doctor_availability_manage_view(request):
    if not is_doctor_user(request.user):
        return Response({'error': 'Doctor access required.'}, status=status.HTTP_403_FORBIDDEN)

    doctor = request.user.doctor_profile

    if request.method == 'GET':
        availabilities = DoctorAvailability.objects.filter(doctor=doctor)
        return Response(DoctorAvailabilitySerializer(availabilities, many=True).data)

    if request.method == 'POST':
        form = DoctorAvailabilityForm(request.data, doctor=doctor)
        if form.is_valid():
            availability = form.save(commit=False)
            availability.doctor = doctor
            availability.save()
            return Response(DoctorAvailabilitySerializer(availability).data, status=status.HTTP_201_CREATED)
        return Response(form_errors_to_dict(form), status=status.HTTP_400_BAD_REQUEST)

    # DELETE
    avail_id = request.query_params.get('id')
    if not avail_id:
        return Response({'error': 'Availability id is required.'}, status=400)
    DoctorAvailability.objects.filter(doctor=doctor, id=avail_id).delete()
    return Response({'message': 'Availability deleted.'})


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def doctor_stats_view(request):
    """Summary metrics for the logged-in doctor's dashboard."""
    if not is_doctor_user(request.user):
        return Response({'error': 'Doctor access required.'}, status=status.HTTP_403_FORBIDDEN)

    doctor = request.user.doctor_profile
    today = datetime.date.today()
    appts = Appointment.objects.filter(doctor=doctor)

    completed_count = appts.filter(status='COMPLETED').count()
    total_earnings = float(completed_count * doctor.consultation_fee)

    return Response({
        'today_count': appts.filter(date=today).exclude(status='CANCELLED').count(),
        'upcoming_count': appts.filter(status='CONFIRMED').count(),
        'completed_count': completed_count,
        'cancelled_count': appts.filter(status='CANCELLED').count(),
        'unique_patients': appts.values('patient').distinct().count(),
        'total_earnings': total_earnings,
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def doctor_patients_view(request):
    """List unique patients who have booked appointments with the logged-in doctor."""
    if not is_doctor_user(request.user):
        return Response({'error': 'Doctor access required.'}, status=status.HTTP_403_FORBIDDEN)

    doctor = request.user.doctor_profile
    appointments = (
        Appointment.objects.filter(doctor=doctor)
        .select_related('patient')
        .order_by('-date', '-start_time')
    )

    search = request.query_params.get('search', '').strip().lower()
    patients_map = {}

    for appt in appointments:
        p = appt.patient
        full_name = p.get_full_name() or p.username
        if search:
            haystack = f"{full_name} {p.phone} {p.email} {p.address}".lower()
            if search not in haystack:
                continue

        if p.id not in patients_map:
            patients_map[p.id] = {
                'id': p.id,
                'name': full_name,
                'email': p.email,
                'phone': p.phone,
                'gender': p.gender,
                'date_of_birth': str(p.date_of_birth) if p.date_of_birth else None,
                'address': p.address,
                'total_visits': 0,
                'completed_visits': 0,
                'last_visit_date': str(appt.date),
                'history': [],
            }

        entry = patients_map[p.id]
        entry['total_visits'] += 1
        if appt.status == 'COMPLETED':
            entry['completed_visits'] += 1
        entry['history'].append({
            'id': appt.id,
            'date': str(appt.date),
            'start_time': appt.start_time.strftime('%H:%M'),
            'status': appt.status,
            'symptoms': appt.symptoms,
            'doctor_prescription': appt.doctor_prescription,
            'doctor_notes': appt.doctor_notes,
        })

    return Response(list(patients_map.values()))


# ---------------------------------------------------------
# Appointments (List, Book, Cancel, Complete)
# ---------------------------------------------------------

@api_view(['GET', 'POST'])
@permission_classes([permissions.IsAuthenticated])
def appointment_list_create_view(request):
    user = request.user

    if request.method == 'GET':
        queryset = Appointment.objects.select_related('doctor__user', 'patient')
        if is_doctor_user(user):
            queryset = queryset.filter(doctor=user.doctor_profile)
        elif not is_admin_user(user):
            queryset = queryset.filter(patient=user)
        return Response(AppointmentSerializer(queryset, many=True).data)

    # POST: book a new appointment via AppointmentBookingForm (ModelForm)
    form = AppointmentBookingForm(request.data, patient=user)
    if form.is_valid():
        appointment = form.save()
        return Response(AppointmentSerializer(appointment).data, status=status.HTTP_201_CREATED)
    return Response(form_errors_to_dict(form), status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PATCH'])
@permission_classes([permissions.IsAuthenticated])
def appointment_detail_view(request, pk):
    try:
        appointment = Appointment.objects.select_related('doctor__user', 'patient').get(pk=pk)
    except Appointment.DoesNotExist:
        return Response({'error': 'Appointment not found.'}, status=status.HTTP_404_NOT_FOUND)

    user = request.user
    is_participant = (
        appointment.patient == user
        or appointment.doctor.user == user
        or is_admin_user(user)
    )
    if not is_participant:
        return Response({'error': 'Not authorized.'}, status=status.HTTP_403_FORBIDDEN)

    if request.method == 'GET':
        return Response(AppointmentSerializer(appointment).data)

    action = request.data.get('action')

    if action == 'cancel':
        if appointment.status == 'COMPLETED':
            return Response({'error': 'Completed appointments cannot be cancelled.'}, status=400)
        appointment.status = 'CANCELLED'
        appointment.cancellation_reason = request.data.get('cancellation_reason', 'Cancelled by user')
        appointment.save(update_fields=['status', 'cancellation_reason', 'updated_at'])
        return Response(AppointmentSerializer(appointment).data)

    if action == 'complete':
        if appointment.doctor.user != user and not is_admin_user(user):
            return Response({'error': 'Only the assigned doctor can complete this appointment.'}, status=403)
        form = AppointmentCompleteForm(request.data, instance=appointment)
        if form.is_valid():
            appointment = form.save(commit=False)
            appointment.status = 'COMPLETED'
            appointment.save()
            return Response(AppointmentSerializer(appointment).data)
        return Response(form_errors_to_dict(form), status=status.HTTP_400_BAD_REQUEST)

    return Response({'error': 'Invalid action. Use "cancel" or "complete".'}, status=400)


# ---------------------------------------------------------
# Admin Operations
# ---------------------------------------------------------

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def admin_stats_view(request):
    if not is_admin_user(request.user):
        return Response({'error': 'Admin access required.'}, status=status.HTTP_403_FORBIDDEN)

    revenue = Appointment.objects.filter(status='COMPLETED').aggregate(
        total=Sum('doctor__consultation_fee')
    )['total'] or 0

    return Response({
        'total_appointments': Appointment.objects.count(),
        'confirmed_count': Appointment.objects.filter(status='CONFIRMED').count(),
        'completed_count': Appointment.objects.filter(status='COMPLETED').count(),
        'cancelled_count': Appointment.objects.filter(status='CANCELLED').count(),
        'approved_doctors': DoctorProfile.objects.filter(is_approved=True).count(),
        'pending_doctors': DoctorProfile.objects.filter(is_approved=False).count(),
        'total_revenue': float(revenue),
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def admin_doctor_approval_view(request, doctor_id):
    if not is_admin_user(request.user):
        return Response({'error': 'Admin access required.'}, status=status.HTTP_403_FORBIDDEN)

    try:
        doctor = DoctorProfile.objects.get(id=doctor_id)
    except DoctorProfile.DoesNotExist:
        return Response({'error': 'Doctor not found.'}, status=404)

    action = request.data.get('action', 'approve')
    if action == 'approve':
        doctor.is_approved = True
        doctor.save(update_fields=['is_approved'])
        return Response({'message': f'{doctor.full_name} has been approved.'})
    elif action == 'reject':
        doctor.is_approved = False
        doctor.save(update_fields=['is_approved'])
        return Response({'message': f'{doctor.full_name} has been suspended.'})

    return Response({'error': 'Invalid action. Use "approve" or "reject".'}, status=400)
