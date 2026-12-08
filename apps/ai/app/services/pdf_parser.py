import fitz  # PyMuPDF


def extract_and_chunk_pdf(
    pdf_bytes: bytes, chunk_size: int = 1000, overlap: int = 180
) -> tuple[list[dict], int]:
    doc = fitz.open(stream=pdf_bytes, filetype="pdf")
    page_count = len(doc)
    chunks: list[dict] = []
    chunk_index = 0

    for page_idx in range(page_count):
        text = doc[page_idx].get_text("text").strip()
        if not text:
            continue

        start = 0
        while start < len(text):
            end = start + chunk_size
            piece = text[start:end].strip()
            if piece:
                chunks.append(
                    {
                        "page_number": page_idx + 1,
                        "chunk_index": chunk_index,
                        "content": piece,
                    }
                )
                chunk_index += 1
            if end >= len(text):
                break
            start = max(0, end - overlap)

    doc.close()
    return chunks, page_count
