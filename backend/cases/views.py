from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied

from django.db.models import Q

from .models import RescueCase, CaseTimeline
from .serializers import RescueCaseSerializer

from accounts.models import User


class RescueCaseViewSet(viewsets.ModelViewSet):

    serializer_class = RescueCaseSerializer

    permission_classes = [
        permissions.IsAuthenticated
    ]

    def get_queryset(self):

        queryset = RescueCase.objects.select_related(
            'reported_by',
            'assigned_rescuer'
        ).prefetch_related('timeline')

        # Search
        search = self.request.query_params.get('search')

        if search:
            queryset = queryset.filter(
                Q(animal_type__icontains=search) |
                Q(location__icontains=search) |
                Q(description__icontains=search)
            )

        # Filter by location
        location = self.request.query_params.get('location')

        if location:
            queryset = queryset.filter(
                location__icontains=location
            )

        # Filter by status
        case_status = self.request.query_params.get('status')

        if case_status:
            queryset = queryset.filter(
                status=case_status
            )

        # Filter by urgency
        urgency = self.request.query_params.get('urgency')

        if urgency:
            queryset = queryset.filter(
                urgency=urgency
            )

        return queryset.order_by('-created_at')

    def perform_create(self, serializer):

        user = self.request.user

        if user.role != User.Role.PUBLIC:
            raise PermissionDenied(
                'Only public users can report rescue cases.'
            )

        case = serializer.save(reported_by=user)

        CaseTimeline.objects.create(
            rescue_case=case,
            updated_by=user,
            status=case.status,
            note='Rescue case reported.'
        )

    def create(self, request, *args, **kwargs):

        if request.user.role != User.Role.PUBLIC:
            raise PermissionDenied(
                'Only public users can report cases.'
            )

        return super().create(request, *args, **kwargs)

    def update(self, request, *args, **kwargs):

        if request.user.role != User.Role.ADMIN:
            raise PermissionDenied(
                'Only administrators can edit rescue cases.'
            )

        return super().update(request, *args, **kwargs)

    def destroy(self, request, *args, **kwargs):

        if request.user.role != User.Role.ADMIN:
            raise PermissionDenied(
                'Only administrators can delete rescue cases.'
            )

        return super().destroy(request, *args, **kwargs)

    @action(
        detail=True,
        methods=['post'],
        permission_classes=[permissions.IsAuthenticated]
    )
    def accept(self, request, pk=None):

        user = request.user

        if (
            user.role != User.Role.RESCUER
            or not user.is_verified
            or not user.is_active
        ):
            raise PermissionDenied(
                'Only verified rescuers can accept cases.'
            )

        case = self.get_object()

        if case.status != RescueCase.Status.PENDING:

            return Response(
                {'detail': 'This case is no longer available.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        case.assigned_rescuer = user
        case.status = RescueCase.Status.ACCEPTED
        case.save()

        CaseTimeline.objects.create(
            rescue_case=case,
            updated_by=user,
            status=case.status,
            note='Case accepted by rescuer.'
        )

        return Response(
            RescueCaseSerializer(
                case,
                context={'request': request}
            ).data
        )

    @action(
        detail=True,
        methods=['post'],
        permission_classes=[permissions.IsAuthenticated]
    )
    def update_status(self, request, pk=None):

        user = request.user

        case = self.get_object()

        if user.role == User.Role.RESCUER:

            if (
                not user.is_verified
                or not user.is_active
                or case.assigned_rescuer_id != user.id
            ):
                raise PermissionDenied(
                    'You cannot update this case.'
                )

        elif user.role != User.Role.ADMIN:

            raise PermissionDenied(
                'You are not allowed to update case status.'
            )

        new_status = request.data.get('status')

        allowed_statuses = [
            RescueCase.Status.IN_PROGRESS,
            RescueCase.Status.RESOLVED
        ]

        if new_status not in allowed_statuses:

            return Response(
                {'detail': 'Invalid status.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if case.status not in [
            RescueCase.Status.ACCEPTED,
            RescueCase.Status.IN_PROGRESS
        ]:

            return Response(
                {'detail': 'This case cannot be updated.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        note = request.data.get('note', '')

        case.status = new_status
        case.save()

        CaseTimeline.objects.create(
            rescue_case=case,
            updated_by=user,
            status=new_status,
            note=note
        )

        return Response(
            RescueCaseSerializer(
                case,
                context={'request': request}
            ).data
        )