import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { BookOpen, Mail, Lock, AlertCircle, ChefHat } from 'lucide-react';

export default function LoginPage() {
  const [mode, setMode] = useState('signin'); // 'signin' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [signupSuccess, setSignupSuccess] = useState(false);

  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/cookbook';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'signin') {
        const { error: err } = await signIn(email, password);
        if (err) throw err;
        navigate(from, { replace: true });
      } else {
        const { error: err } = await signUp(email, password);
        if (err) throw err;
        setSignupSuccess(true);
      }
    } catch (err) {
      const messages = {
        'Invalid login credentials': 'אימייל או סיסמה שגויים',
        'Email not confirmed': 'יש לאמת את כתובת האימייל תחילה',
        'User already registered': 'משתמש עם אימייל זה כבר קיים',
        'Password should be at least 6 characters': 'הסיסמה חייבת להכיל לפחות 6 תווים',
      };
      setError(messages[err.message] || 'אירעה שגיאה. אנא נסה שנית.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-warm-50 flex" dir="rtl">
      {/* Left decorative panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-warm-700 to-warm-900 items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="absolute border border-white rounded-full"
              style={{
                width: `${200 + i * 80}px`,
                height: `${200 + i * 80}px`,
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
              }}
            />
          ))}
        </div>
        <div className="relative text-center text-white">
          <div className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <ChefHat className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold mb-4 font-playfair">שימושילי</h1>
          <p className="text-warm-200 text-lg leading-relaxed max-w-xs mx-auto">
            צרו ספר מתכונים משפחתי מרגש, עם מתכונים, סיפורים וזיכרונות יקרים
          </p>
          <div className="mt-10 grid grid-cols-3 gap-4 text-center">
            {['מתכונים', 'סיפורים', 'עיצוב'].map((item) => (
              <div key={item} className="bg-white/10 rounded-xl p-3">
                <div className="text-white font-semibold text-sm">{item}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <ChefHat className="w-8 h-8 text-warm-600" />
            <span className="text-2xl font-bold text-stone-800 font-playfair">שימושילי</span>
          </div>

          <div className="bg-white rounded-3xl shadow-modal p-8">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-stone-800 mb-1">
                {mode === 'signin' ? 'ברוכים השבים' : 'הצטרפו אלינו'}
              </h2>
              <p className="text-stone-500 text-sm">
                {mode === 'signin'
                  ? 'התחברו כדי להמשיך לספר המתכונים שלכם'
                  : 'צרו חשבון בחינם ותתחילו לבנות'}
              </p>
            </div>

            {signupSuccess ? (
              <div className="text-center py-4">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BookOpen className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="font-bold text-stone-800 mb-2">נשלח אימייל אימות!</h3>
                <p className="text-stone-500 text-sm mb-4">
                  אנא בדקו את תיבת הדואר שלכם ואמתו את כתובת האימייל.
                </p>
                <button
                  onClick={() => { setMode('signin'); setSignupSuccess(false); }}
                  className="btn-primary"
                >
                  להתחברות
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className="flex items-center gap-2 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    {error}
                  </div>
                )}

                <div>
                  <label className="label">כתובת אימייל</label>
                  <div className="relative">
                    <Mail className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your@email.com"
                      className="input-field pr-10"
                      required
                      dir="ltr"
                    />
                  </div>
                </div>

                <div>
                  <label className="label">סיסמה</label>
                  <div className="relative">
                    <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={mode === 'signup' ? 'לפחות 6 תווים' : '••••••••'}
                      className="input-field pr-10"
                      required
                      minLength={6}
                      dir="ltr"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full justify-center py-3"
                >
                  {loading ? (
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : mode === 'signin' ? (
                    'התחברות'
                  ) : (
                    'יצירת חשבון'
                  )}
                </button>

                <div className="text-center text-sm text-stone-500">
                  {mode === 'signin' ? (
                    <>
                      עוד אין לכם חשבון?{' '}
                      <button
                        type="button"
                        onClick={() => { setMode('signup'); setError(''); }}
                        className="text-warm-600 font-medium hover:underline"
                      >
                        הצטרפו עכשיו
                      </button>
                    </>
                  ) : (
                    <>
                      כבר יש לכם חשבון?{' '}
                      <button
                        type="button"
                        onClick={() => { setMode('signin'); setError(''); }}
                        className="text-warm-600 font-medium hover:underline"
                      >
                        התחברו
                      </button>
                    </>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
