from fastapi import APIRouter
from pydantic import BaseModel
from app.db.vector_store import search_similar_chunks
from app.services.embeddings import embed_query
from app.services.gemini import generate_kai_answer

router = APIRouter()


class ChatHistoryItem(BaseModel):
    role: str
    content: str


class KaiChatRequest(BaseModel):
    course_id: str
    message: str
    history: list[ChatHistoryItem] = []


@router.post("/chat")
def kai_chat(req: KaiChatRequest):
    query_vec = embed_query(req.message)
    chunks = search_similar_chunks(
        course_id=req.course_id,
        query_embedding=query_vec,
        limit=6,
    )

    answer = generate_kai_answer(
        message=req.message,
        history=[m.model_dump() for m in req.history],
        context_chunks=chunks,
    )

    citations = [
        {
            "material_id": c["material_id"],
            "file_name": c["file_name"],
            "page_number": c["page_number"],
            "excerpt": c["content"][:220],
        }
        for c in chunks[:4]
    ]
    return {"answer": answer, "citations": citations}
