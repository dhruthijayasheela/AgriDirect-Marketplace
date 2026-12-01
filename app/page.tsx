'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';

type Language = { code: string; native: string; english: string };
type ChatMessage = { role: 'user' | 'assistant'; content: string };
const languages: Language[] = [
  { code: 'as', native: 'অসমীয়া', english: 'Assamese' }, { code: 'bn', native: 'বাংলা', english: 'Bengali' }, { code: 'brx', native: 'बड़ो', english: 'Bodo' }, { code: 'doi', native: 'डोगरी', english: 'Dogri' }, { code: 'gu', native: 'ગુજરાતી', english: 'Gujarati' }, { code: 'hi', native: 'हिन्दी', english: 'Hindi' }, { code: 'kn', native: 'ಕನ್ನಡ', english: 'Kannada' }, { code: 'ks', native: 'कॉशुर / کٲشُر', english: 'Kashmiri' }, { code: 'kok', native: 'कोंकणी', english: 'Konkani' }, { code: 'mai', native: 'मैथिली', english: 'Maithili' }, { code: 'ml', native: 'മലയാളം', english: 'Malayalam' }, { code: 'mni', native: 'মেইতেইলোন্ / ꯃꯤꯇꯩꯂꯣꯟ', english: 'Manipuri (Meitei)' }, { code: 'mr', native: 'मराठी', english: 'Marathi' }, { code: 'ne', native: 'नेपाली', english: 'Nepali' }, { code: 'or', native: 'ଓଡ଼ିଆ', english: 'Odia' }, { code: 'pa', native: 'ਪੰਜਾਬੀ', english: 'Punjabi' }, { code: 'sa', native: 'संस्कृतम्', english: 'Sanskrit' }, { code: 'sat', native: 'ᱥᱟᱱᱛᱟᱲᱤ', english: 'Santali' }, { code: 'sd', native: 'سنڌي', english: 'Sindhi' }, { code: 'ta', native: 'தமிழ்', english: 'Tamil' }, { code: 'te', native: 'తెలుగు', english: 'Telugu' }, { code: 'ur', native: 'اردو', english: 'Urdu' },
];

const sampleLots = [
  { crop: 'Premium Basmati Rice', detail: 'Grade A · 500 kg · Karnal, Haryana', price: '₹3,200', bids: 8, initials: 'BR', color: 'mint' },
  { crop: 'Fresh Red Onion', detail: 'Grade 1 · 1,200 kg · Nashik, Maharashtra', price: '₹1,850', bids: 12, initials: 'RO', color: 'peach' },
  { crop: 'Organic Tomatoes', detail: 'Grade A · 300 kg · Kolar, Karnataka', price: '₹2,400', bids: 5, initials: 'OT', color: 'yellow' },
];

export default function Home() {
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<1 | 2>(1);
  const [seconds, setSeconds] = useState(0);
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [language, setLanguage] = useState('hi');
  const [messages, setMessages] = useState<ChatMessage[]>([{ role: 'assistant', content: 'नमस्ते! मैं आपकी फसल की कीमत, मंडी की बोली और बिक्री के बारे में मदद कर सकता हूँ। आज आप क्या जानना चाहते हैं?' }]);
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [profileEditing, setProfileEditing] = useState(false);
  const chatEnd = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem('agridirect-farmer');
    if (stored) {
      try {
        const session = JSON.parse(stored) as { phone?: string; name?: string };
        if (session.phone) { setPhone(session.phone); setName(session.name || ''); setIsLoggedIn(true); }
      } catch { localStorage.removeItem('agridirect-farmer'); }
    }
  }, []);
  useEffect(() => { if (seconds <= 0) return; const timer = window.setTimeout(() => setSeconds(seconds - 1), 1000); return () => window.clearTimeout(timer); }, [seconds]);
  useEffect(() => { chatEnd.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, loading]);

  function sendOtp(event: FormEvent) {
    event.preventDefault(); setNotice('');
    const digits = mobile.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(digits)) { setNotice('Enter a valid 10-digit Indian mobile number starting with 6–9.'); return; }
    setPhone(digits); setStep(2); setSeconds(30); setOtp('');
    setNotice('Demo OTP is 123456. No SMS will be sent in demo mode.');
  }
  function verifyOtp(event: FormEvent) {
    event.preventDefault();
    if (!/^\d{6}$/.test(otp)) { setNotice('Enter the 6-digit OTP.'); return; }
    if (otp !== '123456') { setNotice('That OTP is incorrect. For the demo, enter 123456.'); return; }
    setIsLoggedIn(true); setNotice(''); localStorage.setItem('agridirect-farmer', JSON.stringify({ phone, name }));
  }
  function saveName(event: FormEvent) {
    event.preventDefault(); const trimmed = name.trim(); setName(trimmed); localStorage.setItem('agridirect-farmer', JSON.stringify({ phone, name: trimmed })); setProfileEditing(false);
  }
  function signOut() {
    localStorage.removeItem('agridirect-farmer'); setIsLoggedIn(false); setMobile(''); setOtp(''); setPhone(''); setName(''); setStep(1); setMessages([{ role: 'assistant', content: 'नमस्ते! मैं आपकी फसल की कीमत, मंडी की बोली और बिक्री के बारे में मदद कर सकता हूँ। आज आप क्या जानना चाहते हैं?' }]);
  }
  async function askAssistant(event: FormEvent) {
    event.preventDefault(); const prompt = question.trim(); if (!prompt || loading) return;
    const nextMessages: ChatMessage[] = [...messages, { role: 'user', content: prompt }]; setMessages(nextMessages); setQuestion(''); setError(''); setLoading(true);
    try {
      const response = await fetch('/api/assistant', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: prompt, language, history: nextMessages.slice(-8) }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'The assistant could not respond. Please try again.');
      setMessages((current) => [...current, { role: 'assistant', content: data.reply }]);
    } catch (err) { setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.'); }
    finally { setLoading(false); }
  }

  if (!isLoggedIn) return <main className="signin-page">
    <header className="brand"><div className="brand-mark">✳</div><span>agri<span className="brand-green">direct</span></span></header>
    <section className="signin-card">
      <div className="signin-icon">🌱</div>
      <p className="eyebrow">A BETTER WAY TO SELL</p>
      <h1>Welcome to your<br /><span>farmers’ market.</span></h1>
      <p className="muted signin-copy">Connect directly with buyers, get the best bids, and grow your business.</p>
      {step === 1 ? <form onSubmit={sendOtp} className="auth-form">
        <label htmlFor="mobile">Your mobile number</label>
        <div className="phone-field"><span>🇮🇳 &nbsp;+91</span><i /> <input id="mobile" inputMode="numeric" autoComplete="tel-national" maxLength={10} placeholder="10-digit mobile number" value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))} /></div>
        <button className="primary-button" type="submit">Send OTP <span>→</span></button>
      </form> : <form onSubmit={verifyOtp} className="auth-form">
        <label htmlFor="otp">Enter the 6-digit OTP</label>
        <p className="muted small">Sent to +91 {phone} <button type="button" className="text-button" onClick={() => { setStep(1); setNotice(''); }}>Change</button></p>
        <input className="otp-input" id="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="• • • • • •" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} />
        <button className="primary-button" type="submit">Verify &amp; Login <span>→</span></button>
        <button type="button" className="resend-button" disabled={seconds > 0} onClick={() => { setSeconds(30); setNotice('Demo OTP is 123456. No SMS will be sent in demo mode.'); }}>{seconds > 0 ? `Resend OTP in 00:${String(seconds).padStart(2, '0')}` : 'Resend OTP'}</button>
      </form>}
      {notice && <p className="notice" role="status">{notice}</p>}
      <div className="demo-note"><span>✓</span> Demo mode · Use <strong>123456</strong> as your OTP</div>
      <p className="terms">By continuing, you agree to AgriDirect’s Terms of Service and Privacy Policy.</p>
    </section>
    <footer className="signin-footer">A fairer marketplace starts with you. <span>© AgriDirect 2026</span></footer>
  </main>;

  return <main className="app-shell">
    <aside className="sidebar">
      <a className="brand side-brand" href="#home"><div className="brand-mark">✳</div><span>agri<span className="brand-green">direct</span></span></a>
      <p className="nav-caption">MENU</p>
      <a className="nav-item active" href="#home"><span>⌂</span> Overview</a><a className="nav-item" href="#listings"><span>▤</span> My listings</a><a className="nav-item" href="#listings"><span>↗</span> Live bids <b className="nav-count">3</b></a><a className="nav-item" href="#assistant"><span>✧</span> AI assistant</a>
      <div className="sidebar-bottom"><div className="help-card"><div>🌿</div><strong>Need a hand?</strong><p>Our farmer support team is here for you.</p><button onClick={() => document.getElementById('assistant')?.scrollIntoView({ behavior: 'smooth' })}>Ask the assistant →</button></div><div className="sidebar-user"><div className="avatar">{name ? name[0].toUpperCase() : 'F'}</div><div className="user-data"><strong>{name || 'Farmer'}</strong><span>+91 {phone}</span></div><button className="signout" title="Sign out" onClick={signOut}>↪</button></div></div>
    </aside>
    <div className="main-area" id="home">
      <header className="topbar"><div><span className="breadcrumb">Workspace</span><span className="crumb-slash">/</span><strong>Overview</strong></div><div className="top-actions"><span className="live-dot" /> Market live <button className="top-icon" aria-label="Notifications">♧<i /></button><div className="top-avatar">{name ? name[0].toUpperCase() : 'F'}</div></div></header>
      <div className="content">
        <div className="welcome-row"><div><p className="eyebrow">TUESDAY, DECEMBER 1, 2026</p><h1>Good morning, {name || 'Farmer'} <span>✳</span></h1><p className="muted">Here’s what’s happening with your farm today.</p></div><button className="outline-button" onClick={() => setProfileEditing(!profileEditing)}>✎ &nbsp;Edit profile</button></div>
        {profileEditing && <form className="profile-edit" onSubmit={saveName}><label htmlFor="farmer-name">Your name</label><input id="farmer-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your name" maxLength={60} /><button className="primary-button compact" type="submit">Save name</button></form>}
        <div className="stats-grid"><article className="stat-card"><div className="stat-top"><span>Active listings</span><span className="stat-icon green">▤</span></div><strong>04</strong><small><b className="green-text">2 receiving bids</b> right now</small></article><article className="stat-card"><div className="stat-top"><span>Total bids received</span><span className="stat-icon blue">↗</span></div><strong>27</strong><small>Across all your listings</small></article><article className="stat-card"><div className="stat-top"><span>Best offer today</span><span className="stat-icon yellow">₹</span></div><strong>₹ 32,000</strong><small>↑ 8% above your asking price</small></article><article className="stat-card"><div className="stat-top"><span>Reward points</span><span className="stat-icon purple">✧</span></div><strong>1,250 <em>pts</em></strong><small>Redeem for farm essentials</small></article></div>
        <section className="listing-section" id="listings"><div className="section-heading"><div><h2>Your active listings <span className="count-pill">4</span></h2><p className="muted">Keep an eye on your produce in the market.</p></div><button className="outline-button">＋ &nbsp;New listing</button></div>
          <div className="listing-table"><div className="table-head"><span>PRODUCE</span><span>BEST BID</span><span>LIVE BIDS</span><span>STATUS</span><span /></div>{sampleLots.map((lot) => <div className="table-row" key={lot.crop}><div className="crop-cell"><div className={`crop-thumb ${lot.color}`}>{lot.initials}</div><div><strong>{lot.crop}</strong><span>{lot.detail}</span></div></div><strong className="bid-price">{lot.price}<small> / quintal</small></strong><span className="bid-count"><span className="live-dot" />{lot.bids} bids</span><span className="status-pill">● Live</span><button className="more-button" aria-label={`More options for ${lot.crop}`}>···</button></div>)}</div>
          <button className="view-all">View all listings <span>→</span></button>
        </section>
        <section className="assistant-card" id="assistant"><div className="assistant-head"><div className="assistant-title"><div className="assistant-icon">✧</div><div><h2>Your farming assistant</h2><p>Ask about prices, bids, or anything on your mind.</p></div></div><label className="language-select-label" htmlFor="language">LANGUAGE<select id="language" value={language} onChange={(e) => setLanguage(e.target.value)}>{languages.map((lang) => <option key={lang.code} value={lang.code}>{lang.native} — {lang.english}</option>)}</select></label></div>
          <div className="chat-window" aria-live="polite">{messages.map((message, index) => <div key={`${index}-${message.role}`} className={`chat-message ${message.role}`}><div className="chat-avatar">{message.role === 'assistant' ? '✳' : (name ? name[0].toUpperCase() : 'F')}</div><div className="message-bubble"><span>{message.role === 'assistant' ? 'Agri assistant' : 'You'}</span><p>{message.content}</p></div></div>)}{loading && <div className="chat-message assistant"><div className="chat-avatar">✳</div><div className="message-bubble"><span>Agri assistant</span><p className="typing">Thinking<span>.</span><span>.</span><span>.</span></p></div></div>}<div ref={chatEnd} /></div>
          {error && <div className="error-message" role="alert">{error}<button onClick={() => { const last = [...messages].reverse().find((m) => m.role === 'user'); if (last) { setQuestion(last.content); setError(''); } }}>Retry</button></div>}
          <form className="chat-form" onSubmit={askAssistant}><input aria-label="Ask the farming assistant" value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={2000} placeholder="Ask anything about your farm or the market..." /><button type="submit" disabled={loading || !question.trim()} aria-label="Send message">↑</button></form><p className="assistant-disclaimer">AI can make mistakes. Check local mandi prices before making decisions.</p>
        </section>
        <footer className="page-footer">© 2026 AgriDirect · Growing together, trading fairly <span>Support &nbsp;·&nbsp; Privacy</span></footer>
      </div>
    </div>
  </main>;
}
