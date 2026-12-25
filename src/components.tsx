import { useEffect, useRef, type ReactNode } from 'react';
import { X, Laptop, Monitor, Smartphone, Tablet, HardDrive, CircleAlert } from 'lucide-react';
import type { Status, Priority } from '../shared/domain';

export function BrandMark() {
  return <img src="/favicon.svg" width="39" height="39" alt="" aria-hidden="true"/>;
}
export function DeviceIcon({ type, size = 19 }: { type: string; size?: number }) {
  const Icon = type === 'Dizüstü Bilgisayar' ? Laptop : type === 'Telefon' ? Smartphone : type === 'Tablet' ? Tablet : type === 'Monitör' ? Monitor : HardDrive;
  return <Icon size={size} strokeWidth={1.7} />;
}
export function StatusBadge({ status }: { status: Status }) {
  const cls: Record<Status, string> = { 'Açık': 'open', 'İnceleniyor': 'review', 'Parça Bekliyor': 'waiting', 'Onarıldı': 'fixed', 'Teslim Edildi': 'delivered' };
  return <span className={'status-badge ' + cls[status]}><i />{status}</span>;
}
export function PriorityBadge({ priority }: { priority: Priority }) {
  return <span className={'priority-badge ' + ({ 'Düşük': 'low', 'Orta': 'medium', 'Kritik': 'critical' }[priority])}><span className="priority-bars"><i/><i/><i/></span>{priority}</span>;
}
export function Modal({ title, subtitle, children, onClose, drawer = false }: { title: string; subtitle?: string; children: ReactNode; onClose: () => void; drawer?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const el = ref.current;
    el?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && el) {
        const items = [...el.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]')];
        if (!items.length) { e.preventDefault(); return; }
        if (e.shiftKey && (document.activeElement === items[0] || document.activeElement === el)) { e.preventDefault(); items.at(-1)?.focus(); }
        else if (!e.shiftKey && document.activeElement === items.at(-1)) { e.preventDefault(); items[0].focus(); }
      }
    };
    document.addEventListener('keydown', key);
    const old = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', key); document.body.style.overflow = old; previous?.focus(); };
  }, [onClose]);
  return <div className={'overlay ' + (drawer ? 'drawer-overlay' : '')} onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className={drawer ? 'drawer' : 'modal'}>
      <div className="dialog-head"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div><button className="icon-button" onClick={onClose} aria-label="Kapat"><X size={19}/></button></div>
      {children}
    </div>
  </div>;
}
export function ErrorBox({ message }: { message: string }) {
  return message ? <div className="error-box" role="alert"><CircleAlert size={17}/>{message}</div> : null;
}
