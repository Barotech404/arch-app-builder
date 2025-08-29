import pytesseract
from pdf2image import convert_from_path
from PIL import Image
import os
import json

from tqdm import tqdm


def extract_text_from_image(image_path: str) -> str:
    image = Image.open(image_path)
    text = pytesseract.image_to_string(image, lang="eng+fas")
    return text


def extract_text_from_pdf(pdf_path: str) -> str:
    pages = convert_from_path(pdf_path)
    texts = []
    for i, page in enumerate(tqdm(pages, desc="OCR pages")):
        temp_img = f"{pdf_path}_page_{i}.png"
        page.save(temp_img, "PNG")
        texts.append(extract_text_from_image(temp_img))
        os.remove(temp_img)
    return "\n".join(texts)


def fill_dummy_form(extracted_text: str) -> dict:
    # TODO: Implement real NLP mapping. For now, return simple dummy data.
    return {
        "summary": extracted_text[:200],
        "length": len(extracted_text),
    }


def process_document(file_path: str) -> dict:
    ext = os.path.splitext(file_path)[1].lower()
    if ext in [".png", ".jpg", ".jpeg"]:
        text = extract_text_from_image(file_path)
    elif ext == ".pdf":
        text = extract_text_from_pdf(file_path)
    else:
        # For simplicity, read as binary and return placeholder
        text = "Unsupported file type for OCR in stub"

    form_data = fill_dummy_form(text)
    return form_data