import logging
from contextlib import contextmanager

from core.exceptions import CloudUploadError
from core.interface.photo_saver_repository import PhotoSaverRepository

logger = logging.getLogger(__name__)


def delete_stored_file_quietly(
    repository: PhotoSaverRepository, file_url: str | None
) -> None:
    """Delete a file nothing references anymore.

    An orphaned file is harmless, so a storage failure must not turn an
    operation that already succeeded (or its original error) into a storage error.
    """
    if not file_url:
        return
    try:
        repository.delete(file_url)
    except CloudUploadError:
        logger.exception("Could not delete an unreferenced file from storage")


@contextmanager
def stored_file_rollback(repository: PhotoSaverRepository, file_url: str):
    """Delete a freshly stored file when the block that references it fails."""
    try:
        yield
    except Exception:
        delete_stored_file_quietly(repository, file_url)
        raise
