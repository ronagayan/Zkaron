import { useState, useEffect } from 'react';
import { Save, Check } from 'lucide-react';

const THEMES = [
  {
    id: 'vintage',
    name: 'וינטאג׳',
    description: 'נייר ישן, גוונים ספיה, חום עמוק',
    primary_color: '#8B6914',
    accent_color: '#C4884B',
    font: 'serif',
    preview: {
      bg: '#F5E6C8',
      text: '#5C3D2E',
      border: '#C4884B',
      pattern: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(139,105,20,0.04) 10px, rgba(139,105,20,0.04) 20px)',
    },
  },
  {
    id: 'warm_kitchen',
    name: 'מטבח חמים',
    description: 'גוונים עפרוניים, חמים ומזמינים',
    primary_color: '#C65D3A',
    accent_color: '#E8A87C',
    font: 'modern',
    preview: {
      bg: '#F9F0E3',
      text: '#3D2B1F',
      border: '#C65D3A',
      pattern: '',
    },
  },
  {
    id: 'modern_minimalist',
    name: 'מינימליסטי מודרני',
    description: 'נקי, לבן, ממוקד בתוכן',
    primary_color: '#1C1917',
    accent_color: '#78716C',
    font: 'modern',
    preview: {
      bg: '#FFFFFF',
      text: '#1C1917',
      border: '#E7E5E4',
      pattern: '',
    },
  },
  {
    id: 'custom',
    name: 'מותאם אישית',
    description: 'בחרו את כל הפרטים בעצמכם',
    primary_color: null,
    accent_color: null,
    font: null,
    preview: null,
  },
];

const FONTS = [
  {
    id: 'modern',
    name: 'מודרני',
    subtitle: 'Heebo — עברית נקייה',
    style: { fontFamily: 'Heebo, sans-serif' },
    sample: 'מתכון לעוגת גזר',
  },
  {
    id: 'serif',
    name: 'קלאסי',
    subtitle: 'Playfair Display',
    style: { fontFamily: '"Playfair Display", serif' },
    sample: 'Classic Recipe Book',
  },
  {
    id: 'handwritten',
    name: 'כתב יד',
    subtitle: 'Dancing Script',
    style: { fontFamily: '"Dancing Script", cursive' },
    sample: 'מתכון של סבתא',
  },
];

export default function DesignSection({ cookbook, onSave, onLiveUpdate }) {
  const [selectedTheme, setSelectedTheme] = useState(cookbook?.theme || 'warm_kitchen');
  const [primaryColor, setPrimaryColor] = useState(cookbook?.primary_color || '#C65D3A');
  const [accentColor, setAccentColor] = useState(cookbook?.accent_color || '#E8A87C');
  const [selectedFont, setSelectedFont] = useState(cookbook?.font || 'modern');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (cookbook) {
      setSelectedTheme(cookbook.theme || 'warm_kitchen');
      setPrimaryColor(cookbook.primary_color || '#C65D3A');
      setAccentColor(cookbook.accent_color || '#E8A87C');
      setSelectedFont(cookbook.font || 'modern');
    }
  }, [cookbook?.id]);

  const applyTheme = (theme) => {
    setSelectedTheme(theme.id);
    if (theme.id !== 'custom' && theme.primary_color) {
      setPrimaryColor(theme.primary_color);
      setAccentColor(theme.accent_color);
      setSelectedFont(theme.font);
      onLiveUpdate({
        theme: theme.id,
        primary_color: theme.primary_color,
        accent_color: theme.accent_color,
        font: theme.font,
      });
    } else {
      onLiveUpdate({ theme: theme.id });
    }
  };

  const handleColorChange = (field, value) => {
    if (field === 'primary_color') setPrimaryColor(value);
    else setAccentColor(value);
    onLiveUpdate({ [field]: value, theme: 'custom' });
    setSelectedTheme('custom');
  };

  const handleFontChange = (fontId) => {
    setSelectedFont(fontId);
    onLiveUpdate({ font: fontId });
  };

  const handleSave = async () => {
    setSaving(true);
    await onSave({ theme: selectedTheme, primary_color: primaryColor, accent_color: accentColor, font: selectedFont });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="section-title">עיצוב הספר</h2>
        <p className="section-subtitle">בחרו את המראה שיתאים לסגנון המשפחתי שלכם</p>
      </div>

      {/* Theme picker */}
      <div className="card p-6">
        <h3 className="font-semibold text-stone-700 mb-4">ערכת נושא</h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {THEMES.map((theme) => (
            <button
              key={theme.id}
              onClick={() => applyTheme(theme)}
              className={`relative rounded-2xl border-2 overflow-hidden text-right transition-all ${
                selectedTheme === theme.id
                  ? 'border-warm-600 shadow-elevated'
                  : 'border-stone-200 hover:border-stone-300'
              }`}
            >
              {/* Theme preview card */}
              <div
                className="h-24 relative flex flex-col p-3 justify-between"
                style={
                  theme.preview
                    ? {
                        backgroundColor: theme.preview.bg,
                        backgroundImage: theme.preview.pattern,
                        borderBottom: `2px solid ${theme.preview.border}`,
                      }
                    : { background: 'linear-gradient(135deg, #e0e7ff 0%, #fce7f3 50%, #fef3c7 100%)' }
                }
              >
                {theme.preview ? (
                  <>
                    <div
                      className="w-6 h-1 rounded-full mb-1"
                      style={{ backgroundColor: theme.preview.border }}
                    />
                    <div className="space-y-1">
                      <div className="w-full h-1.5 rounded opacity-40" style={{ backgroundColor: theme.preview.text }} />
                      <div className="w-3/4 h-1.5 rounded opacity-30" style={{ backgroundColor: theme.preview.text }} />
                      <div className="w-1/2 h-1.5 rounded opacity-20" style={{ backgroundColor: theme.preview.text }} />
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <span className="text-2xl">✨</span>
                  </div>
                )}

                {selectedTheme === theme.id && (
                  <div className="absolute top-1.5 left-1.5 w-5 h-5 bg-warm-600 rounded-full flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                )}
              </div>
              <div className="p-2.5 bg-white">
                <p className="text-xs font-semibold text-stone-800">{theme.name}</p>
                <p className="text-xs text-stone-400 mt-0.5 leading-tight">{theme.description}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Color pickers */}
      <div className="card p-6">
        <h3 className="font-semibold text-stone-700 mb-4">צבעים</h3>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="label">צבע ראשי</label>
            <div className="flex items-center gap-3">
              <div className="relative">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => handleColorChange('primary_color', e.target.value)}
                  className="w-10 h-10 rounded-xl border border-stone-200 cursor-pointer p-0.5 bg-white"
                />
              </div>
              <div>
                <input
                  type="text"
                  value={primaryColor}
                  onChange={(e) => {
                    if (/^#[0-9A-Fa-f]{0,6}$/.test(e.target.value)) {
                      handleColorChange('primary_color', e.target.value);
                    }
                  }}
                  className="input-field w-28 font-mono text-sm"
                  dir="ltr"
                  maxLength={7}
                />
              </div>
            </div>
            <p className="text-xs text-stone-400 mt-1.5">כותרות, כפתורים, קווים מנחים</p>
          </div>

          <div>
            <label className="label">צבע מבטא</label>
            <div className="flex items-center gap-3">
              <div className="relative">
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => handleColorChange('accent_color', e.target.value)}
                  className="w-10 h-10 rounded-xl border border-stone-200 cursor-pointer p-0.5 bg-white"
                />
              </div>
              <div>
                <input
                  type="text"
                  value={accentColor}
                  onChange={(e) => {
                    if (/^#[0-9A-Fa-f]{0,6}$/.test(e.target.value)) {
                      handleColorChange('accent_color', e.target.value);
                    }
                  }}
                  className="input-field w-28 font-mono text-sm"
                  dir="ltr"
                  maxLength={7}
                />
              </div>
            </div>
            <p className="text-xs text-stone-400 mt-1.5">רקעים, מסגרות, דגשים</p>
          </div>
        </div>

        {/* Color preview swatch */}
        <div className="mt-5 h-10 rounded-xl overflow-hidden flex">
          <div className="flex-1" style={{ backgroundColor: primaryColor }} />
          <div className="flex-1" style={{ backgroundColor: accentColor }} />
          <div className="flex-1" style={{ backgroundColor: `${primaryColor}33` }} />
          <div className="flex-1" style={{ backgroundColor: `${accentColor}55` }} />
        </div>
      </div>

      {/* Font selector */}
      <div className="card p-6">
        <h3 className="font-semibold text-stone-700 mb-4">גופן</h3>
        <div className="grid grid-cols-3 gap-3">
          {FONTS.map((font) => (
            <button
              key={font.id}
              onClick={() => handleFontChange(font.id)}
              className={`relative rounded-2xl border-2 p-4 text-right transition-all ${
                selectedFont === font.id
                  ? 'border-warm-600 bg-warm-50'
                  : 'border-stone-200 hover:border-stone-300 bg-white'
              }`}
            >
              {selectedFont === font.id && (
                <div className="absolute top-2 left-2 w-5 h-5 bg-warm-600 rounded-full flex items-center justify-center">
                  <Check className="w-3 h-3 text-white" />
                </div>
              )}
              <p className="text-lg mb-2 leading-tight" style={font.style}>
                {font.sample}
              </p>
              <p className="text-xs font-semibold text-stone-700">{font.name}</p>
              <p className="text-xs text-stone-400">{font.subtitle}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Save button */}
      <div className="flex items-center gap-3">
        <button onClick={handleSave} disabled={saving} className="btn-primary">
          {saving ? (
            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saving ? 'שומר...' : 'שמור עיצוב'}
        </button>
        {saved && (
          <span className="text-sm text-green-600 font-medium">✓ העיצוב נשמר</span>
        )}
      </div>
    </div>
  );
}
