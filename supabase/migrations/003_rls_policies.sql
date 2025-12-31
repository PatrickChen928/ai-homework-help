-- 003_rls_policies.sql
-- Row Level Security policies

-- 启用RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.uploaded_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_embeddings ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = id);

-- Conversations policies
CREATE POLICY "Users can view own conversations" ON public.conversations
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own conversations" ON public.conversations
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own conversations" ON public.conversations
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own conversations" ON public.conversations
    FOR DELETE USING (auth.uid() = user_id);

-- Messages policies
CREATE POLICY "Users can view messages in own conversations" ON public.messages
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.conversations c
            WHERE c.id = conversation_id AND c.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert messages in own conversations" ON public.messages
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.conversations c
            WHERE c.id = conversation_id AND c.user_id = auth.uid()
        )
    );

-- Uploaded images policies
CREATE POLICY "Users can view own uploaded images" ON public.uploaded_images
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can upload own images" ON public.uploaded_images
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own images" ON public.uploaded_images
    FOR DELETE USING (auth.uid() = user_id);

-- Knowledge documents (public read for all authenticated users)
CREATE POLICY "Authenticated users can read knowledge documents" ON public.knowledge_documents
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can read knowledge embeddings" ON public.knowledge_embeddings
    FOR SELECT USING (auth.role() = 'authenticated');

-- Learning records policies
CREATE POLICY "Users can view own learning records" ON public.learning_records
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own learning records" ON public.learning_records
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own learning records" ON public.learning_records
    FOR UPDATE USING (auth.uid() = user_id);

-- Learning sessions policies
CREATE POLICY "Users can view own learning sessions" ON public.learning_sessions
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own learning sessions" ON public.learning_sessions
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own learning sessions" ON public.learning_sessions
    FOR UPDATE USING (auth.uid() = user_id);

-- Storage policies for homework-images bucket
-- Note: Run these in Supabase Dashboard > Storage > Policies
--
-- Policy: Allow authenticated users to upload images to their own folder
-- INSERT: bucket_id = 'homework-images' AND auth.uid()::text = (storage.foldername(name))[1]
--
-- Policy: Allow public read access to uploaded images
-- SELECT: bucket_id = 'homework-images'
--
-- Policy: Allow users to delete their own images
-- DELETE: bucket_id = 'homework-images' AND auth.uid()::text = (storage.foldername(name))[1]
