import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpenCheck, Check, Eye, EyeOff, GraduationCap, LockKeyhole, Mail, Sparkles, Trophy, UserRound } from 'lucide-react';

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('Student');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const navigate = useNavigate();

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    // Demo-only navigation. Connect this form to your Express authentication API later.
    localStorage.setItem('quizifyDemoUser', JSON.stringify({ name: form.name || form.email.split('@')[0], role }));
    navigate('/dashboard');
  };

  return <main className="auth-shell">
    <section className="visual-panel">
      <div className="visual-top"><div className="brand"><span className="brand-mark"><BookOpenCheck size={22}/></span> quizify<span className="brand-dot">.</span></div><span className="top-pill"><span className="live-dot"/> Your learning playground</span></div>
      <div className="visual-content">
        <div className="eyebrow"><Sparkles size={15}/> LEARN DIFFERENTLY</div>
        <h1>Make every<br/>answer <span>count.</span></h1>
        <p className="visual-copy">Turn what you learn into what you achieve. Practice, compete, and celebrate every little win.</p>
        <div className="feature-stack">
          <div className="feature-card"><div className="feature-icon purple"><GraduationCap size={20}/></div><div><strong>Learn at your pace</strong><small>Topic-based quizzes made for you</small></div><span className="feature-check"><Check size={14}/></span></div>
          <div className="feature-card"><div className="feature-icon yellow"><Trophy size={20}/></div><div><strong>Play and compete</strong><small>Live challenges with friends</small></div><span className="feature-check"><Check size={14}/></span></div>
        </div>
        <div className="floating-score"><span className="score-star">✦</span><div><b>You're on a roll!</b><small>Every quiz makes you better</small></div><span className="score-number">+20 XP</span></div>
      </div>
      <div className="visual-footer"><span>© 2026 Quizify</span><span>Learn · Play · Grow</span></div>
      <div className="orb orb-one"/><div className="orb orb-two"/>
    </section>

    <section className="form-panel">
      <div className="mobile-brand"><span className="brand-mark"><BookOpenCheck size={20}/></span> quizify<span className="brand-dot">.</span></div>
      <div className="form-wrap">
        <div className="welcome-tag">{isRegister ? 'START YOUR JOURNEY' : 'WELCOME BACK'}</div>
        <h2>{isRegister ? 'Create your account' : 'Ready to level up?'}</h2>
        <p className="form-subtitle">{isRegister ? 'Join Quizify and make learning more exciting.' : 'Sign in to pick up right where you left off.'}</p>
        <div className="auth-switch"><Link className={!isRegister ? 'active' : ''} to="/login">Sign in</Link><Link className={isRegister ? 'active' : ''} to="/register">Create account</Link></div>
        <form onSubmit={submit}>
          {isRegister && <label className="field-label">Full name<div className="input-wrap"><UserRound size={18}/><input name="name" value={form.name} onChange={update} placeholder="Enter your name" required/></div></label>}
          <label className="field-label">Email address<div className="input-wrap"><Mail size={18}/><input type="email" name="email" value={form.email} onChange={update} placeholder="you@example.com" required/></div></label>
          <label className="field-label">Password<div className="input-wrap"><LockKeyhole size={18}/><input type={showPassword ? 'text' : 'password'} name="password" value={form.password} onChange={update} placeholder="Enter your password" minLength="6" required/><button className="icon-button" type="button" onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password visibility">{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button></div></label>
          {isRegister && <label className="field-label">I am a<div className="select-wrap"><select value={role} onChange={e => setRole(e.target.value)}><option>Student</option><option>Host</option></select><span>⌄</span></div></label>}
          {!isRegister && <div className="form-options"><label className="remember"><input type="checkbox"/> <span>Remember me</span></label><button type="button" className="text-button" onClick={() => alert('Password reset will be connected to the backend.')}>Forgot password?</button></div>}
          <button className="submit-button" type="submit">{isRegister ? 'Create account' : 'Sign in'} <ArrowRight size={18}/></button>
        </form>
        <div className="secure-note"><LockKeyhole size={13}/> Your learning space, safe and secure</div>
        <p className="terms">By continuing, you agree to our <a href="#terms">Terms of Service</a> and <a href="#privacy">Privacy Policy</a>.</p>
      </div>
      <div className="form-bottom"><span>Made for curious minds.</span><span>Need help? <a href="mailto:support@quizify.example">Contact support</a></span></div>
    </section>
  </main>;
}
