from rest_framework import serializers
from django.contrib.auth.models import User
from .models import MissingReport, FoundReport

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'password')

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password']
        )
        return user

class MissingReportSerializer(serializers.ModelSerializer):
    reporter_name = serializers.CharField(source='user.username', read_only=True)
    class Meta:
        model = MissingReport
        fields = '__all__'
        read_only_fields = ('user', 'embedding', 'created_at', 'reporter_name')

class FoundReportSerializer(serializers.ModelSerializer):
    reporter_name = serializers.CharField(source='user.username', read_only=True)
    missing_reporter_name = serializers.CharField(source='missing_reporter.username', read_only=True)
    class Meta:
        model = FoundReport
        fields = '__all__'
        read_only_fields = ('user', 'created_at', 'reporter_name', 'missing_reporter_name')
