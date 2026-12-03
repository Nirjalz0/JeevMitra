from rest_framework.permissions import BasePermission
from .models import User


class IsAdminRole(BasePermission):

    message = "Only administrators can access this resource."

    def has_permission(self, request, view):

        user = request.user

        return bool(
            user
            and user.is_authenticated
            and user.is_active
            and user.role == User.Role.ADMIN
        )


class IsVerifiedRescuer(BasePermission):

    message = "Only verified rescuers can access this resource."

    def has_permission(self, request, view):

        user = request.user

        return bool(
            user
            and user.is_authenticated
            and user.role == User.Role.RESCUER
            and user.is_verified
        )


class IsVerifiedShelter(BasePermission):

    message = "Only verified shelters can access this resource."

    def has_permission(self, request, view):

        user = request.user

        return bool(
            user
            and user.is_authenticated
            and user.role == User.Role.SHELTER
            and user.is_verified
        )