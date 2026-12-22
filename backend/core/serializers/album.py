import hashlib

from rest_framework import serializers
from ..models.album import Album
from ..models.photo import Photo
from .. import media_signing


# Media responses are cached as immutable by browsers and nginx: increment this
# when the images served for an unchanged file change
MEDIA_RENDITION_VERSION = 2


def media_cache_buster(file_url: str) -> str:
    versioned_url = f"{MEDIA_RENDITION_VERSION}:{file_url}"
    return hashlib.sha1(versioned_url.encode()).hexdigest()[:8]


class AlbumSerializer(serializers.ModelSerializer):
    nb_photos = serializers.SerializerMethodField()

    class Meta:
        model = Album
        fields = [
            "id",
            "title",
            "description",
            "created_at",
            "updated_at",
            "cover_image",
            "nb_photos",
        ]
        # cover_image is set by the service after the upload: accepting it from
        # clients would let them read or delete any file of the bucket
        read_only_fields = ["created_at", "updated_at", "cover_image"]
        extra_kwargs = {"description": {"allow_blank": True}}

    def to_representation(self, instance):
        data = super().to_representation(instance)
        # The S3 URL stays in DB; the API exposes the backend media proxy instead
        if data.get("cover_image"):
            sig = media_signing.sign(instance.cover_image)
            v = media_cache_buster(instance.cover_image)
            data["cover_image"] = f"/api/media/albums/{instance.id}/cover/{sig}/?v={v}"
        return data

    def get_nb_photos(self, album):
        # Annotated by the services that list albums, to avoid one query per album
        photo_count = getattr(album, "photo_count", None)
        if photo_count is not None:
            return photo_count
        return Photo.objects.filter(album=album).count()

    def create(self, validated_data):
        request = self.context.get("request")
        if request and not request.user.is_authenticated:
            return None
        return super().create(validated_data)
