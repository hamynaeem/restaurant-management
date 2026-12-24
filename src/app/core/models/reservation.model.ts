export type ReservationStatus = 'Confirmed' | 'Pending' | 'Seated' | 'Completed' | 'Cancelled';

export interface Reservation {
  id: string;
  reservationNumber: string; // e.g. "RES-501"
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  tableId: string;
  tableNumber: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm (e.g. 19:30)
  guestCount: number;
  status: ReservationStatus;
  specialRequests?: string;
  createdAt: string;
}
