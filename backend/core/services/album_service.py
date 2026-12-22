from ..models import Album
from ..serializers import AlbumSerializer
from core.dependencies import photo_repository
from core.services.stored_files import (
    delete_stored_file_quietly,
    stored_file_rollback,
)
from core.websocket.utils import send_ws_message_to_user
from core.websocket.messages import WebSocketMessageType
from django.contrib.auth.models import User
from django.db.models import Count
from rest_framework.exceptions import ValidationError
from django.shortcuts import get_object_or_404


class AlbumService:

    @staticmethod
    def getAll():
        return Album.objects.annotate(photo_count=Count("photos")).order_by("id")

    @classmethod
    def createAlbum(cls, raw_data, file):
        serializer = AlbumSerializer(data=raw_data)

        if not serializer.is_valid():
            raise ValidationError(serializer.errors)

        cls._save_with_optional_cover(serializer, file.get("image"))

        cls._broadcast_change(
            WebSocketMessageType.ALBUM_CREATED, {"data": serializer.data}
        )
        return serializer.data

    @classmethod
    def modifyAlbum(cls, id, raw_data, file):
        album = get_object_or_404(Album, pk=id)
        previous_cover_url = album.cover_image
        new_cover = file.get("image")

        serializer = AlbumSerializer(album, data=raw_data, partial=True)

        if not serializer.is_valid():
            raise ValidationError(serializer.errors)

        cls._save_with_optional_cover(serializer, new_cover)

        # Only once the album references the new cover: a failure before this
        # point must leave the album with a working image
        if new_cover:
            delete_stored_file_quietly(photo_repository, previous_cover_url)

        cls._broadcast_change(
            WebSocketMessageType.ALBUM_UPDATED, {"data": serializer.data}
        )
        return serializer.data

    @staticmethod
    def _save_with_optional_cover(serializer, cover_file):
        """Save a validated album; without a file its cover is left unchanged."""
        if not cover_file:
            serializer.save()
            return

        cover_url = photo_repository.save(cover_file)
        with stored_file_rollback(photo_repository, cover_url):
            serializer.save(cover_image=cover_url)

    @staticmethod
    def _broadcast_change(message_type: WebSocketMessageType, message_data: dict):
        """Broadcast an album change to all authenticated users."""
        recipients = User.objects.all().values_list("id", flat=True)

        for uid in recipients:
            send_ws_message_to_user(uid, message_type, message_data)
