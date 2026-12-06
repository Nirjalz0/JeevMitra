from rest_framework import serializers
from .models import RescueCase, CaseTimeline


class CaseTimelineSerializer(serializers.ModelSerializer):

    updated_by_username = serializers.CharField(
        source='updated_by.username',
        read_only=True
    )

    class Meta:
        model = CaseTimeline

        fields = [
            'id',
            'status',
            'note',
            'updated_by_username',
            'created_at'
        ]


class RescueCaseSerializer(serializers.ModelSerializer):

    reporter_username = serializers.CharField(
        source='reported_by.username',
        read_only=True
    )

    rescuer_username = serializers.CharField(
        source='assigned_rescuer.username',
        read_only=True
    )

    timeline = CaseTimelineSerializer(
        many=True,
        read_only=True
    )

    class Meta:
        model = RescueCase

        fields = [
            'id',
            'reported_by',
            'reporter_username',
            'assigned_rescuer',
            'rescuer_username',
            'animal_type',
            'description',
            'location',
            'photo',
            'urgency',
            'status',
            'timeline',
            'created_at',
            'updated_at'
        ]

        read_only_fields = [
            'id',
            'reported_by',
            'assigned_rescuer',
            'status',
            'created_at',
            'updated_at'
        ]

    def validate_photo(self, value):

        if value and value.size > 5 * 1024 * 1024:
            raise serializers.ValidationError(
                'Image size cannot exceed 5 MB.'
            )

        return value