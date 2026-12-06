from django.contrib import admin

from .models import RescueCase, CaseTimeline


class CaseTimelineInline(admin.TabularInline):

    model = CaseTimeline
    extra = 0
    readonly_fields = ['created_at']


@admin.register(RescueCase)
class RescueCaseAdmin(admin.ModelAdmin):

    list_display = [
        'id',
        'animal_type',
        'location',
        'urgency',
        'status',
        'reported_by',
        'created_at'
    ]

    list_filter = [
        'status',
        'urgency',
        'created_at'
    ]

    search_fields = [
        'animal_type',
        'location',
        'description'
    ]

    inlines = [CaseTimelineInline]


@admin.register(CaseTimeline)
class CaseTimelineAdmin(admin.ModelAdmin):

    list_display = [
        'rescue_case',
        'status',
        'updated_by',
        'created_at'
    ]