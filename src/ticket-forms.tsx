import { useState, type FormEvent } from 'react';
import { Check, ArrowRight, Save, MessageSquare, LockKeyhole, Copy, ClipboardCheck, Trash2 } from 'lucide-react';
import { deviceTypes, priorities, statuses, type Technician, type TicketDetail, type Status, type Priority } from '../shared/domain';
import { api, errorMessage, money, dateTime } from './api';
import { Modal, ErrorBox, StatusBadge, DeviceIcon } from './components';

export function CreateTicket({ onClose, onCreated, publicMode = false }: { onClose: () => void; onCreated: (code: string) => void; publicMode?: boolean }) {
  const [form, setForm] = useState({ customer: '', contact: '', deviceType: 'Dizüstü Bilgisayar', brand: '', model: '', serial: '', description: '', priority: 'Orta' });
  const [error, setError] = useState(''), [busy, setBusy] = useState(false), [code, setCode] = useState('');
  const field = (key: keyof typeof form, value: string) => setForm(f => ({ ...f, [key]: value }));
  async function submit(e: FormEvent) {
    e.preventDefault(); setError(''); setBusy(true);
    try { const result = await api<{ code: string }>('/tickets', 'POST', form); setCode(result.code); onCreated(result.code); }
    catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
  }
  return <Modal title={code ? 'Kayıt oluşturuldu' : 'Yeni servis kaydı'} subtitle={code ? 'Takip kodunuzu saklayın.' : 'Cihaz ve müşteri bilgilerini girerek süreci başlatın.'} onClose={onClose}>
    {code ? <div className="dialog-body success-content"><span className="success-icon"><Check size={24}/></span><p>Servis kaydınız alındı. Güncel durumu bu kodla sorgulayabilirsiniz.</p><div className="code-box">{code}<button className="icon-button" aria-label="Kodu kopyala" onClick={() => navigator.clipboard?.writeText(code)}><Copy size={17}/></button></div><div className="warning-box"><strong>⚠️ Kodu saklamayı unutmayın!</strong><small>Bu kodu daha sonra servisi sorgulamak için kullanmanız gerekecektir. Kodu SMS, e-posta veya not uygulamasında kaydedin.</small></div><button className="button primary" onClick={onClose}>Tamam</button></div> :
    <form onSubmit={submit}><div className="dialog-body form-grid">
      <label>Müşteri adı<input required minLength={2} maxLength={100} value={form.customer} onChange={e => field('customer', e.target.value)} placeholder="Ad ve soyad"/></label>
      <label>İletişim bilgisi<input required minLength={5} maxLength={120} value={form.contact} onChange={e => field('contact', e.target.value)} placeholder="Telefon veya e-posta"/></label>
      <label className="full">Cihaz türü<select aria-label="Cihaz türü" value={form.deviceType} onChange={e => field('deviceType', e.target.value)}>{deviceTypes.map(x => <option key={x}>{x}</option>)}</select></label>
      <label>Marka<input required minLength={2} maxLength={60} value={form.brand} onChange={e => field('brand', e.target.value)} placeholder="Örn. Lenovo"/></label>
      <label>Model<input required minLength={2} maxLength={100} value={form.model} onChange={e => field('model', e.target.value)} placeholder="Örn. ThinkPad T14"/></label>
      <label className={publicMode ? 'full' : ''}>Seri numarası<input required minLength={2} maxLength={100} value={form.serial} onChange={e => field('serial', e.target.value)} placeholder="Cihaz etiketindeki seri no"/></label>
      {!publicMode && <label>Öncelik<select aria-label="Öncelik" value={form.priority} onChange={e => field('priority', e.target.value)}>{priorities.map(x => <option key={x}>{x}</option>)}</select></label>}
      <label className="full">Arıza açıklaması<textarea required minLength={10} maxLength={2000} rows={3} value={form.description} onChange={e => field('description', e.target.value)} placeholder="Arızayı ve gözlenen belirtileri açıklayın."/></label>
      <div className="full"><ErrorBox message={error}/></div>
    </div><div className="dialog-footer"><button type="button" className="button secondary" onClick={onClose}>Vazgeç</button><button className="button primary" disabled={busy}>{busy ? 'Kaydediliyor…' : 'Kaydı oluştur'} <ArrowRight size={16}/></button></div></form>}
  </Modal>;
}

export function TicketDrawer({ ticket, technicians, onClose, onUpdate, onDelete }: { ticket: TicketDetail; technicians: Technician[]; onClose: () => void; onUpdate: (t: TicketDetail) => void; onDelete: () => void }) {
  const [form, setForm] = useState({ status: ticket.status, priority: ticket.priority, technician: ticket.technician, partsCost: String(ticket.partsCost), laborCost: String(ticket.laborCost) });
  const [note, setNote] = useState(''), [visibility, setVisibility] = useState<'public' | 'internal'>('public');
  const [error, setError] = useState(''), [busy, setBusy] = useState(false), [saved, setSaved] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false), [deleting, setDeleting] = useState(false);
  async function save(e: FormEvent) {
    e.preventDefault(); setError(''); setBusy(true); setSaved(false);
    try { const updated = await api<TicketDetail>('/tickets/' + ticket.id, 'PATCH', { ...form, partsCost: Number(form.partsCost), laborCost: Number(form.laborCost) }); onUpdate(updated); setSaved(true); }
    catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
  }
  async function addNote(e: FormEvent) {
    e.preventDefault(); setError(''); setBusy(true);
    try { const updated = await api<TicketDetail>('/tickets/' + ticket.id + '/notes', 'POST', { body: note, visibility }); onUpdate(updated); setNote(''); }
    catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
  }
  async function deleteTicket() {
    setError(''); setDeleting(true);
    try { await api('/tickets/' + ticket.id, 'DELETE'); onDelete(); onClose(); }
    catch (err) { setError(errorMessage(err)); } finally { setDeleting(false); setDeleteConfirm(false); }
  }
  const index = statuses.indexOf(ticket.status);
  return <Modal drawer title={ticket.brand + ' ' + ticket.model} subtitle={ticket.code} onClose={onClose}>
    <div className="drawer-content">
      <div className="device-summary"><span className="device-icon large"><DeviceIcon type={ticket.deviceType} size={24}/></span><div><strong>{ticket.customer}</strong><small>{ticket.deviceType} · {ticket.serial}</small></div><StatusBadge status={ticket.status}/></div>
      <div className="detail-section"><h3>Arıza açıklaması</h3><p>{ticket.description}</p><small className="muted">İletişim · {ticket.contact}</small></div>
      <div className="detail-section"><h3>Servis bilgileri</h3>
        <form className="form-grid" onSubmit={save}>
          <label>Durum<select aria-label="Durum" value={form.status} onChange={e => { setSaved(false); setForm({ ...form, status: e.target.value as Status }); }}>{statuses.map(x => <option key={x} value={x}>{x}</option>)}</select></label>
          <label>Öncelik<select aria-label="Öncelik" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value as Priority })}>{priorities.map(x => <option key={x}>{x}</option>)}</select></label>
          <label className="full">Teknisyen<select aria-label="Teknisyen" value={form.technician || ''} onChange={e => setForm({ ...form, technician: e.target.value || null })}><option value="">Atanmadı</option>{technicians.filter(t => t.active || t.name === ticket.technician).map(t => <option key={t.id} value={t.name}>{t.name}{t.active ? '' : ' (Pasif)'}</option>)}</select></label>
          <label>Parça maliyeti (₺)<input type="number" min="0" max="10000000" step="0.01" required value={form.partsCost} onChange={e => setForm({ ...form, partsCost: e.target.value })}/></label>
          <label>İşçilik (₺)<input type="number" min="0" max="10000000" step="0.01" required value={form.laborCost} onChange={e => setForm({ ...form, laborCost: e.target.value })}/></label>
          <div className="full inline-actions"><strong>Toplam {money(Number(form.partsCost) + Number(form.laborCost))}</strong><button className="button primary" disabled={busy}><Save size={15}/> Kaydet</button></div>
          {saved && <span className="saved full"><Check size={15}/> Değişiklikler kaydedildi.</span>}
        </form>
      </div>
      <div className="detail-section"><h3>Teknisyen notları</h3>
        <form onSubmit={addNote} className="note-form"><textarea required minLength={3} maxLength={2000} rows={3} placeholder="Teknik bulguları veya yapılan işlemi yazın…" value={note} onChange={e => setNote(e.target.value)}/>
          <div className="inline-actions"><select aria-label="Not görünürlüğü" value={visibility} onChange={e => setVisibility(e.target.value as 'public' | 'internal')}><option value="public">Müşteriye görünür</option><option value="internal">İç not</option></select><button className="button secondary" disabled={busy}>Not ekle</button></div>
        </form>
        {ticket.notes.map(n => <div className="note-item" key={n.id}><div>{n.visibility === 'public' ? <MessageSquare size={15}/> : <LockKeyhole size={15}/>} <strong>{n.author}</strong><span>{n.visibility === 'public' ? 'Müşteriye görünür' : 'İç not'}</span></div><p>{n.body}</p><small>{dateTime(n.createdAt)}</small></div>)}
      </div>
      <ErrorBox message={error}/>
      <div className="detail-section"><h3>İşlem geçmişi</h3>{ticket.events.map(e => <div className="event-item" key={e.id}><ClipboardCheck size={15}/><span>{e.message}<small>{dateTime(e.createdAt)}</small></span></div>)}</div>
      <div className="detail-section danger"><button className="button danger" onClick={() => setDeleteConfirm(true)}><Trash2 size={15}/> Kaydı sil</button></div>
    </div>
    {deleteConfirm && <Modal title="Kaydı sil" subtitle={`${ticket.brand} ${ticket.model} (${ticket.code})`} onClose={() => setDeleteConfirm(false)}>
      <div className="dialog-body"><p><strong>Bu kayıt kalıcı olarak silinecektir.</strong> Tüm notlar ve işlem geçmişi de kaldırılacak. Bu işlem geri alınamaz.</p><ErrorBox message={error}/></div>
      <div className="dialog-footer"><button type="button" className="button secondary" onClick={() => setDeleteConfirm(false)} disabled={deleting}>Vazgeç</button><button className="button danger" disabled={deleting} onClick={deleteTicket}>{deleting ? 'Siliniyor…' : 'Kaydı sil'}</button></div>
    </Modal>}
  </Modal>;
}
