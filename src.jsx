import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ShieldCheck, Siren, Upload, Mic, Languages, ArrowRight, MapPin, PhoneCall, FileText, AlertTriangle, CheckCircle2, Loader2, Copy, Download, HeartPulse, Waves, Flame, Users, X, Sparkles } from 'lucide-react';
import './style.css';

const demoText = "Children are stuck near the government school because the street is flooded. Water is rising and the road is blocked.";
const copy = {
  en: {
    eyebrow: 'COMMUNITY EMERGENCY INTELLIGENCE', headline: 'Turn crisis into', accent: 'clear action.',
    sub: 'Describe what is happening. LIFEBridge AI organizes the information and helps people take safer next steps.',
    report: 'Describe the situation', placeholder: 'Example: A road accident has happened near the bus stop. One person is injured and traffic is blocked…',
    analyze: 'Analyze situation', analyzing: 'Analyzing report…', sample: 'Try sample flood report', upload: 'Attach photo', language: 'हिन्दी',
    how: 'How it works', steps: ['Share a report', 'AI structures the facts', 'Get practical next steps'],
    privacy: 'Do not include passwords or unnecessary personal details. AI output can be wrong; verify with authorities.',
    empty: 'Add a short description of the situation to begin.'
  },
  hi: {
    eyebrow: 'समुदाय आपातकालीन सहायता', headline: 'संकट से', accent: 'सही कदम तक।',
    sub: 'स्थिति बताइए। LIFEBridge AI जानकारी को व्यवस्थित करके सुरक्षित अगले कदम सुझाता है।',
    report: 'स्थिति का वर्णन करें', placeholder: 'उदाहरण: बस स्टॉप के पास सड़क दुर्घटना हुई है। एक व्यक्ति घायल है और यातायात रुका हुआ है…',
    analyze: 'स्थिति का विश्लेषण करें', analyzing: 'रिपोर्ट का विश्लेषण हो रहा है…', sample: 'बाढ़ का उदाहरण भरें', upload: 'फोटो जोड़ें', language: 'English',
    how: 'यह कैसे काम करता है', steps: ['रिपोर्ट साझा करें', 'AI जानकारी व्यवस्थित करता है', 'अगले कदम पाएं'],
    privacy: 'पासवर्ड या गैर-ज़रूरी निजी जानकारी साझा न करें। AI गलत हो सकता है; अधिकारियों से पुष्टि करें।',
    empty: 'शुरू करने के लिए स्थिति का संक्षिप्त विवरण लिखें।'
  }
};

function App() {
  const [lang,setLang] = useState('en');
  const [report,setReport] = useState('');
  const [file,setFile] = useState(null);
  const [busy,setBusy] = useState(false);
  const [result,setResult] = useState(null);
  const [error,setError] = useState('');
  const t = copy[lang];
  const [tab,setTab] = useState('analysis');

  const analyze = async () => {
    if (!report.trim() && !file) { setError(t.empty); return; }
    setBusy(true); setError(''); setResult(null);
    try {
      let imageData = null;
      if (file) imageData = await new Promise((resolve,reject) => {
        const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(file);
      });
      const response = await fetch('/api/analyze', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ report, image: imageData, language: lang })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Analysis failed. Please try again.');
      setResult(data);
      setTab('analysis');
    } catch(e) {
      setError(e.message.includes('Failed to fetch') ? 'Could not reach the AI service. Deploy with GEMINI_API_KEY configured, or run the included demo mode locally.' : e.message);
    } finally { setBusy(false); }
  };

  const downloadReport = () => {
    if (!result) return;
    const body = [
      'LIFEBridge AI — INCIDENT SUPPORT REPORT',
      `Generated: ${new Date().toLocaleString()}`,
      `Original report: ${report}`,
      `Category: ${result.category}`,
      `Urgency: ${result.urgency}`,
      `Summary: ${result.summary}`,
      '', 'IMMEDIATE ACTIONS', ...(result.actions || []).map((x,i)=>`${i+1}. ${x}`),
      '', 'RESOURCES TO CONTACT', ...(result.resources || []).map(x=>`- ${x.name}: ${x.detail} | ${x.number || ''}`),
      '', 'SAFETY NOTE: AI-generated guidance is not a substitute for emergency services. Verify all information with official authorities.'
    ].join('\n');
    const blob = new Blob([body], {type:'text/plain'});
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href=url; a.download='lifebridge-incident-report.txt'; a.click(); URL.revokeObjectURL(url);
  };

  const demo = () => {
    setReport(demoText); setFile(null); setError('');
    setResult({
      category:'Flooding / Public safety', urgency:'CRITICAL',
      summary:'A school area may be affected by rising floodwater, with children potentially isolated and road access blocked. The exact location and current conditions have not been independently verified.',
      risks:['Rising water may cut off safe routes.','Moving floodwater can sweep people away.','Electrical hazards may be present in flooded areas.'],
      actions:['Call India’s emergency response number 112 and report the school name, exact location, and number of people believed to be at risk.','Do not enter or drive through floodwater. Do not attempt an untrained rescue.','Alert school staff and local disaster-management authorities using verified contact channels.','If safe, guide people to higher ground away from drains, electrical equipment, and moving water.','Share updates only when verified; do not circulate unconfirmed casualty information.'],
      resources:[{name:'Emergency Response Support System',number:'112',detail:'India’s unified emergency number. Call directly for urgent assistance.'},{name:'Local disaster management authority',detail:'Contact the district control room through its official government website or directory; location is needed to identify the correct office.'}],
      disclaimer:'This is a demonstration result, not a live emergency assessment. Confirm details with responders.'
    });
  };

  return <div className="app">
    <header className="nav wrap">
      <a className="brand" href="#"><span className="brand-mark"><ShieldCheck size={22}/></span><span>LIFE<span>Bridge</span><small>AI RESPONSE NETWORK</small></span></a>
      <div className="nav-right"><span className="live"><i/> RESPONSE ASSISTANT</span><button className="lang" onClick={()=>setLang(lang==='en'?'hi':'en')}><Languages size={16}/>{t.language}</button></div>
    </header>
    <main>
      <section className="hero wrap">
        <div className="hero-copy">
          <div className="eyebrow"><span/> {t.eyebrow}</div>
          <h1>{t.headline}<br/><em>{t.accent}</em></h1>
          <p>{t.sub}</p>
          <div className="trust"><ShieldCheck size={17}/> Human-first guidance · AI-assisted organization · Verify with authorities</div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one"></div><div className="orbit orbit-two"></div>
          <div className="core"><ShieldCheck size={58}/><span>BRIDGE</span></div>
          <div className="float-card fc1"><Siren size={17}/> <span>Rapid response</span></div>
          <div className="float-card fc2"><HeartPulse size={17}/> <span>People first</span></div>
          <div className="float-card fc3"><Waves size={17}/> <span>Situation aware</span></div>
        </div>
      </section>
      <section className="workspace wrap">
        <div className="panel input-panel">
          <div className="panel-heading"><div><span className="step">01</span><div><h2>{t.report}</h2><p>TEXT · PHOTO · HINDI / ENGLISH</p></div></div><span className="ai-pill"><Sparkles size={14}/> GEMINI AI</span></div>
          <textarea value={report} onChange={e=>setReport(e.target.value)} placeholder={t.placeholder} />
          <div className="input-tools">
            <label className="attach"><Upload size={16}/>{t.upload}<input type="file" accept="image/*" onChange={e=>setFile(e.target.files?.[0] || null)} hidden/></label>
            {file && <span className="file-name">{file.name} <button onClick={()=>setFile(null)} aria-label="Remove file"><X size={14}/></button></span>}
            <button className="sample" onClick={demo}>{t.sample}</button>
          </div>
          <div className="submit-row"><span className="hint">Be clear about what happened and where.</span><button className="primary" onClick={analyze} disabled={busy}>{busy?<><Loader2 className="spin" size={17}/>{t.analyzing}</>:<>{t.analyze}<ArrowRight size={17}/></>}</button></div>
          {error && <div className="error"><AlertTriangle size={16}/>{error}</div>}
          <div className="privacy"><ShieldCheck size={15}/>{t.privacy}</div>
        </div>
        <div className="side-info">
          <div className="side-card"><div className="side-icon"><Siren/></div><h3>Built for moments that matter.</h3><p>Turn scattered reports into a structured picture of the situation, risks, and possible next steps.</p><div className="side-stat"><strong>01</strong><span>Understand the situation</span></div><div className="side-stat"><strong>02</strong><span>Prioritize immediate safety</span></div><div className="side-stat"><strong>03</strong><span>Connect to verified help</span></div></div>
          <div className="emergency-card"><div><PhoneCall size={18}/><b>Immediate danger?</b></div><strong>112</strong><p>India’s unified emergency response number. Call directly; do not wait for AI analysis.</p></div>
        </div>
      </section>

      {result && <section className="results wrap">
        <div className="result-top"><div><div className="eyebrow"><span/> ANALYSIS COMPLETE</div><h2>Situation overview</h2></div><button className="outline" onClick={downloadReport}><Download size={16}/> Download report</button></div>
        <div className="result-grid">
          <div className="result-main">
            <div className="summary-card"><div className="summary-meta"><span className="category"><AlertTriangle size={15}/>{result.category}</span><span className={'urgency '+String(result.urgency).toLowerCase()}>{result.urgency} PRIORITY</span></div><p>{result.summary}</p></div>
            <div className="tabs"><button className={tab==='analysis'?'active':''} onClick={()=>setTab('analysis')}>Safety actions</button><button className={tab==='risks'?'active':''} onClick={()=>setTab('risks')}>Potential risks</button><button className={tab==='resources'?'active':''} onClick={()=>setTab('resources')}>Resources</button></div>
            {tab==='analysis' && <div className="action-list">{(result.actions||[]).map((a,i)=><div className="action" key={i}><span>{String(i+1).padStart(2,'0')}</span><p>{a}</p></div>)}</div>}
            {tab==='risks' && <div className="action-list">{(result.risks||[]).map((a,i)=><div className="action" key={i}><AlertTriangle size={17}/><p>{a}</p></div>)}</div>}
            {tab==='resources' && <div className="resource-list">{(result.resources||[]).map((r,i)=><div className="resource" key={i}><div className="resource-icon"><PhoneCall size={18}/></div><div><b>{r.name}</b><p>{r.detail}</p>{r.number&&<strong>{r.number}</strong>}</div></div>)}</div>}
          </div>
          <aside className="result-aside"><div className="verified"><CheckCircle2 size={18}/><b>Actionable, not authoritative</b></div><p>{result.disclaimer || 'AI-generated guidance can be incomplete or incorrect. Verify with official responders.'}</p><div className="aside-rule"/><b>Remember</b><p>In an immediate emergency, contact local emergency services first. Never put yourself or others at risk to collect more information.</p><button className="copy-btn" onClick={()=>navigator.clipboard?.writeText(`${result.summary}\n\n${(result.actions||[]).join('\n')}`)}><Copy size={15}/> Copy key actions</button></aside>
        </div>
      </section>}
      <section className="how wrap"><div className="section-title"><div className="eyebrow"><span/> SIMPLE BY DESIGN</div><h2>{t.how}</h2></div><div className="how-grid">{t.steps.map((s,i)=><div className="how-item" key={i}><span>0{i+1}</span><h3>{s}</h3><p>{['Enter text or attach a situation photo.','Gemini organizes the report into useful information.','Review safety guidance and relevant support options.'][i]}</p></div>)}</div></section>
    </main>
    <footer className="wrap footer"><div className="brand"><span className="brand-mark"><ShieldCheck size={19}/></span><span>LIFE<span>Bridge</span><small>FROM CRISIS TO ACTION</small></span></div><p>Designed to support informed action. Not a replacement for emergency responders, medical professionals, or verified authorities.</p><span>© 2026 LIFEBridge AI · Prototype</span></footer>
  </div>
}
createRoot(document.getElementById('root')).render(<App/>);
