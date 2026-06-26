import { useState } from 'react';
import { Plus, ChefHat, Clock, Users, Pencil, Trash2, Star, AlertTriangle } from 'lucide-react';

const DIFFICULTY_LABELS = { easy: 'קל', medium: 'בינוני', hard: 'מאתגר' };
const DIFFICULTY_COLORS = {
  easy: 'bg-green-100 text-green-700',
  medium: 'bg-yellow-100 text-yellow-700',
  hard: 'bg-red-100 text-red-700',
};

export default function RecipesSection({ recipes, onAdd, onEdit, onDelete }) {
  const [confirmDelete, setConfirmDelete] = useState(null);

  const handleDelete = (id) => {
    if (confirmDelete === id) {
      onDelete(id);
      setConfirmDelete(null);
    } else {
      setConfirmDelete(id);
      setTimeout(() => setConfirmDelete(null), 3000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="section-title">מתכונים</h2>
          <p className="section-subtitle">
            {recipes.length === 0
              ? 'טרם הוספתם מתכונים — התחילו עם המתכון האהוב עליכם'
              : `${recipes.length} מתכון${recipes.length !== 1 ? 'ים' : ''} בספר`}
          </p>
        </div>
        <button onClick={onAdd} className="btn-primary shrink-0">
          <Plus className="w-4 h-4" />
          מתכון חדש
        </button>
      </div>

      {/* Empty state */}
      {recipes.length === 0 && (
        <div
          onClick={onAdd}
          className="card p-12 text-center cursor-pointer hover:border-warm-300 hover:shadow-elevated transition-all group"
        >
          <div className="w-16 h-16 bg-warm-100 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-warm-200 transition-colors">
            <ChefHat className="w-8 h-8 text-warm-600" />
          </div>
          <h3 className="font-semibold text-stone-700 mb-2">הוסיפו את המתכון הראשון</h3>
          <p className="text-sm text-stone-400 max-w-xs mx-auto">
            לחצו להוספת מתכון — תוכלו להזין ידנית או לסרוק תמונה של מתכון קיים
          </p>
        </div>
      )}

      {/* Recipe cards */}
      {recipes.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {recipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              onEdit={() => onEdit(recipe)}
              onDelete={() => handleDelete(recipe.id)}
              confirmingDelete={confirmDelete === recipe.id}
            />
          ))}

          {/* Add card */}
          <button
            onClick={onAdd}
            className="card p-6 border-2 border-dashed border-stone-200 flex flex-col items-center justify-center gap-3 text-stone-400 hover:border-warm-300 hover:text-warm-600 hover:bg-warm-50 transition-all min-h-[140px]"
          >
            <Plus className="w-6 h-6" />
            <span className="text-sm font-medium">הוספת מתכון</span>
          </button>
        </div>
      )}
    </div>
  );
}

function RecipeCard({ recipe, onEdit, onDelete, confirmingDelete }) {
  return (
    <div className="card overflow-hidden hover:shadow-elevated transition-shadow">
      {/* Photo or placeholder */}
      {recipe.photo_url ? (
        <div className="h-36 overflow-hidden">
          <img
            src={recipe.photo_url}
            alt={recipe.name}
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        <div className="h-36 bg-gradient-to-br from-warm-100 to-warm-50 flex items-center justify-center">
          <ChefHat className="w-10 h-10 text-warm-300" />
        </div>
      )}

      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold text-stone-800 leading-tight">
            {recipe.name || 'מתכון ללא שם'}
          </h3>
          {recipe.difficulty && (
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${DIFFICULTY_COLORS[recipe.difficulty]}`}>
              {DIFFICULTY_LABELS[recipe.difficulty]}
            </span>
          )}
        </div>

        {/* Meta */}
        <div className="flex items-center gap-3 text-xs text-stone-400 mb-3">
          {recipe.cook_time && (
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {recipe.cook_time}
            </span>
          )}
          {recipe.servings && (
            <span className="flex items-center gap-1">
              <Users className="w-3 h-3" />
              {recipe.servings}
            </span>
          )}
          {recipe.ingredients?.length > 0 && (
            <span className="flex items-center gap-1">
              <Star className="w-3 h-3" />
              {recipe.ingredients.length} מרכיבים
            </span>
          )}
        </div>

        {/* Dietary tags */}
        {recipe.dietary_tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {recipe.dietary_tags.slice(0, 3).map((tag) => (
              <span key={tag} className="text-xs px-2 py-0.5 bg-stone-100 text-stone-600 rounded-full">
                {tag}
              </span>
            ))}
            {recipe.dietary_tags.length > 3 && (
              <span className="text-xs px-2 py-0.5 bg-stone-100 text-stone-500 rounded-full">
                +{recipe.dietary_tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2 pt-2 border-t border-stone-100">
          <button onClick={onEdit} className="btn-ghost text-xs flex-1 justify-center py-1.5">
            <Pencil className="w-3.5 h-3.5" />
            עריכה
          </button>
          <button
            onClick={onDelete}
            className={`btn-ghost text-xs flex-1 justify-center py-1.5 ${
              confirmingDelete ? 'text-red-600 bg-red-50 hover:bg-red-100' : 'text-stone-400 hover:text-red-500'
            }`}
          >
            {confirmingDelete ? (
              <>
                <AlertTriangle className="w-3.5 h-3.5" />
                לחצו שוב למחיקה
              </>
            ) : (
              <>
                <Trash2 className="w-3.5 h-3.5" />
                מחיקה
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
