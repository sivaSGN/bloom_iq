from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from app.db.vector_store import insert_material_chunks
from app.services.embeddings import embed_texts
from app.services.pdf_parser import extract_and_chunk_pdf

router = APIRouter()


@router.post("/ingest")
async def ingest_pdf(
    material_id: str = Form(...),
    course_id: str = Form(...),
    unit_id: str | None = Form(default=None),
    file: UploadFile = File(...),
):
    pdf_bytes = await file.read()
    if not pdf_bytes:
        raise HTTPException(status_code=400, detail="Uploaded PDF is empty")

    chunks, page_count = extract_and_chunk_pdf(pdf_bytes)
    if not chunks:
        raise HTTPException(
            status_code=400,
            detail="No selectable text could be extracted from this PDF.",
        )

    vectors = embed_texts([c["content"] for c in chunks], task_type="RETRIEVAL_DOCUMENT")
    stored = insert_material_chunks(
        material_id=material_id,
        course_id=course_id,
        unit_id=unit_id,
        chunks=chunks,
        embeddings=vectors,
    )

    return {
        "material_id": material_id,
        "chunk_count": stored,
        "page_count": page_count,
    }
