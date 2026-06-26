import { useState, useEffect, useRef } from 'react';
import {
  X, Plus, Upload, Scan, Loader2, ChefHat,
  Clock, Users, Tag, BookOpen, Camera,
} from 'lucide-react';
import { supabase } from '../../../lib/supabase';

const DIFFICULTY_OPTIONS = [
  { value: 'easy', label: 'קל' },
  { value: 'medium', label: 'בינוני' },
  { value: 'hard', label: 'מאתגר' },
];

const DIETARY_TAGS = [
  'צמחוני', 'טבעוני', 'ללא גלוטן', 'ללא חלב', 'כשר', 'חריף', 'ללא אגוזים', 'ללא סוכר',
];

const EMPTY_FORM = {
  name: '',
  ingredients: [],
  instructions: '',
  cook_time: '',
  difficulty: 'easy',
  servings: '',
  dietary_tags: [],
  photo_url: '',
  story: '',
};

export default function RecipeModal({ recipe, cookbookId, onSave, onClose }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [ingredientInput, setIngredientInput] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrError, setOcrError] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const photoInputRef = useRef(null);
  const ocrInputRef = useRef(null);
  const ingredientInputRef = useRef(null);

  useEffect(() => {
    if (recipe) {
      setForm({
        name: recipe.name || '',
        ingredients: recipe.ingredients || [],
        instructions: recipe.instructions || '',
        cook_time: recipe.cook_time || '',
        difficulty: recipe.difficulty || 'easy',
        servings: recipe.servings || '',
        dietary_tags: recipe.dietary_tags || [],
        photo_url: recipe.photo_url || '',
        story: recipe.story || '',
      });
      setPhotoPreview(recipe.photo_url || null);
    } else {
      setForm(EMPTY_FORM);
      setPhotoPreview(null);
    }
    setPhotoFile(null);
    setError('');
  }, [recipe]);

  // ─── Ingredient chips ────────────────────────────────────────────────────────

  const addIngredient = () => {
    const trimmed = ingredientInput.trim();
    if (!trimmed) return;
    setForm((prev) => ({ ...prev, ingredients: [...prev.ingredients, trimmed] }));
    setIngredientInput('');
    ingredientInputRef.current?.focus();
  };

  const removeIngredient = (idx) => {
    setForm((prev) => ({
      ...prev,
      ingredients: prev.ingredients.filter((_, i) => i !== idx),
    }));
  };

  const handleIngredientKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addIngredient();
    }
    if (e.key === 'Backspace' && !ingredientInput && form.ingredients.length > 0) {
      removeIngredient(form.ingredients.length - 1);
    }
  };

  // ─── Dietary tags ────────────────────────────────────────────────────────────

  const toggleTag = (tag) => {
    setForm((prev) => {
      const next = prev.dietary_tags.includes(tag)
        ? prev.dietary_tags.filter((t) => t !== tag)
        : [...prev.dietary_tags, tag];
      return { ...prev, dietary_tags: next };
    });
  };

  // ─── Photo upload ────────────────────────────────────────────────────────────

  const handlePhotoSelect = (file) => {
    if (!file) return;
    setPhotoFile(file);
    const url = URL.createObjectURL(file);
    setPhotoPreview(url);
  };

  // ─── OCR ─────────────────────────────────────────────────────────────────────

  const handleOCR = async (file) => {
    if (!file) return;
    const apiKey = import.meta.env.VITE_GOOGLE_VISION_API_KEY;
    if (!apiKey) {
      setOcrError('מפתח Google Vision API לא מוגדר');
      return;
    }

    setOcrLoading(true);
    setOcrError('');

    try {
      const base64 = await readFileAsBase64(file);
      const b64Data = base64.split(',')[1];

      const res = await fetch(
        `https://vision.googleapis.com/v1/images:annotate?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            requests: [
              {
                image: { content: b64Data },
                features: [{ type: 'DOCUMENT_TEXT_DETECTION', maxResults: 1 }],
                imageContext: { languageHints: ['he', 'en', 'iw'] },
              },
            ],
          }),
        }
      );

      if (!res.ok) throw new Error(`שגיאת API: ${res.status}`);
      const data = await res.json();

      if (data.error) throw new Error(data.error.message);

      const text = data.responses?.[0]?.fullTextAnnotation?.text || '';
      if (!text) {
        setOcrError('לא ניתן היה לחלץ טקסט מהתמונה. נסו תמונה ברורה יותר.');
      } else {
        // Pre-fill instructions with raw OCR text; user can manually move to ingredients
        setForm((prev) => ({ ...prev, instructions: text }));
      }
    } catch (err) {
      console.error('OCR error:', err);
      setOcrError(`שגיאה בסריקה: ${err.message}`);
    } finally {
      setOcrLoading(false);
    }
  };

  const readFileAsBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  // ─── Save ─────────────────────────────────────────────────────────────────────

  const handleSave = async () => {
    if (!form.name.trim()) {
      setError('נא להזין שם מתכון');
      return;
    }

    setSaving(true);
    setError('');

    try {
      let photoUrl = form.photo_url;

      if (photoFile) {
        const ext = photoFile.name.split('.').pop();
        const path = `${cookbookId}/${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from('cookbook-photos')
          .upload(path, photoFile, { upsert: true });

        if (!uploadErr) {
          const { data: urlData } = supabase.storage
            .from('cookbook-photos')
            .getPublicUrl(path);
          photoUrl = urlData.publicUrl;
        }
      }

      const payload = { ...form, photo_url: photoUrl, cookbook_id: cookbookId };

      if (recipe?.id) {
        const { data, error: updateErr } = await supabase
          .from('recipes')
          .update(payload)
          .eq('id', recipe.id)
          .select()
          .single();
        if (updateErr) throw updateErr;
        onSave(data);
      } else {
        const { data, error: insertErr } = await supabase
          .from('recipes')
          .insert(payload)
          .select()
          .single();
        if (insertErr) throw insertErr;
        onSave(data);
      }
    } catch (err) {
      console.error('Save error:', err);
      setError('שמירה נכשלה. אנא נסו שוב.');
    } finally {
      setSaving(false);
    }
  };

  // ─── Render ──────────────────────────────────────────────────────────────────

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      dir="rtl"
    >
      <div className="bg-white w-full sm:max-w-2xl sm:rounded-3xl rounded-t-3xl shadow-modal flex flex-col max-h-[92vh] sm:max-h-[88vh]">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between px-6 py-4 border-b border-stone-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-warm-100 rounded-xl flex items-center justify-center">
              <ChefHat className="w-5 h-5 text-warm-700" />
            </div>
            <h2 className="text-lg font-bold text-stone-800">
              {recipe ? 'עריכת מתכון' : 'מתכון חדש'}
            </h2>
          </div>
          <button onClick={onClose} className="btn-ghost p-2">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {error && (
            <div className="px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
              {error}
            </div>
          )}

          {/* Recipe name */}
          <div>
            <label className="label">שם המתכון *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="למשל: עוגת גזר של סבתא"
              className="input-field text-base"
              autoFocus
            />
          </div>

          {/* Photo */}
          <div>
            <label className="label flex items-center gap-2">
              <Camera className="w-4 h-4 text-stone-400" />
              תמונה
            </label>
            <div className="space-y-3">
              {photoPreview ? (
                <div className="relative w-full h-48 rounded-xl overflow-hidden group">
                  <img src={photoPreview} alt="recipe" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                    <button
                      onClick={() => photoInputRef.current?.click()}
                      className="bg-white text-stone-800 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-stone-100"
                    >
                      החלפה
                    </button>
                    <button
                      onClick={() => { setPhotoPreview(null); setPhotoFile(null); setForm((p) => ({ ...p, photo_url: '' })); }}
                      className="bg-red-500 text-white px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-red-600"
                    >
                      הסרה
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="w-full h-32 border-2 border-dashed border-stone-200 rounded-xl flex flex-col items-center justify-center gap-2 text-stone-400 hover:border-warm-400 hover:text-warm-600 hover:bg-warm-50 transition-all"
                >
                  <Upload className="w-6 h-6" />
                  <span className="text-sm font-medium">העלו תמונה</span>
                  <span className="text-xs">JPG, PNG, WEBP עד 10MB</span>
                </button>
              )}
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handlePhotoSelect(e.target.files?.[0])}
              />

              {/* OCR */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => ocrInputRef.current?.click()}
                  disabled={ocrLoading}
                  className="btn-secondary text-xs gap-2 py-2"
                >
                  {ocrLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Scan className="w-3.5 h-3.5" />
                  )}
                  {ocrLoading ? 'סורק...' : 'סרוק מתוך תמונה'}
                </button>
                <span className="text-xs text-stone-400">
                  סרקו תמונה של מתכון כתוב — הטקסט יחולץ אוטומטית
                </span>
                <input
                  ref={ocrInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleOCR(e.target.files?.[0])}
                />
              </div>
              {ocrError && (
                <p className="text-xs text-red-600">{ocrError}</p>
              )}
            </div>
          </div>

          {/* Ingredients */}
          <div>
            <label className="label flex items-center gap-2">
              <Tag className="w-4 h-4 text-stone-400" />
              מרכיבים
            </label>
            <div className="border border-stone-200 rounded-xl p-3 focus-within:ring-2 focus-within:ring-warm-500/30 focus-within:border-warm-500 transition-all min-h-[80px]">
              {/* Chips */}
              <div className="flex flex-wrap gap-2 mb-2">
                {form.ingredients.map((ing, idx) => (
                  <span key={idx} className="chip-removable">
                    {ing}
                    <button
                      type="button"
                      onClick={() => removeIngredient(idx)}
                      className="text-warm-600 hover:text-warm-800 rounded-full hover:bg-warm-200 w-4 h-4 flex items-center justify-center transition-colors"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                ))}
              </div>
              {/* Input */}
              <div className="flex items-center gap-2">
                <input
                  ref={ingredientInputRef}
                  type="text"
                  value={ingredientInput}
                  onChange={(e) => setIngredientInput(e.target.value)}
                  onKeyDown={handleIngredientKeyDown}
                  placeholder={form.ingredients.length === 0 ? 'הוסיפו מרכיב — הקישו Enter לאישור' : 'מרכיב נוסף...'}
                  className="flex-1 text-sm outline-none bg-transparent placeholder-stone-400"
                />
                {ingredientInput.trim() && (
                  <button
                    type="button"
                    onClick={addIngredient}
                    className="w-6 h-6 bg-warm-600 text-white rounded-full flex items-center justify-center hover:bg-warm-700 transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
            <p className="text-xs text-stone-400 mt-1.5">
              הקישו Enter או פסיק אחרי כל מרכיב
            </p>
          </div>

          {/* Instructions */}
          <div>
            <label className="label flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-stone-400" />
              הוראות הכנה
            </label>
            <textarea
              value={form.instructions}
              onChange={(e) => setForm((p) => ({ ...p, instructions: e.target.value }))}
              placeholder="1. חממו תנור ל-180°&#10;2. ערבבו את החומרים היבשים..."
              className="textarea-field"
              rows={7}
            />
          </div>

          {/* Cook time / Difficulty / Servings */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-stone-400" />
                זמן הכנה
              </label>
              <input
                type="text"
                value={form.cook_time}
                onChange={(e) => setForm((p) => ({ ...p, cook_time: e.target.value }))}
                placeholder="45 דק׳"
                className="input-field"
              />
            </div>
            <div>
              <label className="label">רמת קושי</label>
              <div className="relative">
                <select
                  value={form.difficulty}
                  onChange={(e) => setForm((p) => ({ ...p, difficulty: e.target.value }))}
                  className="select-field"
                >
                  {DIFFICULTY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="label flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-stone-400" />
                מנות
              </label>
              <input
                type="text"
                value={form.servings}
                onChange={(e) => setForm((p) => ({ ...p, servings: e.target.value }))}
                placeholder="6 מנות"
                className="input-field"
              />
            </div>
          </div>

          {/* Dietary tags */}
          <div>
            <label className="label">תגיות תזונה</label>
            <div className="flex flex-wrap gap-2">
              {DIETARY_TAGS.map((tag) => {
                const active = form.dietary_tags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`chip-tag ${
                      active
                        ? 'border-warm-500 bg-warm-100 text-warm-800'
                        : 'border-stone-200 text-stone-600 hover:border-stone-300 bg-white'
                    }`}
                  >
                    {active && <span className="text-warm-600 text-xs">✓</span>}
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Story snippet */}
          <div>
            <label className="label">סיפור קצר על המתכון</label>
            <textarea
              value={form.story}
              onChange={(e) => setForm((p) => ({ ...p, story: e.target.value }))}
              placeholder="זיכרון, אנקדוטה, או מה שמיוחד במתכון זה... (לא חובה)"
              className="textarea-field"
              rows={3}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="shrink-0 px-6 py-4 border-t border-stone-100 flex items-center gap-3 bg-white">
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-primary flex-1 justify-center py-3"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : null}
            {saving ? 'שומר...' : recipe ? 'שמור שינויים' : 'הוספת מתכון'}
          </button>
          <button onClick={onClose} className="btn-secondary py-3 px-5">
            ביטול
          </button>
        </div>
      </div>
    </div>
  );
}
