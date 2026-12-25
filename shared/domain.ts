export const statuses = ['Açık', 'İnceleniyor', 'Parça Bekliyor', 'Onarıldı', 'Teslim Edildi'] as const;
export const priorities = ['Düşük', 'Orta', 'Kritik'] as const;
export const deviceTypes = ['Dizüstü Bilgisayar', 'Masaüstü Bilgisayar', 'Telefon', 'Tablet', 'Monitör', 'Diğer'] as const;
export type Status = typeof statuses[number];
export type Priority = typeof priorities[number];
export type DeviceType = typeof deviceTypes[number];
export interface Ticket {
  id: number; code: string; customer: string; contact: string; deviceType: DeviceType;
  brand: string; model: string; serial: string; description: string; status: Status;
  priority: Priority; technician: string | null; partsCost: number; laborCost: number;
  createdAt: string; updatedAt: string;
}
export interface Note { id: number; ticketId: number; author: string; body: string; visibility: 'public' | 'internal'; createdAt: string }
export interface EventEntry { id: number; ticketId: number; actor: string; message: string; createdAt: string }
export interface TicketDetail extends Ticket { notes: Note[]; events: EventEntry[] }
export interface Technician { id: number; name: string; active: number }
export function canTransition(from: Status, to: Status): boolean {
  return from === to || statuses.indexOf(to) === statuses.indexOf(from) + 1;
}
