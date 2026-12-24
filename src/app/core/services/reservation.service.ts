import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Reservation, ReservationStatus } from '../models/reservation.model';
import { INITIAL_RESERVATIONS } from './mock-data';
import { TableService } from './table.service';

const RESERVATIONS_KEY = 'rms_reservations';

@Injectable({
  providedIn: 'root'
})
export class ReservationService {
  private tableService = inject(TableService);

  private reservationsSubject = new BehaviorSubject<Reservation[]>(this.loadReservations());
  reservations$ = this.reservationsSubject.asObservable();

  constructor() {}

  private loadReservations(): Reservation[] {
    try {
      const saved = localStorage.getItem(RESERVATIONS_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [...INITIAL_RESERVATIONS];
  }

  private persistReservations(): void {
    localStorage.setItem(RESERVATIONS_KEY, JSON.stringify(this.reservationsSubject.value));
  }

  getReservations(): Reservation[] {
    return this.reservationsSubject.value;
  }

  getReservationById(id: string): Reservation | undefined {
    return this.reservationsSubject.value.find(r => r.id === id);
  }

  addReservation(res: Omit<Reservation, 'id' | 'reservationNumber' | 'createdAt'>): Reservation {
    const id = 'res-' + Date.now();
    const resNumber = 'RES-' + (500 + this.reservationsSubject.value.length + 1);
    const newReservation: Reservation = {
      ...res,
      id,
      reservationNumber: resNumber,
      createdAt: new Date().toISOString().split('T')[0]
    };

    const updated = [newReservation, ...this.reservationsSubject.value];
    this.reservationsSubject.next(updated);
    this.persistReservations();

    // Mark table reserved if reservation is for today
    const today = new Date().toISOString().split('T')[0];
    if (res.date === today && res.status === 'Confirmed') {
      this.tableService.updateTableStatus(res.tableId, 'Reserved');
    }

    return newReservation;
  }

  updateReservation(id: string, updates: Partial<Reservation>): void {
    const updated = this.reservationsSubject.value.map(r => {
      if (r.id === id) {
        const merged = { ...r, ...updates };
        if (updates.status === 'Seated') {
          this.tableService.updateTableStatus(merged.tableId, 'Occupied');
        } else if (updates.status === 'Completed' || updates.status === 'Cancelled') {
          this.tableService.updateTableStatus(merged.tableId, 'Available');
        }
        return merged;
      }
      return r;
    });

    this.reservationsSubject.next(updated);
    this.persistReservations();
  }

  deleteReservation(id: string): void {
    const res = this.getReservationById(id);
    if (res) {
      this.tableService.updateTableStatus(res.tableId, 'Available');
    }
    const updated = this.reservationsSubject.value.filter(r => r.id !== id);
    this.reservationsSubject.next(updated);
    this.persistReservations();
  }

  resetReservations(): void {
    this.reservationsSubject.next([...INITIAL_RESERVATIONS]);
    this.persistReservations();
  }
}
