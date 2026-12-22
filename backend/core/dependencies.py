from core.interface.aws import AwsPhotoSaver
from django.core.exceptions import ImproperlyConfigured
import os
from dotenv import load_dotenv, find_dotenv

__all__ = ["photo_repository"]

load_dotenv(find_dotenv())

environment = os.getenv("PHOTO_STORAGE_TYPE", "AWS")

if environment == "AWS":
    photo_repository = AwsPhotoSaver()
else:
    raise ImproperlyConfigured(f"Unknown PHOTO_STORAGE_TYPE: {environment}")
