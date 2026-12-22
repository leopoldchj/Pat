from io import BytesIO

from PIL import Image, ImageOps
from pillow_heif import register_heif_opener

from core.exceptions import InvalidImage

# Lets Pillow decode Apple formats (HEIC/HEIF) uploaded by iPhones
register_heif_opener()

# Formats every browser can display; anything else gets converted
WEB_SAFE_FORMATS = {"JPEG", "PNG", "WEBP", "GIF"}

JPEG_QUALITY = 88

# Everything the Pillow decoders raise on unknown, damaged or oversized files
IMAGE_DECODING_ERRORS = (
    OSError,
    ValueError,
    SyntaxError,
    RuntimeError,
    Image.DecompressionBombError,
)


def normalize_to_web_format(file):
    """Convert an uploaded image to JPEG unless it is already web-displayable.

    Returns the original file untouched for web-safe formats; otherwise returns
    a BytesIO with a .jpg name. Raises InvalidImage when the file cannot be
    decoded: storing it as-is would serve arbitrary content (such as HTML) from
    the application's own origin.
    """
    try:
        img = Image.open(BytesIO(file.read()))
        if img.format in WEB_SAFE_FORMATS:
            file.seek(0)
            return file
        out = _encode_as_jpeg(img)
    except IMAGE_DECODING_ERRORS as error:
        raise InvalidImage("The uploaded file is not a readable image") from error

    base_name = file.name.rsplit(".", 1)[0] if "." in file.name else file.name
    out.name = f"{base_name}.jpg"
    return out


def _encode_as_jpeg(img) -> BytesIO:
    # The EXIF orientation is not written to the new file: apply it to the pixels
    img = ImageOps.exif_transpose(img)

    if img.mode in ("RGBA", "LA", "P"):
        img = img.convert("RGBA")
        background = Image.new("RGB", img.size, (255, 255, 255))
        background.paste(img, mask=img.split()[-1])
        img = background
    elif img.mode != "RGB":
        img = img.convert("RGB")

    out = BytesIO()
    img.save(out, format="JPEG", quality=JPEG_QUALITY)
    out.seek(0)
    return out
