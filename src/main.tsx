import React, { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowDownLeft, ArrowRight, ArrowUpRight, CheckCheck, ChevronDown, ChevronLeft, ChevronRight, ClipboardList, FileSearch, LayoutDashboard, LifeBuoy, LogOut, Menu, PackageOpen, Plus, Search, SlidersHorizontal, Wrench, X, ShieldCheck, MonitorCheck, PanelTop, CircleCheck, ListFilter, Users } from 'lucide-react';
import { type Ticket, type TicketDetail, type Technician, statuses, priorities } from '../shared/domain';
import { api, date, errorMessage, initials, money, dateTime } from './api';
import { BrandMark, DeviceIcon, ErrorBox, PriorityBadge, StatusBadge } from './components';
import { CreateTicket, TicketDrawer } from './ticket-forms';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/ibm-plex-mono/500.css';
import './style.css';

type Page = 'overview' | 'tickets' | 'technicians' | 'portal';
type Tracked = Pick<Ticket, 'code' | 'deviceType' | 'brand' | 'model' | 'status' | 'partsCost' | 'laborCost' | 'createdAt' | 'updatedAt'> & { notes: { id: number; author: string; body: string; createdAt: string }[] };
const pageNames: Record<Page, string> = { overview: 'Genel bakış', tickets: 'Servis kayıtları', technicians: 'Teknisyenler', portal: 'Müşteri portalı' };
const pageFromPath = (): Page => window.location.pathname === '/portal' ? 'portal' : window.location.pathname === '/tickets' ? 'tickets' : window.location.pathname === '/technicians' ? 'technicians' : 'overview';
const pagePaths: Record<Page, string> = { overview: '/', tickets: '/tickets', technicians: '/technicians', portal: '/portal' };

function App() {
  const [page, setPage] = useState<Page>(pageFromPath), [menu, setMenu] = useState(false);
  const [session, setSession] = useState<'loading' | 'ready' | 'login' | 'error'>('loading');
  const [tickets, setTickets] = useState<Ticket[]>([]), [error, setError] = useState('');
  const [technicians, setTechnicians] = useState<Technician[]>([]), [online, setOnline] = useState(false);
  const [create, setCreate] = useState(false), [detail, setDetail] = useState<TicketDetail | null>(null);
  const [query, setQuery] = useState(''), [tab, setTab] = useState<'all' | 'active' | 'done'>('all');
  const [status, setStatus] = useState(''), [priority, setPriority] = useState(''), [pageNo, setPageNo] = useState(1);
  const [loginPassword, setLoginPassword] = useState(''), [loginError, setLoginError] = useState('');
  const [opening, setOpening] = useState(false);
  const load = useCallback(async () => {
    const [data, team] = await Promise.all([api<Ticket[]>('/tickets'), api<Technician[]>('/technicians')]);
    setTickets(data); setTechnicians(team);
  }, []);
  useEffect(() => {
    (async () => {
      try {
        const s = await api<{ authenticated: boolean; demo: boolean }>('/session');
        setOnline(true);
        if (!s.authenticated && s.demo) await api('/demo-session', 'POST');
        if (s.authenticated || s.demo) { await load(); setSession('ready'); } else setSession('login');
      } catch (e) { setError(errorMessage(e)); setSession('error'); }
    })();
  }, [load]);
  useEffect(() => {
    const timer = window.setInterval(() => {
      api<{ authenticated: boolean }>('/session').then(async s => {
        setOnline(true);
        if (s.authenticated && session === 'ready') await load();
        else if (!s.authenticated && session === 'ready') { setSession('login'); setTickets([]); setTechnicians([]); }
      }).catch(() => setOnline(false));
    }, 30000);
    return () => window.clearInterval(timer);
  }, [session, load]);
  const closeCreate = useCallback(() => setCreate(false), []);
  const closeDetail = useCallback(() => setDetail(null), []);
  useEffect(() => {
    const pop = () => { setPage(pageFromPath()); setMenu(false); setDetail(null); setCreate(false); };
    window.addEventListener('popstate', pop);
    return () => window.removeEventListener('popstate', pop);
  }, []);
  function navigate(p: Page) {
    if (window.location.pathname !== pagePaths[p]) window.history.pushState({}, '', pagePaths[p]);
    setPage(p); setMenu(false); setQuery(''); setTab('all'); setStatus(''); setPriority(''); setPageNo(1);
    window.scrollTo({ top: 0 });
  }
  async function openTicket(id: number) {
    setOpening(true); setError('');
    try { setDetail(await api<TicketDetail>('/tickets/' + id)); } catch (e) { setError(errorMessage(e)); } finally { setOpening(false); }
  }
  function updated(t: TicketDetail) { setDetail(t); setTickets(old => old.map(x => x.id === t.id ? t : x)); }
  function deleted(id: number) { setTickets(old => old.filter(x => x.id !== id)); setDetail(null); }
  async function created() { if (session !== 'ready') return; try { await load(); } catch (e) { setError(errorMessage(e)); } }
  async function login(e: FormEvent) {
    e.preventDefault(); setLoginError('');
    try { await api('/login', 'POST', { password: loginPassword }); await load(); setSession('ready'); setLoginPassword(''); }
    catch (err) { setLoginError(errorMessage(err)); }
  }
  async function logout() {
    try { await api('/logout', 'POST'); setSession('login'); setTickets([]); setTechnicians([]); navigate('overview'); }
    catch (e) { setError(errorMessage(e)); }
  }
  const counts = useMemo(() => ({
    active: tickets.filter(t => statuses.indexOf(t.status) < 3).length,
    review: tickets.filter(t => t.status === 'İnceleniyor').length,
    waiting: tickets.filter(t => t.status === 'Parça Bekliyor').length,
    done: tickets.filter(t => statuses.indexOf(t.status) >= 3).length,
  }), [tickets]);
  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    return tickets.filter(t =>
      (!q || [t.code, t.customer, t.brand, t.model, t.serial].some(x => x.toLocaleLowerCase('tr-TR').includes(q))) &&
      (tab === 'all' || (tab === 'active' ? statuses.indexOf(t.status) < 3 : statuses.indexOf(t.status) >= 3)) &&
      (!status || t.status === status) && (!priority || t.priority === priority));
  }, [tickets, query, tab, status, priority]);
  const pages = Math.max(1, Math.ceil(filtered.length / 8)), current = Math.min(pageNo, pages);
  function quickFilter(s: string) {
    setTab(s === 'active' ? 'active' : s === 'done' ? 'done' : 'all');
    setStatus(s === 'active' || s === 'done' ? '' : s); setPriority(''); setQuery(''); setPageNo(1);
    document.getElementById('record-list')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  if (page === 'portal') return <div className="public-shell">
    <header className="public-header"><button className="brand" onClick={() => navigate('overview')}><BrandMark/><span><strong>Kuzey Teknik</strong><small>TEKNİK SERVİS</small></span></button>
      <button className="public-workspace" onClick={() => navigate('overview')}>Çalışma alanı <ArrowUpRight size={15}/></button></header>
    <main className="public-content"><Portal onCreate={() => setCreate(true)}/></main>
    <footer className="public-footer">Kuzey Teknik · Teknik servis ve cihaz takibi</footer>
    {create && <CreateTicket onClose={closeCreate} onCreated={created} publicMode/>}
  </div>;
  return <div className="app-shell">
    {menu && <button className="mobile-scrim" aria-label="Menüyü kapat" onClick={() => setMenu(false)}/>}
    <aside className={'sidebar ' + (menu ? 'shown' : '')}>
      <button className="brand" onClick={() => navigate('overview')}><BrandMark/><span><strong>Kuzey Teknik</strong><small>TEKNİK SERVİS</small></span></button>
      <button className="mobile-close icon-button" aria-label="Menüyü kapat" onClick={() => setMenu(false)}><X size={20}/></button>
      <div className="nav-label">ÇALIŞMA ALANI</div>
      <nav className="side-nav" aria-label="Çalışma alanı">
        <button className={page === 'overview' ? 'selected' : ''} onClick={() => navigate('overview')}><LayoutDashboard size={19}/>Genel bakış</button>
        <button className={page === 'tickets' ? 'selected' : ''} onClick={() => navigate('tickets')}><ClipboardList size={19}/>Servis kayıtları</button>
        <button className={page === 'technicians' ? 'selected' : ''} onClick={() => navigate('technicians')}><Users size={19}/>Teknisyenler</button>
      </nav>
      <div className="nav-label second-label">MÜŞTERİ İŞLEMLERİ</div>
      <nav className="side-nav" aria-label="Müşteri işlemleri"><button onClick={() => navigate('portal')}><LifeBuoy size={19}/>Müşteri portalı<ArrowUpRight className="nav-end" size={15}/></button></nav>
      <div className="sidebar-bottom">
        {session === 'ready' && <button className="workspace-label team-summary" onClick={() => navigate('technicians')}><span className="workspace-icon"><Wrench size={17}/></span><span><strong>{technicians.filter(t => t.active).length} aktif teknisyen</strong><small>Teknisyen yönetimi</small></span></button>}
        <div className="profile"><span className="avatar">SY</span><span><strong>Servis yöneticisi</strong><small>Yönetici hesabı</small></span>{session === 'ready' && <button aria-label="Oturumu kapat" title="Oturumu kapat" onClick={logout}><LogOut size={17}/></button>}</div>
      </div>
    </aside>
    <div className="main-area">
      <header className="topbar">
        <div className="breadcrumbs"><button className="menu-toggle icon-button" aria-label="Menüyü aç" onClick={() => setMenu(true)}><Menu size={20}/></button><PanelTop size={17}/><span>Çalışma alanı</span><ChevronRight size={14}/><strong>{pageNames[page]}</strong></div>
        <div className={'online ' + (online ? '' : 'offline')}><i/>{online ? 'Sistem çevrimiçi' : 'Bağlantı yok'}</div>
      </header>
      <main className="content">
        {session === 'loading' ? <div className="empty-state">Çalışma alanı yükleniyor…</div> :
          session === 'error' ? <ErrorBox message={error || 'Sunucuya ulaşılamadı.'}/> :
          session === 'login' ? <div className="login-card"><ShieldCheck size={28}/><h1>Yönetici oturumu</h1><p>Servis çalışma alanına erişmek için parolanızı girin.</p><form onSubmit={login}><label>Parola<input type="password" required value={loginPassword} onChange={e => setLoginPassword(e.target.value)}/></label><ErrorBox message={loginError}/><button className="button primary">Oturum aç <ArrowRight size={16}/></button></form><button className="text-button" onClick={() => navigate('portal')}>Müşteri portalına git</button></div> :
          page === 'technicians' ? <TechnicianManager technicians={technicians} onChange={setTechnicians}/> :
          <>
            <div className="page-heading">
              <div><div className="eyebrow">SERVİS OPERASYONLARI</div><h1>{page === 'overview' ? 'Servis masası' : 'Servis kayıtları'}</h1><p>{page === 'overview' ? 'Servis süreçlerinizi ve güncel iş yükünü tek yerden yönetin.' : 'Tüm cihaz kayıtlarını arayın, filtreleyin ve güncelleyin.'}</p></div>
              <button className="button primary new-button" onClick={() => setCreate(true)}><Plus size={19}/> Yeni servis kaydı</button>
            </div>
            {page === 'overview' && <section className="metrics" aria-label="Servis özeti">
              {([
                { label: 'Aktif kayıtlar', value: counts.active, caption: 'Devam eden işler', icon: ClipboardList, tone: 'teal', filter: 'active' },
                { label: 'İncelemede', value: counts.review, caption: 'Teknik inceleme', icon: FileSearch, tone: 'blue', filter: 'İnceleniyor' },
                { label: 'Parça bekleyen', value: counts.waiting, caption: 'Parça temini sürecinde', icon: PackageOpen, tone: 'amber', filter: 'Parça Bekliyor' },
                { label: 'Tamamlanan', value: counts.done, caption: 'Onarıldı veya teslim edildi', icon: CheckCheck, tone: 'green', filter: 'done' },
              ]).map(m => <button className={'metric ' + m.tone} key={m.label} onClick={() => quickFilter(m.filter)}>
                <div className="metric-top"><span>{m.label}</span><span className="metric-icon"><m.icon size={19}/></span></div>
                <strong>{String(m.value).padStart(2, '0')}</strong><small>{m.caption}</small>
              </button>)}
            </section>}
            <ErrorBox message={error}/>
            <section className="records" id="record-list">
              <div className="records-heading"><div><div className="section-kicker">KAYIT YÖNETİMİ</div><h2>Kayıt listesi <span className="count-pill">{tickets.length}</span></h2><p>Servis kayıtlarının güncel durumu ve sorumluları.</p></div></div>
              <div className="record-tools">
                <div className="tabs" role="tablist" aria-label="Kayıt kapsamı">
                  {([['all','Tümü'], ['active','Aktif'], ['done','Tamamlanan']] as const).map(([v, label]) => <button role="tab" aria-selected={tab === v} className={tab === v ? 'active' : ''} key={v} onClick={() => { setTab(v); setPageNo(1); }}>{label}</button>)}
                </div>
                <div className="filters">
                  <div className="search-field"><Search size={17}/><input aria-label="Kayıtlarda ara" placeholder="Cihaz, müşteri veya kod ara…" value={query} onChange={e => { setQuery(e.target.value); setPageNo(1); }}/>{query && <button aria-label="Aramayı temizle" onClick={() => setQuery('')}><X size={14}/></button>}</div>
                  <div className="select-wrap"><SlidersHorizontal size={16}/><select aria-label="Duruma göre filtrele" value={status} onChange={e => { setStatus(e.target.value); setPageNo(1); }}><option value="">Durum</option>{statuses.map(s => <option key={s}>{s}</option>)}</select><ChevronDown size={14}/></div>
                  <div className="select-wrap"><ListFilter size={16}/><select aria-label="Önceliğe göre filtrele" value={priority} onChange={e => { setPriority(e.target.value); setPageNo(1); }}><option value="">Öncelik</option>{priorities.map(s => <option key={s}>{s}</option>)}</select><ChevronDown size={14}/></div>
                </div>
              </div>
              <div className="table-scroll"><table><thead><tr><th>Cihaz / Kayıt kodu</th><th>Müşteri</th><th>Durum</th><th>Öncelik</th><th>Teknisyen</th><th>Oluşturulma</th><th><span className="sr-only">Detay</span></th></tr></thead>
                <tbody>{filtered.slice((current - 1) * 8, current * 8).map(t => <tr key={t.id} onClick={() => !opening && openTicket(t.id)}>
                  <td><div className="device-cell"><span className="device-icon"><DeviceIcon type={t.deviceType}/></span><span><strong>{t.brand} {t.model}</strong><small>{t.code}</small></span></div></td>
                  <td className="customer-cell" data-label="Müşteri">{t.customer}</td><td data-label="Durum"><StatusBadge status={t.status}/></td><td data-label="Öncelik"><PriorityBadge priority={t.priority}/></td>
                  <td data-label="Teknisyen">{t.technician ? <span className="tech-cell"><i>{initials(t.technician)}</i>{t.technician}</span> : <span className="muted">Atanmadı</span>}</td>
                  <td className="date-cell" data-label="Oluşturulma">{date(t.createdAt)}</td><td><button className="row-arrow" aria-label={t.code + ' detayını aç'} onClick={e => { e.stopPropagation(); if (!opening) openTicket(t.id); }}><ChevronRight size={17}/></button></td>
                </tr>)}</tbody></table>
                {!filtered.length && <div className="empty-state"><Search size={23}/><strong>{tickets.length ? 'Kayıt bulunamadı' : 'Henüz servis kaydı yok'}</strong><span>{tickets.length ? 'Aramayı veya filtreleri değiştirin.' : 'Oluşturulan servis kayıtları burada görünecek.'}</span>{tickets.length ? <button className="button secondary" onClick={() => { setQuery(''); setStatus(''); setPriority(''); setTab('all'); }}>Filtreleri temizle</button> : <button className="button secondary" onClick={() => setCreate(true)}><Plus size={16}/> Yeni servis kaydı</button>}</div>}
              </div>
              <div className="table-footer"><span>{filtered.length} kayıttan {filtered.length ? (current - 1) * 8 + 1 : 0} ile {Math.min(current * 8, filtered.length)} arası</span><div><button aria-label="Önceki sayfa" disabled={current <= 1} onClick={() => setPageNo(current - 1)}><ChevronLeft size={16}/></button><span>{current} / {pages}</span><button aria-label="Sonraki sayfa" disabled={current >= pages} onClick={() => setPageNo(current + 1)}><ChevronRight size={16}/></button></div></div>
            </section>
            <div className="content-foot"><span>Kuzey Teknik · Servis Yönetim Sistemi</span><span><ShieldCheck size={14}/> Operasyon çalışma alanı</span></div>
          </>}
      </main>
    </div>
    {create && <CreateTicket onClose={closeCreate} onCreated={created}/>}
    {detail && <TicketDrawer key={detail.id} ticket={detail} technicians={technicians} onClose={closeDetail} onUpdate={updated} onDelete={() => deleted(detail.id)}/>}
  </div>;
}

function TechnicianManager({ technicians, onChange }: { technicians: Technician[]; onChange: (t: Technician[]) => void }) {
  const [name, setName] = useState(''), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  async function add(e: FormEvent) {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const technician = await api<Technician>('/technicians', 'POST', { name });
      onChange([...technicians, technician]); setName('');
    } catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
  }
  async function toggle(t: Technician) {
    setError(''); setBusy(true);
    try {
      const updated = await api<Technician>('/technicians/' + t.id, 'PATCH', { active: !t.active });
      onChange(technicians.map(x => x.id === updated.id ? updated : x));
    } catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
  }
  return <>
    <div className="page-heading"><div><div className="eyebrow">SERVİS OPERASYONLARI</div><h1>Teknisyenler</h1><p>Servis kayıtlarına atanabilecek teknisyenleri yönetin.</p></div></div>
    <section className="records technician-panel">
      <div className="records-heading"><h2>Teknisyen listesi <span className="count-pill">{technicians.length}</span></h2></div>
      <form className="technician-form" onSubmit={add}><label>Teknisyen adı<input required minLength={2} maxLength={100} value={name} onChange={e => setName(e.target.value)} placeholder="Ad ve soyad"/></label><button className="button primary" disabled={busy}><Plus size={16}/> Ekle</button></form>
      <ErrorBox message={error}/>
      {!technicians.length && <div className="empty-state">Henüz teknisyen eklenmedi.</div>}
      {technicians.map(t => <div className="technician-row" key={t.id}><span className="avatar">{initials(t.name)}</span><strong>{t.name}</strong><span className={'status-badge ' + (t.active ? 'fixed' : 'delivered')}><i/>{t.active ? 'Aktif' : 'Pasif'}</span><button className="button secondary" disabled={busy} onClick={() => toggle(t)}>{t.active ? 'Pasife al' : 'Aktifleştir'}</button></div>)}
    </section>
  </>;
}

function Portal({ onCreate }: { onCreate: () => void }) {
  const [code, setCode] = useState(''), [result, setResult] = useState<Tracked | null>(null), [error, setError] = useState(''), [busy, setBusy] = useState(false);
  async function track(e: FormEvent) {
    e.preventDefault(); setError(''); setResult(null); setBusy(true);
    try { setResult(await api<Tracked>('/track', 'POST', { code })); } catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
  }
  return <div className="portal">
    <div className="page-heading"><div><div className="eyebrow">MÜŞTERİ HİZMETLERİ</div><h1>Müşteri portalı</h1><p>Servis kaydınızı oluşturun veya cihazınızın durumunu takip edin.</p></div></div>
    <div className="portal-grid"><section className="portal-card"><span className="portal-icon"><MonitorCheck size={24}/></span><h2>Servis kaydı sorgula</h2><p>Size verilen takip kodunu girerek güncel aşamayı ve servis notlarını görüntüleyin.</p>
      <form onSubmit={track}><label>Takip kodu<input required value={code} onChange={e => setCode(e.target.value.toUpperCase())} placeholder="KT-XXXX-XXXX-XXXX-XXXX"/></label><button className="button primary" disabled={busy}><Search size={16}/> Sorgula</button></form><ErrorBox message={error}/>
    </section><section className="portal-card"><span className="portal-icon"><ArrowDownLeft size={24}/></span><h2>Yeni servis talebi</h2><p>Cihaz bilgilerini ve arıza belirtilerini paylaşarak yeni bir servis kaydı açın.</p><button className="button secondary" onClick={onCreate}><Plus size={17}/> Talep oluştur</button></section></div>
    {result && <section className="portal-card tracking-result"><div className="device-summary"><span className="device-icon large"><DeviceIcon type={result.deviceType}/></span><div><strong>{result.brand} {result.model}</strong><small>{result.code}</small></div><StatusBadge status={result.status}/></div>
      <div className="steps">{statuses.map((s, i) => <div key={s} className={i <= statuses.indexOf(result.status) ? 'reached' : ''}><i>{i < statuses.indexOf(result.status) ? <CircleCheck size={16}/> : i + 1}</i><span>{s}</span></div>)}</div>
      <div className="detail-section"><h3>Tahmini maliyet</h3><p>Parça {money(result.partsCost)} · İşçilik {money(result.laborCost)}</p><strong>Toplam {money(result.partsCost + result.laborCost)}</strong></div>
      <div className="detail-section"><h3>Servis notları</h3>{result.notes.length ? result.notes.map(n => <div className="note-item" key={n.id}><strong>{n.author}</strong><p>{n.body}</p><small>{dateTime(n.createdAt)}</small></div>) : <p>Henüz paylaşılan bir not yok.</p>}</div>
    </section>}
  </div>;
}

createRoot(document.getElementById('root')!).render(<App/>);
