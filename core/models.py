from django.db import models
from django.contrib.auth.models import User
import json

class MissingReport(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    name = models.CharField(max_length=100)
    age = models.IntegerField()
    location_last_seen = models.CharField(max_length=255)
    description = models.TextField()
    contact_info = models.CharField(max_length=255)
    image = models.ImageField(upload_to='missing_reports/')
    embedding = models.JSONField(null=True, blank=True)  # Store 128-d vector as list
    created_at = models.DateTimeField(auto_now_add=True)

    def set_embedding(self, embedding_list):
        self.embedding = embedding_list

    def get_embedding(self):
        return self.embedding

    def __str__(self):
        return f"Missing: {self.name}"

class FoundReport(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='found_reports')
    missing_reporter = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='verified_found_reports')
    name = models.CharField(max_length=100, null=True, blank=True) # Added for when identified
    age = models.IntegerField(null=True, blank=True) # Added for when identified
    location_found = models.CharField(max_length=255)
    description = models.TextField()
    image = models.ImageField(upload_to='found_reports/')
    
    STATUS_CHOICES = (
        ('VERIFIED', 'Verified'),
        ('UNCONFIRMED', 'Unconfirmed'),
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='UNCONFIRMED')
    
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Found at {self.location_found}"
