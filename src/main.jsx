import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import './style.css';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const db = SUPABASE_URL && KEY ? createClient(SUPABASE_URL, KEY) : null;
const TYPES = ['Income','Other Income','Expense','Other Expense','Transfer','Refund','Adjustment'];
const DEFAULTS = {'Other Income':['Other income'], 'Other Expense':['For Family','For Agr.','For Charity','For Benzene','For Fertilizer']};
const METHODS = ['Cash','Bank','Mobile Money','Other'];
const today = () => { const d=new Date(); d.setMinutes(d.getMinutes()-d.getTimezoneOffset()); return d.toISOString().slice(0,10); };
const money = n => new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}).format(Number(n||0));

function App(){
 const [session,setSession]=useState(null),[ready,setReady]=useState(false),[authMode,setAuthMode]=useState('signin'),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[recovering,setRecovering]=useState(false);
 const [rows,setRows]=useState([]),[cats,setCats]=useState(DEFAULTS),[page,setPage]=useState('Dashboard'),[dark,setDark]=useState(localStorage.getItem('afd_theme')!=='light'),[language,setLanguage]=useState(localStorage.getItem('afd_lang')||'English');
 const [notice,setNotice]=useState(''),[error,setError]=useState(''),[loading,setLoading]=useState(false),[editing,setEditing]=useState(null),[newCat,setNewCat]=useState('');
 const [form,setForm]=useState({type:'Income',subcategory:'',amount:'',method:'Cash',date:today(),note:''});
 const [filter,setFilter]=useState('month');
 const [currency,setCurrency]=useState(localStorage.getItem('afd_currency')||'ETB');
 const [profileName,setProfileName]=useState(session?.user?.user_metadata?.full_name||'');
 const [reportMonth,setReportMonth]=useState(today().slice(0,7));
 const [reportYear,setReportYear]=useState(today().slice(0,4));
 const [period,setPeriod]=useState('month');
 const [customFrom,setCustomFrom]=useState(today().slice(0,8)+'01');
 const [customTo,setCustomTo]=useState(today());
 const [catType,setCatType]=useState('Other Income');

 const loadRows=useCallback(async()=>{ if(!db||!session?.user?.id)return; setLoading(true); const {data,error:e}=await db.from('finance_entries').select('*').order('date',{ascending:false}).order('created_at',{ascending:false}); if(e)setError(e.message);else setRows(data||[]);setLoading(false); },[session?.user?.id]);
 const loadCats=useCallback(async()=>{if(!db||!session?.user?.id)return;const {data,error:e}=await db.from('finance_categories').select('*').order('name');if(!e){const next={...DEFAULTS};(data||[]).forEach(c=>{next[c.type]=[...new Set([...(next[c.type]||[]),c.name])]});setCats(next)}else if(!/finance_categories/i.test(e.message))setError(e.message)},[session?.user?.id]);
 useEffect(()=>{if(!db){setReady(true);return;}let alive=true;db.auth.getSession().then(({data,error:e})=>{if(!alive)return;if(e)setError(e.message);setSession(data.session);setReady(true)});const {data:{subscription}}=db.auth.onAuthStateChange((event,s)=>{if(event==='PASSWORD_RECOVERY')setRecovering(true);setSession(s)});return()=>{alive=false;subscription.unsubscribe()}},[]);
 useEffect(()=>{loadRows();loadCats()},[loadRows,loadCats]);
 useEffect(()=>{if(!db||!session?.user?.id)return;const ch=db.channel('afd-'+session.user.id).on('postgres_changes',{event:'*',schema:'public',table:'finance_entries',filter:`user_id=eq.${session.user.id}`},loadRows).subscribe();return()=>db.removeChannel(ch)},[session?.user?.id,loadRows]);
 const totals=useMemo(()=>rows.reduce((a,r)=>{const n=Number(r.amount||0);if(['Income','Other Income','Refund'].includes(r.type))a.income+=n;else if(['Expense','Other Expense'].includes(r.type))a.expense+=n;else if(r.type==='Transfer')a.transfer+=n;else a.adjustment+=n;return a},{income:0,expense:0,transfer:0,adjustment:0}),[rows]);
 const filtered=useMemo(()=>rows.filter(r=>{if(period==='all')return true;if(period==='year')return r.date?.startsWith(reportYear);if(period==='custom')return r.date>=customFrom&&r.date<=customTo;return r.date?.startsWith(reportMonth)}),[rows,period,reportMonth,reportYear,customFrom,customTo]);
 const report=useMemo(()=>filtered.reduce((a,r)=>{let n=Number(r.amount||0);if(['Income','Other Income','Refund'].includes(r.type))a.income+=n;else if(['Expense','Other Expense'].includes(r.type))a.expense+=n;else if(r.type==='Transfer')a.transfer+=n;else a.adjustment+=n;return a},{income:0,expense:0,transfer:0,adjustment:0}),[filtered]);
 async function auth(e){e.preventDefault();setBusy(true);setError('');const res=authMode==='signup'?await db.auth.signUp({email:email.trim(),password}):await db.auth.signInWithPassword({email:email.trim(),password});if(res.error)setError(res.error.message);else if(authMode==='signup'&&!res.data.session)setNotice('Account created. Confirm the email, then sign in.');setBusy(false)}
 async function saveEntry(e){e.preventDefault();if(!form.amount||Number(form.amount)<=0)return setError('Enter an amount greater than zero.');const rec={user_id:session.user.id,type:form.type,subcategory:['Other Income','Other Expense'].includes(form.type)?(form.subcategory||null):null,amount:Number(form.amount),method:form.method,date:form.date,note:form.note.trim()||null};const q=editing?db.from('finance_entries').update(rec).eq('id',editing).eq('user_id',session.user.id):db.from('finance_entries').insert(rec);const {error:e2}=await q;if(e2)setError(e2.message);else{setNotice(editing?'Transaction updated.':'Transaction saved.');setEditing(null);setForm({type:'Income',subcategory:'',amount:'',method:'Cash',date:today(),note:''});loadRows()}}
 function editEntry(r){setEditing(r.id);setForm({type:r.type,subcategory:r.subcategory||'',amount:String(r.amount),method:r.method||'Cash',date:r.date||today(),note:r.note||''});setPage('Dashboard');window.scrollTo({top:0,behavior:'smooth'})}
 async function removeEntry(id){if(!confirm('Delete this transaction?'))return;const {error:e}=await db.from('finance_entries').delete().eq('id',id).eq('user_id',session.user.id);if(e)setError(e.message);else{setNotice('Transaction deleted.');loadRows()}}
 async function addCategory(e){e.preventDefault();const name=newCat.trim();if(!name)return;const {error:e2}=await db.from('finance_categories').insert({user_id:session.user.id,type:catType,name});if(e2)setError(e2.message);else{setNewCat('');setNotice('Category added.');loadCats()}}
 async function renameCategory(type,name){const next=prompt('New category name:',name);if(!next||!next.trim()||next.trim()===name)return;const {error:e}=await db.from('finance_categories').update({name:next.trim()}).eq('user_id',session.user.id).eq('type',type).eq('name',name);if(e)setError(e.message);else loadCats()}
 async function saveProfile(){const {error:e}=await db.auth.updateUser({data:{full_name:profileName.trim()}});if(e)setError(e.message);else setNotice('Profile updated.')}
 async function importOld(){let old=[];try{old=JSON.parse(localStorage.getItem('abdulaziz_rows')||'[]')}catch{}if(!Array.isArray(old)||!old.length)return setNotice('No old local transactions found on this browser.');if(!confirm(`Import ${old.length} old transactions?`))return;const batch=old.map(r=>({user_id:session.user.id,type:TYPES.includes(r.type)?r.type:'Expense',subcategory:r.subcategory||null,amount:Number(r.amount),method:r.method||'Cash',date:r.date||today(),note:r.note||null})).filter(r=>r.amount>0&&Number.isFinite(r.amount));const {error:e}=await db.from('finance_entries').insert(batch);if(e)setError(e.message);else{setNotice(`${batch.length} old transactions imported; original local copy kept.`);loadRows()}}
 async function deleteCategory(type,name){if(!confirm(`Remove category ${name}? Existing transactions are kept.`))return;const {error:e}=await db.from('finance_categories').delete().eq('user_id',session.user.id).eq('type',type).eq('name',name);if(e)setError(e.message);else loadCats()}
 function exportCsv(){const cols=['date','type','subcategory','amount','method','note'];const esc=v=>'"'+String(v??'').replaceAll('"','""')+'"';const csv=[cols.join(','),...rows.map(r=>cols.map(k=>esc(r[k])).join(','))].join('\n');download(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}),'abdulaziz-finance.csv')}
 function backup(){download(new Blob([JSON.stringify({exportedAt:new Date().toISOString(),transactions:rows,categories:cats},null,2)],{type:'application/json'}),'abdulaziz-finance-backup.json')}
 function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();URL.revokeObjectURL(u)}
 async function changePassword(){const next=prompt('Enter your new password (at least 6 characters):');if(!next)return;if(next.length<6)return setError('Password must be at least 6 characters.');const {error:e}=await db.auth.updateUser({password:next});if(e)setError(e.message);else setNotice('Password updated.')}
 async function resetPassword(){if(!email.trim())return setError('Enter your email address first.');const {error:e}=await db.auth.resetPasswordForEmail(email.trim(),{redirectTo:window.location.origin});if(e)setError(e.message);else setNotice('Password reset email sent.')}
 async function finishPasswordReset(e){e.preventDefault();if(password.length<6)return setError('Password must be at least 6 characters.');const {error:e2}=await db.auth.updateUser({password});if(e2)setError(e2.message);else{setNotice('Password updated. You are signed in.');setRecovering(false);setPassword('')}}
 async function signOut(){await db.auth.signOut();setRows([])}
 function theme(v){setDark(v);localStorage.setItem('afd_theme',v?'dark':'light')}
 function setCurr(v){setCurrency(v);localStorage.setItem('afd_currency',v)}
 function setLang(v){setLanguage(v);localStorage.setItem('afd_lang',v)}
 if(!ready)return <main className="app dark"><p>Loading…</p></main>;
 if(!db)return <main className="app dark"><section className="auth-card"><h1>Abdulaziz Finance Dashboard</h1><h2>Supabase connection missing</h2><p>Vercel environment variables barbaachisu:</p><code>VITE_SUPABASE_URL</code><code>VITE_SUPABASE_ANON_KEY</code><p>Project URL fayyadami; /rest/v1/ hin dabaliin. Publishable/anon key qofaan fayyadami.</p></section></main>;
 if(recovering&&session)return <main className={`app auth-shell ${dark?'dark':'light'}`}><section className="auth-card"><p className="eyebrow">ABDULAZIZ OFFICIAL</p><h1>Set a new password</h1><form className="auth-form" onSubmit={finishPasswordReset}><label>New password<input type="password" minLength="6" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="primary">Update password</button></form>{error&&<p className="error">{error}</p>}{notice&&<p className="notice">{notice}</p>}</section></main>;
 if(!session)return <main className={'app auth-shell auth-redesign '+(dark?'dark':'light')}>
  <section className="auth-layout">
   <aside className="auth-brand-panel">
    <div className="brand-mark">AO</div>
    <p className="eyebrow">ABDULAZIZ OFFICIAL</p>
    <h1>Make every<br/><span>birr count.</span></h1>
    <p className="brand-copy">A clearer view of your money. Keep your income, expenses and financial progress together in one secure place.</p>
    <div className="brand-highlights">
     <div><span className="highlight-icon">↗</span><span><b>Track your finances</b><small>Income and expenses in one place</small></span></div>
     <div><span className="highlight-icon">⌁</span><span><b>Stay in sync</b><small>Your account, available across devices</small></span></div>
     <div><span className="highlight-icon">◷</span><span><b>Understand your progress</b><small>Reports that make money clearer</small></span></div>
    </div>
    <div className="brand-footer">PERSONAL FINANCE · SECURE CLOUD ACCESS</div>
   </aside>
   <section className="auth-card auth-card-new">
    <p className="auth-kicker">{authMode==='signin'?'WELCOME BACK':'GET STARTED'}</p>
    <h2>{authMode==='signin'?'Sign in to your account':'Create your account'}</h2>
    <p className="auth-description">{authMode==='signin'?'Enter your details to continue to your finance dashboard.':'Create an account to securely manage your finances.'}</p>
    <div className="auth-tabs"><button type="button" onClick={()=>{setAuthMode('signin');setError('');setNotice('')}} className={authMode==='signin'?'active':''}>Sign In</button><button type="button" onClick={()=>{setAuthMode('signup');setError('');setNotice('')}} className={authMode==='signup'?'active':''}>Create Account</button></div>
    <form className="auth-form" onSubmit={auth}>
     <label>Email address<input type="email" autoComplete="email" placeholder="you@example.com" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
     <label>Password<input type="password" autoComplete={authMode==='signin'?'current-password':'new-password'} placeholder="Enter your password" minLength="6" required value={password} onChange={e=>setPassword(e.target.value)}/></label>
     {authMode==='signin'&&<button type="button" className="forgot-link" onClick={resetPassword}>Forgot password?</button>}
     <button className="primary auth-submit" disabled={busy}>{busy?'Please wait…':authMode==='signup'?'Create Account':'Sign In'} <span>→</span></button>
    </form>
    {error&&<p className="error auth-message">{error}</p>}{notice&&<p className="notice auth-message">{notice}</p>}
    <p className="auth-security"><span>▣</span> Your account and financial data are protected.</p>
   </section>
  </section>
 </main>;
 const subcats=cats[form.type]||[];
 return <main className={`app ${dark?'dark':'light'}`}>
 <div className="dashboard-shell">
 <aside className="dashboard-sidebar">
  <div className="sidebar-brand"><span className="sidebar-logo">AO</span><span><b>ABDULAZIZ</b><small>FINANCE PORTAL</small></span></div>
  <p className="sidebar-label">MAIN MENU</p>
  <nav className="sidebar-nav">{['Dashboard','Transactions','Reports','Settings'].map((x,i)=><button key={x} className={page===x?'selected':''} onClick={()=>setPage(x)}><span className="nav-symbol">{['▦','↔','▥','⚙'][i]}</span>{x}</button>)}</nav>
  <div className="sidebar-bottom"><span className="sidebar-avatar">{(session.user.email||'U').slice(0,1).toUpperCase()}</span><span className="sidebar-user"><b>{session.user.email}</b><small>Personal account</small></span></div>
 </aside>
 <div className="dashboard-main">
 <header className="site-header"><div><p className="eyebrow">{page==='Dashboard'?'YOUR PERSONAL FINANCE SPACE':'ABDULAZIZ OFFICIAL · '+page.toUpperCase()}</p><h1>{page==='Dashboard'?'Welcome to Abdulaziz Official':page}</h1><p className="muted">{page==='Dashboard'?'Your money, clearly organised. Here is your financial overview.':'Manage your finances with confidence.'}</p></div><div className="header-actions"><button onClick={()=>theme(!dark)}>{dark?'Light mode':'Dark mode'}</button><button onClick={signOut}>Sign out</button></div></header>
 {page==='Dashboard'&&<section className="welcome-banner"><div><span className="welcome-tag">WELCOME BACK</span><h2>Your financial journey starts here.</h2><p>Track income, manage expenses and stay in control of your money.</p></div><div className="welcome-actions"><button onClick={()=>{setPage('Dashboard');setEditing(null);setForm({type:'Income',subcategory:'',amount:'',method:'Cash',date:today(),note:''});document.querySelector('.transaction-form')?.scrollIntoView({behavior:'smooth',block:'center'})}}>＋ Add income</button><button onClick={()=>{setPage('Dashboard');setEditing(null);setForm({type:'Expense',subcategory:'',amount:'',method:'Cash',date:today(),note:''});document.querySelector('.transaction-form')?.scrollIntoView({behavior:'smooth',block:'center'})}}>− Add expense</button></div></section>}
 {error&&<p className="error banner">{error}</p>}{notice&&<p className="notice banner">{notice}</p>}
 {page==='Dashboard'&&<>
 <section className="stats"><article><span>Total Income</span><b>{currency} {money(totals.income)}</b></article><article><span>Total Expenses</span><b>{currency} {money(totals.expense)}</b></article><article><span>Balance</span><b>{currency} {money(totals.income-totals.expense)}</b></article></section>
 <section className="panel"><div className="section-heading"><h2>{editing?'Edit transaction':'Add transaction'}</h2><span className="small-label">Cloud saved</span></div><form className="transaction-form" onSubmit={saveEntry}><label>Type<select value={form.type} onChange={e=>setForm({...form,type:e.target.value,subcategory:''})}>{TYPES.map(t=><option key={t}>{t}</option>)}</select></label>
 {['Other Income','Other Expense'].includes(form.type)&&<label>Subcategory<select value={form.subcategory} onChange={e=>setForm({...form,subcategory:e.target.value})}><option value="">Choose category</option>{subcats.map(c=><option key={c}>{c}</option>)}</select></label>}
 <label>Amount ({currency})<input type="number" min="0.01" step="0.01" required value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})}/></label><label>Payment method<select value={form.method} onChange={e=>setForm({...form,method:e.target.value})}>{METHODS.map(m=><option key={m}>{m}</option>)}</select></label><label>Date<input type="date" required value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label><label>Note<input value={form.note} onChange={e=>setForm({...form,note:e.target.value})} placeholder="Optional details"/></label><button className="primary">{editing?'Update transaction':'Save transaction'}</button>{editing&&<button type="button" onClick={()=>{setEditing(null);setForm({type:'Income',subcategory:'',amount:'',method:'Cash',date:today(),note:''})}}>Cancel edit</button>}</form></section>
 <section className="panel"><div className="section-heading"><h2>Recent transactions</h2><button onClick={()=>setPage('Transactions')}>View all</button></div><Transactions rows={rows.slice(0,6)} edit={editEntry} remove={removeEntry} currency={currency}/></section></>}
 {page==='Transactions'&&<section className="panel"><div className="section-heading"><h2>Transaction history</h2><div><button onClick={exportCsv}>Export CSV</button> <button onClick={backup}>Backup JSON</button></div></div><Transactions rows={rows} edit={editEntry} remove={removeEntry} currency={currency}/></section>}
 {page==='Reports'&&<section className="panel"><div className="section-heading"><h2>Reports</h2><button onClick={exportCsv}>Export CSV</button></div><div className="report-filters"><label>Period<select value={period} onChange={e=>setPeriod(e.target.value)}><option value="month">Month</option><option value="year">Year</option><option value="custom">Custom range</option><option value="all">All time</option></select></label>{period==='month'&&<label>Month<input type="month" value={reportMonth} onChange={e=>setReportMonth(e.target.value)}/></label>}{period==='year'&&<label>Year<input type="number" value={reportYear} onChange={e=>setReportYear(e.target.value)}/></label>}{period==='custom'&&<><label>From<input type="date" value={customFrom} onChange={e=>setCustomFrom(e.target.value)}/></label><label>To<input type="date" value={customTo} onChange={e=>setCustomTo(e.target.value)}/></label></>}</div><div className="report-grid"><p>Income <b>{currency} {money(report.income)}</b></p><p>Expenses <b>{currency} {money(report.expense)}</b></p><p>Transfers <b>{currency} {money(report.transfer)}</b></p><p>Adjustments <b>{currency} {money(report.adjustment)}</b></p><p>Net balance <b>{currency} {money(report.income-report.expense)}</b></p><p>Transactions <b>{filtered.length}</b></p></div><h3>Category breakdown</h3>{Object.entries(filtered.reduce((a,r)=>{const k=r.subcategory||r.type;a[k]=(a[k]||0)+Number(r.amount);return a},{})).map(([k,v])=><p className="breakdown" key={k}>{k}<b>{currency} {money(v)}</b></p>)}</section>}
 {page==='Settings'&&<>
 <section className="panel"><h2>Profile & account</h2><p>Signed in as <b>{session.user.email}</b></p><label>Display name<input value={profileName} onChange={e=>setProfileName(e.target.value)} placeholder="Your name"/></label><button onClick={saveProfile}>Save profile</button><button onClick={changePassword}>Change password</button><button onClick={resetPassword}>Send password reset email</button></section>
 <section className="panel"><h2>Preferences</h2><div className="settings-grid"><label>Currency<select value={currency} onChange={e=>setCurr(e.target.value)}>{['ETB','USD','EUR','GBP','KES','AED'].map(x=><option key={x}>{x}</option>)}</select></label><label>Language<select value={language} onChange={e=>setLang(e.target.value)}><option>English</option><option>Afaan Oromo</option></select></label><label>Appearance<select value={dark?'dark':'light'} onChange={e=>theme(e.target.value==='dark')}><option value="dark">Dark</option><option value="light">Light</option></select></label></div><p className="muted">Currency/language/theme filannoo browser kana keessatti kuufama.</p></section>
 <section className="panel"><h2>Manage custom categories</h2><label>Category type<select value={catType} onChange={e=>setCatType(e.target.value)}><option>Other Income</option><option>Other Expense</option></select></label><form className="category-add" onSubmit={addCategory}><input placeholder="New category name" value={newCat} onChange={e=>setNewCat(e.target.value)}/><button className="primary">Add category</button></form>{['Other Income','Other Expense'].map(t=><div key={t}><h3>{t}</h3>{(cats[t]||[]).map(c=><p className="breakdown" key={c}>{c}{!DEFAULTS[t].includes(c)&&<span><button onClick={()=>renameCategory(t,c)}>Rename</button> <button className="delete-button" onClick={()=>deleteCategory(t,c)}>Remove</button></span>}</p>)}</div>)}</section>
 <section className="panel"><h2>Data backup & cloud</h2><p>Transactions Supabase keessatti kuufamu; account kanaan device biraa irratti seeni.</p><button onClick={importOld}>Import old browser data</button><button onClick={backup}>Download full JSON backup</button> <button onClick={exportCsv}>Export transactions CSV</button><p className="muted">Realtime sync requires finance_entries table and Realtime enabled. Custom categories require finance_categories table (SQL file keessatti dabalameera).</p></section>
 </>}
 <footer>Abdulaziz Finance Dashboard · {currency} · Secure cloud data</footer>
 </div></div>
 </main>;
}
function Transactions({rows,edit,remove,currency}){if(!rows.length)return <p className="muted">No transactions yet.</p>;return <div className="table-wrap"><table><thead><tr><th>Date</th><th>Type</th><th>Category / Note</th><th>Method</th><th>Amount</th><th>Actions</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td>{r.date}</td><td>{r.type}</td><td>{r.subcategory||r.note||'—'}</td><td>{r.method}</td><td>{currency} {money(r.amount)}</td><td><button onClick={()=>edit(r)}>Edit</button> <button className="delete-button" onClick={()=>remove(r.id)}>Delete</button></td></tr>)}</tbody></table></div>}
createRoot(document.getElementById('root')).render(<App/>);
