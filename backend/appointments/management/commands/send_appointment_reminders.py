from django.core.management.base import BaseCommand
from appointments.tasks import send_appointment_reminders_task


class Command(BaseCommand):
    help = 'Executes 24-hour and 1-hour appointment email reminder scans'

    def handle(self, *args, **options):
        self.stdout.write("Scanning appointments for upcoming reminders...")
        results = send_appointment_reminders_task()
        self.stdout.write(self.style.SUCCESS(
            f"Reminders sent successfully! 24h reminders: {results['24h_reminders']}, 1h reminders: {results['1h_reminders']}"
        ))
