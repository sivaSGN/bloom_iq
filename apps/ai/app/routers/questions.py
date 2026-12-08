from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.db.vector_store import search_similar_chunks
from app.services.embeddings import embed_query
from app.services.gemini import generate_bloom_questions

router = APIRouter()


class GenerateQuestionsRequest(BaseModel):
    course_id: str
    course_name: str
    unit_id: str | None = None
    unit_title: str | None = None
    marks: int
    question_type: str
    bloom_level: str
    count: int
    instructions: str | None = None


@router.post("/generate-questions")
def generate_questions(req: GenerateQuestionsRequest):
    query_text = " ".join(
        part
        for part in [req.course_name, req.unit_title, req.bloom_level, req.instructions]
        if part
    )
    query_vec = embed_query(query_text)
    chunks = search_similar_chunks(
        course_id=req.course_id,
        query_embedding=query_vec,
        unit_id=req.unit_id,
        limit=8,
    )
    if not chunks:
        raise HTTPException(
            status_code=400,
            detail="No indexed course materials found for this course/unit. Upload and index a PDF first.",
        )

    questions = generate_bloom_questions(
        course_name=req.course_name,
        unit_title=req.unit_title,
        marks=req.marks,
        question_type=req.question_type,
        bloom_level=req.bloom_level,
        count=req.count,
        instructions=req.instructions,
        context_chunks=chunks,
    )
    return {"questions": questions}
