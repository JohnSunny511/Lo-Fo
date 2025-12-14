import os
import sys
import django
sys.path.append(os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'lo_fo_system.settings')
django.setup()

from core.models import FoundReport, User

print("--- Recent Found Reports ---")
reports = FoundReport.objects.all().order_by('-created_at')[:5]
for r in reports:
    missing_reporter_username = r.missing_reporter.username if r.missing_reporter else "None"
    print(f"ID: {r.id}, Name: {r.name}, Status: {r.status}, MissingReporter: {missing_reporter_username}")
