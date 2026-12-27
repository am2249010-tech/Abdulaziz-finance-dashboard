import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createClient } from '@supabase/supabase-js';
import './style.css';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const db = SUPABASE_URL && KEY ? createClient(SUPABASE_URL, KEY) : null;
const TYPES = ['Income','Other Income','Expense','Other Expense','Transfer','Refund','Adjustment'];
const DEFAULTS = {'Income':['Salary','Business','Sales','Other income'], 'Other Income':['Rental income','Freelance / Consulting','Commission','Interest income','Dividends','Gifts','Family support / Remittance','Grants / Scholarship','Farming income','Asset sale','Cashback / Rewards','Insurance claim','Royalties','Other income'], 'Expense':['Food','Transport','Housing','Utilities','Health','Education','Other expenses'], 'Other Expense':['For Family','For Agr.','For Charity','For Benzene','For Fertilizer'], 'Transfer':['Own account transfer','Bank to bank','Cash to bank','Bank to cash','Mobile money transfer','Wallet top-up','Savings transfer','Other transfer'], 'Refund':['Purchase refund','Returned goods','Service refund','Deposit refund','Travel refund','Utility refund','Overpayment refund','Cancelled order refund','Other refund'], 'Adjustment':['Opening balance','Balance correction','Cash adjustment','Bank adjustment','Rounding adjustment','Reconciliation adjustment','Data correction','Other adjustment']};
const METHODS = ['Cash','Bank','Mobile Money','Other'];
const today = () => { const d=new Date(); d.setMinutes(d.getMinutes()-d.getTimezoneOffset()); return d.toISOString().slice(0,10); };
const money = n => new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}).format(Number(n||0));


const OROMO_UI={"Home":"Mana","Profile":"Eenyummaa","Settings":"Qindaa'ina","Dashboard":"Gabatee","Inventory & Sales":"Kuusaa & Gurgurtaa","Journal":"Galmee Guyyaa","General Ledger":"Galmee Waliigalaa","Bank & Reconciliation":"Baankii & Wal-simsiisa","Users":"Fayyadamtoota","Message":"Ergaa","Help & Support":"Gargaarsa","Logout":"Bahi","MAIN MENU":"BAAFATA GUDDAA","GENERAL TRADING":"SIRNA DALDALAA","My Profile":"Eenyummaa Koo","Edit Profile":"Eenyummaa Fooyyessi","Quick Actions":"Hojii Ariifachiisaa","View Dashboard":"Gabatee Ilaali","View Transactions":"Galmee Ilaali","View Reports":"Gabaasa Ilaali","Account Settings":"Qindaa'ina Herregaa","Total Income":"Galii Waliigalaa","Total Expenses":"Baasi Waliigalaa","Total balance":"Baallii Waliigalaa","Available balance":"Baallii Argamaa","Closing balance":"Baallii Cufaa","Net balance":"Baallii Qulqulluu","Add transaction":"Dabala Galmee","Edit transaction":"Galmee Fooyyessi","Save transaction":"Galmee Olkaa'i","Update transaction":"Galmee Haaromsi","Recent transactions":"Galmeewwan Dhiheenya","Transaction history":"Seenaa Galmeewwanii","Date":"Guyyaa","Type":"Gosa","Category":"Ramaddii","Amount":"Hamma","Payment method":"Mala Kaffaltii","Method":"Mala","Note":"Yaadannoo","Actions":"Tarkaanfiiwwan","Search anything...":"Waan barbaaddu barbaadi...","Income":"Galii","Expense":"Baasi","Expenses":"Baasiwwan","Other Income":"Galii Biroo","Other Expense":"Baasi Biroo","Transfer":"Maallaqa Dabarsuu","Refund":"Maallaqa Deebisuu","Adjustment":"Sirreeffama","Cash":"Maallaqa Harkaa","Bank":"Baankii","Mobile Money":"Maallaqa Mobaayilaa","Other":"Biroo","Choose category":"Ramaddii Filadhu","Reports":"Gabaasa","Period":"Yeroo","Month":"Ji'a","Year":"Waggaa","Custom range":"Yeroo Filatame","All time":"Yeroo Hunda","From":"Irraa","To":"Hanga","Transactions":"Galmeewwan","Category breakdown":"Ramaddii irratti hundaa'uun","Export CSV":"CSV Baasi","Backup JSON":"JSON Kuusi","Profile & account":"Eenyummaa fi Herrega","Preferences":"Filannoo","Currency":"Maallaqa","Language":"Afaan","Appearance":"Bifa","Dark":"Dukkana","Light":"Ifa","Save Settings":"Qindaa'ina Olkaa'i","Manage custom categories":"Ramaddii Ofii Bulchi","New category name":"Maqaa ramaddii haaraa","Add category":"Ramaddii Dabali","Rename":"Maqaa Jijjiiri","Remove":"Haqi","Data backup & cloud":"Kuusaa Dataa fi Cloud","General Journal":"Galmee Guyyaa Waliigalaa","Entry date":"Guyyaa Galmee","Description":"Ibsa","Debit account":"Herrega Debit","Credit account":"Herrega Credit","Select account":"Herrega Filadhu","Post balanced journal":"Galmee Wal-qixa Galchi","Opening balance setup":"Qophii Baallii Jalqabaa","Purchase":"Bittaa","Sales":"Gurgurtaa","Stock":"Kuusaa Meeshaalee","Products":"Meeshaalee","No transactions yet.":"Ammaaf galmeen hin jiru.","Sign in":"Seeni","Sign In":"Seeni","Create Account":"Herrega Uumi","Create your account":"Herrega Kee Uumi","Email address":"Teessoo Email","Password":"Jecha Darbii","Forgot password?":"Jecha darbii dagattee?","Please wait…":"Mee eegi…","Bank accounts":"Herrega Baankii","Banking setup":"Qophii Baankii","Register each real bank account and link it to a dedicated asset ledger account.":"Herrega baankii tokkoon tokkoon galmeessi; ledger asset addaa waliin walqabsiisi.","Bank name":"Maqaa Baankii","Account holder name":"Maqaa Abbaa Herregaa","Account number":"Lakkoofsa Herregaa","Branch (optional)":"Damee (dirqama miti)","Account type":"Gosa Herregaa","Checking":"Herrega Sochii Guyyaa","Savings":"Herrega Qusannaa","Business":"Herrega Daldalaa","Other":"Kan Biroo","Linked ledger account":"Herrega Ledger Walqabate","Choose a dedicated asset ledger account":"Herrega asset ledger addaa filadhu","Register bank account":"Herrega Baankii Galmeessi","Account holder":"Abbaa Herregaa","Ledger account":"Herrega Ledger","Status":"Haala","No bank accounts registered yet.":"Herregni baankii ammaaf hin galmoofne.","Choose registered bank account":"Herrega baankii galmaa’e filadhu","Legacy account":"Herrega duraanii","Deposit":"Maallaqa Baankii Galchuu","Withdrawal":"Maallaqa Baankii Baasuu","Bank transfer":"Herrega Baankii Gidduutti Dabarsuu","Source bank account":"Herrega Baankii Ka’umsaa","Destination bank account":"Herrega Baankii Itti Dabarfamu","Other account":"Herrega Faallaa","Amount ({currency})":"Hamma ({currency})","Transaction date":"Guyyaa Hojii","Description":"Ibsa","Post bank transaction":"Hojii Baankii Galmeessi","Ledger balance":"Baallii Ledger","Available balance":"Baallii Argamaa","Record bank transaction":"Hojii Baankii Galmeessi","Select transaction type":"Gosa Hojii Filadhu","Deposit / Withdrawal account":"Herrega Faallaa Deposit/Baasii","Transfer between registered bank accounts":"Herrega baankii galmaa’an gidduutti dabarsi","Deposit":"Maallaqa Galchuu","Withdrawal":"Maallaqa Baasuu","Record bank transaction":"Hojii Baankii Galmeessi","Transaction type":"Gosa Hojii","Source bank account":"Herrega Baankii Ka’umsaa","Destination bank account":"Herrega Baankii Itti Dabarfamu","Other ledger account":"Herrega Ledger Faallaa","Post bank transaction":"Hojii Baankii Galmeessi","Transfer between bank accounts":"Herrega Baankii Gidduutti Dabarsuu","Choose bank account":"Herrega Baankii Filadhu","Choose destination":"Bakka Itti Dabarfamu Filadhu","Choose other account":"Herrega Biraa Filadhu","Bank account balances":"Baallii Herrega Baankii","Active holds":"Maallaqa Uggurame","Internal banking ledger":"Ledger Baankii Keessaa","A transfer creates one debit and one credit journal entry. It does not count as income or expense.":"Dabarsi tokko debit fi credit wal-qixa uuma; galii ykn baasiitti hin lakkaa’amu.","Register a bank account to see its ledger and available balances.":"Baallii ledger fi baallii argamu ilaaluuf herrega baankii galmeessi.","Manual match":"Wal-simsiisa Harkaan","Select matching journal line":"Galmee Journal wal-simu filadhu","Choose exact match":"Wal-simsiisa sirrii filadhu","Matched record":"Galmee Wal-sime","Match":"Wal-simsiisi"};
const ENGLISH_UI=Object.fromEntries(Object.entries(OROMO_UI).map(([en,om])=>[om,en]));
function translateInterface(language){
 const root=document.body,map=language==='Afaan Oromo'?OROMO_UI:ENGLISH_UI;
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[];
 while(walker.nextNode())nodes.push(walker.currentNode);
 for(const node of nodes){const raw=node.nodeValue||'',trimmed=raw.trim();if(!trimmed)continue;const translated=map[trimmed];if(translated)node.nodeValue=raw.replace(trimmed,translated);}
 ['placeholder','aria-label','title'].forEach(attr=>root.querySelectorAll('['+attr+']').forEach(el=>{const v=el.getAttribute(attr);if(v&&map[v])el.setAttribute(attr,map[v]);}));
 document.documentElement.lang=language==='Afaan Oromo'?'om':'en';
}
function PublicWebsite({language,setLanguage,onPortal}){
 const om=language==='Afaan Oromo';
 const c=om?{
 nav:['Mana','Waa\'ee Keenya','Meeshaalee','Quunnamtii'],eyebrow:'ABDULAZIZ GENERAL TRADING',title:'Daldala kee, karaa ammayyaatiin.',desc:'Meeshaalee garaagaraa bittaa fi gurgurtaa. Daldala kee karaa salphaa, ifaa fi sirna qabuun bulchi.',primary:'Sirna Daldalaa Seeni',secondary:'Nu Quunnami',section:'Tajaajila Keenya',sub:'Daldala kee bakka tokko irraa bulchi.',cards:[['Bittaa fi Gurgurtaa','Bittaa, gurgurtaa fi kaffaltii kee sirnaan galmeessi.'],['Kuusaa Meeshaalee','Baay\'ina meeshaalee fi sadarkaa kuusaa hordofi.'],['Bulchiinsa Maallaqaa','Galii, baasi, baallii fi gabaasa kee hordofi.']],about:'Daldala amanamaa, bulchiinsa ifa ta\'e.',aboutText:'Abdulaziz General Trading meeshaalee garaagaraa bittaa fi gurgurtaa irratti xiyyeeffata. Sirni dijitaalaa keenya hojii guyyaa guyyaa sirreessuu fi hordofuuf si gargaara.',contact:'Nu quunnami',contactText:'Gaaffii bittaa, gurgurtaa ykn tajaajilaaf nu quunnami.',portal:'Finance System',foot:'Abdulaziz General Trading · Mirgi hundi eegama.'
 }:{
 nav:['Home','About Us','Products','Contact'],eyebrow:'ABDULAZIZ GENERAL TRADING',title:'Trade smarter. Grow with confidence.',desc:'A modern trading business for sourcing and selling a wide range of goods, supported by clear digital operations.',primary:'Open Business System',secondary:'Contact Us',section:'What We Do',sub:'Manage your trading business from one connected place.',cards:[['Purchase & Sales','Record purchases, sales, payments and customer activity in one workflow.'],['Inventory Control','Track product quantities, stock movement and reorder levels.'],['Financial Management','Monitor income, expenses, balances and business reports.']],about:'A trading business built on clarity.',aboutText:'Abdulaziz General Trading focuses on buying and selling a variety of goods. Our digital system helps organise daily operations and keep business information connected.',contact:'Get in touch',contactText:'Contact us for product, purchase and sales enquiries.',portal:'Finance System',foot:'Abdulaziz General Trading · All rights reserved.'
 };
 return <main className="app public-site"><header className="public-nav"><a className="public-brand" href="#top"><span className="public-logo">AG</span><span><b>Abdulaziz</b><small>GENERAL TRADING</small></span></a><nav>{c.nav.map((n,i)=><a key={n} href={['#top','#about','#services','#contact'][i]}>{n}</a>)}</nav><div className="public-nav-actions"><select aria-label="Language" value={language} onChange={e=>setLanguage(e.target.value)}><option>English</option><option>Afaan Oromo</option></select><button className="public-login" onClick={onPortal}>{c.portal} ↗</button></div></header><section className="public-hero" id="top"><div className="public-hero-copy"><span className="public-eyebrow">{c.eyebrow}</span><h1>{c.title}</h1><p>{c.desc}</p><div className="public-cta"><button onClick={onPortal}>{c.primary} ↗</button><a href="#contact">{c.secondary}</a></div><div className="public-trust"><span>✓ Secure business portal</span><span>✓ English / Afaan Oromoo</span></div></div><div className="public-visual"><div className="public-orbit orbit-a"></div><div className="public-orbit orbit-b"></div><div className="public-glass-card"><div className="public-card-top"><span>AG</span><small>BUSINESS OVERVIEW</small></div><div className="public-bars"><i/><i/><i/><i/><i/><i/><i/></div><div className="public-card-bottom"><b>Trading made clearer.</b><span>Purchase · Stock · Sales</span></div></div><div className="public-float float-one">📦 <span>Inventory</span></div><div className="public-float float-two">↗ <span>Growth</span></div></div></section><section className="public-services" id="services"><div className="public-section-heading"><span>{c.section}</span><h2>{c.sub}</h2></div><div className="public-feature-grid">{c.cards.map((card,i)=><article className="public-feature" key={card[0]}><span className="feature-number">0{i+1}</span><div className="feature-icon">{['↔','▦','◈'][i]}</div><h3>{card[0]}</h3><p>{card[1]}</p></article>)}</div></section><section className="public-about" id="about"><div className="about-mark">AG</div><div><span className="public-eyebrow">ABOUT ABDULAZIZ</span><h2>{c.about}</h2><p>{c.aboutText}</p></div></section><section className="public-contact" id="contact"><div><span className="public-eyebrow">{c.eyebrow}</span><h2>{c.contact}</h2><p>{c.contactText}</p></div><button onClick={onPortal}>{c.primary} ↗</button></section><footer className="public-footer"><b>ABDULAZIZ GENERAL TRADING</b><span>{c.foot}</span><button onClick={()=>setLanguage(om?'English':'Afaan Oromo')}>{om?'English':'Afaan Oromoo'}</button></footer></main>;
}

function App(){
 const [session,setSession]=useState(null),[ready,setReady]=useState(false),[authMode,setAuthMode]=useState('signin'),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[recovering,setRecovering]=useState(false);
 const [rows,setRows]=useState([]),[cats,setCats]=useState(DEFAULTS),[page,setPage]=useState('Dashboard'),[dark,setDark]=useState(localStorage.getItem('afd_theme')!=='light'),[language,setLanguage]=useState(localStorage.getItem('afd_lang')||'English');
 const [showPublicSite,setShowPublicSite]=useState(true);
 const [notice,setNotice]=useState(''),[error,setError]=useState(''),[loading,setLoading]=useState(false),[editing,setEditing]=useState(null),[newCat,setNewCat]=useState('');
 const [form,setForm]=useState({type:'Income',subcategory:'',amount:'',method:'Cash',transferToMethod:'Bank',date:today(),note:''});
 const [filter,setFilter]=useState('month');
 const [currency,setCurrency]=useState(localStorage.getItem('afd_currency')||'ETB');
 const [profileName,setProfileName]=useState(session?.user?.user_metadata?.full_name||'');
 const [reportDate,setReportDate]=useState(today());
 const [reportMonth,setReportMonth]=useState(today().slice(0,7));
 const [reportYear,setReportYear]=useState(today().slice(0,4));
 const [period,setPeriod]=useState('month');
 const [customFrom,setCustomFrom]=useState(today().slice(0,8)+'01');
 const [customTo,setCustomTo]=useState(today());
 const [catType,setCatType]=useState('Other Income');
 const [messageForm,setMessageForm]=useState({subject:'',message:''});
 const [notifications,setNotifications]=useState([]),[showNotifications,setShowNotifications]=useState(false);
 const [sentMessages,setSentMessages]=useState([]),[userProfiles,setUserProfiles]=useState([]),[currentRole,setCurrentRole]=useState('user');
 const [supportForm,setSupportForm]=useState({topic:'Account help',details:''});
 const [accounts,setAccounts]=useState([]);
 const [journalRows,setJournalRows]=useState([]);
 const [ledgerRows,setLedgerRows]=useState([]);
 const [accountBalances,setAccountBalances]=useState([]);
 const [accountHolds,setAccountHolds]=useState([]);
 const [holdForm,setHoldForm]=useState({accountId:'',amount:'',reason:'',releaseDate:''});
 const [journalForm,setJournalForm]=useState({date:today(),description:'',debitAccount:'',creditAccount:'',amount:''});
 const [accountForm,setAccountForm]=useState({code:'',name:'',account_type:'asset'});
 const [accountingBusy,setAccountingBusy]=useState(false);
 const [bankImports,setBankImports]=useState([]);
 const [bankAccounts,setBankAccounts]=useState([]);
 const [bankAccountForm,setBankAccountForm]=useState({bankName:'',accountName:'',accountNumber:'',branch:'',accountKind:'checking',ledgerAccountId:''});
 const [bankTransactionForm,setBankTransactionForm]=useState({transactionType:'deposit',bankAccountId:'',counterBankAccountId:'',offsetAccountId:'',amount:'',date:today(),description:''});
 const [bankLines,setBankLines]=useState([]);
 const [journalLineCandidates,setJournalLineCandidates]=useState([]);
 const [manualMatchSelections,setManualMatchSelections]=useState({});
 const [bankAccountId,setBankAccountId]=useState('');
 const [bankFile,setBankFile]=useState(null);
 const [bankClosing,setBankClosing]=useState('');
 const [activeClosingBalance,setActiveClosingBalance]=useState('');
 const [activeImport,setActiveImport]=useState('');
 const [reconciliationRows,setReconciliationRows]=useState([]);
 const [balanceComparison,setBalanceComparison]=useState(null);
 const [openingBalanceForm,setOpeningBalanceForm]=useState({date:today(),accountId:'',amount:''});

 const loadAccounting=useCallback(async()=>{if(!db||!session?.user?.id)return;const [a,j,l,b,h]=await Promise.all([db.from('accounting_accounts').select('*').eq('user_id',session.user.id).eq('is_active',true).order('code'),db.from('journal_entries').select('id,entry_number,entry_date,description,source_type,status').eq('user_id',session.user.id).order('entry_date',{ascending:false}).order('entry_number',{ascending:false}).limit(200),db.from('general_ledger').select('*').eq('user_id',session.user.id).order('entry_date',{ascending:false}).limit(500),db.from('account_balances').select('*').eq('user_id',session.user.id).order('code'),db.from('account_balance_holds').select('*').eq('user_id',session.user.id).order('created_at',{ascending:false})]);if(a.error)setError(a.error.message);else setAccounts(a.data||[]);if(j.error)setError(j.error.message);else setJournalRows(j.data||[]);if(l.error)setError(l.error.message);else setLedgerRows(l.data||[]);if(b.error)setError(b.error.message);else setAccountBalances(b.data||[]);if(h.error)setError(h.error.message);else setAccountHolds(h.data||[])},[session?.user?.id]);
 useEffect(()=>{loadAccounting()},[loadAccounting]);

 const loadRows=useCallback(async()=>{ if(!db||!session?.user?.id)return; setLoading(true); const {data,error:e}=await db.from('finance_entries').select('*').order('date',{ascending:false}).order('created_at',{ascending:false}); if(e)setError(e.message);else setRows(data||[]);setLoading(false); },[session?.user?.id]);
 const loadMessages=useCallback(async()=>{if(!db||!session?.user?.id)return;const {data,error:e}=await db.from('finance_messages').select('id,subject,message,created_at').eq('user_id',session.user.id).order('created_at',{ascending:false}).limit(50);if(!e)setSentMessages(data||[]);else setError(e.message)},[session?.user?.id]);
 const loadUsers=useCallback(async()=>{if(!db||!session?.user?.id)return;const {data:own,error:e}=await db.from('profiles').select('id,display_name,role,created_at').eq('id',session.user.id).maybeSingle();if(!e&&own){setCurrentRole(own.role||'user');if(own.role==='admin'){const {data,error:allError}=await db.from('profiles').select('id,display_name,role,created_at').order('created_at',{ascending:false});if(!allError)setUserProfiles(data||[]);else setError(allError.message)}else setUserProfiles([own])}else{setCurrentRole('user');setUserProfiles([{id:session.user.id,display_name:session.user.user_metadata?.full_name||'',role:'user',created_at:session.user.created_at}])}},[session?.user?.id]);
 const loadCats=useCallback(async()=>{if(!db||!session?.user?.id)return;const {data,error:e}=await db.from('finance_categories').select('*').order('name');if(!e){const next={...DEFAULTS};(data||[]).forEach(c=>{next[c.type]=[...new Set([...(next[c.type]||[]),c.name])]});setCats(next)}else if(!/finance_categories/i.test(e.message))setError(e.message)},[session?.user?.id]);
 useEffect(()=>{if(!db){setReady(true);return;}let alive=true;db.auth.getSession().then(({data,error:e})=>{if(!alive)return;if(e)setError(e.message);setSession(data.session);setReady(true)});const {data:{subscription}}=db.auth.onAuthStateChange((event,s)=>{if(event==='PASSWORD_RECOVERY')setRecovering(true);setSession(s)});return()=>{alive=false;subscription.unsubscribe()}},[]);
 useEffect(()=>{loadRows();loadCats();loadMessages();loadUsers()},[loadRows,loadCats,loadMessages,loadUsers]);
 useEffect(()=>{translateInterface(language);const observer=new MutationObserver(()=>translateInterface(language));observer.observe(document.body,{subtree:true,childList:true,characterData:true});return()=>observer.disconnect()},[language,page,session?.user?.id,showPublicSite]);
 useEffect(()=>{if(!session?.user?.id)return;try{const saved=JSON.parse(localStorage.getItem('afd_notifications_'+session.user.id)||'[]');setNotifications(Array.isArray(saved)?saved:[])}catch{setNotifications([])}},[session?.user?.id]);
 function pushNotification(title,message){if(!session?.user?.id)return;const key='afd_notifications_'+session.user.id;let old=[];try{old=JSON.parse(localStorage.getItem(key)||'[]')}catch{}const next=[{id:Date.now()+'-'+Math.random().toString(36).slice(2),title,message,created_at:new Date().toISOString(),read:false},...(Array.isArray(old)?old:[])].slice(0,40);localStorage.setItem(key,JSON.stringify(next));setNotifications(next);setNotice(`${title} — ${message}`)}
 function markNotificationsRead(){const next=notifications.map(n=>({...n,read:true}));setNotifications(next);if(session?.user?.id)localStorage.setItem('afd_notifications_'+session.user.id,JSON.stringify(next))}
 function clearNotifications(){setNotifications([]);if(session?.user?.id)localStorage.removeItem('afd_notifications_'+session.user.id)}
 useEffect(()=>{if(!db||!session?.user?.id)return;const ch=db.channel('afd-'+session.user.id).on('postgres_changes',{event:'*',schema:'public',table:'finance_entries',filter:`user_id=eq.${session.user.id}`},loadRows).subscribe();return()=>db.removeChannel(ch)},[session?.user?.id,loadRows]);
 const totals=useMemo(()=>rows.reduce((a,r)=>{const n=Number(r.amount||0);if(['Income','Other Income','Refund'].includes(r.type))a.income+=n;else if(['Expense','Other Expense'].includes(r.type))a.expense+=n;else if(r.type==='Transfer')a.transfer+=n;else a.adjustment+=n;return a},{income:0,expense:0,transfer:0,adjustment:0}),[rows]);
 const filtered=useMemo(()=>rows.filter(r=>{
  if(period==='all')return true;
  if(period==='day')return r.date===reportDate;
  if(period==='week'){
   const selected=new Date(reportDate+'T12:00:00');
   const weekday=(selected.getDay()+6)%7;
   const start=new Date(selected);start.setDate(selected.getDate()-weekday);
   const end=new Date(start);end.setDate(start.getDate()+6);
   const iso=d=>{const x=new Date(d);x.setMinutes(x.getMinutes()-x.getTimezoneOffset());return x.toISOString().slice(0,10)};
   return r.date>=iso(start)&&r.date<=iso(end);
  }
  if(period==='year')return r.date?.startsWith(reportYear);
  if(period==='custom')return r.date>=customFrom&&r.date<=customTo;
  return r.date?.startsWith(reportMonth);
 }),[rows,period,reportDate,reportMonth,reportYear,customFrom,customTo]);
 const report=useMemo(()=>filtered.reduce((a,r)=>{let n=Number(r.amount||0);if(['Income','Other Income','Refund'].includes(r.type))a.income+=n;else if(['Expense','Other Expense'].includes(r.type))a.expense+=n;else if(r.type==='Transfer')a.transfer+=n;else a.adjustment+=n;return a},{income:0,expense:0,transfer:0,adjustment:0}),[filtered]);
 async function auth(e){e.preventDefault();setBusy(true);setError('');const res=authMode==='signup'?await db.auth.signUp({email:email.trim(),password}):await db.auth.signInWithPassword({email:email.trim(),password});if(res.error)setError(res.error.message);else if(authMode==='signup'&&!res.data.session)setNotice('Account created. Confirm the email, then sign in.');setBusy(false)}
 async function saveEntry(e){e.preventDefault();if(!form.amount||Number(form.amount)<=0)return setError('Enter an amount greater than zero.');const rec={user_id:session.user.id,type:form.type,subcategory:form.subcategory||null,amount:Number(form.amount),method:form.method,transfer_to_method:form.type==='Transfer'?(form.transferToMethod||'Bank'):null,date:form.date,note:form.note.trim()||null};const q=editing?db.from('finance_entries').update(rec).eq('id',editing).eq('user_id',session.user.id):db.from('finance_entries').insert(rec);const {error:e2}=await q;if(e2)setError(e2.message);else{setNotice(editing?'Transaction updated.':'Transaction saved.');pushNotification(editing?'Transaction updated':'New '+form.type.toLowerCase()+' recorded',`${currency} ${money(form.amount)} · ${form.date}`);setEditing(null);setForm({type:'Income',subcategory:'',amount:'',method:'Cash',date:today(),note:''});loadRows()}}
 function editEntry(r){setEditing(r.id);setForm({type:r.type,subcategory:r.subcategory||'',amount:String(r.amount),method:r.method||'Cash',transferToMethod:r.transfer_to_method||'Bank',date:r.date||today(),note:r.note||''});setPage('Dashboard');window.scrollTo({top:0,behavior:'smooth'})}
 async function removeEntry(id){if(!confirm('Delete this transaction?'))return;const {error:e}=await db.from('finance_entries').delete().eq('id',id).eq('user_id',session.user.id);if(e)setError(e.message);else{setNotice('Transaction deleted.');pushNotification('Transaction deleted','A finance transaction was removed from your records.');loadRows()}}
 async function addCategory(e){e.preventDefault();const name=newCat.trim();if(!name)return;const {error:e2}=await db.from('finance_categories').insert({user_id:session.user.id,type:catType,name});if(e2)setError(e2.message);else{setNewCat('');setNotice('Category added.');loadCats()}}
 async function renameCategory(type,name){const next=prompt('New category name:',name);if(!next||!next.trim()||next.trim()===name)return;const {error:e}=await db.from('finance_categories').update({name:next.trim()}).eq('user_id',session.user.id).eq('type',type).eq('name',name);if(e)setError(e.message);else loadCats()}
 async function saveProfile(){const {error:e}=await db.auth.updateUser({data:{full_name:profileName.trim()}});if(e)setError(e.message);else setNotice('Profile updated.')}
 async function importOld(){let old=[];try{old=JSON.parse(localStorage.getItem('abdulaziz_rows')||'[]')}catch{}if(!Array.isArray(old)||!old.length)return setNotice('No old local transactions found on this browser.');if(!confirm(`Import ${old.length} old transactions?`))return;const batch=old.map(r=>({user_id:session.user.id,type:TYPES.includes(r.type)?r.type:'Expense',subcategory:r.subcategory||null,amount:Number(r.amount),method:r.method||'Cash',date:r.date||today(),note:r.note||null})).filter(r=>r.amount>0&&Number.isFinite(r.amount));const {error:e}=await db.from('finance_entries').insert(batch);if(e)setError(e.message);else{setNotice(`${batch.length} old transactions imported; original local copy kept.`);loadRows()}}
 async function deleteCategory(type,name){if(!confirm(`Remove category ${name}? Existing transactions are kept.`))return;const {error:e}=await db.from('finance_categories').delete().eq('user_id',session.user.id).eq('type',type).eq('name',name);if(e)setError(e.message);else loadCats()}
 function exportCsv(){const cols=['date','type','subcategory','amount','method','note'];const esc=v=>'"'+String(v??'').replaceAll('"','""')+'"';const csv=[cols.join(','),...rows.map(r=>cols.map(k=>esc(r[k])).join(','))].join('\n');download(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}),'abdulaziz-finance.csv')}
 function exportReportCsv(){const cols=['date','type','subcategory','amount','method','note'];const esc=v=>'"'+String(v??'').replaceAll('"','""')+'"';const csv=[cols.join(','),...filtered.map(r=>cols.map(k=>esc(r[k])).join(','))].join('\\n');download(new Blob(['\\ufeff'+csv],{type:'text/csv;charset=utf-8'}),'abdulaziz-finance-report.csv')}
 function backup(){download(new Blob([JSON.stringify({exportedAt:new Date().toISOString(),transactions:rows,categories:cats},null,2)],{type:'application/json'}),'abdulaziz-finance-backup.json')}
 function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();URL.revokeObjectURL(u)}
 async function changePassword(){const next=prompt('Enter your new password (at least 6 characters):');if(!next)return;if(next.length<6)return setError('Password must be at least 6 characters.');const {error:e}=await db.auth.updateUser({password:next});if(e)setError(e.message);else setNotice('Password updated.')}
 async function resetPassword(){if(!email.trim())return setError('Enter your email address first.');const {error:e}=await db.auth.resetPasswordForEmail(email.trim(),{redirectTo:window.location.origin});if(e)setError(e.message);else setNotice('Password reset email sent.')}
 async function finishPasswordReset(e){e.preventDefault();if(password.length<6)return setError('Password must be at least 6 characters.');const {error:e2}=await db.auth.updateUser({password});if(e2)setError(e2.message);else{setNotice('Password updated. You are signed in.');setRecovering(false);setPassword('')}}
 async function signOut(){await db.auth.signOut();setRows([])}
 async function loadBank(){if(!db||!session?.user?.id)return;const [b,i,r]=await Promise.all([db.from('bank_accounts').select('*').eq('user_id',session.user.id).order('created_at',{ascending:false}),db.from('bank_statement_imports').select('*').eq('user_id',session.user.id).order('created_at',{ascending:false}),db.from('account_reconciliations').select('*').eq('user_id',session.user.id).order('created_at',{ascending:false})]);if(b.error)setError(b.error.message);else setBankAccounts(b.data||[]);if(i.error)setError(i.error.message);else setBankImports(i.data||[]);if(r.error)setError(r.error.message);else setReconciliationRows(r.data||[])}
 useEffect(()=>{if(page==='Bank')loadBank()},[page,session?.user?.id]);
 async function openBankImport(id){
   if(!db||!session?.user?.id||!id){setError('Could not open this statement. Please sign in again and retry.');return}
   setActiveImport(id);
   const selectedImport=bankImports.find(item=>item.id===id);
   setActiveClosingBalance(selectedImport?.closing_balance==null?'':String(selectedImport.closing_balance));
   setBankLines([]);
   setJournalLineCandidates([]);
   setManualMatchSelections({});
   setBalanceComparison(null);
   setError('');
   setNotice('Opening statement…');
   setAccountingBusy(true);
   try{
    const {data,error:e}=await db.from('bank_statement_lines').select('*').eq('user_id',session.user.id).eq('import_id',id).order('transaction_date',{ascending:true});
    if(e)throw e;
    setBankLines(data||[]);
    if(selectedImport?.account_id){
     const {data:candidates,error:ce}=await db.from('journal_lines').select('id,debit,credit,description,journal_entries!inner(entry_date,entry_number,description)').eq('user_id',session.user.id).eq('account_id',selectedImport.account_id).order('created_at',{ascending:false}).limit(500);
     if(ce)throw ce;
     setJournalLineCandidates(candidates||[]);
    }else setJournalLineCandidates([]);
    setNotice((data||[]).length+' statement row(s) loaded.');
    window.setTimeout(()=>document.getElementById('statement-transactions')?.scrollIntoView({behavior:'smooth',block:'start'}),100);
   }catch(err){
    setError(err?.message||'Could not load this statement.');
   }finally{
    setAccountingBusy(false);
   }
  }
 async function saveActiveClosingBalance(){
  const imp=bankImports.find(item=>item.id===activeImport);
  const value=Number(activeClosingBalance);
  if(!imp)return setError('Open a statement before saving its closing balance.');
  if(activeClosingBalance.trim()===''||!Number.isFinite(value)||value<0)return setError('Enter the correct non-negative closing balance from the bank statement.');
  setAccountingBusy(true);
  try{
   const {error:e}=await db.from('bank_statement_imports').update({closing_balance:value}).eq('id',activeImport).eq('user_id',session.user.id);
   if(e)throw e;
   setBankImports(current=>current.map(item=>item.id===activeImport?{...item,closing_balance:value}:item));
   setNotice('Statement closing balance saved. You can now compare it with the ledger.');
  }catch(err){setError(err?.message||'Could not save the closing balance.')}
  finally{setAccountingBusy(false)}
 }
 async function addBankAccount(e){
  e.preventDefault();
  const {bankName,accountName,accountNumber,branch,accountKind,ledgerAccountId}=bankAccountForm;
  if(!bankName.trim()||!accountName.trim()||!accountNumber.trim()||!ledgerAccountId)return setError('Complete the bank name, account holder, account number and linked ledger account.');
  if(bankAccounts.some(a=>a.ledger_account_id===ledgerAccountId&&a.status==='active'))return setError('This ledger account is already linked to an active bank account. Create a separate ledger account for each bank account.');
  setAccountingBusy(true);
  const {error:insertError}=await db.from('bank_accounts').insert({user_id:session.user.id,ledger_account_id:ledgerAccountId,bank_name:bankName.trim(),account_name:accountName.trim(),account_number:accountNumber.trim(),branch:branch.trim()||null,account_kind:accountKind,currency,status:'active'});
  if(insertError)setError(insertError.message);else{setBankAccountForm({bankName:'',accountName:'',accountNumber:'',branch:'',accountKind:'checking',ledgerAccountId:''});setNotice('Bank account registered and linked to its own ledger account.');await loadBank();}
  setAccountingBusy(false);
 }
 async function postBankTransaction(e){
  e.preventDefault();
  const f=bankTransactionForm;
  const amount=Number(f.amount);
  if(!f.bankAccountId)return setError('Choose the bank account for this transaction.');
  if(!Number.isFinite(amount)||amount<=0)return setError('Enter a valid positive amount.');
  if(!f.description.trim())return setError('Enter a description for this transaction.');
  if(f.transactionType==='transfer'&&!f.counterBankAccountId)return setError('Choose the destination bank account.');
  if(f.transactionType!=='transfer'&&!f.offsetAccountId)return setError('Choose the other ledger account.');
  setAccountingBusy(true);setError('');setNotice('');
  try{
   const {data,error:e2}=await db.rpc('post_bank_transaction',{
    p_transaction_type:f.transactionType,
    p_bank_account_id:f.bankAccountId,
    p_counter_bank_account_id:f.transactionType==='transfer'?f.counterBankAccountId:null,
    p_offset_account_id:f.transactionType==='transfer'?null:f.offsetAccountId,
    p_amount:amount,
    p_entry_date:f.date,
    p_description:f.description.trim()
   });
   if(e2)throw e2;
   setNotice('Bank transaction posted to the Journal and General Ledger. Entry ID: '+String(data||'').slice(0,8));
   setBankTransactionForm({...f,amount:'',description:'',date:today()});
   await Promise.all([loadBank(),loadAccounting()]);
  }catch(err){setError(err?.message||'Could not post this bank transaction.')}
  finally{setAccountingBusy(false)}
 }
 async function importBankCsv(e){
  e.preventDefault();
  const selectedBankAccount=bankAccounts.find(a=>a.id===bankAccountId&&a.status==='active');
  if(!bankFile||!selectedBankAccount)return setError('Choose a registered active bank account and CSV file.');
  setAccountingBusy(true);
  setError('');
  setNotice('');
  let createdImportId=null;
  try{
   const raw=(await bankFile.text()).replace(/^\uFEFF/,'');
   const firstLine=raw.split(/\r?\n/).find(line=>line.trim())||'';
   const delimiters=[',',';','\t','|'];
   const delimiter=delimiters.map(d=>({d,count:firstLine.split(d).length-1})).sort((a,b)=>b.count-a.count)[0].d;
   const records=[];
   let record=[],field='',quoted=false;
   for(let i=0;i<raw.length;i++){
    const ch=raw[i];
    if(ch==='"'&&raw[i+1]==='"'&&quoted){field+='"';i++;}
    else if(ch==='"'){quoted=!quoted;}
    else if(ch===delimiter&&!quoted){record.push(field.trim());field='';}
    else if((ch==='\n'||ch==='\r')&&!quoted){
     if(ch==='\r'&&raw[i+1]==='\n')i++;
     record.push(field.trim());field='';
     if(record.some(v=>String(v).trim()!==''))records.push(record);
     record=[];
    }else field+=ch;
   }
   record.push(field.trim());
   if(record.some(v=>String(v).trim()!==''))records.push(record);
   if(records.length<2)throw new Error('CSV file has no transaction rows.');
   const headers=records[0].map(v=>String(v||'').replace(/^\uFEFF/,'').toLowerCase().replace(/[^a-z0-9]/g,''));
   const idx=(...names)=>headers.findIndex(h=>names.includes(h));
   const di=idx('date','transactiondate','valuedate','postingdate','effectivedate');
   const des=idx('description','details','narration','transactiondescription','particulars','remarks','transactiondetails');
   const ref=idx('reference','ref','transactionid','referencenumber','chequenumber');
   const ai=idx('amount','transactionamount','netamount');
   const debi=idx('debit','withdrawal','moneyout','withdrawalamount','debitamount','paidout');
   const ci=idx('credit','deposit','moneyin','depositamount','creditamount','paidin');
   if(di<0)throw new Error('Date column was not found. Use Date, Transaction Date or Value Date.');
   if(ai<0&&debi<0&&ci<0)throw new Error('Amount columns were not found. Use Amount or Debit and Credit columns.');
   const parseDate=value=>{
    const v=String(value||'').trim();
    if(!v)return null;
    let m=v.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
    if(m){
     const d=new Date(Number(m[1]),Number(m[2])-1,Number(m[3]));
     if(d.getFullYear()!==Number(m[1])||d.getMonth()!==Number(m[2])-1||d.getDate()!==Number(m[3]))return null;
     return m[1]+'-'+m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0');
    }
    m=v.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
    if(m){
     let day=Number(m[1]),month=Number(m[2]);
     if(day>12&&month<=12){}else if(month>12&&day<=12){const swap=day;day=month;month=swap;}
     const d=new Date(Number(m[3]),month-1,day);
     if(d.getFullYear()!==Number(m[3])||d.getMonth()!==month-1||d.getDate()!==day)return null;
     return m[3]+'-'+String(month).padStart(2,'0')+'-'+String(day).padStart(2,'0');
    }
    const parsedDate=new Date(v);
    if(Number.isNaN(parsedDate.getTime()))return null;
    return parsedDate.getFullYear()+'-'+String(parsedDate.getMonth()+1).padStart(2,'0')+'-'+String(parsedDate.getDate()).padStart(2,'0');
   };
   const parseMoney=value=>{
    let v=String(value??'').trim();
    if(!v)return 0;
    const negative=/^\s*\(.*\)\s*$/.test(v)||/^\s*-/.test(v);
    v=v.replace(/[()]/g,'').replace(/[^\d,.\-]/g,'').replace(/-/g,'');
    if(v.includes('.')&&v.includes(',')&&v.lastIndexOf(',')>v.lastIndexOf('.'))v=v.replace(/\./g,'').replace(',','.');
    else v=v.replace(/,/g,'');
    if(!v)return 0;
    const n=Number(v);
    if(!Number.isFinite(n))return NaN;
    return negative?-n:n;
   };
   const parsed=[];
   for(let rowIndex=1;rowIndex<records.length;rowIndex++){
    const cells=records[rowIndex];
    if(!cells.some(v=>String(v).trim()!==''))continue;
    const date=parseDate(cells[di]);
    const debit=debi>=0?parseMoney(cells[debi]):0;
    const credit=ci>=0?parseMoney(cells[ci]):0;
    const rawAmount=ai>=0?parseMoney(cells[ai]):null;
    if(!date)throw new Error('Invalid or missing date on CSV row '+(rowIndex+1)+'. Use YYYY-MM-DD or DD/MM/YYYY.');
    if(Number.isNaN(debit)||Number.isNaN(credit)||(ai>=0&&Number.isNaN(rawAmount)))throw new Error('Invalid amount on CSV row '+(rowIndex+1)+'.');
    if(debit<0||credit<0)throw new Error('Debit and Credit values must be positive on CSV row '+(rowIndex+1)+'.');
    if(debit>0&&credit>0)throw new Error('A transaction cannot contain both Debit and Credit on CSV row '+(rowIndex+1)+'.');
    const amount=(debi>=0||ci>=0)?credit-debit:rawAmount;
    if(!Number.isFinite(amount))throw new Error('Missing transaction amount on CSV row '+(rowIndex+1)+'.');
    if(amount===0)continue;
    parsed.push({transaction_date:date,description:des>=0?String(cells[des]||'').trim()||null:null,reference:ref>=0?String(cells[ref]||'').trim()||null:null,amount});
   }
   if(!parsed.length)throw new Error('No non-zero transaction rows were found. Check the selected CSV and its Debit/Credit columns.');
   const dates=parsed.map(x=>x.transaction_date).sort();
   const closing=bankClosing.trim()===''?null:Number(bankClosing);
   if(closing!==null&&(!Number.isFinite(closing)||closing<0))throw new Error('Enter a valid non-negative closing balance.');
   const {data:imp,error:ie}=await db.from('bank_statement_imports').insert({
    user_id:session.user.id,account_id:selectedBankAccount.ledger_account_id,bank_account_id:selectedBankAccount.id,file_name:bankFile.name,
    statement_start:dates[0],statement_end:dates[dates.length-1],
    closing_balance:closing,status:'imported'
   }).select('id').single();
   if(ie)throw ie;
   createdImportId=imp.id;
   const payload=parsed.map(x=>({...x,user_id:session.user.id,import_id:imp.id}));
   const {error:le}=await db.from('bank_statement_lines').insert(payload);
   if(le)throw le;
   setNotice(parsed.length+' bank statement transaction(s) imported successfully. Run Auto Match to compare them with your posted ledger entries.');
   setBankFile(null);
   setActiveClosingBalance(closing===null?'':String(closing));
   await loadBank();
   await openBankImport(imp.id);
  }catch(err){
   if(createdImportId)await db.from('bank_statement_imports').delete().eq('id',createdImportId).eq('user_id',session.user.id);
   setError(err?.message||'Could not import this bank statement.');
  }finally{setAccountingBusy(false);}
 }
 async function reconcileImport(){
  if(!activeImport)return setError('Open a bank statement before reconciling.');
  setAccountingBusy(true);
  try{
   const {data,error:re}=await db.rpc('reconcile_bank_statement',{p_import_id:activeImport});
   if(re)throw re;
   const comparison={
    importId:activeImport,
    statement:Number(data?.statement||0),
    ledger:Number(data?.ledger||0),
    difference:Number(data?.difference||0),
    balanced:Boolean(data?.balanced),
    matchedCount:Number(data?.matched_count||0),
    unmatchedCount:Number(data?.unmatched_count||0),
    asOf:data?.as_of||''
   };
   setBalanceComparison(comparison);
   if(comparison.balanced){
    setNotice('Reconciliation completed. All statement lines are matched and the closing balances agree.');
   }else if(comparison.unmatchedCount>0){
    setNotice('Reconciliation is not complete: '+comparison.unmatchedCount+' statement line(s) are still unmatched. Match or resolve them, then compare again.');
   }else{
    setNotice('Reconciliation is not complete. Closing balance difference: '+money(comparison.difference)+'. Check missing or incorrect entries.');
   }
   await loadBank();
  }catch(err){setError(err?.message||'Could not reconcile this statement.')}
  finally{setAccountingBusy(false)}
 }
 async function autoMatchImport(){if(!activeImport)return;setAccountingBusy(true);const {data,error:e}=await db.rpc('auto_match_bank_statement',{p_import_id:activeImport});if(e)setError(e.message);else{setNotice('Automatic matching complete: '+Number(data?.matched||0)+' matched, '+Number(data?.unmatched||0)+' unmatched.');await openBankImport(activeImport)}setAccountingBusy(false)}
 async function matchStatementLine(lineId){
  const journalLineId=manualMatchSelections[lineId];
  if(!journalLineId)return setError('Choose the matching journal line first.');
  setAccountingBusy(true);setError('');
  try{
   const {error:e}=await db.rpc('match_bank_statement_line',{p_statement_line_id:lineId,p_journal_line_id:journalLineId});
   if(e)throw e;
   setNotice('Statement line matched to the selected posted journal line.');
   await openBankImport(activeImport);
  }catch(err){setError(err?.message||'Could not match this statement line.')}
  finally{setAccountingBusy(false)}
 }


 async function seedAccounts(){setAccountingBusy(true);const defaults=[['1000','Cash','asset'],['1010','Bank','asset'],['1020','Mobile Money','asset'],['1030','Other Wallet','asset'],['2000','Accounts Payable','liability'],['3000','Owner Equity','equity'],['4000','Income','income'],['4100','Other Income','income'],['5000','Operating Expenses','expense'],['5100','Other Expenses','expense']];const existing=new Set(accounts.map(a=>a.code));const missing=defaults.filter(a=>!existing.has(a[0])).map(([code,name,account_type])=>({user_id:session.user.id,code,name,account_type,currency}));if(missing.length){const {error:e}=await db.from('accounting_accounts').insert(missing);if(e)setError(e.message);else setNotice('Chart of accounts created.')}else setNotice('Chart of accounts already exists.');await loadAccounting();setAccountingBusy(false)}
 async function addAccount(e){e.preventDefault();if(!accountForm.code.trim()||!accountForm.name.trim())return setError('Enter account code and name.');const {error:e2}=await db.from('accounting_accounts').insert({user_id:session.user.id,code:accountForm.code.trim(),name:accountForm.name.trim(),account_type:accountForm.account_type,currency});if(e2)setError(e2.message);else{setAccountForm({code:'',name:'',account_type:'asset'});setNotice('Account added.');loadAccounting()}}
 async function postJournal(e){e.preventDefault();const amount=Number(journalForm.amount);if(!journalForm.description.trim()||!journalForm.debitAccount||!journalForm.creditAccount||!Number.isFinite(amount)||amount<=0)return setError('Complete journal details and enter a valid amount.');if(journalForm.debitAccount===journalForm.creditAccount)return setError('Debit and credit accounts must be different.');setAccountingBusy(true);const lines=[{account_id:journalForm.debitAccount,debit:amount,credit:0,description:journalForm.description.trim()},{account_id:journalForm.creditAccount,debit:0,credit:amount,description:journalForm.description.trim()}];const {error:e2}=await db.rpc('post_journal_entry',{p_entry_date:journalForm.date,p_description:journalForm.description.trim(),p_lines:lines,p_source_type:'manual',p_source_id:null});if(e2)setError(e2.message);else{setNotice('Journal posted. Ledger and balances updated.');setJournalForm({date:today(),description:'',debitAccount:'',creditAccount:'',amount:''});await loadAccounting()}setAccountingBusy(false)}
 async function postOpeningBalance(e){
  e.preventDefault();
  const amount=Number(openingBalanceForm.amount);
  const account=accounts.find(a=>a.id===openingBalanceForm.accountId);
  const equity=accounts.find(a=>a.account_type==='equity'&&a.code==='3000')||accounts.find(a=>a.account_type==='equity');
  if(!account||account.account_type!=='asset'||!Number.isFinite(amount)||amount<=0)return setError('Choose an asset account and enter a valid opening amount.');
  if(!equity)return setError('Create the Owner Equity account first from the standard chart of accounts.');
  setAccountingBusy(true);
  const {data:existing,error:checkError}=await db.from('journal_entries').select('id').eq('user_id',session.user.id).eq('source_type','opening_balance').eq('source_id',account.id).limit(1);
  if(checkError){setError(checkError.message);setAccountingBusy(false);return}
  if(existing?.length){setError('An opening balance is already recorded for this account. Use a correcting journal entry instead.');setAccountingBusy(false);return}
  const lines=[{account_id:account.id,debit:amount,credit:0,description:'Opening balance'},{account_id:equity.id,debit:0,credit:amount,description:'Opening balance equity'}];
  const {error:postError}=await db.rpc('post_journal_entry',{p_entry_date:openingBalanceForm.date,p_description:'Opening balance · '+account.name,p_lines:lines,p_source_type:'opening_balance',p_source_id:account.id});
  if(postError)setError(postError.message);
  else{setNotice('Opening balance posted.');setOpeningBalanceForm({date:today(),accountId:'',amount:''});await loadAccounting()}
  setAccountingBusy(false);
 }
 function exportLedgerCsv(){
  const cols=['entry_date','entry_number','account_code','account_name','account_type','description','debit','credit','running_balance'];
  const esc=v=>'"'+String(v??'').replaceAll('"','""')+'"';
  const csv=[cols.join(','),...ledgerRows.map(r=>cols.map(k=>esc(r[k])).join(','))].join('\n');
  download(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}),'general-ledger.csv');
 }
 function exportTrialBalanceCsv(){
  const cols=['code','name','account_type','total_debit','total_credit','debit_balance','credit_balance'];
  const esc=v=>'"'+String(v??'').replaceAll('"','""')+'"';
  const csv=[cols.join(','),...trialBalanceRows.map(r=>cols.map(k=>esc(r[k])).join(','))].join('\n');
  download(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}),'trial-balance.csv');
 }
 function printAccounting(){window.print()}
 function theme(v){setDark(v);localStorage.setItem('afd_theme',v?'dark':'light')}
 function setCurr(v){setCurrency(v);localStorage.setItem('afd_currency',v)}
 function setLang(v){setLanguage(v);localStorage.setItem('afd_lang',v)}
 if(!ready)return <main className="app dark"><p>Loading…</p></main>;
 if(!db)return <main className="app dark"><section className="auth-card"><h1>Abdulaziz Finance Dashboard</h1><h2>Supabase connection missing</h2><p>Vercel environment variables barbaachisu:</p><code>VITE_SUPABASE_URL</code><code>VITE_SUPABASE_ANON_KEY</code><p>Project URL fayyadami; /rest/v1/ hin dabaliin. Publishable/anon key qofaan fayyadami.</p></section></main>;
 if(recovering&&session)return <main className={`app auth-shell ${dark?'dark':'light'}`}><section className="auth-card"><p className="eyebrow">ABDULAZIZ GENERAL TRADING</p><h1>Set a new password</h1><form className="auth-form" onSubmit={finishPasswordReset}><label>New password<input type="password" minLength="6" required value={password} onChange={e=>setPassword(e.target.value)}/></label><button className="primary">Update password</button></form>{error&&<p className="error">{error}</p>}{notice&&<p className="notice">{notice}</p>}</section></main>;
 if(!session&&showPublicSite)return <PublicWebsite language={language} setLanguage={v=>{setLanguage(v);localStorage.setItem('afd_lang',v)}} onPortal={()=>setShowPublicSite(false)}/>;
 if(!session)return <main className={'app auth-shell auth-redesign '+(dark?'dark':'light')}>
  <section className="auth-layout">
   <aside className="auth-brand-panel">
    <div className="brand-mark" aria-label="Abdulaziz General Trading logo">AO</div>
    <p className="eyebrow">ABDULAZIZ GENERAL TRADING</p>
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
 async function saveBalanceHold(e){e.preventDefault();const amount=Number(holdForm.amount);const account=accounts.find(a=>a.id===holdForm.accountId);if(!account||!Number.isFinite(amount)||amount<=0||!holdForm.reason.trim())return setError('Choose an account, enter a valid amount and reason.');const bal=accountBalances.find(a=>a.account_id===account.id);const already=accountHolds.filter(h=>h.account_id===account.id&&h.status==='held').reduce((s,h)=>s+Number(h.amount||0),0);const available=Math.max(Number(bal?.balance||0)-already,0);if(amount>available)return setError('Hold amount exceeds this account’s available balance.');setAccountingBusy(true);const {error:e2}=await db.from('account_balance_holds').insert({user_id:session.user.id,account_id:account.id,amount,reason:holdForm.reason.trim(),release_date:holdForm.releaseDate||null});if(e2)setError(e2.message);else{setHoldForm({accountId:'',amount:'',reason:'',releaseDate:''});setNotice('Funds placed on hold. Available balance updated.');await loadAccounting()}setAccountingBusy(false)}
 async function releaseBalanceHold(id){setAccountingBusy(true);const {error:e2}=await db.from('account_balance_holds').update({status:'released',released_at:new Date().toISOString()}).eq('id',id).eq('user_id',session.user.id).eq('status','held');if(e2)setError(e2.message);else{setNotice('Hold released. Available balance updated.');await loadAccounting()}setAccountingBusy(false)}
 const liquidAccounts=accountBalances.filter(a=>['1000','1010','1020','1030'].includes(a.code)||/cash|bank|mobile money|wallet/i.test(a.name||''));
 const totalBalance=liquidAccounts.reduce((sum,a)=>sum+Math.max(Number(a.balance||0),0),0);
 const heldByAccount=accountHolds.filter(h=>h.status==='held').reduce((map,h)=>{map[h.account_id]=(map[h.account_id]||0)+Number(h.amount||0);return map},{});
 const availableBalance=liquidAccounts.reduce((sum,a)=>sum+Math.max(Number(a.balance||0)-Number(heldByAccount[a.account_id]||0),0),0);
 const totalHeld=liquidAccounts.reduce((sum,a)=>sum+Math.min(Math.max(Number(a.balance||0),0),Number(heldByAccount[a.account_id]||0)),0);
 const trialBalanceRows=accountBalances.map(a=>{
  const normalDebit=['asset','expense'].includes(a.account_type);
  const balance=Number(a.balance||0);
  return {...a,debit_balance:normalDebit?Math.max(balance,0):Math.max(-balance,0),credit_balance:normalDebit?Math.max(-balance,0):Math.max(balance,0)};
 });
 const trialBalanceTotals=trialBalanceRows.reduce((t,a)=>({debit:t.debit+a.debit_balance,credit:t.credit+a.credit_balance}),{debit:0,credit:0});
 const cashBookRows=ledgerRows.filter(r=>r.account_code==='1000'||/cash/i.test(r.account_name||''));
 const bankBookRows=ledgerRows.filter(r=>r.account_code!=='1000'&&(/^10(1|2|3)0$/.test(r.account_code||'')||/bank|mobile money|wallet/i.test(r.account_name||'')));
 return <main className={`app ${dark?'dark':'light'}`}>
 <div className="dashboard-shell">
 <aside className="dashboard-sidebar">
  <div className="sidebar-brand"><span className="sidebar-logo" aria-label="Abdulaziz General Trading logo">AO</span><span><b>ABDULAZIZ</b><small>GENERAL TRADING</small></span></div>
  <p className="sidebar-label">MAIN MENU</p>
  <nav className="sidebar-nav">{[{label:'Home',target:'Dashboard',symbol:'⌂'},{label:'Profile',target:'Settings',symbol:'◉'},{label:'Settings',target:'Settings',symbol:'⚙'},{label:'Dashboard',target:'Dashboard',symbol:'▦'},{label:'Inventory & Sales',target:'Inventory',symbol:'📦'},{label:'Journal',target:'Journal',symbol:'▤'},{label:'General Ledger',target:'Ledger',symbol:'≡'},{label:'Bank & Reconciliation',target:'Bank',symbol:'▣'},{label:'Users',target:'Users',symbol:'♙'},{label:'Message',target:'Message',symbol:'✉'},{label:'Help & Support',target:'Help & support',symbol:'?'},{label:'Logout',target:'Logout',symbol:'↪'}].map(item=><button key={item.label} className={(page===item.target && (item.label==='Home'||item.label==='Dashboard'||item.label==='Inventory & Sales'||item.label==='Journal'||item.label==='General Ledger'||item.label==='Bank & Reconciliation'||item.label==='Profile'||item.label==='Setting'||item.label==='Users'||item.label==='Message'||item.label==='Help & Support'))?'selected':''} onClick={()=>item.target==='Logout'?signOut():setPage(item.target)}><span className="nav-symbol">{item.symbol}</span>{item.label}</button>)}</nav>
  <div className="sidebar-bottom"><span className="sidebar-avatar">{(session.user.email||'U').slice(0,1).toUpperCase()}</span><span className="sidebar-user"><b>{session.user.email}</b><small>Personal account</small></span></div>
 </aside>
 <div className="dashboard-main">
 {page==='Dashboard'&&<section className="official-hero"><div className="hero-copy"><span className="welcome-tag">DREAM · LEARN · ACHIEVE</span><h2>Welcome to<br/><strong>Abdulaziz <em>Official</em></strong></h2><p>Your personal dashboard and digital space.<br/>Learn, grow and achieve more together.</p><div className="welcome-actions"><button onClick={()=>document.querySelector('.transaction-form')?.scrollIntoView({behavior:'smooth',block:'center'})}>🚀 Get Started →</button><button onClick={()=>setPage('Settings')}>⚙ Settings</button></div></div><div className="hero-art"><div className="hero-orbit orbit-one"></div><div className="hero-orbit orbit-two"></div><div className="hero-initials" aria-label="Abdulaziz General Trading logo">AO</div><div className="hero-quote">“Success comes to those<br/>who never give up.”<i></i></div></div></section>}
 <div className="official-topbar"><div className="official-brand"><span className="official-mark" aria-label="Abdulaziz General Trading logo">AO</span><span><b>Abdulaziz General Trading</b><small>Dream · Learn · Achieve</small></span></div><div className="official-search"><span>⌕</span><input aria-label="Search transactions" placeholder="Search anything..." onChange={e=>{const q=e.target.value.toLowerCase();if(q)setPage('Transactions')}}/></div><div className="official-top-actions"><div className="notification-wrap"><button className="notification-bell" onClick={()=>{setShowNotifications(v=>!v);if(!showNotifications)markNotificationsRead()}} aria-label="Notifications">🔔 {notifications.filter(n=>!n.read).length>0&&<span className="notification-count">{notifications.filter(n=>!n.read).length}</span>}</button>{showNotifications&&<div className="notification-popover"><div className="notification-head"><b>Notifications</b><button onClick={clearNotifications}>Clear all</button></div>{notifications.length?notifications.map(n=><article className="notification-item" key={n.id}><b>{n.title}</b><p>{n.message}</p><small>{new Date(n.created_at).toLocaleString()}</small></article>):<p className="muted notification-empty">No notifications yet.</p>}</div>}</div><select aria-label="Language" value={language} onChange={e=>setLang(e.target.value)}><option>English</option><option>Afaan Oromo</option></select><button className="icon-action" onClick={()=>theme(!dark)} title="Toggle theme">{dark?'☾':'☀'}</button><span className="top-avatar">{(profileName||session.user.email||'A').slice(0,1).toUpperCase()}</span></div></div>
 <header className="site-header"><div><p className="eyebrow">{page==='Dashboard'?'YOUR PERSONAL FINANCE SPACE':'ABDULAZIZ GENERAL TRADING · '+page.toUpperCase()}</p><h1>{page==='Dashboard'?'Welcome back, '+(profileName||'Abdulaziz')+'! 👋':page}</h1><p className="muted">{page==='Dashboard'?'Your personal finance dashboard is ready. Keep your money organised and moving forward.':'Manage your finances with confidence.'}</p></div><div className="header-actions"><button onClick={()=>theme(!dark)}>{dark?'Light mode':'Dark mode'}</button><button onClick={signOut}>Logout</button></div></header>
 {page==='Dashboard'&& <section className="official-lower-grid"><article className="panel official-profile"><div className="section-heading"><h2>◉ My Profile</h2><button onClick={()=>setPage('Settings')}>✎ Edit Profile</button></div><div className="profile-avatar">{(profileName||session.user.email||'A').slice(0,1).toUpperCase()}<i></i></div><h3>{profileName||'Abdulaziz'}</h3><p className="profile-handle">{session.user.email}</p><span className="verified-pill">✓ Account profile</span><p className="profile-detail">✉ {session.user.email}</p><p className="profile-detail">◷ Personal finance account</p></article><article className="panel official-settings"><h2>⚙ Settings</h2><div className="setting-line"><span>☾ Dark Mode</span><button className="switch-button" onClick={()=>theme(!dark)}>{dark?'ON':'OFF'}</button></div><div className="setting-line"><span>◎ Language</span><select value={language} onChange={e=>setLang(e.target.value)}><option>English</option><option>Afaan Oromo</option></select></div><div className="setting-line"><span>▣ Currency</span><select value={currency} onChange={e=>setCurr(e.target.value)}>{['ETB','USD','EUR','GBP','KES','AED'].map(x=><option key={x}>{x}</option>)}</select></div><button className="primary settings-save" onClick={()=>setNotice('Settings saved on this device.')}>✓ Save Settings</button></article><article className="panel official-quick"><h2>⚡ Quick Actions</h2><button onClick={()=>setPage('Dashboard')}>▥ View Dashboard</button><button onClick={()=>setPage('Transactions')}>↔ View Transactions</button><button onClick={()=>setPage('Reports')}>▤ View Reports</button><button onClick={()=>setPage('Settings')}>⚙ Account Settings</button></article></section>}

 
 {error&&<p className="error banner">{error}</p>}{notice&&<p className="notice banner">{notice}</p>}
 {page==='Dashboard'&&<>

 

 <section className="panel"><div className="section-heading"><h2>{editing?'Edit transaction':'Add transaction'}</h2><span className="small-label">Cloud saved</span></div><form className="transaction-form" onSubmit={saveEntry}><label>Type<select value={form.type} onChange={e=>setForm({...form,type:e.target.value,subcategory:''})}>{TYPES.map(t=><option key={t}>{t}</option>)}</select></label>
 <label className="transaction-subcategory">{form.type} category<select value={form.subcategory} onChange={e=>setForm({...form,subcategory:e.target.value})}><option value="">Choose {form.type.toLowerCase()} category</option>{subcats.map(c=><option key={c}>{c}</option>)}</select></label>
 <label>Amount ({currency})<input type="number" min="0.01" step="0.01" required value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})}/></label><label>Payment method<select value={form.method} onChange={e=>setForm({...form,method:e.target.value})}>{METHODS.map(m=><option key={m}>{m}</option>)}</select></label>{form.type==='Transfer'&&<label>Transfer to<select value={form.transferToMethod||'Bank'} onChange={e=>setForm({...form,transferToMethod:e.target.value})}>{METHODS.filter(m=>m!==form.method).map(m=><option key={m}>{m}</option>)}</select></label>}<label>Date<input type="date" required value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label><label>Note<input value={form.note} onChange={e=>setForm({...form,note:e.target.value})} placeholder="Optional details"/></label><button className="primary">{editing?'Update transaction':'Save transaction'}</button>{editing&&<button type="button" onClick={()=>{setEditing(null);setForm({type:'Income',subcategory:'',amount:'',method:'Cash',date:today(),note:''})}}>Cancel edit</button>}</form></section></>}
 {page==='Dashboard'&&<section className="panel"><div className="section-heading"><h2>Recent transactions</h2><button onClick={()=>setPage('Transactions')}>View all</button></div><Transactions rows={rows.slice(0,6)} edit={editEntry} remove={removeEntry} currency={currency}/></section>}
 <section className="stats official-stats"><article className="stat-blue"><span>↗ Total Income</span><b>{currency} {money(totals.income)}</b><small>All recorded income</small></article><article className="stat-green"><span>◎ Total Expenses</span><b>{currency} {money(totals.expense)}</b><small>All recorded expenses</small></article><article className="stat-purple"><span>▣ Total Balance</span><b>{currency} {money(totalBalance)}</b><small>Cash, bank and wallet ledger balances</small></article><article className="stat-orange"><span>✦ Available Balance</span><b>{currency} {money(availableBalance)}</b><small>{currency} {money(totalHeld)} currently on hold</small></article><article className="stat-orange"><span>▦ Transactions</span><b>{rows.length.toLocaleString()}</b><small>Saved financial records</small></article></section>
 <section className="panel"><div className="section-heading"><h2>Funds on hold</h2><span className="small-label">Held funds reduce available balance only</span></div><form className="transaction-form" onSubmit={saveBalanceHold}><label>Cash / bank / wallet account<select required value={holdForm.accountId} onChange={e=>setHoldForm({...holdForm,accountId:e.target.value})}><option value="">Choose account</option>{liquidAccounts.map(a=><option key={a.account_id} value={a.account_id}>{a.code} · {a.name} ({currency} {money(a.balance)})</option>)}</select></label><label>Hold amount ({currency})<input type="number" min="0.01" step="0.01" required value={holdForm.amount} onChange={e=>setHoldForm({...holdForm,amount:e.target.value})}/></label><label>Reason<input required value={holdForm.reason} onChange={e=>setHoldForm({...holdForm,reason:e.target.value})} placeholder="e.g. Pending card payment"/></label><label>Expected release date (optional)<input type="date" value={holdForm.releaseDate} onChange={e=>setHoldForm({...holdForm,releaseDate:e.target.value})}/></label><button className="primary" disabled={accountingBusy}>Place hold</button></form><div className="table-wrap"><table><thead><tr><th>Account</th><th>Reason</th><th>Amount</th><th>Status</th><th>Release date</th><th>Action</th></tr></thead><tbody>{accountHolds.map(h=><tr key={h.id}><td>{accounts.find(a=>a.id===h.account_id)?.name||'Account'}</td><td>{h.reason}</td><td>{currency} {money(h.amount)}</td><td>{h.status}</td><td>{h.release_date||'—'}</td><td>{h.status==='held'&&<button onClick={()=>releaseBalanceHold(h.id)} disabled={accountingBusy}>Release</button>}</td></tr>)}</tbody></table></div>{!accountHolds.length&&<p className="muted">No funds are currently on hold. Total Balance and Available Balance are therefore equal.</p>}</section>
 {page==='Transactions'&&<section className="panel"><div className="section-heading"><h2>Transaction history</h2><div><button onClick={exportCsv}>Export CSV</button> <button onClick={backup}>Backup JSON</button></div></div><Transactions rows={rows} edit={editEntry} remove={removeEntry} currency={currency}/></section>}
 {page==='Reports'&&<section className="panel report-panel"><div className="section-heading"><div><h2>Financial Reports</h2><p className="muted">Daily, weekly, monthly and yearly overview</p></div><button onClick={()=>exportReportCsv()}>Export selected report</button></div><div className="report-filters"><label>Report period<select value={period} onChange={e=>setPeriod(e.target.value)}><option value="day">Daily</option><option value="week">Weekly</option><option value="month">Monthly</option><option value="year">Yearly</option><option value="custom">Custom range</option><option value="all">All time</option></select></label>{['day','week'].includes(period)&&<label>{period==='day'?'Day':'Week containing'}<input type="date" value={reportDate} onChange={e=>setReportDate(e.target.value)}/></label>}{period==='month'&&<label>Month<input type="month" value={reportMonth} onChange={e=>setReportMonth(e.target.value)}/></label>}{period==='year'&&<label>Year<input type="number" min="2000" max="2100" value={reportYear} onChange={e=>setReportYear(e.target.value)}/></label>}{period==='custom'&&<><label>From<input type="date" value={customFrom} onChange={e=>setCustomFrom(e.target.value)}/></label><label>To<input type="date" min={customFrom} value={customTo} onChange={e=>setCustomTo(e.target.value)}/></label></>}</div><div className="report-grid"><p>Income <b>{currency} {money(report.income)}</b></p><p>Expenses <b>{currency} {money(report.expense)}</b></p><p>Transfers <b>{currency} {money(report.transfer)}</b></p><p>Adjustments <b>{currency} {money(report.adjustment)}</b></p><p>Net balance <b>{currency} {money(report.income-report.expense)}</b></p><p>Transactions <b>{filtered.length}</b></p></div><div className="report-insights"><h3>Income vs expenses</h3><div className="report-bar-row"><span>Income</span><div className="report-bar-track"><i className="income-bar" style={{width:(report.income+report.expense>0?report.income/Math.max(report.income,report.expense)*100:0)+'%'}}/></div><b>{currency} {money(report.income)}</b></div><div className="report-bar-row"><span>Expenses</span><div className="report-bar-track"><i className="expense-bar" style={{width:(report.income+report.expense>0?report.expense/Math.max(report.income,report.expense)*100:0)+'%'}}/></div><b>{currency} {money(report.expense)}</b></div></div><h3>Category breakdown</h3>{Object.entries(filtered.reduce((a,r)=>{const k=r.subcategory||r.type;a[k]=(a[k]||0)+Number(r.amount);return a},{})).sort((a,b)=>b[1]-a[1]).map(([k,v])=><p className="breakdown" key={k}>{k}<b>{currency} {money(v)}</b></p>)}{!filtered.length&&<p className="muted">No transactions found for this period. Add a transaction to start your report.</p>}<p className="muted">Reports are calculated from the transactions saved in your account. Transfers and adjustments are shown separately and are not counted as income or expenses.</p></section>}
 {page==='Settings'&&<>
 <section className="panel"><h2>Profile & account</h2><p>Signed in as <b>{session.user.email}</b></p><label>Display name<input value={profileName} onChange={e=>setProfileName(e.target.value)} placeholder="Your name"/></label><button onClick={saveProfile}>Save profile</button><button onClick={changePassword}>Change password</button><button onClick={resetPassword}>Send password reset email</button></section>
 <section className="panel"><h2>Notifications</h2><p className="muted">In-app notifications are enabled. Transaction updates appear under the bell icon. Notifications are stored in this browser for your signed-in account. SMS is not used.</p><button onClick={()=>{setPage("Dashboard");setShowNotifications(true);markNotificationsRead()}}>View notifications</button></section>
 <section className="panel"><h2>Preferences</h2><div className="settings-grid"><label>Currency<select value={currency} onChange={e=>setCurr(e.target.value)}>{['ETB','USD','EUR','GBP','KES','AED'].map(x=><option key={x}>{x}</option>)}</select></label><label>Language<select value={language} onChange={e=>setLang(e.target.value)}><option>English</option><option>Afaan Oromo</option></select></label><label>Appearance<select value={dark?'dark':'light'} onChange={e=>theme(e.target.value==='dark')}><option value="dark">Dark</option><option value="light">Light</option></select></label></div><p className="muted">Currency/language/theme filannoo browser kana keessatti kuufama.</p></section>
 <section className="panel category-manager"><div className="section-heading"><div><p className="eyebrow">PERSONALISE YOUR TRACKING</p><h2>Manage categories</h2><p className="muted">Choose a type, add your own labels, and keep every transaction organised.</p></div><span className="small-label">14 Other Income options</span></div><label>Category type<select value={catType} onChange={e=>setCatType(e.target.value)}><option>Income</option><option>Other Income</option><option>Expense</option><option>Other Expense</option></select></label><form className="category-add" onSubmit={addCategory}><input placeholder="New category name" value={newCat} onChange={e=>setNewCat(e.target.value)}/><button className="primary">Add category</button></form>{['Income','Other Income','Expense','Other Expense'].map(t=><div key={t}><h3>{t}</h3>{(cats[t]||[]).map(c=><p className="breakdown" key={c}>{c}{!DEFAULTS[t].includes(c)&&<span><button onClick={()=>renameCategory(t,c)}>Rename</button> <button className="delete-button" onClick={()=>deleteCategory(t,c)}>Remove</button></span>}</p>)}</div>)}</section>
 <section className="panel"><h2>Data backup & cloud</h2><p>Transactions Supabase keessatti kuufamu; account kanaan device biraa irratti seeni.</p><button onClick={importOld}>Import old browser data</button><button onClick={backup}>Download full JSON backup</button> <button onClick={exportCsv}>Export transactions CSV</button><p className="muted">Realtime sync requires finance_entries table and Realtime enabled. Custom categories require finance_categories table (SQL file keessatti dabalameera).</p></section>
 </>}
 {page==='Inventory'&&<InventoryManager session={session} currency={currency} onRefresh={async()=>{await loadRows();await loadAccounting()}}/>}
 {page==='Journal'&&<><section className="panel"><div className="section-heading"><div><h2>General Journal</h2><p className="muted">Balanced debit and credit entries post directly to the ledger.</p></div><button onClick={loadAccounting}>Refresh</button></div><button className="primary" onClick={seedAccounts} disabled={accountingBusy}>Create standard chart of accounts</button><form className="auth-form" onSubmit={postJournal}><label>Entry date<input type="date" required value={journalForm.date} onChange={e=>setJournalForm({...journalForm,date:e.target.value})}/></label><label>Description<input required value={journalForm.description} onChange={e=>setJournalForm({...journalForm,description:e.target.value})} placeholder="e.g. Cash sales"/></label><div className="settings-grid"><label>Debit account<select required value={journalForm.debitAccount} onChange={e=>setJournalForm({...journalForm,debitAccount:e.target.value})}><option value="">Select account</option>{accounts.map(a=><option key={a.id} value={a.id}>{a.code} · {a.name}</option>)}</select></label><label>Credit account<select required value={journalForm.creditAccount} onChange={e=>setJournalForm({...journalForm,creditAccount:e.target.value})}><option value="">Select account</option>{accounts.map(a=><option key={a.id} value={a.id}>{a.code} · {a.name}</option>)}</select></label></div><label>Amount ({currency})<input type="number" min="0.01" step="0.01" required value={journalForm.amount} onChange={e=>setJournalForm({...journalForm,amount:e.target.value})}/></label><button className="primary" disabled={accountingBusy||accounts.length<2}>Post balanced journal</button></form></section><section className="panel"><h2>Opening balance setup</h2><p className="muted">Record the starting cash, bank or wallet balance once. This creates a balanced journal against Owner Equity. Do not enter it again if the starting amount is already in your books.</p><form className="auth-form" onSubmit={postOpeningBalance}><label>Opening date<input type="date" required value={openingBalanceForm.date} onChange={e=>setOpeningBalanceForm({...openingBalanceForm,date:e.target.value})}/></label><label>Cash / bank / wallet account<select required value={openingBalanceForm.accountId} onChange={e=>setOpeningBalanceForm({...openingBalanceForm,accountId:e.target.value})}><option value="">Choose asset account</option>{accounts.filter(a=>a.account_type==='asset').map(a=><option key={a.id} value={a.id}>{a.code} · {a.name}</option>)}</select></label><label>Opening amount ({currency})<input type="number" min="0.01" step="0.01" required value={openingBalanceForm.amount} onChange={e=>setOpeningBalanceForm({...openingBalanceForm,amount:e.target.value})}/></label><button className="primary" disabled={accountingBusy||!accounts.some(a=>a.account_type==='equity')}>Post opening balance</button></form></section><section className="panel"><h2>Journal entries</h2><div className="table-wrap"><table><thead><tr><th>No.</th><th>Date</th><th>Description</th><th>Source</th><th>Status</th></tr></thead><tbody>{journalRows.map(j=><tr key={j.id}><td>{j.entry_number}</td><td>{j.entry_date}</td><td>{j.description}</td><td>{j.source_type}</td><td>{j.status}</td></tr>)}</tbody></table></div>{!journalRows.length&&<p className="muted">No journal entries yet.</p>}</section><section className="panel"><h2>Chart of accounts</h2><form className="category-add" onSubmit={addAccount}><input placeholder="Code" value={accountForm.code} onChange={e=>setAccountForm({...accountForm,code:e.target.value})}/><input placeholder="Account name" value={accountForm.name} onChange={e=>setAccountForm({...accountForm,name:e.target.value})}/><select value={accountForm.account_type} onChange={e=>setAccountForm({...accountForm,account_type:e.target.value})}><option value="asset">Asset</option><option value="liability">Liability</option><option value="equity">Equity</option><option value="income">Income</option><option value="expense">Expense</option></select><button className="primary">Add account</button></form><div className="table-wrap"><table><thead><tr><th>Code</th><th>Account</th><th>Type</th></tr></thead><tbody>{accounts.map(a=><tr key={a.id}><td>{a.code}</td><td>{a.name}</td><td>{a.account_type}</td></tr>)}</tbody></table></div></section></>}
 {page==='Ledger'&&<>
 <section className="panel">
  <div className="section-heading"><div><h2>General Ledger</h2><p className="muted">Posted account balances, with normal debit / credit balances.</p></div><div className="ledger-actions"><button onClick={loadAccounting}>Refresh</button><button onClick={exportLedgerCsv}>Export Ledger CSV</button><button onClick={exportTrialBalanceCsv}>Export Trial Balance CSV</button><button onClick={printAccounting}>Print / Save PDF</button></div></div>
  <div className="table-wrap"><table><thead><tr><th>Account</th><th>Type</th><th>Total debit</th><th>Total credit</th><th>Closing balance</th></tr></thead><tbody>{accountBalances.map(a=><tr key={a.account_id}><td>{a.code} · {a.name}</td><td>{a.account_type}</td><td>{currency} {money(a.total_debit)}</td><td>{currency} {money(a.total_credit)}</td><td><b>{currency} {money(a.balance)}</b></td></tr>)}</tbody></table></div>
  {!accountBalances.length&&<p className="muted">No balances yet. Create accounts and post journals.</p>}
 </section>
 <section className="panel">
  <div className="section-heading"><div><h2>Trial Balance</h2><p className="muted">Each account's closing balance is placed on its normal debit or credit side.</p></div><b className={Math.abs(trialBalanceTotals.debit-trialBalanceTotals.credit)<0.01?'notice':'error'}>{Math.abs(trialBalanceTotals.debit-trialBalanceTotals.credit)<0.01?'Balanced':'Difference: '+money(trialBalanceTotals.debit-trialBalanceTotals.credit)}</b></div>
  <div className="table-wrap"><table><thead><tr><th>Code</th><th>Account</th><th>Type</th><th>Debit balance</th><th>Credit balance</th></tr></thead><tbody>{trialBalanceRows.map(a=><tr key={a.account_id}><td>{a.code}</td><td>{a.name}</td><td>{a.account_type}</td><td>{currency} {money(a.debit_balance)}</td><td>{currency} {money(a.credit_balance)}</td></tr>)}</tbody><tfoot><tr><th colSpan="3">Totals</th><th>{currency} {money(trialBalanceTotals.debit)}</th><th>{currency} {money(trialBalanceTotals.credit)}</th></tr></tfoot></table></div>
 </section>
 <section className="panel"><h2>Cash Book</h2><p className="muted">All posted transactions for cash accounts.</p><div className="table-wrap"><table><thead><tr><th>Date</th><th>Entry</th><th>Account</th><th>Description</th><th>Debit / Received</th><th>Credit / Paid</th><th>Balance</th></tr></thead><tbody>{cashBookRows.map((r,i)=><tr key={r.journal_entry_id+'-'+r.account_id+'-'+i}><td>{r.entry_date}</td><td>#{r.entry_number}</td><td>{r.account_name}</td><td>{r.description||'—'}</td><td>{currency} {money(r.debit)}</td><td>{currency} {money(r.credit)}</td><td><b>{currency} {money(r.running_balance)}</b></td></tr>)}</tbody></table></div>{!cashBookRows.length&&<p className="muted">No cash activity yet.</p>}</section>
 <section className="panel"><h2>Bank & Wallet Book</h2><p className="muted">Posted transactions for bank, mobile money and wallet accounts.</p><div className="table-wrap"><table><thead><tr><th>Date</th><th>Entry</th><th>Account</th><th>Description</th><th>Debit / Received</th><th>Credit / Paid</th><th>Balance</th></tr></thead><tbody>{bankBookRows.map((r,i)=><tr key={r.journal_entry_id+'-'+r.account_id+'-'+i}><td>{r.entry_date}</td><td>#{r.entry_number}</td><td>{r.account_name}</td><td>{r.description||'—'}</td><td>{currency} {money(r.debit)}</td><td>{currency} {money(r.credit)}</td><td><b>{currency} {money(r.running_balance)}</b></td></tr>)}</tbody></table></div>{!bankBookRows.length&&<p className="muted">No bank or wallet activity yet.</p>}</section>
 <section className="panel"><h2>Ledger Activity</h2><div className="table-wrap"><table><thead><tr><th>Date</th><th>Entry</th><th>Account</th><th>Description</th><th>Debit</th><th>Credit</th><th>Running balance</th></tr></thead><tbody>{ledgerRows.map((r,i)=><tr key={r.journal_entry_id+'-'+r.account_id+'-'+i}><td>{r.entry_date}</td><td>#{r.entry_number}</td><td>{r.account_code} · {r.account_name}</td><td>{r.description||'—'}</td><td>{currency} {money(r.debit)}</td><td>{currency} {money(r.credit)}</td><td><b>{currency} {money(r.running_balance)}</b></td></tr>)}</tbody></table></div>{!ledgerRows.length&&<p className="muted">No ledger activity yet.</p>}</section>
 </>}{page==='Bank'&&<><section className="panel"><div className="section-heading"><div><h2>Bank accounts</h2><p className="muted">Register each real bank account and link it to a dedicated asset ledger account.</p></div><span className="small-label">Banking setup</span></div><form className="auth-form" onSubmit={addBankAccount}><label>Bank name<input required maxLength="100" value={bankAccountForm.bankName} onChange={e=>setBankAccountForm({...bankAccountForm,bankName:e.target.value})} placeholder="e.g. Commercial Bank of Ethiopia"/></label><label>Account holder name<input required maxLength="120" value={bankAccountForm.accountName} onChange={e=>setBankAccountForm({...bankAccountForm,accountName:e.target.value})}/></label><label>Account number<input required maxLength="64" value={bankAccountForm.accountNumber} onChange={e=>setBankAccountForm({...bankAccountForm,accountNumber:e.target.value})} autoComplete="off"/></label><label>Branch (optional)<input maxLength="100" value={bankAccountForm.branch} onChange={e=>setBankAccountForm({...bankAccountForm,branch:e.target.value})}/></label><label>Account type<select value={bankAccountForm.accountKind} onChange={e=>setBankAccountForm({...bankAccountForm,accountKind:e.target.value})}><option value="checking">Checking</option><option value="savings">Savings</option><option value="business">Business</option><option value="other">Other</option></select></label><label>Linked ledger account<select required value={bankAccountForm.ledgerAccountId} onChange={e=>setBankAccountForm({...bankAccountForm,ledgerAccountId:e.target.value})}><option value="">Choose a dedicated asset ledger account</option>{accounts.filter(a=>a.account_type==='asset'&&!bankAccounts.some(b=>b.ledger_account_id===a.id&&b.status==='active')).map(a=><option key={a.id} value={a.id}>{a.code} · {a.name}</option>)}</select></label><button className="primary" disabled={accountingBusy}>Register bank account</button></form><div className="table-wrap"><table><thead><tr><th>Bank</th><th>Account holder</th><th>Account number</th><th>Ledger account</th><th>Status</th></tr></thead><tbody>{bankAccounts.map(a=><tr key={a.id}><td>{a.bank_name}{a.branch?' · '+a.branch:''}</td><td>{a.account_name}</td><td>•••• {String(a.account_number||'').slice(-4)}</td><td>{accounts.find(x=>x.id===a.ledger_account_id)?.code||'—'} · {accounts.find(x=>x.id===a.ledger_account_id)?.name||'Ledger account'}</td><td>{a.status}</td></tr>)}</tbody></table></div>{!bankAccounts.length&&<p className="muted">No bank accounts registered yet.</p>}</section><section className="panel"><div className="section-heading"><div><h2>Record bank transaction</h2><p className="muted">Deposits, withdrawals and transfers post balanced double-entry journals to the exact registered bank ledger account.</p></div><span className="small-label">Internal banking ledger</span></div>
 <form className="auth-form" onSubmit={postBankTransaction}>
  <div className="settings-grid">
   <label>Transaction type<select value={bankTransactionForm.transactionType} onChange={e=>setBankTransactionForm({...bankTransactionForm,transactionType:e.target.value,counterBankAccountId:'',offsetAccountId:''})}><option value="deposit">Deposit</option><option value="withdrawal">Withdrawal</option><option value="transfer">Transfer between bank accounts</option></select></label>
   <label>Source bank account<select required value={bankTransactionForm.bankAccountId} onChange={e=>setBankTransactionForm({...bankTransactionForm,bankAccountId:e.target.value,offsetAccountId:''})}><option value="">Choose bank account</option>{bankAccounts.filter(a=>a.status==='active').map(a=><option key={a.id} value={a.id}>{a.bank_name} · •••• {String(a.account_number||'').slice(-4)}</option>)}</select></label>
   {bankTransactionForm.transactionType==='transfer'?<label>Destination bank account<select required value={bankTransactionForm.counterBankAccountId} onChange={e=>setBankTransactionForm({...bankTransactionForm,counterBankAccountId:e.target.value})}><option value="">Choose destination</option>{bankAccounts.filter(a=>a.status==='active'&&a.id!==bankTransactionForm.bankAccountId).map(a=><option key={a.id} value={a.id}>{a.bank_name} · •••• {String(a.account_number||'').slice(-4)}</option>)}</select></label>:<label>Other ledger account<select required value={bankTransactionForm.offsetAccountId} onChange={e=>setBankTransactionForm({...bankTransactionForm,offsetAccountId:e.target.value})}><option value="">Choose other account</option>{accounts.filter(a=>a.id!==bankAccounts.find(b=>b.id===bankTransactionForm.bankAccountId)?.ledger_account_id).map(a=><option key={a.id} value={a.id}>{a.code} · {a.name} ({a.account_type})</option>)}</select></label>}
   <label>Amount ({currency})<input type="number" min="0.01" step="0.01" required value={bankTransactionForm.amount} onChange={e=>setBankTransactionForm({...bankTransactionForm,amount:e.target.value})}/></label>
   <label>Transaction date<input type="date" required value={bankTransactionForm.date} onChange={e=>setBankTransactionForm({...bankTransactionForm,date:e.target.value})}/></label>
  </div>
  <label>Description<input required maxLength="240" value={bankTransactionForm.description} onChange={e=>setBankTransactionForm({...bankTransactionForm,description:e.target.value})} placeholder="e.g. Customer deposit, supplier payment, own-account transfer"/></label>
  <button className="primary" disabled={accountingBusy||!bankAccounts.some(a=>a.status==='active')}>Post bank transaction</button>
 </form>
 <p className="muted">A transfer creates one debit and one credit journal entry. It does not count as income or expense.</p>
 </section>
 <section className="panel"><h2>Bank account balances</h2><div className="table-wrap"><table><thead><tr><th>Bank account</th><th>Ledger account</th><th>Ledger balance</th><th>Active holds</th><th>Available balance</th></tr></thead><tbody>{bankAccounts.map(a=>{const bal=accountBalances.find(x=>x.account_id===a.ledger_account_id);const ledger=Number(bal?.balance||0);const held=accountHolds.filter(h=>h.account_id===a.ledger_account_id&&h.status==='held').reduce((n,h)=>n+Number(h.amount||0),0);return <tr key={a.id}><td>{a.bank_name} · •••• {String(a.account_number||'').slice(-4)}</td><td>{accounts.find(x=>x.id===a.ledger_account_id)?.code||'—'} · {accounts.find(x=>x.id===a.ledger_account_id)?.name||'—'}</td><td>{currency} {money(ledger)}</td><td>{currency} {money(held)}</td><td><b>{currency} {money(ledger-held)}</b></td></tr>})}</tbody></table></div>{!bankAccounts.length&&<p className="muted">Register a bank account to see its ledger and available balances.</p>}</section>
 <section className="panel"><h2>Import bank statement (CSV)</h2><p className="muted">CSV must include Date and Amount columns, or Date, Debit and Credit. Use YYYY-MM-DD dates. Positive amount = money received; negative = money paid.</p><form className="auth-form" onSubmit={importBankCsv}><label>Bank account<select required value={bankAccountId} onChange={e=>setBankAccountId(e.target.value)}><option value="">Choose registered bank account</option>{bankAccounts.filter(a=>a.status==='active').map(a=><option key={a.id} value={a.id}>{a.bank_name} · •••• {String(a.account_number||'').slice(-4)}</option>)}</select></label><label>CSV file<input type="file" accept=".csv,text/csv" onChange={e=>setBankFile(e.target.files?.[0]||null)}/></label><label>Statement closing balance ({currency})<input type="number" step="0.01" value={bankClosing} onChange={e=>setBankClosing(e.target.value)}/></label><button className="primary" disabled={accountingBusy||!bankFile}>Import statement</button></form></section><section className="panel"><h2>Imported statements</h2>{bankImports.map(i=><p className="breakdown" key={i.id}>{i.file_name} · {bankAccounts.find(a=>a.id===i.bank_account_id)?.bank_name||'Legacy account'} · {i.statement_start||'—'} to {i.statement_end||'—'} <button type="button" onClick={e=>{e.preventDefault();e.stopPropagation();openBankImport(i.id)}}>Open</button></p>)}{!bankImports.length&&<p className="muted">No statements imported yet.</p>}</section>{activeImport&&<section className="panel" id="statement-transactions"><div className="section-heading"><h2>Statement transactions</h2><div><button onClick={autoMatchImport} disabled={accountingBusy}>{accountingBusy?'Matching…':'Auto Match'}</button> <button onClick={reconcileImport} disabled={accountingBusy||bankImports.find(i=>i.id===activeImport)?.closing_balance==null}>{accountingBusy?'Checking…':'Compare Closing Balance'}</button></div></div><div className="closing-balance-editor"><label>Statement closing balance ({currency})<input type="number" min="0" step="0.01" value={activeClosingBalance} onChange={e=>setActiveClosingBalance(e.target.value)} placeholder="Enter the balance shown by your bank"/></label><button type="button" onClick={saveActiveClosingBalance} disabled={accountingBusy}>Save closing balance</button></div><div className="table-wrap"><table><thead><tr><th>Date</th><th>Description</th><th>Reference</th><th>Amount</th><th>Match status</th><th>Matched record</th><th>Manual match</th></tr></thead><tbody>{bankLines.map(l=><tr key={l.id}><td>{l.transaction_date}</td><td>{l.description||'—'}</td><td>{l.reference||'—'}</td><td>{currency} {money(l.amount)}</td><td><span className={'small-label '+(l.match_status==='matched'?'match-success':'')}>{l.match_status||'unmatched'}</span></td><td>{l.matched_journal_line_id?'Journal entry':l.matched_finance_entry_id?'Finance transaction':'—'}</td><td>{l.match_status==='matched'?'—':<div className="button-row"><select aria-label="Select matching journal line" value={manualMatchSelections[l.id]||''} onChange={e=>setManualMatchSelections(v=>({...v,[l.id]:e.target.value}))}><option value="">Choose exact match</option>{journalLineCandidates.filter(c=>c.journal_entries?.entry_date===l.transaction_date&&Math.round((Number(c.debit||0)-Number(c.credit||0))*100)===Math.round(Number(l.amount||0)*100)).map(c=><option key={c.id} value={c.id}>#{c.journal_entries?.entry_number||'—'} · {c.journal_entries?.description||c.description||'Journal'} · {money(Number(c.debit||0)-Number(c.credit||0))}</option>)}</select><button type="button" disabled={accountingBusy||!manualMatchSelections[l.id]} onClick={()=>matchStatementLine(l.id)}>Match</button></div>}</td></tr>)}</tbody></table></div>{balanceComparison?.importId===activeImport&&<div className="reconciliation-result"><h3>Closing balance comparison</h3><div className="report-grid"><p>Bank statement balance <b>{currency} {money(balanceComparison.statement)}</b></p><p>Ledger balance <b>{currency} {money(balanceComparison.ledger)}</b></p><p>Difference <b>{currency} {money(balanceComparison.difference)}</b></p></div><p>Matched statement lines <b>{balanceComparison.matchedCount}</b> · Unmatched statement lines <b>{balanceComparison.unmatchedCount}</b></p><p className={balanceComparison.balanced?'notice':'error'}>{balanceComparison.balanced?'COMPLETED — All statement lines are resolved and closing balances agree.':balanceComparison.unmatchedCount>0?'NOT COMPLETED — '+balanceComparison.unmatchedCount+' statement line(s) remain unmatched. Resolve them before completing reconciliation.':'NOT COMPLETED — Closing balances differ. Check missing or incorrect entries.'}</p></div>}</section>}<section className="panel"><h2>Reconciliation history</h2>{reconciliationRows.map(r=><p className="breakdown" key={r.id}>Statement {money(r.statement_balance)} · Ledger {money(r.ledger_balance)} · Difference {money(r.difference)} <b>{r.status}</b></p>)}{!reconciliationRows.length&&<p className="muted">No reconciliation records yet. Open a statement and compare its closing balance with the ledger to create history.</p>}</section></>}
 {page==='Users'&&<><section className="official-lower-grid"><article className="panel official-profile"><div className="section-heading"><h2>◉ My Account</h2><span className="small-label">{currentRole==='admin'?'Administrator':'Signed in'}</span></div><div className="profile-avatar">{(profileName||session.user.email||'A').slice(0,1).toUpperCase()}<i></i></div><h3>{profileName||'Abdulaziz'}</h3><p className="profile-handle">{session.user.email}</p><span className="verified-pill">✓ Personal account</span></article><article className="panel"><h2>Account details</h2><p className="breakdown">Email <b>{session.user.email}</b></p><p className="breakdown">Account ID <b>{session.user.id.slice(0,8)}…</b></p><p className="breakdown">Role <b>{currentRole}</b></p><p className="breakdown">Transactions <b>{rows.length}</b></p><button className="primary" onClick={()=>setPage('Settings')}>Edit profile</button></article></section><section className="panel"><div className="section-heading"><div><h2>{currentRole==='admin'?'User directory':'Your account'}</h2><p className="muted">{currentRole==='admin'?'Accounts visible to administrators.':'Only your own account is visible to protect privacy.'}</p></div><button onClick={loadUsers}>Refresh</button></div><div className="table-wrap"><table><thead><tr><th>Display name</th><th>Account ID</th><th>Role</th><th>Joined</th></tr></thead><tbody>{userProfiles.map(u=><tr key={u.id}><td>{u.display_name||'—'}</td><td>{u.id.slice(0,8)}…</td><td>{u.role}</td><td>{u.created_at?new Date(u.created_at).toLocaleDateString():'—'}</td></tr>)}</tbody></table></div>{!userProfiles.length&&<p className="muted">No user profile records are available yet.</p>}</section></>}
 {page==='Message'&&<><section className="panel"><div className="section-heading"><div><h2>✉ Send a message</h2><p className="muted">Your message is saved privately to your account.</p></div><span className="small-label">New message</span></div><form className="auth-form" onSubmit={async e=>{e.preventDefault();if(!messageForm.subject.trim()||!messageForm.message.trim())return setError('Please enter a subject and message.');setBusy(true);setError('');const {error:e2}=await db.from('finance_messages').insert({user_id:session.user.id,subject:messageForm.subject.trim(),message:messageForm.message.trim()});setBusy(false);if(e2)setError(e2.message);else{setMessageForm({subject:'',message:''});setNotice('Message sent and saved.');loadMessages()}}}><label>Subject<input required maxLength="120" value={messageForm.subject} onChange={e=>setMessageForm({...messageForm,subject:e.target.value})} placeholder="Message subject"/></label><label>Message<textarea required maxLength="5000" rows="6" value={messageForm.message} onChange={e=>setMessageForm({...messageForm,message:e.target.value})} placeholder="Write your message..."/></label><button className="primary" disabled={busy}>{busy?'Sending…':'Send message'}</button></form></section><section className="panel"><div className="section-heading"><h2>Message history</h2><button onClick={loadMessages}>Refresh</button></div>{sentMessages.length?<div className="message-history">{sentMessages.map(m=><article className="message-item" key={m.id}><div className="section-heading"><b>{m.subject}</b><small>{new Date(m.created_at).toLocaleString()}</small></div><p>{m.message}</p><span className="small-label">Sent</span></article>)}</div>:<p className="muted">No messages sent yet. Your sent messages will appear here.</p>}</section></>}
 {page==='Help & support'&&<section className="panel"><div className="section-heading"><h2>? Help & Support</h2><span className="small-label">Support request</span></div><p className="muted">Rakkoo dashboard kana irratti si mudate ibsi. Gaaffiin kee Supabase database keessatti kuufama.</p><form className="auth-form" onSubmit={async e=>{e.preventDefault();setBusy(true);const {error:e2}=await db.from('finance_support_requests').insert({user_id:session.user.id,topic:supportForm.topic,details:supportForm.details.trim()});setBusy(false);if(e2)setError(e2.message);else{setSupportForm({topic:'Account help',details:''});setNotice('Support request submitted.');}}}><label>What do you need help with?<select value={supportForm.topic} onChange={e=>setSupportForm({...supportForm,topic:e.target.value})}><option>Account help</option><option>Login or password</option><option>Transactions and categories</option><option>Reports and exports</option><option>Other</option></select></label><label>Describe the issue<textarea required rows="6" value={supportForm.details} onChange={e=>setSupportForm({...supportForm,details:e.target.value})} placeholder="Tell us what happened..."/></label><button className="primary" disabled={busy}>Submit support request</button></form></section>}
 <footer>Abdulaziz Finance Dashboard · {currency} · Secure cloud data</footer>
 </div></div>
 </main>;
}

function InventoryManager({session,currency,onRefresh}){
 const [products,setProducts]=useState([]),[movements,setMovements]=useState([]),[busy,setBusy]=useState(false);
 const [productForm,setProductForm]=useState({name:'',sku:'',category:'',unit:'piece',sellingPrice:'',reorderLevel:'0'});
 const [partyName,setPartyName]=useState('');
 const inventoryCategories=['Food & Beverages / Nyaata fi dhugaatii','Sugar & Grains / Sukkaara fi midhaan','Cooking Oil / Zayita','Clothing / Uffata','Shoes / Kophee','Household Goods / Meeshaalee mana keessaa','Electronics / Elektirooniksii','Construction Materials / Meeshaalee ijaarsaa','Stationery / Meeshaalee barreeffamaa','Medicine & Health / Qoricha fi fayyaa','Agricultural Supplies / Meeshaalee qonnaa','Vehicle Parts / Meeshaalee konkolaataa','Cosmetics / Miidhagina','Other Products / Meeshaalee biroo'];
 const [movementForm,setMovementForm]=useState({productId:'',type:'purchase',category:'',quantity:'',unitPrice:'',method:'Cash',date:today(),note:''});
 const [editingMovement,setEditingMovement]=useState(null);
 const [localError,setLocalError]=useState(''),[localNotice,setLocalNotice]=useState('');
 const load=useCallback(async()=>{if(!session?.user?.id)return;const [p,m]=await Promise.all([db.from('inventory_products').select('*').eq('user_id',session.user.id).eq('is_active',true).order('name'),db.from('inventory_movements').select('*,inventory_products(name,sku,unit)').eq('user_id',session.user.id).order('transaction_date',{ascending:false}).order('created_at',{ascending:false}).limit(100)]);if(p.error)setLocalError(p.error.message);else setProducts(p.data||[]);if(m.error)setLocalError(m.error.message);else setMovements(m.data||[])},[session?.user?.id]);
 useEffect(()=>{load()},[load]);
 const sales=movements.filter(m=>m.movement_type==='sale'),purchases=movements.filter(m=>m.movement_type==='purchase');
 const salesTotal=sales.reduce((n,m)=>n+Number(m.total_amount||0),0),purchaseTotal=purchases.reduce((n,m)=>n+Number(m.total_amount||0),0),cogs=sales.reduce((n,m)=>n+Number(m.cost_total||0),0);
 const grossProfit=salesTotal-cogs,stockValue=products.reduce((n,p)=>n+Number(p.stock_quantity||0)*Number(p.average_cost||0),0);
 async function addProduct(e){e.preventDefault();setLocalError('');setLocalNotice('');if(!productForm.name.trim())return setLocalError('Maqaa meeshaa galchi.');setBusy(true);const {error:e2}=await db.from('inventory_products').insert({user_id:session.user.id,name:productForm.name.trim(),sku:productForm.sku.trim()||null,category:productForm.category.trim()||null,unit:productForm.unit.trim()||'piece',selling_price:Number(productForm.sellingPrice||0),reorder_level:Number(productForm.reorderLevel||0)});if(e2)setLocalError(e2.message);else{setProductForm({name:'',sku:'',category:'',unit:'piece',sellingPrice:'',reorderLevel:'0'});setLocalNotice('Meeshaan kuusaa keessatti galmaaʼeera.');await load()}setBusy(false)}
 async function recordMovement(e){
  e.preventDefault();setLocalError('');setLocalNotice('');
  const product=products.find(p=>p.id===movementForm.productId),qty=Number(movementForm.quantity),price=Number(movementForm.unitPrice);
  if(!product)return setLocalError('Meeshaa filadhu.');
  if(!Number.isFinite(qty)||qty<=0||!Number.isFinite(price)||price<=0)return setLocalError('Baay’ina fi gatii sirrii galchi.');
  if(movementForm.type==='purchase'&&!movementForm.category.trim())return setLocalError('Gosa meeshaa filadhu ykn galchi.');
  setBusy(true);
  const partyLabel=movementForm.type==='purchase'?'Dhiyeessaa':'Maamilaa';
  const fullNote=[partyName.trim()?partyLabel+': '+partyName.trim():'',movementForm.note.trim()].filter(Boolean).join(' | ');
  const rpcArgs={p_product_id:product.id,p_movement_type:movementForm.type,p_quantity:qty,p_unit_price:price,p_payment_method:movementForm.method,p_transaction_date:movementForm.date,p_note:fullNote||null,p_category:movementForm.type==='purchase'?movementForm.category.trim():null};
  const rpcName=editingMovement?'update_inventory_movement':'create_inventory_movement';
  if(editingMovement){delete rpcArgs.p_product_id;rpcArgs.p_movement_id=editingMovement;}
  const {error:e2}=await db.rpc(rpcName,rpcArgs);
  if(e2)setLocalError(e2.message);
  else{setLocalNotice(editingMovement?'Galmeen sirreeffameera; kuusaan fi herregni haaromfameera.':'Bittaan/Gurgurtaan galmaaʼeera. Kuusaan fi herregni haaromfameera.');setEditingMovement(null);setMovementForm({productId:'',type:'purchase',category:'',quantity:'',unitPrice:'',method:'Cash',date:today(),note:''});setPartyName('');await load();await onRefresh?.();}
  setBusy(false);
 }
 function editMovement(m){
  const raw=String(m.note||'');
  const match=raw.match(/^(?:Dhiyeessaa|Maamilaa|Supplier|Customer):\s*([^|]+)(?:\s*\|\s*(.*))?$/i);
  setEditingMovement(m.id);setMovementForm({productId:m.product_id,type:m.movement_type,category:products.find(p=>p.id===m.product_id)?.category||'',quantity:String(m.quantity),unitPrice:String(m.unit_price),method:m.payment_method||'Cash',date:m.transaction_date||today(),note:match?(match[2]||''):raw});
  setPartyName(match?match[1].trim():'');document.getElementById('inventory-movement-form')?.scrollIntoView({behavior:'smooth',block:'start'});
 }
 async function deleteMovement(id){
  if(!confirm('Galmee kana haquu barbaaddaa? Kuusaan, galiin/baasiin fi journal waliin haaromfamu.'))return;
  setBusy(true);setLocalError('');setLocalNotice('');const {error:e}=await db.rpc('delete_inventory_movement',{p_movement_id:id});
  if(e)setLocalError(e.message);else{setLocalNotice('Galmeen haqameera; kuusaan fi herregni haaromfameera.');if(editingMovement===id)setEditingMovement(null);await load();await onRefresh?.();}
  setBusy(false);
 }
 function chooseProduct(id){const p=products.find(x=>x.id===id);setMovementForm(v=>({...v,productId:id,category:p?.category||'',unitPrice:v.type==='sale'?(p?.selling_price?String(p.selling_price):''):(p?.average_cost?String(p.average_cost):'')}))}
 function chooseType(type){const p=products.find(x=>x.id===movementForm.productId);setMovementForm(v=>({...v,type,unitPrice:type==='sale'?(p?.selling_price?String(p.selling_price):''):(p?.average_cost?String(p.average_cost):'')}))}
 return <><section className="panel"><div className="section-heading"><div><h2>Inventory & Sales Management / Bulchiinsa Bittaa, Gurgurtaa fi Kuusaa</h2><p className="muted">Buy, sell and track stock / Meeshaalee bitaa, gurguraa fi kuusaa hordofaa.</p></div><button onClick={load}>Refresh</button></div><div className="report-grid"><p>Meeshaalee garaagaraa <b>{products.length}</b></p><p>Gatii kuusaa <b>{currency} {money(stockValue)}</b></p><p>Gurgurtaa waliigalaa <b>{currency} {money(salesTotal)}</b></p><p>Bu'aa gurgurtaa <b>{currency} {money(grossProfit)}</b></p></div><p className="muted">Bittaa waliigalaa: {currency} {money(purchaseTotal)} · Baasii meeshaa gurgurame (COGS): {currency} {money(cogs)}</p><p className="muted">Bu’aan gurgurtaa = Gurgurtaa − baasii meeshaa gurgurame. Meeshaan hin gurguramin qabeenya kuusaa keessatti hafa.</p>{localError&&<p className="error">{localError}</p>}{localNotice&&<p className="notice">{localNotice}</p>}</section>
 <section className="panel"><h2>Add New Product / Meeshaa Haaraa Galmeessi</h2><form className="auth-form" onSubmit={addProduct}><label>Product Name / Maqaa Meeshaa<input required value={productForm.name} onChange={e=>setProductForm({...productForm,name:e.target.value})} placeholder="Fakkeenya: Sukkaara"/></label><div className="settings-grid"><label>Product Code / Koodii Meeshaa (SKU)<input value={productForm.sku} onChange={e=>setProductForm({...productForm,sku:e.target.value})} placeholder="SKU-001"/></label><label>Product Category / Gosa Meeshaa<select value={inventoryCategories.includes(productForm.category)?productForm.category:(productForm.category?'__custom':'')} onChange={e=>setProductForm({...productForm,category:e.target.value==='__custom'?'':e.target.value})}><option value="">Gosa filadhu</option>{inventoryCategories.map(c=><option key={c} value={c}>{c}</option>)}<option value="__custom">Gosa biraa galchi</option></select></label>{(!productForm.category||!inventoryCategories.includes(productForm.category))&&<label>Gosa meeshaa kan biraa<input value={productForm.category} onChange={e=>setProductForm({...productForm,category:e.target.value})} placeholder="Gosa meeshaa barreessi"/></label>}<label>Unit of Measure / Safartuu Meeshaa<input value={productForm.unit} onChange={e=>setProductForm({...productForm,unit:e.target.value})} placeholder="piece, kg, liter"/></label><label>Selling Price / Gatii Gurgurtaa ({currency})<input type="number" min="0" step="0.01" value={productForm.sellingPrice} onChange={e=>setProductForm({...productForm,sellingPrice:e.target.value})}/></label><label>Low Stock Alert Level / Daangaa Kuusaa Xiqqaa<input type="number" min="0" step="0.001" value={productForm.reorderLevel} onChange={e=>setProductForm({...productForm,reorderLevel:e.target.value})}/></label></div><button className="primary" disabled={busy}>Add Product / Meeshaa Galmeessi</button></form></section>
 <section className="panel" id="inventory-movement-form"><h2>{editingMovement?'Edit Purchase or Sale / Bittaa ykn Gurgurtaa Sirreessi':'Record Purchase or Sale / Bittaa ykn Gurgurtaa Galmeessi'}</h2><form className="auth-form" onSubmit={recordMovement}><div className="settings-grid"><label>Transaction Type / Gosa Hojii<select value={movementForm.type} onChange={e=>chooseType(e.target.value)}><option value="purchase">Bittaa (Purchase)</option><option value="sale">Gurgurtaa (Sale)</option></select></label><label>Product / Meeshaa<select required value={movementForm.productId} onChange={e=>chooseProduct(e.target.value)}><option value="">Meeshaa filadhu</option>{products.map(p=><option key={p.id} value={p.id}>{p.name} · kuusaa {money(p.stock_quantity)} {p.unit}</option>)}</select></label><label>Category / Gosa Meeshaa{movementForm.type==='purchase'?<select required value={inventoryCategories.includes(movementForm.category)?movementForm.category:(movementForm.category?'__custom':'')} onChange={e=>setMovementForm({...movementForm,category:e.target.value==='__custom'?'':e.target.value})}><option value="">Gosa filadhu</option>{inventoryCategories.map(c=><option key={c} value={c}>{c}</option>)}<option value="__custom">Gosa biraa galchi</option></select>:<input readOnly value={products.find(p=>p.id===movementForm.productId)?.category||'Gosa hin ibsamne'}/>}</label>{movementForm.type==='purchase'&&(!movementForm.category||!inventoryCategories.includes(movementForm.category))&&<label>Other Category / Gosa Biraa<input required value={movementForm.category} onChange={e=>setMovementForm({...movementForm,category:e.target.value})} placeholder="Gosa meeshaa barreessi"/></label>}<label>Quantity / Baay’ina<input type="number" min="0.001" step="0.001" required value={movementForm.quantity} onChange={e=>setMovementForm({...movementForm,quantity:e.target.value})}/></label><label>Unit Price / Gatii Tokkoo ({currency})<input type="number" min="0.01" step="0.01" required value={movementForm.unitPrice} onChange={e=>setMovementForm({...movementForm,unitPrice:e.target.value})}/></label><label>Payment Method / Mala Kaffaltii<select value={movementForm.method} onChange={e=>setMovementForm({...movementForm,method:e.target.value})}><option>Cash</option><option>Bank</option><option>Mobile Money</option><option>Other</option></select></label><label>Date / Guyyaa<input type="date" required value={movementForm.date} onChange={e=>setMovementForm({...movementForm,date:e.target.value})}/></label></div><label>{movementForm.type==='purchase'?'Maqaa dhiyeessaa (filannoo)':'Maqaa maamilaa (filannoo)'}<input value={partyName} onChange={e=>setPartyName(e.target.value)} placeholder={movementForm.type==='purchase'?'Maqaa nama/dukaana irraa bitame':'Maqaa maamilaa'}/></label><label>Additional Note / Yaadannoo Dabalataa (Optional / Filannoo)<input value={movementForm.note} onChange={e=>setMovementForm({...movementForm,note:e.target.value})} placeholder="Lakkoofsa invoice, bakka, ykn odeeffannoo biraa"/></label><p className="muted">Waliigala: {currency} {money(Number(movementForm.quantity||0)*Number(movementForm.unitPrice||0))}</p><div className="button-row"><button className="primary" disabled={busy||!products.length}>{busy?(editingMovement?'Saving…':'Galmeessaa jira…'):(editingMovement?'Save Changes / Sirreessi':'Galmeessi')}</button>{editingMovement&&<button type="button" disabled={busy} onClick={()=>{setEditingMovement(null);setPartyName('');setMovementForm({productId:'',type:'purchase',category:'',quantity:'',unitPrice:'',method:'Cash',date:today(),note:''});}}>Cancel</button>}</div></form></section>
 <section className="panel"><h2>Stock Inventory / Kuusaa Meeshaalee</h2><div className="table-wrap"><table><thead><tr><th>Meeshaa</th><th>Code</th><th>Gosa</th><th>Kuusaa</th><th>Gatii bittaa giddugaleessaa</th><th>Gatii gurgurtaa</th><th>Gatii kuusaa</th><th>Haala</th></tr></thead><tbody>{products.map(p=>{const low=Number(p.stock_quantity)<=Number(p.reorder_level);return <tr key={p.id}><td><b>{p.name}</b></td><td>{p.sku||'—'}</td><td>{p.category||'—'}</td><td>{money(p.stock_quantity)} {p.unit}</td><td>{currency} {money(p.average_cost)}</td><td>{currency} {money(p.selling_price)}</td><td>{currency} {money(Number(p.stock_quantity)*Number(p.average_cost))}</td><td><span className={low?'error':'notice'}>{low?'Kuusaan xiqqaate':'Jira'}</span></td></tr>})}</tbody></table></div>{!products.length&&<p className="muted">Meeshaan amma hin galmoofne.</p>}</section>
 <section className="panel"><h2>Purchase & Sales History / Seenaa Bittaa fi Gurgurtaa</h2><div className="table-wrap"><table><thead><tr><th>Guyyaa</th><th>Meeshaa</th><th>Hojii</th><th>Baay’ina</th><th>Gatii tokkoo</th><th>Waliigala</th><th>Bu'aa gurgurtaa</th><th>Kaffaltii</th><th>Actions</th></tr></thead><tbody>{movements.map(m=><tr key={m.id}><td>{m.transaction_date}</td><td>{m.inventory_products?.name||'—'}</td><td>{m.movement_type==='purchase'?'Bittaa':'Gurgurtaa'}</td><td>{money(m.quantity)}</td><td>{currency} {money(m.unit_price)}</td><td>{currency} {money(m.total_amount)}</td><td>{m.movement_type==='sale'?currency+' '+money(Number(m.total_amount)-Number(m.cost_total)):'—'}</td><td>{m.payment_method}</td><td><button type="button" disabled={busy} onClick={()=>editMovement(m)}>Edit</button> <button type="button" className="delete-button" disabled={busy} onClick={()=>deleteMovement(m.id)}>Delete</button></td></tr>)}</tbody></table></div>{!movements.length&&<p className="muted">Seenaa bittaa fi gurgurtaa hin jiru.</p>}</section></>;
}

function Transactions({rows,edit,remove,currency}){if(!rows.length)return <p className="muted">No transactions yet.</p>;return <div className="table-wrap"><table><thead><tr><th>Date</th><th>Type</th><th>Category / Note</th><th>Method</th><th>Amount</th><th>Actions</th></tr></thead><tbody>{rows.map(r=><tr key={r.id}><td>{r.date}</td><td>{r.type}</td><td>{r.subcategory||r.note||'—'}</td><td>{r.method}</td><td>{currency} {money(r.amount)}</td><td><button onClick={()=>edit(r)}>Edit</button> <button className="delete-button" onClick={()=>remove(r.id)}>Delete</button></td></tr>)}</tbody></table></div>}
createRoot(document.getElementById('root')).render(<App/>);
