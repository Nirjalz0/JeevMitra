from rest_framework.permissions import BasePermission
from accounts.models import User


class IsPublicUser(BasePermission):

    def has_permission(self, request, view):

        return (
            request.user.is_authenticated
            and request.user.role == User.Role.PUBLIC
        )


class IsVerifiedRescuer(BasePermission):

    def has_permission(self, request, view):

        return (
            request.user.is_authenticated
            and request.user.is_active
            and request.user.role == User.Role.RESCUER
            and request.user.is_verified
        )


class IsAdminUser(BasePermission):

    def has_permission(self, request, view):

        return (
            request.user.is_authenticated
            and request.user.is_active
            and request.user.role == User.Role.ADMIN
        )