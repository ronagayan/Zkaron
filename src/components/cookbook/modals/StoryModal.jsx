import { useState, useEffect } from 'react';
import { X, Heart, BookOpen, Loader2, FileText } from 'lucide-react';
import { supabase } from '../../../lib/supabase';

const EMPTY_FORM = {
  title: '',
  content: '',
  linked_recipe_ids: [],
};

export default function StoryModal({ story, cookbookId, recipes, onSave, onClose }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (story) {
      setForm({
        title: story.title || '',
        content: story.content || '',
        linked_recipe_ids: story.linked_recipe_ids || [],
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setError('');
  }, [story]);

  const toggleRecipeLink = (recipeId) => {
    setForm((prev) => {
      const linked = prev.linked_recipe_ids.includes(recipeId)
        ? prev.linked_recipe_ids.filter((id) => id !== recipeId)
        : [...prev.linked_recipe_ids, recipeId];
      return { ...prev, linked_recipe_ids: linked };
    });
  };

  const handleSave = async () => {
    if (!form.title.trim()) {
      setError('נא להזין כותרת לסיפור');
      return;
    }
    if (!form.content.trim()) {
      setError('נא להזין תוכן לסיפור');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const payload = { ...form, cookbook_id: cookbookId };

      if (story?.id) {
        const { data, error: updateErr } = await supabase
          .from('stories')
          .update(payload)
          .eq('id', story.id)
          .select()
          .single();
        if (updateErr) throw updateErr;
        onSave(data);
      } else {
        const { data, error: insertErr } = await supabase
          .from('stories')
          .insert(payload)
          .select()
          .single();
        if (insertErr) throw insertErr;
        onSave(data);
      }
    } catch (err) {
      console.error('Save story error:', err);
      setError('שמירה נכשלה. אנא נסו שוב.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      dir="rtl"
    >
      <div className="bg-white w-full sm:max-w-xl sm:rounded-3xl rounded-t-3xl shadow-modal flex flex-col max-h-[92vh] sm:max-h-[85vh]">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between px-6 py-4 border-b border-stone-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-red-50 rounded-xl flex items-center justify-center">
              <Heart className="w-5 h-5 text-red-400" />
            </div>
            <h2 className="text-lg font-bold text-stone-800">
              {story ? 'עריכת סיפור' : 'סיפור חדש'}
            </h2>
          </div>
          <button onClick={onClose} className="btn-ghost p-2">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {error && (
            <div className="px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
              {error}
            </div>
          )}

          {/* Title */}
          <div>
            <label className="label flex items-center gap-2">
              <FileText className="w-4 h-4 text-stone-400" />
              כותרת הסיפור *
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder='למשל: "הסיר הגדול של סבתא רחל"'
              className="input-field text-base"
              autoFocus
            />
          </div>

          {/* Content */}
          <div>
            <label className="label">תוכן הסיפור *</label>
            <textarea
              value={form.content}
              onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))}
              placeholder="ספרו את הסיפור בחופשיות — זיכרון, מסורת, אנקדוטה, כל מה שעולה לכם..."
              className="textarea-field"
              rows={10}
            />
            <p className="text-xs text-stone-400 mt-1.5">
              {form.content.length} תווים
            </p>
          </div>

          {/* Link to recipes */}
          {recipes.length > 0 && (
            <div>
              <label className="label flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-stone-400" />
                קישור למתכונים
                <span className="text-stone-400 font-normal text-xs">(לא חובה)</span>
              </label>
              <div className="space-y-2 rounded-xl border border-stone-200 p-3 max-h-48 overflow-y-auto">
                {recipes.map((recipe) => {
                  const linked = form.linked_recipe_ids.includes(recipe.id);
                  return (
                    <label
                      key={recipe.id}
                      className={`flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-colors ${
                        linked ? 'bg-warm-50 border border-warm-200' : 'hover:bg-stone-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={linked}
                        onChange={() => toggleRecipeLink(recipe.id)}
                        className="w-4 h-4 rounded border-stone-300 text-warm-600 focus:ring-warm-500 focus:ring-offset-0 shrink-0"
                      />
                      <span className="text-sm text-stone-700 font-medium">
                        {recipe.name || 'מתכון ללא שם'}
                      </span>
                    </label>
                  );
                })}
              </div>
              {form.linked_recipe_ids.length > 0 && (
                <p className="text-xs text-stone-500 mt-1.5">
                  קשור ל-{form.linked_recipe_ids.length} מתכון{form.linked_recipe_ids.length !== 1 ? 'ים' : ''}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="shrink-0 px-6 py-4 border-t border-stone-100 flex items-center gap-3 bg-white">
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-primary flex-1 justify-center py-3"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {saving ? 'שומר...' : story ? 'שמור שינויים' : 'הוספת סיפור'}
          </button>
          <button onClick={onClose} className="btn-secondary py-3 px-5">
            ביטול
          </button>
        </div>
      </div>
    </div>
  );
}
