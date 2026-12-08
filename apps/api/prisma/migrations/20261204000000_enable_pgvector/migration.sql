-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Note: Prisma will manage the remaining tables via `prisma migrate dev` or `prisma db push`.
-- After running `prisma migrate dev`, run this HNSW index if not already created:
-- CREATE INDEX IF NOT EXISTS material_chunks_embedding_hnsw_idx
--   ON material_chunks USING hnsw (embedding vector_cosine_ops);
