"""Decode, restrict and re-encode untrusted album images without EXIF metadata."""
import io
def sanitized_photo(blob,mime):
    from PIL import Image,ImageOps,UnidentifiedImageError
    allowed={"image/png":"PNG","image/jpeg":"JPEG"}
    if mime not in allowed or not isinstance(blob,bytes) or not 1<=len(blob)<=5_000_000:raise ValueError("invalid image")
    try:
        with Image.open(io.BytesIO(blob)) as source:
            if source.format!=allowed[mime] or getattr(source,"n_frames",1)!=1 or not 1<=source.width*source.height<=16_000_000:raise ValueError("image format or size")
            source.verify()
        with Image.open(io.BytesIO(blob)) as source:
            frame=ImageOps.exif_transpose(source)
            frame.thumbnail((1600,1600))
            rgb=frame.convert("RGB")
            out=io.BytesIO();rgb.save(out,format="JPEG",quality=88,optimize=True)
            return out.getvalue()
    except (OSError,UnidentifiedImageError,Image.DecompressionBombError):raise ValueError("invalid image")
