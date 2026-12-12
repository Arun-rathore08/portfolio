"""Synthetic OCR orientation check, no external downloads or user data.
Requires Pillow, pytesseract, Tesseract and English traineddata, DejaVuSans.ttf.
Run: python examples/ocr_orientation_check.py
No cross-engine benchmark is implied.
"""
import platform
from PIL import Image, ImageDraw, ImageFont
import pytesseract


def main():
    font = ImageFont.truetype("DejaVuSans.ttf", 42)
    image = Image.new("RGB", (950, 230), "white")
    draw = ImageDraw.Draw(image)
    draw.text((40, 35), "Invoice AB-102", font=font, fill="black")
    draw.text((40, 110), "Total 125.00", font=font, fill="black")
    rotated = image.transpose(Image.Transpose.ROTATE_90)
    expected = "Invoice AB-102 Total 125.00"
    print("Python:", platform.python_version())
    print("pytesseract:", pytesseract.__version__)
    print("Tesseract:", pytesseract.get_tesseract_version())
    for label, candidate in (("upright", image), ("rotated 90 degrees", rotated),
                             ("corrected", rotated.transpose(Image.Transpose.ROTATE_270))):
        output = pytesseract.image_to_string(candidate, lang="eng", config="--psm 6")
        normalized = " ".join(output.split())
        print(label, repr(output.strip()), "transcript match:", normalized == expected,
              "ID match:", "AB-102" in normalized.split())


if __name__ == "__main__":
    main()
