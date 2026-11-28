import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { createClient } from "@supabase/supabase-js";
import "./style.css";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = SUPABASE_URL && SUPABASE_KEY ? createClient(SUPABASE_URL, SUPABASE_KEY) : null;

const TYPES = ["Income", "Other Income", "Expense", "Other Expense", "Transfer", "Refund", "Adjustment"];
const EXPENSE_CATEGORIES = ["For Family", "For Agr.", "For Charity", "For Benzene", "For Fertilizer"];
const METHODS = ["Cash", "Bank", "Mobile Money", "Other"];
const money = n => new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(Number(n || 0));

const words = {
  en: {
    title:"Finance Dashboard", subtitle:"Manage your money clearly and simply.", dashboard:"Dashboard", transactions:"Transactions",
    reports:"Reports", settings:"Settings", income:"Total income", expense:"Total expenses", balance:"Balance",
    add:"Add transaction", type:"Type", category:"Expense category", choose:"Choose category", amount:"Amount (ETB)",
    method:"Payment method", date:"Date", note:"Note", save:"Save transaction", recent:"Recent transactions",
    history:"Transaction history", noRows:"No transactions yet.", delete:"Delete", confirm:"Delete this transaction?",
    net:"Net balance", transfer:"Transfers", adjustment:"Adjustments", language:"Language", theme:"Theme",
    light:"Light", dark:"Dark", account:"Cloud account", email:"Email", password:"Password",
    signIn:"Sign in", signUp:"Create account", signOut:"Sign out", cloudReady:"Cloud sync connected",
    cloudMissing:"Connect Supabase to enable secure cloud sync across your devices.",
    loginHint:"Sign in with the same account on every phone or computer to see the same transactions.",
    saved:"Transaction saved and synced.", deleted:"Transaction deleted.", setup:"Supabase is not configured yet.",
    all:"All", filter:"Filter", export:"Export CSV", import:"Import CSV", settingsNote:"Your language and theme preferences are saved on this device.",
    authError:"Could not sign in. Check your email and password.", needAuth:"Please sign in to manage cloud transactions.",
    otherIncome:"Other Income", otherExpense:"Other Expense"
  },
  om: {
    title:"Daashboordii Faayinaansii", subtitle:"Maallaqa kee salphaatti bulchi.", dashboard:"Daashboordii", transactions:"Daldala",
    reports:"Gabaasa", settings:"Qindaa'ina", income:"Galii waliigalaa", expense:"Baasi waliigalaa", balance:"Haftee",
    add:"Daldala galchi", type:"Gosa", category:"Ramaddii baasii", choose:"Ramaddii filadhu", amount:"Hamma (ETB)",
    method:"Mala kaffaltii", date:"Guyyaa", note:"Yaadannoo", save:"Daldala kuusi", recent:"Daldala dhiyoo",
    history:"Seenaa daldalaa", noRows:"Ammaaf daldalli hin jiru.", delete:"Haqi", confirm:"Daldala kana haqtaa?",
    net:"Haftee qulqulluu", transfer:"Maallaqa dabarfame", adjustment:"Sirreeffama", language:"Afaan", theme:"Bifa",
    light:"Ifaa", dark:"Dukkana", account:"Herrega cloud", email:"Imeelii", password:"Jecha iccitii",
    signIn:"Seeni", signUp:"Herrega bani", signOut:"Ba'i", cloudReady:"Cloud waliin walqabateera",
    cloudMissing:"Daldala meeshaalee hunda irratti wal-simsiisuuf Supabase walqabsiisi.",
    loginHint:"Bilbila ykn kompiitara hunda irratti herrega tokkoon seeni; daldalli kee ni mul'ata.",
    saved:"Daldalli kuufamee wal-simsiifameera.", deleted:"Daldalli haqameera.", setup:"Supabase amma hin qindaa'in.",
    all:"Hunda", filter:"Calali", export:"CSV buusi", import:"CSV galchi", settingsNote:"Afaanii fi bifa filatame meeshaa kana irratti kuufama.",
    authError:"Seenuun hin danda'amne. Imeelii fi jecha iccitii mirkaneessi.", needAuth:"Daldala bulchuuf maaloo seeni.",
    otherIncome:"Galii biroo", otherExpense:"Baasi biroo"
  }
};

function App() {
  const [lang, setLang] = useState(localStorage.getItem("afd_lang") || "om");
  const [theme, setTheme] = useState(localStorage.getItem("afd_theme") || "dark");
  const [page, setPage] = useState("dashboard");
  const [user, setUser] = useState(null);
  const [rows, setRows] = useState([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMode, setAuthMode] = useState("signin");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState("All");
  const [form, setForm] = useState({ type:"Income", subcategory:"", amount:"", method:"Cash", date:new Date().toISOString().slice(0,10), note:"" });
  const t = words[lang];

  useEffect(() => {
    localStorage.setItem("afd_lang", lang);
    localStorage.setItem("afd_theme", theme);
  }, [lang, theme]);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user || null));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user || null));
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user && supabase) loadRows();
    else setRows([]);
  }, [user]);

  async function loadRows() {
    const { data, error } = await supabase.from("transactions").select("*").order("date", { ascending:false }).order("created_at", { ascending:false });
    if (error) setMessage(error.message);
    else setRows(data || []);
  }

  async function authenticate(e) {
    e.preventDefault(); setBusy(true); setMessage("");
    const result = authMode === "signin"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });
    setBusy(false);
    if (result.error) setMessage(result.error.message || t.authError);
    else if (authMode === "signup" && !result.data.session) setMessage("Check your email to confirm your account.");
  }

  async function addTransaction(e) {
    e.preventDefault();
    if (!user) return setMessage(t.needAuth);
    if (!form.amount || Number(form.amount) <= 0) return;
    setBusy(true);
    const payload = { user_id:user.id, type:form.type, subcategory:form.subcategory || null, amount:Number(form.amount), method:form.method, date:form.date, note:form.note || null };
    const { data, error } = await supabase.from("transactions").insert(payload).select().single();
    setBusy(false);
    if (error) setMessage(error.message);
    else { setRows(old => [data, ...old]); setForm(f => ({ ...f, amount:"", note:"", subcategory:"" })); setMessage(t.saved); }
  }

  async function deleteTransaction(id) {
    if (!confirm(t.confirm)) return;
    const { error } = await supabase.from("transactions").delete().eq("id", id);
    if (error) setMessage(error.message);
    else { setRows(old => old.filter(r => r.id !== id)); setMessage(t.deleted); }
  }

  async function signOut() { await supabase.auth.signOut(); setRows([]); }
  const totals = useMemo(() => rows.reduce((a,r) => {
    const n = Number(r.amount);
    if (["Income","Other Income","Refund"].includes(r.type)) a.income += n;
    else if (["Expense","Other Expense"].includes(r.type)) a.expense += n;
    else if (r.type === "Transfer") a.transfer += n;
    else a.adjustment += n;
    return a;
  }, { income:0, expense:0, transfer:0, adjustment:0 }), [rows]);

  const visibleRows = filter === "All" ? rows : rows.filter(r => r.type === filter);
  function exportCSV() {
    const cols = ["date","type","subcategory","amount","method","note"];
    const csv = [cols.join(","), ...rows.map(r => cols.map(k => `"${String(r[k] ?? "").replaceAll('"','""')}"`).join(","))].join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], {type:"text/csv"})); a.download = "abdulaziz-transactions.csv"; a.click(); URL.revokeObjectURL(a.href);
  }

  return <main className={`app ${theme}`}>
    <header className="topbar"><div><div className="eyebrow">ABDULAZIZ OFFICIAL</div><h1>{t.title}</h1><p>{t.subtitle}</p></div>
      <div className="header-actions"><button onClick={() => setLang(lang === "om" ? "en" : "om")}>{lang === "om" ? "English" : "Afaan Oromoo"}</button><button onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>{theme === "dark" ? t.light : t.dark}</button></div>
    </header>
    <nav className="nav">{["dashboard","transactions","reports","settings"].map(p => <button key={p} className={page===p?"selected":""} onClick={() => setPage(p)}>{t[p]}</button>)}</nav>

    {!supabase ? <section className="panel setup"><h2>{t.setup}</h2><p>{t.cloudMissing}</p><p>Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in Vercel Environment Variables, then redeploy.</p></section> :
      !user ? <section className="panel auth"><h2>{t.account}</h2><p>{t.loginHint}</p><form onSubmit={authenticate}>
        <label>{t.email}<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} /></label>
        <label>{t.password}<input type="password" minLength="6" required value={password} onChange={e=>setPassword(e.target.value)} /></label>
        <button className="primary" disabled={busy}>{busy ? "..." : authMode==="signin" ? t.signIn : t.signUp}</button>
      </form><button className="link-btn" onClick={()=>setAuthMode(authMode==="signin"?"signup":"signin")}>{authMode==="signin"?t.signUp:t.signIn}</button></section> :
      <>
        <div className="account-strip"><span><i className="online-dot"></i>{t.cloudReady} · {user.email}</span><button onClick={signOut}>{t.signOut}</button></div>
        {page === "dashboard" && <>
          <section className="stats">
            <article><span>{t.income}</span><b>ETB {money(totals.income)}</b></article>
            <article><span>{t.expense}</span><b>ETB {money(totals.expense)}</b></article>
            <article><span>{t.balance}</span><b>ETB {money(totals.income-totals.expense)}</b></article>
          </section>
          <section className="panel"><h2>{t.add}</h2><form onSubmit={addTransaction} className="entry-form">
            <label>{t.type}<select value={form.type} onChange={e=>setForm({...form,type:e.target.value,subcategory:""})}>{TYPES.map(x=><option key={x}>{x}</option>)}</select></label>
            {form.type === "Other Expense" && <label>{t.category}<select required value={form.subcategory} onChange={e=>setForm({...form,subcategory:e.target.value})}><option value="">{t.choose}</option>{EXPENSE_CATEGORIES.map(x=><option key={x}>{x}</option>)}</select></label>}
            <label>{t.amount}<input type="number" min="0.01" step="0.01" required value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})}/></label>
            <label>{t.method}<select value={form.method} onChange={e=>setForm({...form,method:e.target.value})}>{METHODS.map(x=><option key={x}>{x}</option>)}</select></label>
            <label>{t.date}<input type="date" required value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label>
            <label>{t.note}<input value={form.note} onChange={e=>setForm({...form,note:e.target.value})}/></label>
            <button className="primary" disabled={busy}>{busy?"...":t.save}</button>
          </form></section>
          <section className="panel"><div className="panel-heading"><h2>{t.recent}</h2><button onClick={()=>setPage("transactions")}>{t.history}</button></div><TransactionTable rows={rows.slice(0,6)} onDelete={deleteTransaction} t={t}/></section>
        </>}
        {page === "transactions" && <section className="panel"><div className="panel-heading"><h2>{t.history}</h2><div className="toolbar"><select value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option>{TYPES.map(x=><option key={x}>{x}</option>)}</select><button onClick={exportCSV}>{t.export}</button></div></div><TransactionTable rows={visibleRows} onDelete={deleteTransaction} t={t}/></section>}
        {page === "reports" && <section className="panel"><h2>{t.reports}</h2><div className="report-grid"><p>{t.income}<b>ETB {money(totals.income)}</b></p><p>{t.expense}<b>ETB {money(totals.expense)}</b></p><p>{t.transfer}<b>ETB {money(totals.transfer)}</b></p><p>{t.adjustment}<b>ETB {money(totals.adjustment)}</b></p></div><h3>{t.net}: ETB {money(totals.income-totals.expense)}</h3></section>}
        {page === "settings" && <section className="panel"><h2>{t.settings}</h2><div className="settings-row"><label>{t.language}<select value={lang} onChange={e=>setLang(e.target.value)}><option value="om">Afaan Oromoo</option><option value="en">English</option></select></label><label>{t.theme}<select value={theme} onChange={e=>setTheme(e.target.value)}><option value="dark">{t.dark}</option><option value="light">{t.light}</option></select></label></div><p>{t.settingsNote}</p><p>{t.loginHint}</p></section>}
      </>
    }
    {message && <p className="notice" role="status">{message}</p>}
    <footer>Abdulaziz Finance Dashboard · ETB</footer>
  </main>;
}

function TransactionTable({rows,onDelete,t}) {
  if (!rows.length) return <p>{t.noRows}</p>;
  return <div className="table-wrap"><table><thead><tr><th>{t.date}</th><th>{t.type}</th><th>{t.category}</th><th>{t.method}</th><th>{t.amount}</th><th></th></tr></thead><tbody>
    {rows.map(r=><tr key={r.id}><td>{r.date}</td><td>{r.type}</td><td>{r.subcategory || r.note || "—"}</td><td>{r.method}</td><td>ETB {money(r.amount)}</td><td><button className="delete-btn" onClick={()=>onDelete(r.id)}>{t.delete}</button></td></tr>)}
  </tbody></table></div>;
}
createRoot(document.getElementById("root")).render(<App/>);
