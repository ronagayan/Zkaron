-- ============================================================
-- Family Cookbook Builder — Phase 1 Schema
-- Run this migration in your Supabase SQL Editor
-- ============================================================

-- ── cookbooks ────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS cookbooks (
  id            UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id       UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title         TEXT        NOT NULL DEFAULT '',
  family_name   TEXT        NOT NULL DEFAULT '',
  about         TEXT        NOT NULL DEFAULT '',
  theme         TEXT        NOT NULL DEFAULT 'warm_kitchen',
  primary_color TEXT        NOT NULL DEFAULT '#C65D3A',
  accent_color  TEXT        NOT NULL DEFAULT '#E8A87C',
  font          TEXT        NOT NULL DEFAULT 'modern',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── recipes ──────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS recipes (
  id            UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  cookbook_id   UUID        NOT NULL REFERENCES cookbooks(id) ON DELETE CASCADE,
  name          TEXT        NOT NULL DEFAULT '',
  ingredients   JSONB       NOT NULL DEFAULT '[]',
  instructions  TEXT        NOT NULL DEFAULT '',
  cook_time     TEXT        NOT NULL DEFAULT '',
  difficulty    TEXT        NOT NULL DEFAULT 'easy'
                            CHECK (difficulty IN ('easy', 'medium', 'hard')),
  servings      TEXT        NOT NULL DEFAULT '',
  dietary_tags  JSONB       NOT NULL DEFAULT '[]',
  photo_url     TEXT        NOT NULL DEFAULT '',
  story         TEXT        NOT NULL DEFAULT '',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── stories ──────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS stories (
  id                  UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  cookbook_id         UUID        NOT NULL REFERENCES cookbooks(id) ON DELETE CASCADE,
  title               TEXT        NOT NULL DEFAULT '',
  content             TEXT        NOT NULL DEFAULT '',
  linked_recipe_ids   JSONB       NOT NULL DEFAULT '[]',
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── auto-update updated_at ───────────────────────────────────

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_cookbooks_updated_at ON cookbooks;
CREATE TRIGGER trg_cookbooks_updated_at
  BEFORE UPDATE ON cookbooks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ── Row Level Security ───────────────────────────────────────

ALTER TABLE cookbooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipes   ENABLE ROW LEVEL SECURITY;
ALTER TABLE stories   ENABLE ROW LEVEL SECURITY;

-- Cookbooks: full CRUD for owner only
CREATE POLICY "cookbooks_select" ON cookbooks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "cookbooks_insert" ON cookbooks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "cookbooks_update" ON cookbooks FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "cookbooks_delete" ON cookbooks FOR DELETE USING (auth.uid() = user_id);

-- Recipes: owner access via cookbook ownership
CREATE POLICY "recipes_all" ON recipes FOR ALL
  USING (
    cookbook_id IN (SELECT id FROM cookbooks WHERE user_id = auth.uid())
  )
  WITH CHECK (
    cookbook_id IN (SELECT id FROM cookbooks WHERE user_id = auth.uid())
  );

-- Stories: owner access via cookbook ownership
CREATE POLICY "stories_all" ON stories FOR ALL
  USING (
    cookbook_id IN (SELECT id FROM cookbooks WHERE user_id = auth.uid())
  )
  WITH CHECK (
    cookbook_id IN (SELECT id FROM cookbooks WHERE user_id = auth.uid())
  );

-- ── Indexes ──────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_cookbooks_user_id    ON cookbooks(user_id);
CREATE INDEX IF NOT EXISTS idx_recipes_cookbook_id  ON recipes(cookbook_id);
CREATE INDEX IF NOT EXISTS idx_stories_cookbook_id  ON stories(cookbook_id);

-- ── Storage bucket (run separately or via Supabase Dashboard) ──
-- In Supabase Dashboard > Storage > New Bucket:
--   Name:  cookbook-photos
--   Public: true  (so photo_url works without signed URLs)
--
-- Or via Supabase SQL:
-- INSERT INTO storage.buckets (id, name, public)
-- VALUES ('cookbook-photos', 'cookbook-photos', true)
-- ON CONFLICT (id) DO NOTHING;
--
-- Storage policy (allow authenticated uploads):
-- CREATE POLICY "auth_upload" ON storage.objects FOR INSERT
--   TO authenticated
--   WITH CHECK (bucket_id = 'cookbook-photos');
-- CREATE POLICY "public_read" ON storage.objects FOR SELECT
--   USING (bucket_id = 'cookbook-photos');
