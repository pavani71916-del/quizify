import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpenCheck, LogOut, Plus, Search, Sparkles, Trophy, Users, Zap } from 'lucide-react';

export default function Dashboard() {
  const [user, setUser] = useState({ name: 'Learner', role: 'Student' });
  const navigate = useNavigate();
  useEffect(() => { try { const saved = JSON.parse(localStorage.getItem('quizifyDemoUser')); if (saved) setUser(saved); } catch {} }, []);
  const logout = () => { localStorage.removeItem('quizifyDemoUser'); navigate('/login'); };
  return <main className="dashboard-page">
    <header className="dash-nav"><div className="brand"><span className="brand-mark"><BookOpenCheck size={21}/></span> quizify<span className="brand-dot">.</span></div><div className="dash-nav-right"><span className="role-chip">{user.role}</span><button className="logout-button" onClick={logout}><LogOut size={16}/> Sign out</button></div></header>
    <div className="dash-content"><div className="dash-heading"><div><div className="welcome-tag">YOUR LEARNING SPACE</div><h1>Hey, {user.name}! <span>✦</span></h1><p>Ready to learn something awesome today?</p></div><div className="streak-card"><span>⚡</span><div><b>Keep the spark alive</b><small>One quiz at a time</small></div></div></div>
      <section className="hero-banner"><div><div className="banner-label"><Sparkles size={14}/> YOUR NEXT BIG WIN STARTS HERE</div><h2>Small steps.<br/><span>Big brain energy.</span></h2><p>Challenge yourself with a quick quiz or jump into a live game.</p><button className="banner-button" onClick={() => alert('Quiz library will be connected next.')}>Explore quizzes <Plus size={17}/></button></div><div className="banner-art"><div className="art-circle"><Trophy size={66}/></div><span className="art-star star-a">✦</span><span className="art-star star-b">✧</span><span className="art-tag">YOU GOT THIS!</span></div></section>
      <div className="section-title"><div><h3>Your activity hub</h3><p>Everything you need to keep moving forward.</p></div><span className="today-label">TODAY'S PICKS</span></div>
      <div className="action-grid"><button className="action-card" onClick={() => alert('Quiz library is coming next.')}><span className="action-icon violet"><BookOpenCheck/></span><b>Explore quizzes</b><small>Find your next topic</small><span className="card-arrow">↗</span></button><button className="action-card" onClick={() => alert('Live quiz join screen is coming next.')}><span className="action-icon orange"><Zap/></span><b>Join a live game</b><small>Enter a game PIN</small><span className="card-arrow">↗</span></button><button className="action-card" onClick={() => alert('Leaderboard is coming next.')}><span className="action-icon green"><Trophy/></span><b>Leaderboard</b><small>See how you rank</small><span className="card-arrow">↗</span></button></div>
      <div className="bottom-tip"><div className="tip-icon"><Users size={20}/></div><div><b>Learning is better together</b><p>Invite your friends to join a live quiz and see who takes the top spot.</p></div><Search size={18} className="tip-spark"/></div>
    </div>
  </main>;
}
