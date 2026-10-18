import datetime
from celery import shared_task
from django.conf import settings
from django.core.mail import send_mail
from django.utils import timezone
from .models import Appointment, Waitlist, AuditLog


@shared_task
def send_appointment_reminders_task():
    """
    Background job triggered periodically (e.g., via Celery Beat or cron).
    Checks appointments needing 24-hour and 1-hour reminders.
    """
    now = timezone.now()
    today = now.date()
    tomorrow = today + datetime.timedelta(days=1)
    results = {'24h_reminders': 0, '1h_reminders': 0}

    # 1. Check 24-hour reminders: Appointments happening tomorrow that haven't been reminded
    appointments_24h = Appointment.objects.filter(
        status='CONFIRMED',
        date=tomorrow,
        reminder_24h_sent=False
    ).select_related('patient', 'doctor__user')

    for appt in appointments_24h:
        subject = f"[Reminder] Appointment with Dr. {appt.doctor.user.get_full_name()} tomorrow"
        body = (
            f"Dear {appt.patient.get_full_name() or appt.patient.username},\n\n"
            f"This is a friendly reminder of your upcoming medical consultation.\n\n"
            f"Doctor: Dr. {appt.doctor.user.get_full_name()} ({appt.doctor.specialty})\n"
            f"Date: {appt.date}\n"
            f"Time: {appt.start_time.strftime('%H:%M')}\n"
            f"Telehealth Video Link: {appt.video_meeting_link}\n\n"
            f"If you need to reschedule or cancel, please do so at least 4 hours in advance.\n\n"
            f"Best regards,\nMedCare Team"
        )
        try:
            send_mail(
                subject=subject,
                message=body,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[appt.patient.email] if appt.patient.email else [],
                fail_silently=True
            )
            appt.reminder_24h_sent = True
            appt.save(update_fields=['reminder_24h_sent'])
            results['24h_reminders'] += 1
        except Exception as e:
            print(f"Error sending 24h reminder for #{appt.id}: {e}")

    # 2. Check 1-hour reminders: Confirmed appointments today starting in approx 1 hour
    current_time = now.time()
    one_hour_later = (now + datetime.timedelta(hours=1)).time()
    two_hours_later = (now + datetime.timedelta(hours=2)).time()

    appointments_1h = Appointment.objects.filter(
        status='CONFIRMED',
        date=today,
        start_time__gte=one_hour_later,
        start_time__lte=two_hours_later,
        reminder_1h_sent=False
    ).select_related('patient', 'doctor__user')

    for appt in appointments_1h:
        subject = f"[URGENT 1-HOUR REMINDER] Medical Appointment with Dr. {appt.doctor.user.get_full_name()}"
        body = (
            f"Dear {appt.patient.get_full_name() or appt.patient.username},\n\n"
            f"Your appointment begins in approximately 1 hour at {appt.start_time.strftime('%H:%M')}.\n\n"
            f"Doctor: Dr. {appt.doctor.user.get_full_name()} ({appt.doctor.specialty})\n"
            f"Telehealth Video Link: {appt.video_meeting_link}\n\n"
            f"Please test your camera and microphone beforehand.\n\n"
            f"Best regards,\nMedCare Team"
        )
        try:
            send_mail(
                subject=subject,
                message=body,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[appt.patient.email] if appt.patient.email else [],
                fail_silently=True
            )
            appt.reminder_1h_sent = True
            appt.save(update_fields=['reminder_1h_sent'])
            results['1h_reminders'] += 1
        except Exception as e:
            print(f"Error sending 1h reminder for #{appt.id}: {e}")

    return results


@shared_task
def notify_waitlist_on_cancellation_task(doctor_id: int, date_str: str, cancelled_slot_time: str):
    """
    When an appointment is cancelled, checks if any patients are on the waitlist for that doctor and date,
    and sends them an automated alert that a slot is now open!
    """
    try:
        date_obj = datetime.datetime.strptime(date_str, "%Y-%m-%d").date()
    except Exception:
        return 0

    waiting_patients = Waitlist.objects.filter(
        doctor_id=doctor_id,
        date=date_obj,
        status='WAITING'
    ).select_related('patient', 'doctor__user')

    notified_count = 0
    for entry in waiting_patients:
        entry.status = 'NOTIFIED'
        entry.notified_at = timezone.now()
        entry.save(update_fields=['status', 'notified_at'])

        subject = f"Slot Available with Dr. {entry.doctor.user.get_full_name()} on {date_str}!"
        body = (
            f"Hello {entry.patient.get_full_name() or entry.patient.username},\n\n"
            f"Good news! A previously booked appointment slot at {cancelled_slot_time} on {date_str} "
            f"with Dr. {entry.doctor.user.get_full_name()} ({entry.doctor.specialty}) has just been cancelled.\n\n"
            f"Because you were on the waitlist, you have been notified first. "
            f"Log in to MedCare immediately to claim this open slot before it is taken!\n\n"
            f"Best regards,\nMedCare Appointment System"
        )
        try:
            send_mail(
                subject=subject,
                message=body,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[entry.patient.email] if entry.patient.email else [],
                fail_silently=True
            )
            notified_count += 1
        except Exception as e:
            print(f"Failed to email waitlist patient {entry.patient.id}: {e}")

    return notified_count
