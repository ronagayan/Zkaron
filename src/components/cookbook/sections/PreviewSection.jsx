import { ChefHat, Clock, Users } from 'lucide-react';

const THEME_STYLES = {
  vintage: {
    pageBg: '#F5E6C8',
    text: '#5C3D2E',
    primary: '#8B6914',
    accent: '#C4884B',
    fontFamily: '"Playfair Display", serif',
    coverBg: 'linear-gradient(135deg, #8B6914 0%, #5C3D2E 100%)',
    coverText: '#F5E6C8',
    pattern: 'repeating-linear-gradient(45deg, transparent, transparent 20px, rgba(139,105,20,0.05) 20px, rgba(139,105,20,0.05) 40px)',
  },
  warm_kitchen: {
    pageBg: '#F9F0E3',
    text: '#3D2B1F',
    primary: '#C65D3A',
    accent: '#E8A87C',
    fontFamily: 'Heebo, sans-serif',
    coverBg: 'linear-gradient(135deg, #C65D3A 0%, #7B2D1B 100%)',
    coverText: '#FDF8F3',
    pattern: '',
  },
  modern_minimalist: {
    pageBg: '#FFFFFF',
    text: '#1C1917',
    primary: '#1C1917',
    accent: '#78716C',
    fontFamily: 'Heebo, sans-serif',
    coverBg: 'linear-gradient(135deg, #1C1917 0%, #44403C 100%)',
    coverText: '#FFFFFF',
    pattern: '',
  },
  custom: null,
};

function getStyles(cookbook) {
  const base = THEME_STYLES[cookbook?.theme] || THEME_STYLES.warm_kitchen;
  if (cookbook?.theme === 'custom' || !base) {
    const fontMap = {
      modern: 'Heebo, sans-serif',
      serif: '"Playfair Display", serif',
      handwritten: '"Dancing Script", cursive',
    };
    return {
      pageBg: '#F9F0E3',
      text: '#3D2B1F',
      primary: cookbook?.primary_color || '#C65D3A',
      accent: cookbook?.accent_color || '#E8A87C',
      fontFamily: fontMap[cookbook?.font] || 'Heebo, sans-serif',
      coverBg: `linear-gradient(135deg, ${cookbook?.primary_color || '#C65D3A'} 0%, ${cookbook?.accent_color || '#E8A87C'} 100%)`,
      coverText: '#FFFFFF',
      pattern: '',
    };
  }
  return base;
}

export default function PreviewSection({ cookbook, recipes, compact }) {
  const styles = getStyles(cookbook);
  const sampleRecipe = recipes?.[0] || null;

  return (
    <div
      className="rounded-2xl overflow-hidden shadow-modal"
      style={{ fontFamily: styles.fontFamily, direction: 'rtl' }}
    >
      {/* ── Cover Page ── */}
      <div
        className="relative flex flex-col items-center justify-center text-center overflow-hidden"
        style={{
          background: styles.coverBg,
          backgroundImage: styles.pattern
            ? `${styles.coverBg}, ${styles.pattern}`
            : styles.coverBg,
          minHeight: compact ? '200px' : '280px',
          padding: compact ? '32px 24px' : '56px 40px',
        }}
      >
        {/* Decorative circles */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="absolute rounded-full border"
              style={{
                borderColor: `${styles.coverText}20`,
                width: `${120 + i * 70}px`,
                height: `${120 + i * 70}px`,
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
              }}
            />
          ))}
        </div>

        <div className="relative z-10">
          {cookbook?.family_name && (
            <p
              className="text-sm font-medium tracking-widest mb-3 uppercase"
              style={{ color: `${styles.coverText}99` }}
            >
              {cookbook.family_name}
            </p>
          )}
          <h1
            className={compact ? 'text-2xl font-bold mb-3' : 'text-3xl font-bold mb-4'}
            style={{ color: styles.coverText }}
          >
            {cookbook?.title || 'ספר מתכונים משפחתי'}
          </h1>
          <div
            className="w-16 h-0.5 mx-auto mb-3"
            style={{ backgroundColor: `${styles.coverText}60` }}
          />
          <p
            className="text-sm"
            style={{ color: `${styles.coverText}80` }}
          >
            {new Date().getFullYear()}
          </p>
        </div>
      </div>

      {/* ── About Section ── */}
      {cookbook?.about && (
        <div
          className="px-6 py-5 border-b"
          style={{
            backgroundColor: styles.pageBg,
            borderColor: `${styles.accent}40`,
          }}
        >
          <h2
            className="text-base font-bold mb-2"
            style={{ color: styles.primary }}
          >
            על המשפחה
          </h2>
          <p
            className="text-sm leading-relaxed line-clamp-4"
            style={{ color: styles.text, opacity: 0.85 }}
          >
            {cookbook.about}
          </p>
        </div>
      )}

      {/* ── Sample Recipe Card ── */}
      <div
        className="px-6 py-5"
        style={{ backgroundColor: styles.pageBg }}
      >
        <h2
          className="text-base font-bold mb-4 flex items-center gap-2"
          style={{ color: styles.primary }}
        >
          <span
            className="w-5 h-0.5 inline-block"
            style={{ backgroundColor: styles.accent }}
          />
          מתכונים
        </h2>

        {sampleRecipe ? (
          <RecipePreviewCard recipe={sampleRecipe} styles={styles} compact={compact} />
        ) : (
          <div
            className="rounded-xl p-6 text-center border-2 border-dashed"
            style={{ borderColor: `${styles.accent}60`, color: `${styles.text}60` }}
          >
            <ChefHat
              className="w-8 h-8 mx-auto mb-2 opacity-40"
              style={{ color: styles.primary }}
            />
            <p className="text-xs">המתכונים שתוסיפו יופיעו כאן</p>
          </div>
        )}
      </div>
    </div>
  );
}

function RecipePreviewCard({ recipe, styles, compact }) {
  return (
    <div
      className="rounded-xl overflow-hidden border"
      style={{ borderColor: `${styles.accent}50` }}
    >
      {recipe.photo_url && (
        <div className={compact ? 'h-28' : 'h-36'}>
          <img
            src={recipe.photo_url}
            alt={recipe.name}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="p-4" style={{ backgroundColor: `${styles.accent}18` }}>
        <h3
          className="font-bold mb-2 text-sm"
          style={{ color: styles.primary }}
        >
          {recipe.name}
        </h3>

        {/* Meta row */}
        <div className="flex items-center gap-3 mb-3" style={{ color: `${styles.text}70` }}>
          {recipe.cook_time && (
            <span className="flex items-center gap-1 text-xs">
              <Clock className="w-3 h-3" />
              {recipe.cook_time}
            </span>
          )}
          {recipe.servings && (
            <span className="flex items-center gap-1 text-xs">
              <Users className="w-3 h-3" />
              {recipe.servings} מנות
            </span>
          )}
        </div>

        {/* Ingredients */}
        {recipe.ingredients?.length > 0 && (
          <div className="mb-3">
            <p
              className="text-xs font-semibold mb-1.5 uppercase tracking-wide"
              style={{ color: styles.primary, opacity: 0.8 }}
            >
              מרכיבים
            </p>
            <ul className="space-y-0.5">
              {recipe.ingredients.slice(0, compact ? 3 : 5).map((ing, i) => (
                <li
                  key={i}
                  className="flex items-center gap-1.5 text-xs"
                  style={{ color: styles.text, opacity: 0.8 }}
                >
                  <span
                    className="w-1 h-1 rounded-full shrink-0"
                    style={{ backgroundColor: styles.accent }}
                  />
                  {ing}
                </li>
              ))}
              {recipe.ingredients.length > (compact ? 3 : 5) && (
                <li className="text-xs" style={{ color: `${styles.text}60` }}>
                  ועוד {recipe.ingredients.length - (compact ? 3 : 5)} מרכיבים...
                </li>
              )}
            </ul>
          </div>
        )}

        {/* Story snippet */}
        {recipe.story && (
          <div
            className="mt-3 pt-3 border-t text-xs italic leading-relaxed"
            style={{
              borderColor: `${styles.accent}40`,
              color: `${styles.text}70`,
              fontFamily: '"Playfair Display", serif',
            }}
          >
            "{recipe.story}"
          </div>
        )}
      </div>
    </div>
  );
}
