import { useState, useEffect, useCallback, useRef } from 'react';
import {
  BookOpen, ChefHat, Heart, Palette, Eye,
  LogOut, Save, CheckCircle, Clock, Sparkles,
  Menu, X,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import CookbookInfoSection from './sections/CookbookInfoSection';
import RecipesSection from './sections/RecipesSection';
import StoriesSection from './sections/StoriesSection';
import DesignSection from './sections/DesignSection';
import PreviewSection from './sections/PreviewSection';
import RecipeModal from './modals/RecipeModal';
import StoryModal from './modals/StoryModal';

const SECTIONS = [
  { id: 'info', label: 'מידע על הספר', icon: BookOpen },
  { id: 'recipes', label: 'מתכונים', icon: ChefHat },
  { id: 'stories', label: 'סיפורים', icon: Heart },
  { id: 'design', label: 'עיצוב', icon: Palette },
  { id: 'preview', label: 'תצוגה מקדימה', icon: Eye },
];

const DEFAULT_COOKBOOK = {
  title: '',
  family_name: '',
  about: '',
  theme: 'warm_kitchen',
  primary_color: '#C65D3A',
  accent_color: '#E8A87C',
  font: 'modern',
};

export default function CookbookBuilder() {
  const { user, signOut } = useAuth();
  const [activeSection, setActiveSection] = useState('info');
  const [showPreview, setShowPreview] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [cookbook, setCookbook] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [stories, setStories] = useState([]);

  // Live preview state (updates as user types, before saving)
  const [liveData, setLiveData] = useState({});

  const [editingRecipe, setEditingRecipe] = useState(null);
  const [showRecipeModal, setShowRecipeModal] = useState(false);
  const [editingStory, setEditingStory] = useState(null);
  const [showStoryModal, setShowStoryModal] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState('idle'); // 'idle' | 'saving' | 'saved' | 'error'
  const saveTimerRef = useRef(null);

  // ─── Data loading ───────────────────────────────────────────────────────────

  useEffect(() => {
    if (user) loadData();
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    try {
      // Load or create cookbook
      let { data: books, error: booksErr } = await supabase
        .from('cookbooks')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true })
        .limit(1);

      if (booksErr) throw booksErr;

      let book;
      if (!books || books.length === 0) {
        const { data: newBook, error: createErr } = await supabase
          .from('cookbooks')
          .insert({ ...DEFAULT_COOKBOOK, user_id: user.id })
          .select()
          .single();
        if (createErr) throw createErr;
        book = newBook;
      } else {
        book = books[0];
      }

      setCookbook(book);
      setLiveData(book);

      // Load recipes
      const { data: recipeData } = await supabase
        .from('recipes')
        .select('*')
        .eq('cookbook_id', book.id)
        .order('created_at', { ascending: true });

      setRecipes(recipeData || []);

      // Load stories
      const { data: storyData } = await supabase
        .from('stories')
        .select('*')
        .eq('cookbook_id', book.id)
        .order('created_at', { ascending: true });

      setStories(storyData || []);
    } catch (err) {
      console.error('Error loading cookbook data:', err);
    } finally {
      setLoading(false);
    }
  };

  // ─── Save cookbook ───────────────────────────────────────────────────────────

  const saveCookbook = useCallback(async (updates) => {
    if (!cookbook?.id) return;
    setSaveStatus('saving');
    try {
      const { error } = await supabase
        .from('cookbooks')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', cookbook.id);
      if (error) throw error;
      setCookbook((prev) => ({ ...prev, ...updates }));
      setSaveStatus('saved');
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => setSaveStatus('idle'), 2500);
    } catch (err) {
      console.error('Save error:', err);
      setSaveStatus('error');
    }
  }, [cookbook?.id]);

  // Live preview updater — called by child sections as user types
  const handleLiveUpdate = useCallback((updates) => {
    setLiveData((prev) => ({ ...prev, ...updates }));
  }, []);

  // ─── Recipe handlers ─────────────────────────────────────────────────────────

  const openAddRecipe = () => {
    setEditingRecipe(null);
    setShowRecipeModal(true);
  };

  const openEditRecipe = (recipe) => {
    setEditingRecipe(recipe);
    setShowRecipeModal(true);
  };

  const handleRecipeSaved = (saved) => {
    setRecipes((prev) => {
      const idx = prev.findIndex((r) => r.id === saved.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = saved;
        return next;
      }
      return [...prev, saved];
    });
    setShowRecipeModal(false);
    setEditingRecipe(null);
  };

  const handleDeleteRecipe = async (recipeId) => {
    const { error } = await supabase.from('recipes').delete().eq('id', recipeId);
    if (!error) setRecipes((prev) => prev.filter((r) => r.id !== recipeId));
  };

  // ─── Story handlers ──────────────────────────────────────────────────────────

  const openAddStory = () => {
    setEditingStory(null);
    setShowStoryModal(true);
  };

  const openEditStory = (story) => {
    setEditingStory(story);
    setShowStoryModal(true);
  };

  const handleStorySaved = (saved) => {
    setStories((prev) => {
      const idx = prev.findIndex((s) => s.id === saved.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = saved;
        return next;
      }
      return [...prev, saved];
    });
    setShowStoryModal(false);
    setEditingStory(null);
  };

  const handleDeleteStory = async (storyId) => {
    const { error } = await supabase.from('stories').delete().eq('id', storyId);
    if (!error) setStories((prev) => prev.filter((s) => s.id !== storyId));
  };

  // ─── Render ──────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-warm-50 gap-4" dir="rtl">
        <div className="w-10 h-10 border-2 border-warm-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-stone-500 text-sm">טוען את ספר המתכונים שלכם...</p>
      </div>
    );
  }

  const previewCookbook = { ...cookbook, ...liveData };

  return (
    <div dir="rtl" className="h-screen flex flex-col overflow-hidden bg-warm-50 font-heebo">
      {/* ── Top Header ── */}
      <header className="shrink-0 h-16 bg-white border-b border-stone-200 flex items-center justify-between px-4 sm:px-6 z-20 shadow-card">
        <div className="flex items-center gap-3">
          {/* Mobile sidebar toggle */}
          <button
            className="lg:hidden btn-ghost p-2"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-warm-100 rounded-lg flex items-center justify-center">
              <ChefHat className="w-4 h-4 text-warm-700" />
            </div>
            <span className="font-bold text-stone-800 text-base hidden sm:block">
              {previewCookbook?.title || 'ספר מתכונים משפחתי'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Save indicator */}
          <div className="hidden sm:flex items-center gap-1.5 text-sm min-w-[80px] justify-center">
            {saveStatus === 'saving' && (
              <span className="flex items-center gap-1.5 text-stone-400">
                <Clock className="w-3.5 h-3.5" />
                שומר...
              </span>
            )}
            {saveStatus === 'saved' && (
              <span className="flex items-center gap-1.5 text-green-600">
                <CheckCircle className="w-3.5 h-3.5" />
                נשמר
              </span>
            )}
          </div>

          {/* Preview toggle */}
          <button
            onClick={() => setShowPreview(!showPreview)}
            className={`hidden lg:flex btn-ghost items-center gap-1.5 text-sm ${showPreview ? 'text-warm-700 bg-warm-50' : ''}`}
          >
            <Eye className="w-4 h-4" />
            תצוגה מקדימה
          </button>

          {/* Generate button — disabled Phase 1 */}
          <button
            disabled
            className="flex items-center gap-2 px-4 py-2 bg-stone-100 text-stone-400 rounded-xl text-sm font-medium cursor-not-allowed border border-stone-200"
            title="זמין בקרוב"
          >
            <Sparkles className="w-4 h-4" />
            <span className="hidden sm:inline">יצירת הספר</span>
            <span className="text-xs bg-stone-200 text-stone-500 px-1.5 py-0.5 rounded-md">בקרוב</span>
          </button>

          {/* Signout */}
          <button onClick={signOut} className="btn-ghost p-2" title="יציאה">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* ── Sidebar overlay (mobile) ── */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* ── Right Sidebar (RTL = right side) ── */}
        <aside
          className={`
            shrink-0 w-60 bg-white border-l border-stone-200 flex flex-col z-40
            fixed lg:static inset-y-0 right-0 top-16 lg:top-auto
            transform transition-transform duration-200
            ${sidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
          `}
        >
          <nav className="flex-1 p-3 space-y-1 overflow-y-auto pt-4">
            <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider px-3 mb-3">
              בניית הספר
            </p>
            {SECTIONS.map(({ id, label, icon: Icon }) => {
              const isActive = activeSection === id;
              return (
                <button
                  key={id}
                  onClick={() => {
                    setActiveSection(id);
                    setSidebarOpen(false);
                  }}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-right
                    ${isActive
                      ? 'bg-warm-700 text-white shadow-sm'
                      : 'text-stone-600 hover:bg-stone-50 hover:text-stone-800'
                    }
                  `}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {label}
                  {id === 'recipes' && recipes.length > 0 && (
                    <span className={`mr-auto text-xs px-1.5 py-0.5 rounded-full ${isActive ? 'bg-white/20 text-white' : 'bg-stone-100 text-stone-500'}`}>
                      {recipes.length}
                    </span>
                  )}
                  {id === 'stories' && stories.length > 0 && (
                    <span className={`mr-auto text-xs px-1.5 py-0.5 rounded-full ${isActive ? 'bg-white/20 text-white' : 'bg-stone-100 text-stone-500'}`}>
                      {stories.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* User info */}
          <div className="p-4 border-t border-stone-100">
            <p className="text-xs text-stone-400 truncate">{user?.email}</p>
          </div>
        </aside>

        {/* ── Main Content ── */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto p-6">
            {activeSection === 'info' && (
              <CookbookInfoSection
                cookbook={previewCookbook}
                onSave={saveCookbook}
                onLiveUpdate={handleLiveUpdate}
              />
            )}
            {activeSection === 'recipes' && (
              <RecipesSection
                recipes={recipes}
                onAdd={openAddRecipe}
                onEdit={openEditRecipe}
                onDelete={handleDeleteRecipe}
              />
            )}
            {activeSection === 'stories' && (
              <StoriesSection
                stories={stories}
                recipes={recipes}
                onAdd={openAddStory}
                onEdit={openEditStory}
                onDelete={handleDeleteStory}
              />
            )}
            {activeSection === 'design' && (
              <DesignSection
                cookbook={previewCookbook}
                onSave={saveCookbook}
                onLiveUpdate={handleLiveUpdate}
              />
            )}
            {activeSection === 'preview' && (
              <div className="lg:hidden">
                <PreviewSection cookbook={previewCookbook} recipes={recipes} />
              </div>
            )}
            {activeSection === 'preview' && (
              <div className="hidden lg:block">
                <PreviewSection cookbook={previewCookbook} recipes={recipes} />
              </div>
            )}
          </div>
        </main>

        {/* ── Left Preview Panel (RTL = left side) — desktop only ── */}
        {showPreview && activeSection !== 'preview' && (
          <aside className="hidden lg:flex shrink-0 w-80 border-r border-stone-200 bg-stone-50 flex-col overflow-hidden">
            <div className="shrink-0 px-4 py-3 border-b border-stone-200 bg-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-stone-500" />
                <span className="text-sm font-medium text-stone-600">תצוגה מקדימה</span>
              </div>
              <span className="text-xs text-stone-400 bg-stone-100 px-2 py-0.5 rounded-full">חיה</span>
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              <div className="origin-top scale-[0.72] w-[139%] -mr-[39%]">
                <PreviewSection cookbook={previewCookbook} recipes={recipes} compact />
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* ── Modals ── */}
      {showRecipeModal && (
        <RecipeModal
          recipe={editingRecipe}
          cookbookId={cookbook?.id}
          onSave={handleRecipeSaved}
          onClose={() => { setShowRecipeModal(false); setEditingRecipe(null); }}
        />
      )}
      {showStoryModal && (
        <StoryModal
          story={editingStory}
          cookbookId={cookbook?.id}
          recipes={recipes}
          onSave={handleStorySaved}
          onClose={() => { setShowStoryModal(false); setEditingStory(null); }}
        />
      )}
    </div>
  );
}
