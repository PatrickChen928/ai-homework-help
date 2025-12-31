-- 002_knowledge_and_learning.sql
-- Knowledge base and learning tracking tables

-- 启用向量扩展
CREATE EXTENSION IF NOT EXISTS vector;

-- 知识库文档表
CREATE TABLE public.knowledge_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject TEXT NOT NULL,
    grade_level TEXT,
    chapter TEXT,
    topic TEXT NOT NULL,
    content TEXT NOT NULL,
    source TEXT,
    difficulty_level INTEGER DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 知识向量表
CREATE TABLE public.knowledge_embeddings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    document_id UUID NOT NULL REFERENCES public.knowledge_documents(id) ON DELETE CASCADE,
    chunk_index INTEGER DEFAULT 0,
    chunk_text TEXT NOT NULL,
    embedding vector(1536), -- OpenAI text-embedding-3-small
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 创建向量索引 (HNSW for better performance)
CREATE INDEX ON public.knowledge_embeddings
USING hnsw (embedding vector_cosine_ops)
WITH (m = 16, ef_construction = 64);

-- 学习记录表
CREATE TABLE public.learning_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    conversation_id UUID REFERENCES public.conversations(id) ON DELETE SET NULL,
    knowledge_point TEXT NOT NULL,
    subject TEXT NOT NULL,
    mastery_level REAL DEFAULT 0,
    attempts INTEGER DEFAULT 1,
    correct_count INTEGER DEFAULT 0,
    last_practiced_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, knowledge_point)
);

-- 学习会话统计表
CREATE TABLE public.learning_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    total_time_seconds INTEGER DEFAULT 0,
    problems_attempted INTEGER DEFAULT 0,
    problems_solved INTEGER DEFAULT 0,
    subjects_studied TEXT[],
    knowledge_points_practiced TEXT[],
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, date)
);

-- 创建索引
CREATE INDEX idx_knowledge_documents_subject ON public.knowledge_documents(subject);
CREATE INDEX idx_knowledge_embeddings_document_id ON public.knowledge_embeddings(document_id);
CREATE INDEX idx_learning_records_user_id ON public.learning_records(user_id);
CREATE INDEX idx_learning_records_knowledge_point ON public.learning_records(knowledge_point);
CREATE INDEX idx_learning_sessions_user_id ON public.learning_sessions(user_id);
CREATE INDEX idx_learning_sessions_date ON public.learning_sessions(date);

-- 向量搜索函数
CREATE OR REPLACE FUNCTION match_knowledge(
    query_embedding vector(1536),
    match_threshold REAL DEFAULT 0.7,
    match_count INTEGER DEFAULT 5,
    filter_subject TEXT DEFAULT NULL,
    filter_grade TEXT DEFAULT NULL
)
RETURNS TABLE (
    id UUID,
    document_id UUID,
    chunk_text TEXT,
    subject TEXT,
    topic TEXT,
    similarity REAL
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT
        ke.id,
        ke.document_id,
        ke.chunk_text,
        kd.subject,
        kd.topic,
        1 - (ke.embedding <=> query_embedding) AS similarity
    FROM public.knowledge_embeddings ke
    JOIN public.knowledge_documents kd ON ke.document_id = kd.id
    WHERE
        1 - (ke.embedding <=> query_embedding) > match_threshold
        AND (filter_subject IS NULL OR kd.subject = filter_subject)
        AND (filter_grade IS NULL OR kd.grade_level = filter_grade)
    ORDER BY ke.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

-- 更新学习记录的函数
CREATE OR REPLACE FUNCTION upsert_learning_record(
    p_user_id UUID,
    p_knowledge_point TEXT,
    p_subject TEXT,
    p_mastery_delta REAL DEFAULT 0.1,
    p_is_correct BOOLEAN DEFAULT TRUE
)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO public.learning_records (
        user_id,
        knowledge_point,
        subject,
        mastery_level,
        attempts,
        correct_count,
        last_practiced_at
    )
    VALUES (
        p_user_id,
        p_knowledge_point,
        p_subject,
        CASE WHEN p_is_correct THEN p_mastery_delta ELSE 0 END,
        1,
        CASE WHEN p_is_correct THEN 1 ELSE 0 END,
        NOW()
    )
    ON CONFLICT (user_id, knowledge_point) DO UPDATE SET
        mastery_level = LEAST(1.0, learning_records.mastery_level +
            CASE WHEN p_is_correct THEN p_mastery_delta ELSE -p_mastery_delta * 0.5 END),
        attempts = learning_records.attempts + 1,
        correct_count = learning_records.correct_count +
            CASE WHEN p_is_correct THEN 1 ELSE 0 END,
        last_practiced_at = NOW(),
        updated_at = NOW();
END;
$$;

-- 更新学习会话统计的函数
CREATE OR REPLACE FUNCTION update_learning_session(
    p_user_id UUID,
    p_time_seconds INTEGER DEFAULT 0,
    p_problems_attempted INTEGER DEFAULT 0,
    p_problems_solved INTEGER DEFAULT 0,
    p_subject TEXT DEFAULT NULL,
    p_knowledge_point TEXT DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO public.learning_sessions (
        user_id,
        date,
        total_time_seconds,
        problems_attempted,
        problems_solved,
        subjects_studied,
        knowledge_points_practiced
    )
    VALUES (
        p_user_id,
        CURRENT_DATE,
        p_time_seconds,
        p_problems_attempted,
        p_problems_solved,
        CASE WHEN p_subject IS NOT NULL THEN ARRAY[p_subject] ELSE NULL END,
        CASE WHEN p_knowledge_point IS NOT NULL THEN ARRAY[p_knowledge_point] ELSE NULL END
    )
    ON CONFLICT (user_id, date) DO UPDATE SET
        total_time_seconds = learning_sessions.total_time_seconds + p_time_seconds,
        problems_attempted = learning_sessions.problems_attempted + p_problems_attempted,
        problems_solved = learning_sessions.problems_solved + p_problems_solved,
        subjects_studied = CASE
            WHEN p_subject IS NOT NULL AND NOT (p_subject = ANY(COALESCE(learning_sessions.subjects_studied, '{}')))
            THEN array_append(COALESCE(learning_sessions.subjects_studied, '{}'), p_subject)
            ELSE learning_sessions.subjects_studied
        END,
        knowledge_points_practiced = CASE
            WHEN p_knowledge_point IS NOT NULL AND NOT (p_knowledge_point = ANY(COALESCE(learning_sessions.knowledge_points_practiced, '{}')))
            THEN array_append(COALESCE(learning_sessions.knowledge_points_practiced, '{}'), p_knowledge_point)
            ELSE learning_sessions.knowledge_points_practiced
        END,
        updated_at = NOW();
END;
$$;
