import json
from typing import Any
from fastapi import HTTPException
from google import genai
from google.genai import types
from pydantic import BaseModel
from app.config import settings


BLOOM_VERBS = {
    "REMEMBER": "define, list, recall, state, identify, name",
    "UNDERSTAND": "explain, summarize, classify, compare, interpret, paraphrase",
    "APPLY": "solve, demonstrate, calculate, implement, use, apply",
    "ANALYZE": "analyze, differentiate, examine, contrast, deconstruct, investigate",
    "EVALUATE": "evaluate, justify, critique, assess, defend, recommend",
    "CREATE": "design, formulate, construct, propose, develop, synthesize",
}


class GeneratedQuestionItem(BaseModel):
    text: str
    answer_key: str
    bloom_level: str
    question_type: str
    marks: int


class GeneratedQuestionList(BaseModel):
    questions: list[GeneratedQuestionItem]


def _get_client() -> genai.Client:
    if not settings.gemini_api_key:
        raise HTTPException(
            status_code=500,
            detail="GEMINI_API_KEY is not configured in the AI service.",
        )
    return genai.Client(api_key=settings.gemini_api_key)


def generate_bloom_questions(
    course_name: str,
    unit_title: str | None,
    marks: int,
    question_type: str,
    bloom_level: str,
    count: int,
    instructions: str | None,
    context_chunks: list[dict[str, Any]],
) -> list[dict[str, Any]]:
    client = _get_client()
    verbs = BLOOM_VERBS.get(bloom_level, "analyze, explain")

    context_block = "\n\n".join(
        f"[Source: {c['file_name']}, Page {c['page_number']}]\n{c['content']}"
        for c in context_chunks
    )

    prompt = f"""You are a senior university professor creating examination questions for {course_name}.
{f"Target Unit: {unit_title}" if unit_title else ""}

Requirements:
- Generate exactly {count} distinct university-level questions.
- Bloom's Taxonomy Level: {bloom_level} (use appropriate action verbs such as: {verbs}).
- Question Type: {question_type}.
- Marks per question: {marks}.
- Ground every question strictly in the provided course material excerpts below.
- Include a concise faculty answer key / marking rubric for each question.
{f"- Additional faculty instructions: {instructions}" if instructions else ""}

Course Material Excerpts:
{context_block}
"""

    response = client.models.generate_content(
        model=settings.gemini_model,
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=GeneratedQuestionList,
            temperature=0.4,
        ),
    )

    parsed = json.loads(response.text)
    citations = [
        {
            "material_id": c["material_id"],
            "page_number": c["page_number"],
            "excerpt": c["content"][:220],
        }
        for c in context_chunks[:3]
    ]

    output = []
    for item in parsed.get("questions", [])[:count]:
        output.append(
            {
                "text": item["text"],
                "answer_key": item["answer_key"],
                "bloom_level": bloom_level,
                "question_type": question_type,
                "marks": marks,
                "citations": citations,
            }
        )
    return output


def generate_kai_answer(
    message: str,
    history: list[dict[str, str]],
    context_chunks: list[dict[str, Any]],
) -> str:
    client = _get_client()

    context_block = (
        "\n\n".join(
            f"[Source: {c['file_name']}, Page {c['page_number']}]\n{c['content']}"
            for c in context_chunks
        )
        if context_chunks
        else "No course material chunks matched this query."
    )

    history_block = "\n".join(
        f"{m['role']}: {m['content']}" for m in history[-8:]
    )

    prompt = f"""You are Kai, an academic AI assistant for university faculty in BloomIQ.
Answer the faculty member's question accurately using ONLY the provided course material excerpts.
If the excerpts do not contain the answer, state clearly what is missing from the uploaded materials.
Cite file names and page numbers inline when referencing concepts.

Conversation History:
{history_block}

Course Material Excerpts:
{context_block}

Faculty Question:
{message}
"""

    response = client.models.generate_content(
        model=settings.gemini_model,
        contents=prompt,
        config=types.GenerateContentConfig(temperature=0.3),
    )
    return response.text or "No response generated."
