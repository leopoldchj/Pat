from core.models import Album, Photo
from core.serializers import OptionalTargetAlbumSerializer, PhotoSerializer
from core.dependencies import photo_repository
from core.services.stored_files import (
    delete_stored_file_quietly,
    stored_file_rollback,
)
from core.websocket.utils import send_ws_message_to_user
from core.websocket.messages import WebSocketMessageType
from django.contrib.auth.models import User
from django.db.models import Count
from rest_framework.exceptions import NotFound, ValidationError
import logging

logger = logging.getLogger(__name__)


class PhotoService:

    @staticmethod
    def _sanitize_for_log(value) -> str:
        text = str(value)
        return text.replace("\r", "").replace("\n", "")

    @staticmethod
    def _get_album(album_id) -> Album:
        try:
            return Album.objects.get(pk=album_id)
        except Album.DoesNotExist:
            raise NotFound(f"Album with id {album_id} not found")

    @staticmethod
    def _get_photo_in_album(photo_id, album_id) -> Photo:
        try:
            return Photo.objects.get(pk=photo_id, album_id=album_id)
        except Photo.DoesNotExist:
            raise NotFound(f"Photo with id {photo_id} not found in album {album_id}")

    @staticmethod
    def get_photos_by_album_id(album_id):
        try:
            album = Album.objects.annotate(photo_count=Count("photos")).get(pk=album_id)
        except Album.DoesNotExist:
            raise NotFound(f"Album with id {album_id} not found")

        # Going through the album shares its instance between all the photos,
        # so serializing them does not query the album again for each one
        return PhotoSerializer(album.photos.order_by("id"), many=True).data

    @classmethod
    def save_photo(cls, album_id, request):
        """Save a photo and broadcast the upload event."""
        album = cls._get_album(album_id)

        image = request.FILES.get("image")
        if not image:
            raise ValidationError({"image": ["Aucune image fournie."]})

        # Validate before uploading, so a rejected request stores nothing
        serializer = PhotoSerializer(
            data=request.data, context={"request": request, "album": album}
        )
        serializer.is_valid(raise_exception=True)

        image_url = photo_repository.save_within_folder(image, folder_album_id=album_id)
        with stored_file_rollback(photo_repository, image_url):
            photo = serializer.save(album=album, image_url=image_url)
        photo_data = PhotoSerializer(photo).data

        safe_album_id = cls._sanitize_for_log(album_id)
        safe_photo_id = cls._sanitize_for_log(photo.id)
        logger.info(f"Photo uploaded to album {safe_album_id}: {safe_photo_id}")

        # Broadcast the upload event
        cls._broadcast_change(
            WebSocketMessageType.PHOTO_UPLOADED,
            {"data": photo_data, "album_id": album_id},
        )

        return photo_data

    @classmethod
    def delete_photo(cls, photo_id: int, album_id: int) -> None:
        """Delete a photo and its stored file, and broadcast the deletion event."""
        photo = cls._get_photo_in_album(photo_id, album_id)

        deleted_id = photo.id
        photo.delete()
        # After the row: a photo must never reference a missing file
        delete_stored_file_quietly(photo_repository, photo.image_url)

        safe_album_id = cls._sanitize_for_log(album_id)
        safe_deleted_id = cls._sanitize_for_log(deleted_id)
        logger.info(f"Photo deleted from album {safe_album_id}: {safe_deleted_id}")

        # Broadcast the deletion event
        cls._broadcast_change(
            WebSocketMessageType.PHOTO_DELETED, {"id": deleted_id, "album_id": album_id}
        )

    @classmethod
    def update_photo(cls, photo_id: int, album_id: int, data: dict) -> dict:
        """Update a photo and broadcast the update event.

        Supports an optional ``target_album_id`` key in *data* to move the
        photo to another album (pure DB operation, no S3 call).
        """
        photo = cls._get_photo_in_album(photo_id, album_id)

        target_serializer = OptionalTargetAlbumSerializer(data=data)
        target_serializer.is_valid(raise_exception=True)
        target_album_id = target_serializer.validated_data.get("target_album_id")
        is_moved = target_album_id is not None and target_album_id != album_id

        metadata_serializer = PhotoSerializer(photo, data=data, partial=True)
        metadata_serializer.is_valid(raise_exception=True)

        # A single save: the move and the metadata succeed or fail together
        if is_moved:
            photo = metadata_serializer.save(album=cls._get_album(target_album_id))
        else:
            photo = metadata_serializer.save()

        photo_data = PhotoSerializer(photo).data

        safe_album_id = cls._sanitize_for_log(album_id)
        safe_photo_id = cls._sanitize_for_log(photo.id)
        logger.info(f"Photo updated in album {safe_album_id}: {safe_photo_id}")

        if is_moved:
            cls._broadcast_move(photo_data, album_id, target_album_id)
        else:
            cls._broadcast_change(
                WebSocketMessageType.PHOTO_UPDATED,
                {"data": photo_data, "album_id": album_id},
            )

        return photo_data

    @classmethod
    def move_photo_to_album(
        cls, photo_id: int, target_album_id: int, source_album_id: int
    ) -> dict:
        """Move a photo to another album by updating its FK."""
        photo = cls._get_photo_in_album(photo_id, source_album_id)
        target_album = cls._get_album(target_album_id)

        if source_album_id == target_album_id:
            raise ValidationError("La photo est déjà dans cet album.")

        photo.album = target_album
        photo.save()

        photo_data = PhotoSerializer(photo).data

        safe_photo_id = cls._sanitize_for_log(photo_id)
        safe_target = cls._sanitize_for_log(target_album_id)
        logger.info(f"Photo {safe_photo_id} moved to album {safe_target}")

        cls._broadcast_move(photo_data, source_album_id, target_album_id)

        return photo_data

    @classmethod
    def copy_photo_to_album(
        cls, photo_id: int, target_album_id: int, source_album_id: int
    ) -> dict:
        """Copy a photo to another album with S3 server-side copy."""
        photo = cls._get_photo_in_album(photo_id, source_album_id)
        target_album = cls._get_album(target_album_id)

        if source_album_id == target_album_id:
            raise ValidationError("La photo est déjà dans cet album.")

        # S3 server-side copy to a new key
        new_url = photo_repository.copy_file(photo.image_url, target_album_id)

        # Create a new Photo entry pointing to the copied file
        with stored_file_rollback(photo_repository, new_url):
            new_photo = Photo.objects.create(
                album=target_album,
                image_url=new_url,
                caption=photo.caption,
                location=photo.location,
            )

        photo_data = PhotoSerializer(new_photo).data

        safe_photo_id = cls._sanitize_for_log(photo_id)
        safe_target = cls._sanitize_for_log(target_album_id)
        logger.info(f"Photo {safe_photo_id} copied to album {safe_target}")

        cls._broadcast_change(
            WebSocketMessageType.PHOTO_COPIED,
            {"data": photo_data, "album_id": target_album_id},
        )

        return photo_data

    @classmethod
    def _broadcast_move(cls, photo_data: dict, source_album_id, target_album_id):
        cls._broadcast_change(
            WebSocketMessageType.PHOTO_MOVED,
            {
                "data": photo_data,
                "source_album_id": source_album_id,
                "target_album_id": target_album_id,
            },
        )

    @staticmethod
    def _broadcast_change(message_type: WebSocketMessageType, message_data: dict):
        """Broadcast a photo change to all authenticated users."""
        recipients = User.objects.all().values_list("id", flat=True)

        for uid in recipients:
            send_ws_message_to_user(uid, message_type, message_data)
