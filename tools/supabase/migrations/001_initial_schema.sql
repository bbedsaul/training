-- Training Content Authoring System v2
-- Initial Database Schema
-- Run this in Supabase SQL Editor

-- ===========================================
-- User Profiles (extends Supabase auth.users)
-- ===========================================
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'author' CHECK (role IN ('admin', 'author', 'reviewer', 'viewer')),
  preferences JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ===========================================
-- Trainings
-- ===========================================
CREATE TABLE IF NOT EXISTS public.trainings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'in_review', 'approved', 'published', 'archived')),
  owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ===========================================
-- Modules
-- ===========================================
CREATE TABLE IF NOT EXISTS public.modules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_id UUID REFERENCES public.trainings(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ===========================================
-- Stickies (Topics within modules)
-- ===========================================
CREATE TABLE IF NOT EXISTS public.stickies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id UUID REFERENCES public.modules(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ===========================================
-- Tasks (Content items)
-- ===========================================
CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sticky_id UUID REFERENCES public.stickies(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('video', 'document', 'audio', 'embed', 'assessment')),
  content JSONB NOT NULL DEFAULT '{}',
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ===========================================
-- Assessment Questions
-- ===========================================
CREATE TABLE IF NOT EXISTS public.assessment_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID REFERENCES public.tasks(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('multiple_choice', 'true_false', 'fill_in_blank', 'matching', 'ordering', 'short_answer')),
  prompt TEXT NOT NULL,
  options JSONB,
  correct_answer JSONB NOT NULL,
  feedback TEXT,
  points INTEGER DEFAULT 10,
  order_index INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ===========================================
-- Knowledge Sources
-- ===========================================
CREATE TABLE IF NOT EXISTS public.knowledge_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('document', 'url', 'text')),
  source_url TEXT,
  content TEXT,
  metadata JSONB DEFAULT '{}',
  status TEXT DEFAULT 'processing' CHECK (status IN ('processing', 'ready', 'error')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ===========================================
-- AI Generations (Job tracking)
-- ===========================================
CREATE TABLE IF NOT EXISTS public.ai_generations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('training', 'module', 'sticky', 'task', 'question', 'content')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  input JSONB NOT NULL,
  output JSONB,
  error TEXT,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ===========================================
-- Training Versions (for workflow)
-- ===========================================
CREATE TABLE IF NOT EXISTS public.training_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  training_id UUID REFERENCES public.trainings(id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  snapshot JSONB NOT NULL,
  change_summary TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ===========================================
-- Indexes for performance
-- ===========================================
CREATE INDEX IF NOT EXISTS idx_trainings_owner ON public.trainings(owner_id);
CREATE INDEX IF NOT EXISTS idx_trainings_status ON public.trainings(status);
CREATE INDEX IF NOT EXISTS idx_modules_training ON public.modules(training_id);
CREATE INDEX IF NOT EXISTS idx_modules_order ON public.modules(training_id, order_index);
CREATE INDEX IF NOT EXISTS idx_stickies_module ON public.stickies(module_id);
CREATE INDEX IF NOT EXISTS idx_stickies_order ON public.stickies(module_id, order_index);
CREATE INDEX IF NOT EXISTS idx_tasks_sticky ON public.tasks(sticky_id);
CREATE INDEX IF NOT EXISTS idx_tasks_order ON public.tasks(sticky_id, order_index);
CREATE INDEX IF NOT EXISTS idx_questions_task ON public.assessment_questions(task_id);
CREATE INDEX IF NOT EXISTS idx_knowledge_user ON public.knowledge_sources(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_generations_user ON public.ai_generations(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_generations_status ON public.ai_generations(status);
CREATE INDEX IF NOT EXISTS idx_training_versions ON public.training_versions(training_id, version_number);

-- ===========================================
-- Enable Row Level Security
-- ===========================================
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trainings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stickies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.knowledge_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_generations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.training_versions ENABLE ROW LEVEL SECURITY;

-- ===========================================
-- RLS Policies - User Profiles
-- ===========================================
CREATE POLICY "Users can view own profile" ON public.user_profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.user_profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.user_profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- ===========================================
-- RLS Policies - Trainings
-- ===========================================
CREATE POLICY "Users can view own trainings" ON public.trainings
  FOR SELECT USING (auth.uid() = owner_id);

CREATE POLICY "Users can create trainings" ON public.trainings
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can update own trainings" ON public.trainings
  FOR UPDATE USING (auth.uid() = owner_id);

CREATE POLICY "Users can delete own trainings" ON public.trainings
  FOR DELETE USING (auth.uid() = owner_id);

-- ===========================================
-- RLS Policies - Modules (via training ownership)
-- ===========================================
CREATE POLICY "Users can view modules of own trainings" ON public.modules
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.trainings
      WHERE trainings.id = modules.training_id
      AND trainings.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can create modules in own trainings" ON public.modules
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.trainings
      WHERE trainings.id = training_id
      AND trainings.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can update modules in own trainings" ON public.modules
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.trainings
      WHERE trainings.id = modules.training_id
      AND trainings.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete modules in own trainings" ON public.modules
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM public.trainings
      WHERE trainings.id = modules.training_id
      AND trainings.owner_id = auth.uid()
    )
  );

-- ===========================================
-- RLS Policies - Stickies (via module -> training ownership)
-- ===========================================
CREATE POLICY "Users can manage stickies in own trainings" ON public.stickies
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.modules
      JOIN public.trainings ON trainings.id = modules.training_id
      WHERE modules.id = stickies.module_id
      AND trainings.owner_id = auth.uid()
    )
  );

-- ===========================================
-- RLS Policies - Tasks (via sticky -> module -> training ownership)
-- ===========================================
CREATE POLICY "Users can manage tasks in own trainings" ON public.tasks
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.stickies
      JOIN public.modules ON modules.id = stickies.module_id
      JOIN public.trainings ON trainings.id = modules.training_id
      WHERE stickies.id = tasks.sticky_id
      AND trainings.owner_id = auth.uid()
    )
  );

-- ===========================================
-- RLS Policies - Assessment Questions
-- ===========================================
CREATE POLICY "Users can manage questions in own trainings" ON public.assessment_questions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.tasks
      JOIN public.stickies ON stickies.id = tasks.sticky_id
      JOIN public.modules ON modules.id = stickies.module_id
      JOIN public.trainings ON trainings.id = modules.training_id
      WHERE tasks.id = assessment_questions.task_id
      AND trainings.owner_id = auth.uid()
    )
  );

-- ===========================================
-- RLS Policies - Knowledge Sources
-- ===========================================
CREATE POLICY "Users can manage own knowledge sources" ON public.knowledge_sources
  FOR ALL USING (auth.uid() = user_id);

-- ===========================================
-- RLS Policies - AI Generations
-- ===========================================
CREATE POLICY "Users can manage own AI generations" ON public.ai_generations
  FOR ALL USING (auth.uid() = user_id);

-- ===========================================
-- RLS Policies - Training Versions
-- ===========================================
CREATE POLICY "Users can view versions of own trainings" ON public.training_versions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.trainings
      WHERE trainings.id = training_versions.training_id
      AND trainings.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can create versions of own trainings" ON public.training_versions
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.trainings
      WHERE trainings.id = training_id
      AND trainings.owner_id = auth.uid()
    )
  );

-- ===========================================
-- Updated_at trigger function
-- ===========================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_trainings_updated_at
  BEFORE UPDATE ON public.trainings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_modules_updated_at
  BEFORE UPDATE ON public.modules
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_stickies_updated_at
  BEFORE UPDATE ON public.stickies
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at
  BEFORE UPDATE ON public.tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_knowledge_sources_updated_at
  BEFORE UPDATE ON public.knowledge_sources
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
