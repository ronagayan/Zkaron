import { useState } from 'react';
import { Plus, Heart, BookOpen, Pencil, Trash2, AlertTriangle } from 'lucide-react';

export default function StoriesSection({ stories, recipes, onAdd, onEdit, onDelete }) {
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

  const getLinkedRecipeNames = (linkedIds = []) => {
    return linkedIds
      .map((id) => recipes.find((r) => r.id === id)?.name)
      .filter(Boolean);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="section-title">סיפורים</h2>
          <p className="section-subtitle">
            {stories.length === 0
              ? 'הוסיפו סיפורים, זיכרונות ואנקדוטות שיחיו את הספר'
              : `${stories.length} סיפור${stories.length !== 1 ? 'ים' : ''} בספר`}
          </p>
        </div>
        <button onClick={onAdd} className="btn-primary shrink-0">
          <Plus className="w-4 h-4" />
          סיפור חדש
        </button>
      </div>

      {/* Empty state */}
      {stories.length === 0 && (
        <div
          onClick={onAdd}
          className="card p-12 text-center cursor-pointer hover:border-warm-300 hover:shadow-elevated transition-all group"
        >
          <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-red-100 transition-colors">
            <Heart className="w-8 h-8 text-red-400" />
          </div>
          <h3 className="font-semibold text-stone-700 mb-2">הוסיפו סיפור משפחתי</h3>
          <p className="text-sm text-stone-400 max-w-xs mx-auto">
            זיכרון מהמטבח, אגדה משפחתית, או פשוט — "למה אנחנו אוהבים את המתכון הזה"
          </p>
        </div>
      )}

      {/* Story cards */}
      {stories.length > 0 && (
        <div className="space-y-4">
          {stories.map((story) => {
            const linkedNames = getLinkedRecipeNames(story.linked_recipe_ids);
            return (
              <div key={story.id} className="card p-5 hover:shadow-elevated transition-shadow">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <Heart className="w-4 h-4 text-red-400 shrink-0" />
                      <h3 className="font-semibold text-stone-800 truncate">
                        {story.title || 'סיפור ללא כותרת'}
                      </h3>
                    </div>
                    <p className="text-sm text-stone-500 line-clamp-3 leading-relaxed mb-3">
                      {story.content || 'אין תוכן'}
                    </p>
                    {linkedNames.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        <span className="text-xs text-stone-400">קשור למתכונים:</span>
                        {linkedNames.map((name) => (
                          <span key={name} className="flex items-center gap-1 text-xs px-2 py-0.5 bg-warm-100 text-warm-700 rounded-full">
                            <BookOpen className="w-2.5 h-2.5" />
                            {name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-1 shrink-0">
                    <button
                      onClick={() => onEdit(story)}
                      className="btn-ghost text-xs p-2"
                      title="עריכה"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(story.id)}
                      className={`btn-ghost text-xs p-2 ${
                        confirmDelete === story.id ? 'text-red-600 bg-red-50' : 'text-stone-400 hover:text-red-500'
                      }`}
                      title={confirmDelete === story.id ? 'לחצו שוב למחיקה' : 'מחיקה'}
                    >
                      {confirmDelete === story.id ? (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Add card */}
          <button
            onClick={onAdd}
            className="w-full card p-5 border-2 border-dashed border-stone-200 flex items-center justify-center gap-2 text-stone-400 hover:border-warm-300 hover:text-warm-600 hover:bg-warm-50 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span className="text-sm font-medium">הוספת סיפור</span>
          </button>
        </div>
      )}
    </div>
  );
}
