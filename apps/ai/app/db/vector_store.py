import uuid
from typing import Any
import psycopg
from pgvector.psycopg import register_vector
from app.config import settings


def _normalize_dsn(url: str) -> str:
    # Strip Prisma-specific ?schema=public query parameter if present
    if "?schema=" in url:
        return url.split("?schema=")[0]
    return url


def get_connection() -> psycopg.Connection[Any]:
    conn = psycopg.connect(_normalize_dsn(settings.database_url))
    register_vector(conn)
    return conn


def insert_material_chunks(
    material_id: str,
    course_id: str,
    unit_id: str | None,
    chunks: list[dict[str, Any]],
    embeddings: list[list[float]],
) -> int:
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM material_chunks WHERE material_id = %s::uuid", (material_id,))
            rows = [
                (
                    str(uuid.uuid4()),
                    material_id,
                    course_id,
                    unit_id,
                    chunk["page_number"],
                    chunk["chunk_index"],
                    chunk["content"],
                    vec,
                )
                for chunk, vec in zip(chunks, embeddings)
            ]
            cur.executemany(
                """
                INSERT INTO material_chunks
                  (id, material_id, course_id, unit_id, page_number, chunk_index, content, embedding)
                VALUES (%s::uuid, %s::uuid, %s::uuid, %s::uuid, %s, %s, %s, %s::vector)
                """,
                rows,
            )
        conn.commit()
    return len(chunks)


def search_similar_chunks(
    course_id: str,
    query_embedding: list[float],
    unit_id: str | None = None,
    limit: int = 6,
) -> list[dict[str, Any]]:
    with get_connection() as conn:
        with conn.cursor() as cur:
            if unit_id:
                cur.execute(
                    """
                    SELECT mc.material_id, m.file_name, mc.page_number, mc.content,
                           1 - (mc.embedding <=> %s::vector) AS similarity
                    FROM material_chunks mc
                    JOIN materials m ON m.id = mc.material_id
                    WHERE mc.course_id = %s::uuid AND mc.unit_id = %s::uuid AND mc.embedding IS NOT NULL
                    ORDER BY mc.embedding <=> %s::vector
                    LIMIT %s
                    """,
                    (query_embedding, course_id, unit_id, query_embedding, limit),
                )
            else:
                cur.execute(
                    """
                    SELECT mc.material_id, m.file_name, mc.page_number, mc.content,
                           1 - (mc.embedding <=> %s::vector) AS similarity
                    FROM material_chunks mc
                    JOIN materials m ON m.id = mc.material_id
                    WHERE mc.course_id = %s::uuid AND mc.embedding IS NOT NULL
                    ORDER BY mc.embedding <=> %s::vector
                    LIMIT %s
                    """,
                    (query_embedding, course_id, query_embedding, limit),
                )
            rows = cur.fetchall()

    return [
        {
            "material_id": row[0],
            "file_name": row[1],
            "page_number": row[2],
            "content": row[3],
            "similarity": float(row[4]),
        }
        for row in rows
    ]
