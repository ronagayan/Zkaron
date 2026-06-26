import { useState, useEffect } from 'react';
import { Save, BookOpen, Users, FileText } from 'lucide-react';

export default function CookbookInfoSection({ cookbook, onSave, onLiveUpdate }) {
  const [title, setTitle] = useState('');
  const [familyName, setFamilyName] = useState('');
  const [about, setAbout] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Sync local state when cookbook loads
  useEffect(() => {
    if (cookbook) {
      setTitle(cookbook.title || '');
      setFamilyName(cookbook.family_name || '');
      setAbout(cookbook.about || '');
    }
  }, [cookbook?.id]);

  const handleChange = (field, value) => {
    if (field === 'title') setTitle(value);
    if (field === 'family_name') setFamilyName(value);
    if (field === 'about') setAbout(value);
    // Push to live preview in real time
    onLiveUpdate({ [field]: value });
  };

  const handleSave = async () => {
    setSaving(true);
    await onSave({ title, family_name: familyName, about });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-8">
      {/* Section header */}
      <div>
        <h2 className="section-title">מידע על הספר</h2>
        <p className="section-subtitle">
          הפרטים הבסיסיים שיופיעו על עטיפת הספר ובדף הפתיחה
        </p>
      </div>

      {/* Form */}
      <div className="card p-6 space-y-6">
        {/* Title */}
        <div>
          <label className="label flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-stone-400" />
            שם הספר
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => handleChange('title', e.target.value)}
            placeholder='למשל: "מתכוני משפחת כהן"'
            className="input-field"
          />
          <p className="text-xs text-stone-400 mt-1.5">יופיע בגדול על עטיפת הספר</p>
        </div>

        {/* Family name */}
        <div>
          <label className="label flex items-center gap-2">
            <Users className="w-4 h-4 text-stone-400" />
            שם המשפחה
          </label>
          <input
            type="text"
            value={familyName}
            onChange={(e) => handleChange('family_name', e.target.value)}
            placeholder='למשל: "משפחת לוי"'
            className="input-field"
          />
        </div>

        {/* About */}
        <div>
          <label className="label flex items-center gap-2">
            <FileText className="w-4 h-4 text-stone-400" />
            סיפור המשפחה
          </label>
          <textarea
            value={about}
            onChange={(e) => handleChange('about', e.target.value)}
            placeholder="ספרו על המשפחה שלכם, מאיפה הגעתם, מה מיוחד במטבח שלכם... טקסט זה יופיע בדף הפתיחה של הספר."
            className="textarea-field"
            rows={6}
          />
          <p className="text-xs text-stone-400 mt-1.5">
            {about.length} תווים — יופיע בדף הפתיחה של הספר
          </p>
        </div>

        {/* Save button */}
        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-primary"
          >
            {saving ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saving ? 'שומר...' : 'שמור'}
          </button>
          {saved && (
            <span className="text-sm text-green-600 font-medium flex items-center gap-1.5">
              ✓ נשמר בהצלחה
            </span>
          )}
        </div>
      </div>

      {/* Tips */}
      <div className="bg-warm-50 border border-warm-200 rounded-2xl p-5">
        <h3 className="font-semibold text-warm-800 mb-3 text-sm">טיפים לכתיבה מרגשת</h3>
        <ul className="space-y-2 text-sm text-warm-700">
          <li className="flex items-start gap-2">
            <span className="text-warm-500 mt-0.5">•</span>
            שתפו זיכרון ספציפי שקשור למטבח המשפחתי
          </li>
          <li className="flex items-start gap-2">
            <span className="text-warm-500 mt-0.5">•</span>
            ספרו מאיזו ארץ הגיעו המתכונים
          </li>
          <li className="flex items-start gap-2">
            <span className="text-warm-500 mt-0.5">•</span>
            זכרו רגע קסום סביב שולחן האוכל
          </li>
        </ul>
      </div>
    </div>
  );
}
