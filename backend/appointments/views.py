import datetime
from django.db.models import Count, Q, Avg, Sum
from django.http import HttpResponse
from django.utils import timezone
from rest_framework import status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import (
    DoctorProfile,
    DoctorAvailability,
    Appointment,
    Waitlist,
    Review,
    AuditLog,
    SPECIALTY_CHOICES
)
from .serializers import (
    DoctorProfileListSerializer,
    DoctorProfileDetailSerializer,
    DoctorProfileUpdateSerializer,
    DoctorAvailabilitySerializer,
    AppointmentSerializer,
    BookAppointmentInputSerializer,
    WaitlistSerializer,
    ReviewSerializer,
    AuditLogSerializer
)
from .permissions import (
    IsPatient,
    IsDoctor,
    IsSystemAdmin,
    IsAppointmentParticipant
)
from .concurrency import book_slot_concurrency_safe, SlotConflictException
from .calendar_utils import generate_ics_content, generate_google_calendar_url
from .ai_symptom import analyze_symptoms
from .tasks import notify_waitlist_on_cancellation_task, send_appointment_reminders_task


class SpecialtyListView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        specialties = [choice[0] for choice in SPECIALTY_CHOICES]
        return Response(specialties)


class DoctorListView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        queryset = DoctorProfile.objects.select_related('user').prefetch_related('reviews')

        # Public users only see approved doctors, admin can see all
        is_admin = request.user.is_authenticated and (request.user.role == 'admin' or request.user.is_staff)
        status_filter = request.query_params.get('approved')
        if not is_admin:
            queryset = queryset.filter(is_approved=True)
        elif status_filter == 'false':
            queryset = queryset.filter(is_approved=False)
        elif status_filter == 'true':
            queryset = queryset.filter(is_approved=True)

        specialty = request.query_params.get('specialty')
        if specialty:
            queryset = queryset.filter(specialty__iexact=specialty)

        search = request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(user__first_name__icontains=search) |
                Q(user__last_name__icontains=search) |
                Q(specialty__icontains=search) |
                Q(hospital_affiliation__icontains=search) |
                Q(bio__icontains=search)
            )

        ordering = request.query_params.get('ordering', 'rating')
        if ordering == 'fee_asc':
            queryset = queryset.order_by('consultation_fee')
        elif ordering == 'fee_desc':
            queryset = queryset.order_by('-consultation_fee')
        elif ordering == 'experience':
            queryset = queryset.order_by('-experience_years')
        else:
            # Default: order by creation or rating
            queryset = queryset.order_by('-created_at')

        serializer = DoctorProfileListSerializer(queryset, many=True)
        return Response(serializer.data)


class DoctorDetailView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, pk):
        try:
            doctor = DoctorProfile.objects.select_related('user').prefetch_related(
                'availabilities',
                'reviews__patient'
            ).get(pk=pk)
        except DoctorProfile.DoesNotExist:
            return Response({'error': 'Doctor profile not found.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = DoctorProfileDetailSerializer(doctor)
        return Response(serializer.data)


class DoctorProfileManageView(APIView):
    permission_classes = [IsDoctor]

    def get(self, request):
        doctor = request.user.doctor_profile
        serializer = DoctorProfileDetailSerializer(doctor)
        return Response(serializer.data)

    def patch(self, request):
        doctor = request.user.doctor_profile
        serializer = DoctorProfileUpdateSerializer(doctor, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(DoctorProfileDetailSerializer(doctor).data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class DoctorAvailabilityManageView(APIView):
    permission_classes = [IsDoctor]

    def get(self, request):
        doctor = request.user.doctor_profile
        availabilities = DoctorAvailability.objects.filter(doctor=doctor)
        serializer = DoctorAvailabilitySerializer(availabilities, many=True)
        return Response(serializer.data)

    def post(self, request):
        doctor = request.user.doctor_profile
        data = request.data.copy()
        data['doctor'] = doctor.id
        serializer = DoctorAvailabilitySerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request):
        avail_id = request.query_params.get('id')
        if not avail_id:
            return Response({'error': 'Availability id is required.'}, status=400)
        doctor = request.user.doctor_profile
        DoctorAvailability.objects.filter(doctor=doctor, id=avail_id).delete()
        return Response({'message': 'Availability removed.'})


class DoctorAvailableSlotsView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request, doctor_id):
        """
        Calculates all bookable discrete time slots for a given doctor on a requested date.
        """
        date_str = request.query_params.get('date')
        if not date_str:
            return Response({'error': 'date parameter (YYYY-MM-DD) is required.'}, status=400)

        try:
            target_date = datetime.datetime.strptime(date_str, "%Y-%m-%d").date()
        except ValueError:
            return Response({'error': 'Invalid date format. Use YYYY-MM-DD.'}, status=400)

        today = datetime.date.today()
        if target_date < today:
            return Response({'slots': [], 'message': 'Cannot view slots for past dates.'})

        try:
            doctor = DoctorProfile.objects.get(id=doctor_id, is_approved=True)
        except DoctorProfile.DoesNotExist:
            return Response({'error': 'Doctor profile not found or not approved.'}, status=404)

        day_of_week = target_date.weekday()
        schedules = DoctorAvailability.objects.filter(
            doctor=doctor,
            day_of_week=day_of_week,
            is_active=True
        ).order_by('start_time')

        # Existing booked appointments for this doctor on this day
        existing_appointments = Appointment.objects.filter(
            doctor=doctor,
            date=target_date
        ).exclude(status='CANCELLED').values_list('start_time', flat=True)

        booked_start_times = set(existing_appointments)

        slot_duration = datetime.timedelta(minutes=doctor.slot_duration_minutes)
        generated_slots = []
        now_time = datetime.datetime.now().time() if target_date == today else None

        for schedule in schedules:
            start_dt = datetime.datetime.combine(target_date, schedule.start_time)
            end_dt = datetime.datetime.combine(target_date, schedule.end_time)

            current_slot = start_dt
            while current_slot + slot_duration <= end_dt:
                slot_time = current_slot.time()
                slot_end_time = (current_slot + slot_duration).time()

                is_booked = slot_time in booked_start_times
                is_past = False
                if target_date == today and slot_time <= now_time:
                    is_past = True

                is_available = (not is_booked) and (not is_past)

                generated_slots.append({
                    'start_time': slot_time.strftime('%H:%M'),
                    'end_time': slot_end_time.strftime('%H:%M'),
                    'is_available': is_available,
                    'is_booked': is_booked,
                    'is_past': is_past,
                })

                current_slot += slot_duration

        return Response({
            'doctor_id': doctor.id,
            'doctor_name': doctor.full_name,
            'date': date_str,
            'slot_duration_minutes': doctor.slot_duration_minutes,
            'total_slots': len(generated_slots),
            'available_slots_count': sum(1 for s in generated_slots if s['is_available']),
            'slots': generated_slots
        })


class AppointmentListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        queryset = Appointment.objects.select_related('doctor__user', 'patient', 'review')

        if user.role == 'doctor' and hasattr(user, 'doctor_profile'):
            queryset = queryset.filter(doctor=user.doctor_profile)
        elif user.role == 'patient':
            queryset = queryset.filter(patient=user)
        elif user.role == 'admin' or user.is_staff:
            pass  # Admin sees all
        else:
            queryset = queryset.filter(patient=user)

        status_param = request.query_params.get('status')
        if status_param:
            queryset = queryset.filter(status=status_param.upper())

        date_param = request.query_params.get('date')
        if date_param:
            queryset = queryset.filter(date=date_param)

        timeframe = request.query_params.get('timeframe')
        today = datetime.date.today()
        if timeframe == 'upcoming':
            queryset = queryset.filter(date__gte=today).exclude(status__in=['CANCELLED', 'COMPLETED'])
        elif timeframe == 'past':
            queryset = queryset.filter(Q(date__lt=today) | Q(status__in=['CANCELLED', 'COMPLETED']))

        serializer = AppointmentSerializer(queryset, many=True)
        return Response(serializer.data)

    def post(self, request):
        """
        Concurrency-Safe Booking endpoint.
        """
        serializer = BookAppointmentInputSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data
        try:
            appointment = book_slot_concurrency_safe(
                doctor_id=data['doctor_id'],
                patient=request.user,
                date=data['date'],
                start_time=data['start_time'],
                patient_notes=data.get('patient_notes', ''),
                symptoms=data.get('symptoms', ''),
                ip_address=request.META.get('REMOTE_ADDR', '')
            )

            AuditLog.objects.create(
                user=request.user,
                action='APPOINTMENT_BOOKED',
                ip_address=request.META.get('REMOTE_ADDR', ''),
                details={
                    'appointment_id': appointment.id,
                    'doctor_id': appointment.doctor_id,
                    'date': str(appointment.date),
                    'start_time': str(appointment.start_time)
                }
            )

            return Response(AppointmentSerializer(appointment).data, status=status.HTTP_201_CREATED)

        except SlotConflictException as e:
            return Response(
                {'error': str(e), 'conflict': True},
                status=status.HTTP_409_CONFLICT
            )
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


class AppointmentDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsAppointmentParticipant]

    def get_object(self, pk):
        try:
            obj = Appointment.objects.select_related('doctor__user', 'patient', 'review').get(pk=pk)
            self.check_object_permissions(self.request, obj)
            return obj
        except Appointment.DoesNotExist:
            return None

    def get(self, request, pk):
        appointment = self.get_object(pk)
        if not appointment:
            return Response({'error': 'Appointment not found.'}, status=404)
        serializer = AppointmentSerializer(appointment)
        return Response(serializer.data)

    def patch(self, request, pk):
        appointment = self.get_object(pk)
        if not appointment:
            return Response({'error': 'Appointment not found.'}, status=404)

        user = request.user
        action = request.data.get('action')

        if action == 'cancel':
            reason = request.data.get('cancellation_reason', 'Cancelled by user')
            appointment.status = 'CANCELLED'
            appointment.cancellation_reason = reason
            appointment.cancelled_by = user
            appointment.save(update_fields=['status', 'cancellation_reason', 'cancelled_by'])

            AuditLog.objects.create(
                user=user,
                action='APPOINTMENT_CANCELLED',
                ip_address=request.META.get('REMOTE_ADDR', ''),
                details={
                    'appointment_id': appointment.id,
                    'reason': reason
                }
            )

            # Trigger waitlist notification for this open slot
            try:
                notify_waitlist_on_cancellation_task.delay(
                    doctor_id=appointment.doctor_id,
                    date_str=str(appointment.date),
                    cancelled_slot_time=appointment.start_time.strftime('%H:%M')
                )
            except Exception:
                # If Celery worker/broker isn't active, execute synchronously as fallback
                notify_waitlist_on_cancellation_task(
                    doctor_id=appointment.doctor_id,
                    date_str=str(appointment.date),
                    cancelled_slot_time=appointment.start_time.strftime('%H:%M')
                )

            return Response(AppointmentSerializer(appointment).data)

        if action == 'complete':
            if user.role != 'doctor' and not user.is_staff:
                return Response({'error': 'Only doctors can complete an appointment.'}, status=403)
            appointment.status = 'COMPLETED'
            if 'doctor_prescription' in request.data:
                appointment.doctor_prescription = request.data['doctor_prescription']
            if 'doctor_notes' in request.data:
                appointment.doctor_notes = request.data['doctor_notes']
            appointment.save()
            return Response(AppointmentSerializer(appointment).data)

        # Allow updating prescription or notes if doctor
        if user.role == 'doctor' and appointment.doctor.user == user:
            if 'doctor_prescription' in request.data:
                appointment.doctor_prescription = request.data['doctor_prescription']
            if 'doctor_notes' in request.data:
                appointment.doctor_notes = request.data['doctor_notes']
            appointment.save(update_fields=['doctor_prescription', 'doctor_notes'])
            return Response(AppointmentSerializer(appointment).data)

        return Response({'error': 'Unrecognized or unauthorized action.'}, status=400)


class AppointmentCalendarExportView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, pk, export_format):
        try:
            appointment = Appointment.objects.select_related('doctor__user', 'patient').get(pk=pk)
        except Appointment.DoesNotExist:
            return Response({'error': 'Appointment not found.'}, status=404)

        if export_format == 'google':
            url = generate_google_calendar_url(appointment)
            return Response({'url': url})
        elif export_format == 'ics':
            ics_text = generate_ics_content(appointment)
            response = HttpResponse(ics_text, content_type='text/calendar; charset=utf-8')
            filename = f"medcare_appointment_{appointment.id}.ics"
            response['Content-Disposition'] = f'attachment; filename="{filename}"'
            return response

        return Response({'error': 'Invalid format. Use "ics" or "google".'}, status=400)


class WaitlistListCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        if user.role == 'patient':
            entries = Waitlist.objects.filter(patient=user)
        elif user.role == 'doctor' and hasattr(user, 'doctor_profile'):
            entries = Waitlist.objects.filter(doctor=user.doctor_profile)
        else:
            entries = Waitlist.objects.all()
        serializer = WaitlistSerializer(entries, many=True)
        return Response(serializer.data)

    def post(self, request):
        doctor_id = request.data.get('doctor_id')
        date = request.data.get('date')
        time_range = request.data.get('preferred_time_range', 'any')

        if not doctor_id or not date:
            return Response({'error': 'doctor_id and date are required.'}, status=400)

        try:
            doctor = DoctorProfile.objects.get(id=doctor_id, is_approved=True)
        except DoctorProfile.DoesNotExist:
            return Response({'error': 'Doctor not found.'}, status=404)

        entry, created = Waitlist.objects.get_or_create(
            doctor=doctor,
            patient=request.user,
            date=date,
            defaults={'preferred_time_range': time_range, 'status': 'WAITING'}
        )

        return Response(WaitlistSerializer(entry).data, status=status.HTTP_201_CREATED)


class ReviewCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        appointment_id = request.data.get('appointment_id')
        rating = request.data.get('rating')
        comment = request.data.get('comment', '')

        if not appointment_id or not rating:
            return Response({'error': 'appointment_id and rating (1-5) are required.'}, status=400)

        try:
            appointment = Appointment.objects.get(id=appointment_id, patient=request.user)
        except Appointment.DoesNotExist:
            return Response({'error': 'Appointment not found or not owned by you.'}, status=404)

        if appointment.status != 'COMPLETED':
            return Response({'error': 'You can only review completed appointments.'}, status=400)

        if hasattr(appointment, 'review'):
            return Response({'error': 'You have already reviewed this appointment.'}, status=400)

        review = Review.objects.create(
            doctor=appointment.doctor,
            patient=request.user,
            appointment=appointment,
            rating=rating,
            comment=comment
        )
        return Response(ReviewSerializer(review).data, status=status.HTTP_201_CREATED)


class AISymptomCheckView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        symptoms_text = request.data.get('symptoms', '')
        result = analyze_symptoms(symptoms_text)
        return Response(result)


class AdminDashboardStatsView(APIView):
    permission_classes = [IsSystemAdmin]

    def get(self, request):
        total_patients = DoctorProfile.objects.count()
        patient_count = Appointment.objects.values('patient').distinct().count()
        total_appointments = Appointment.objects.count()
        approved_doctors = DoctorProfile.objects.filter(is_approved=True).count()
        pending_doctors = DoctorProfile.objects.filter(is_approved=False).count()

        status_counts = dict(
            Appointment.objects.values_list('status').annotate(total=Count('id'))
        )
        completed_count = status_counts.get('COMPLETED', 0)
        cancelled_count = status_counts.get('CANCELLED', 0)
        no_show_count = status_counts.get('NO_SHOW', 0)
        confirmed_count = status_counts.get('CONFIRMED', 0)

        no_show_rate = round((no_show_count / total_appointments * 100), 1) if total_appointments > 0 else 0.0

        # Estimated revenue from completed appointments
        revenue = Appointment.objects.filter(status='COMPLETED').aggregate(
            total=Sum('doctor__consultation_fee')
        )['total'] or 0.0

        # Hourly booking distribution (08:00 to 18:00)
        hourly_distribution = []
        for hour in range(8, 19):
            time_start = datetime.time(hour, 0)
            time_end = datetime.time(hour, 59)
            cnt = Appointment.objects.filter(
                start_time__gte=time_start,
                start_time__lte=time_end
            ).count()
            hourly_distribution.append({
                'hour': f"{hour:02d}:00",
                'count': cnt
            })

        # Top specialties by appointment volume
        top_specialties = list(
            Appointment.objects.values('doctor__specialty')
            .annotate(count=Count('id'))
            .order_by('-count')[:5]
        )

        return Response({
            'total_appointments': total_appointments,
            'confirmed_count': confirmed_count,
            'completed_count': completed_count,
            'cancelled_count': cancelled_count,
            'no_show_count': no_show_count,
            'no_show_rate': no_show_rate,
            'total_revenue': float(revenue),
            'approved_doctors': approved_doctors,
            'pending_doctors': pending_doctors,
            'total_patients': patient_count,
            'hourly_distribution': hourly_distribution,
            'top_specialties': top_specialties,
        })


class AdminDoctorApprovalView(APIView):
    permission_classes = [IsSystemAdmin]

    def post(self, request, doctor_id):
        action = request.data.get('action', 'approve')
        try:
            doctor = DoctorProfile.objects.get(id=doctor_id)
        except DoctorProfile.DoesNotExist:
            return Response({'error': 'Doctor not found.'}, status=404)

        if action == 'approve':
            doctor.is_approved = True
            doctor.save(update_fields=['is_approved'])
            AuditLog.objects.create(
                user=request.user,
                action='DOCTOR_APPROVED',
                ip_address=request.META.get('REMOTE_ADDR', ''),
                details={'doctor_id': doctor.id, 'doctor_name': doctor.full_name}
            )
            return Response({'message': f'Dr. {doctor.user.get_full_name()} has been approved.'})
        elif action == 'reject':
            doctor.is_approved = False
            doctor.save(update_fields=['is_approved'])
            AuditLog.objects.create(
                user=request.user,
                action='DOCTOR_REJECTED',
                ip_address=request.META.get('REMOTE_ADDR', ''),
                details={'doctor_id': doctor.id, 'doctor_name': doctor.full_name}
            )
            return Response({'message': f'Dr. {doctor.user.get_full_name()} has been rejected/suspended.'})

        return Response({'error': 'Invalid action. Use "approve" or "reject".'}, status=400)


class AdminAuditLogView(APIView):
    permission_classes = [IsSystemAdmin]

    def get(self, request):
        logs = AuditLog.objects.select_related('user')[:50]
        serializer = AuditLogSerializer(logs, many=True)
        return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsSystemAdmin])
def trigger_reminders(request):
    """Admin endpoint to manually trigger appointment reminder task."""
    result = send_appointment_reminders_task()
    return Response({'message': 'Reminders processed successfully.', 'result': result})
