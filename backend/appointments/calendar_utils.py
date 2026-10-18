import datetime
import urllib.parse
from django.utils import timezone


def generate_ics_content(appointment) -> str:
    """
    Generates an RFC 5545 compliant iCalendar (.ics) string for an appointment.
    Can be downloaded and imported directly into Apple Calendar, Outlook, Google Calendar.
    """
    start_dt = datetime.datetime.combine(appointment.date, appointment.start_time)
    end_dt = datetime.datetime.combine(appointment.date, appointment.end_time)

    # Format to YYYYMMDDTHHMMSSZ (assuming UTC or local)
    dt_stamp = timezone.now().strftime("%Y%m%dT%H%M%SZ")
    dt_start = start_dt.strftime("%Y%m%dT%H%M%S")
    dt_end = end_dt.strftime("%Y%m%dT%H%M%S")

    uid = f"appointment-{appointment.id}-medcare-hub"
    summary = f"Doctor Consultation: Dr. {appointment.doctor.user.get_full_name()} ({appointment.doctor.specialty})"
    description = (
        f"Medical Consultation with Dr. {appointment.doctor.user.get_full_name()}\\n"
        f"Specialty: {appointment.doctor.specialty}\\n"
        f"Video Telehealth Link: {appointment.video_meeting_link}\\n"
        f"Clinic Address: {appointment.doctor.clinic_address or 'Virtual Consultation'}\\n"
        f"Patient Notes: {appointment.patient_notes or 'None'}"
    )
    location = appointment.video_meeting_link or appointment.doctor.clinic_address or "Online Telehealth"

    ics_content = f"""BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//MedCare Appointment Booking//EN
CALSCALE:GREGORIAN
METHOD:PUBLISH
BEGIN:VEVENT
UID:{uid}
DTSTAMP:{dt_stamp}
DTSTART:{dt_start}
DTEND:{dt_end}
SUMMARY:{summary}
DESCRIPTION:{description}
LOCATION:{location}
STATUS:CONFIRMED
BEGIN:VALARM
ACTION:DISPLAY
DESCRIPTION:Reminder: Medical appointment in 1 hour
TRIGGER:-PT60M
END:VALARM
END:VEVENT
END:VCALENDAR"""
    return ics_content


def generate_google_calendar_url(appointment) -> str:
    """
    Generates a direct Google Calendar 'Add to Calendar' URL.
    """
    start_dt = datetime.datetime.combine(appointment.date, appointment.start_time)
    end_dt = datetime.datetime.combine(appointment.date, appointment.end_time)
    
    dates = f"{start_dt.strftime('%Y%m%dT%H%M%S')}/{end_dt.strftime('%Y%m%dT%H%M%S')}"
    title = f"Medical Appointment: Dr. {appointment.doctor.user.get_full_name()} ({appointment.doctor.specialty})"
    details = (
        f"Telehealth Video Consultation: {appointment.video_meeting_link}\n"
        f"Doctor: Dr. {appointment.doctor.user.get_full_name()}\n"
        f"Clinic: {appointment.doctor.clinic_address}\n"
        f"Status: {appointment.status}"
    )
    location = appointment.video_meeting_link

    params = {
        'action': 'TEMPLATE',
        'text': title,
        'dates': dates,
        'details': details,
        'location': location,
    }
    return f"https://calendar.google.com/calendar/render?{urllib.parse.urlencode(params)}"
