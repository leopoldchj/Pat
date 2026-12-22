"""API tests with the real URLs, serializers and database: only S3 is faked.

They cover the consistency between the database and the storage, which tests
that mock both cannot see.
"""

from unittest.mock import patch

from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile, TemporaryUploadedFile
from django.test import TestCase
from rest_framework.test import APIClient

from core.exceptions import CloudUploadError
from core.models import Album, BucketPoint, Message, Photo
from core.tests.views.test_media import make_image_bytes
from core.websocket.messages import WebSocketMessageType

BUCKET_URL = "https://bucket.s3.eu-west-3.amazonaws.com"
OLD_COVER_URL = f"{BUCKET_URL}/old_cover.jpg"
TOO_LONG_CAPTION = "x" * 300


class FakePhotoRepository:
    def __init__(self):
        self.files = {OLD_COVER_URL}
        self.is_upload_failing = False
        self.is_delete_failing = False

    def save(self, file):
        if self.is_upload_failing:
            raise CloudUploadError("upload failed")
        file_url = f"{BUCKET_URL}/file_{len(self.files)}.jpg"
        self.files.add(file_url)
        return file_url

    def save_within_folder(self, file, folder_album_id):
        return self.save(file)

    def copy_file(self, source_url, target_album_id):
        return self.save(None)

    def delete(self, file_url):
        if self.is_delete_failing:
            raise CloudUploadError("delete failed")
        self.files.discard(file_url)
        return True


class ApiTestCase(TestCase):
    def setUp(self):
        self.repository = FakePhotoRepository()
        for service in ("album_service", "photo_service"):
            self._start_patch(
                f"core.services.{service}.photo_repository", self.repository
            )
        self.album_events = self._start_patch(
            "core.services.album_service.send_ws_message_to_user"
        )
        self.photo_events = self._start_patch(
            "core.services.photo_service.send_ws_message_to_user"
        )

        self.user = User.objects.create_user(username="leo", password="password")
        self.client = APIClient(raise_request_exception=False)
        self.client.force_authenticate(self.user)

        self.album = Album.objects.create(
            title="Album", description="d", cover_image=OLD_COVER_URL
        )
        self.other_album = Album.objects.create(title="Other", description="d")
        self.photo = Photo.objects.create(
            album=self.album, image_url=f"{BUCKET_URL}/photo.jpg", caption="before"
        )
        self.photo_path = f"/api/photos/{self.album.id}/{self.photo.id}/"

    def _start_patch(self, *args):
        patcher = patch(*args)
        self.addCleanup(patcher.stop)
        return patcher.start()

    @staticmethod
    def _image():
        return SimpleUploadedFile("cover 1.jpg", make_image_bytes(20, 20))


class TestAlbumApi(ApiTestCase):
    def _put(self, **data):
        return self.client.put(f"/api/albums/{self.album.id}/", data)

    def test_givenUploadFailure_whenReplaceCover_thenOldCoverIsKept(self):
        self.repository.is_upload_failing = True

        response = self._put(image=self._image())

        self.assertEqual(response.status_code, 503)
        self.assertIn(OLD_COVER_URL, self.repository.files)

    def test_givenInvalidTitle_whenReplaceCover_thenStorageIsUnchanged(self):
        response = self._put(title="", image=self._image())

        self.assertEqual(response.status_code, 400)
        self.assertEqual(self.repository.files, {OLD_COVER_URL})

    def test_givenNewCover_whenReplaceCover_thenOnlyNewFileRemains(self):
        self._put(image=self._image())

        self.album.refresh_from_db()
        self.assertEqual(self.repository.files, {self.album.cover_image})

    def test_givenOldCoverDeletionFailure_whenReplaceCover_thenSucceeds(self):
        self.repository.is_delete_failing = True

        response = self._put(image=self._image())

        self.assertEqual(response.status_code, 200)

    def test_givenDatabaseFailure_whenCreate_thenUploadedFileIsDeleted(self):
        with patch.object(Album, "save", side_effect=RuntimeError):
            self.client.post("/api/albums/", {"title": "t", "image": self._image()})

        self.assertEqual(self.repository.files, {OLD_COVER_URL})

    def test_givenMissingTitle_whenCreate_thenNothingIsUploaded(self):
        response = self.client.post("/api/albums/", {"image": self._image()})

        self.assertEqual(response.status_code, 400)
        self.assertEqual(self.repository.files, {OLD_COVER_URL})

    def test_givenClientCoverUrl_whenCreate_thenItIsIgnored(self):
        response = self.client.post(
            "/api/albums/",
            {"title": "t", "cover_image": f"{BUCKET_URL}/backups/db.sql"},
        )

        self.assertIsNone(Album.objects.get(pk=response.data["id"]).cover_image)

    def test_givenEmptyDescription_whenUpdate_thenItIsCleared(self):
        response = self._put(description="")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["description"], "")

    def test_givenPhotos_whenList_thenEachAlbumHasItsPhotoCount(self):
        response = self.client.get("/api/albums/")

        self.assertEqual([album["nb_photos"] for album in response.data], [1, 0])

    def test_givenManyAlbums_whenList_thenQueryCountIsConstant(self):
        Album.objects.bulk_create(Album(title=str(i)) for i in range(10))

        with self.assertNumQueries(1):
            self.client.get("/api/albums/")


class TestPhotoApi(ApiTestCase):
    def _upload(self, image, **data):
        return self.client.post(
            f"/api/photos/{self.album.id}/", {"image": image, **data}
        )

    def _patch(self, data, **options):
        return self.client.patch(self.photo_path, data, **options)

    def _last_event(self):
        _, message_type, message_data = self.photo_events.call_args[0]
        return message_type, message_data

    def test_givenImage_whenUpload_thenPhotoReferencesStoredFile(self):
        response = self._upload(self._image())

        self.assertEqual(response.status_code, 201)
        photo = Photo.objects.get(pk=response.data["photo"]["id"])
        self.assertIn(photo.image_url, self.repository.files)

    def test_givenFileSpilledToDisk_whenUpload_thenSucceeds(self):
        image = TemporaryUploadedFile("a.jpg", "image/jpeg", 0, None)
        image.write(make_image_bytes(20, 20))
        image.seek(0)

        with self.settings(FILE_UPLOAD_MAX_MEMORY_SIZE=1):
            response = self._upload(image)

        self.assertEqual(response.status_code, 201)

    def test_givenNoImage_whenUpload_thenReturns400(self):
        response = self.client.post(f"/api/photos/{self.album.id}/", {"caption": "c"})

        self.assertEqual(response.status_code, 400)

    def test_givenInvalidCaption_whenUpload_thenNothingIsUploaded(self):
        response = self._upload(self._image(), caption=TOO_LONG_CAPTION)

        self.assertEqual(response.status_code, 400)
        self.assertEqual(self.repository.files, {OLD_COVER_URL})

    def test_givenDatabaseFailure_whenUpload_thenUploadedFileIsDeleted(self):
        with patch.object(Photo.objects, "create", side_effect=RuntimeError):
            self._upload(self._image())

        self.assertEqual(self.repository.files, {OLD_COVER_URL})

    def test_givenInvalidCaption_whenPatchWithTarget_thenPhotoIsNotMoved(self):
        data = {"target_album_id": self.other_album.id, "caption": TOO_LONG_CAPTION}

        response = self._patch(data, format="json")

        self.assertEqual(response.status_code, 400)
        self.photo.refresh_from_db()
        self.assertEqual(self.photo.album, self.album)

    def test_givenTarget_whenPatch_thenPhotoIsMovedAndUpdated(self):
        data = {"target_album_id": self.other_album.id, "caption": "after"}

        self._patch(data, format="json")

        self.photo.refresh_from_db()
        self.assertEqual(self.photo.album, self.other_album)
        self.assertEqual(self.photo.caption, "after")

    def test_givenTarget_whenPatch_thenBroadcastsMovedEvent(self):
        self._patch({"target_album_id": self.other_album.id}, format="json")

        message_type, message_data = self._last_event()
        self.assertEqual(message_type, WebSocketMessageType.PHOTO_MOVED)
        self.assertEqual(message_data["source_album_id"], self.album.id)
        self.assertEqual(message_data["target_album_id"], self.other_album.id)

    def test_givenNoTarget_whenPatch_thenBroadcastsUpdatedEvent(self):
        self._patch({"caption": "after"}, format="json")

        message_type, _ = self._last_event()
        self.assertEqual(message_type, WebSocketMessageType.PHOTO_UPDATED)

    def test_givenMultipartBody_whenPatch_thenSucceeds(self):
        response = self._patch({"caption": "after"}, format="multipart")

        self.assertEqual(response.status_code, 200)

    def test_givenMalformedBody_whenPatch_thenReturns400(self):
        for body in ([], {"target_album_id": "abc"}, {"target_album_id": [1]}):
            with self.subTest(body=body):
                response = self._patch(body, format="json")

                self.assertEqual(response.status_code, 400)

    def test_givenWrongSourceAlbum_whenMoveOrCopy_thenReturns404(self):
        for action in ("move", "copy"):
            with self.subTest(action=action):
                response = self.client.post(
                    f"/api/photos/{self.other_album.id}/{self.photo.id}/{action}/",
                    {"target_album_id": self.other_album.id},
                )

                self.assertEqual(response.status_code, 404)

    def test_givenDatabaseFailure_whenCopy_thenCopiedFileIsDeleted(self):
        with patch.object(Photo.objects, "create", side_effect=RuntimeError):
            self.client.post(
                f"{self.photo_path}copy/", {"target_album_id": self.other_album.id}
            )

        self.assertEqual(self.repository.files, {OLD_COVER_URL})

    def test_givenPhoto_whenDelete_thenOnlyItsFileIsDeleted(self):
        self.repository.files.add(self.photo.image_url)

        response = self.client.delete(self.photo_path)

        self.assertEqual(response.status_code, 204)
        self.assertEqual(self.repository.files, {OLD_COVER_URL})

    def test_givenDatabaseFailure_whenDelete_thenFileIsKept(self):
        self.repository.files.add(self.photo.image_url)

        with patch.object(Photo, "delete", side_effect=RuntimeError):
            self.client.delete(self.photo_path)

        self.assertIn(self.photo.image_url, self.repository.files)

    def test_givenStorageFailure_whenDelete_thenPhotoIsStillDeleted(self):
        self.repository.is_delete_failing = True

        response = self.client.delete(self.photo_path)

        self.assertEqual(response.status_code, 204)
        self.assertFalse(Photo.objects.filter(pk=self.photo.id).exists())

    def test_givenMissingAlbum_whenList_thenReturns404(self):
        response = self.client.get("/api/photos/9999/")

        self.assertEqual(response.status_code, 404)

    def test_givenManyPhotos_whenList_thenQueryCountIsConstant(self):
        Photo.objects.bulk_create(
            Photo(album=self.album, image_url=f"{BUCKET_URL}/{i}.jpg")
            for i in range(10)
        )

        with self.assertNumQueries(2):
            self.client.get(f"/api/photos/{self.album.id}/")


class TestOtherApi(ApiTestCase):
    def test_givenManyMessages_whenList_thenQueryCountIsConstant(self):
        Message.objects.bulk_create(
            Message(user=self.user, message=str(i)) for i in range(10)
        )

        with self.assertNumQueries(1):
            self.client.get("/api/messages/")

    def test_givenEmptyDescription_whenUpdateBucketPoint_thenItIsCleared(self):
        bucket_point = BucketPoint.objects.create(title="t", description="d")

        response = self.client.put(
            f"/api/bucketpoints/{bucket_point.id}/", {"description": ""}
        )

        self.assertEqual(response.data["description"], "")

    def test_givenUnsupportedMethod_whenRequest_thenReturns405(self):
        requests = [
            ("put", "/api/albums/"),
            ("delete", "/api/albums/"),
            ("get", f"/api/albums/{self.album.id}/"),
            ("delete", f"/api/albums/{self.album.id}/"),
            ("delete", "/api/messages/"),
            ("get", "/api/messages/1/"),
            ("put", "/api/bucketpoints/"),
            ("get", "/api/bucketpoints/1/"),
        ]
        for method, path in requests:
            with self.subTest(method=method, path=path):
                response = getattr(self.client, method)(path)

                self.assertEqual(response.status_code, 405)

    def test_givenAnonymousUser_whenRequest_thenReturns401(self):
        self.client.force_authenticate(None)

        for path in ("/api/albums/", "/api/messages/", "/api/profile/"):
            with self.subTest(path=path):
                self.assertEqual(self.client.get(path).status_code, 401)

    def test_givenSearch_whenAdminList_thenReturns200(self):
        User.objects.create_superuser(username="admin", password="password")
        self.client.force_authenticate(None)
        self.client.login(username="admin", password="password")

        for model in ("message", "photo", "album", "bucketpoint"):
            with self.subTest(model=model):
                response = self.client.get(f"/admin/core/{model}/?q=test")

                self.assertEqual(response.status_code, 200)
