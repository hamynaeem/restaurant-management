import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Employee } from '../models/employee.model';
import { INITIAL_EMPLOYEES } from './mock-data';

const EMPLOYEES_KEY = 'rms_employees';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private employeesSubject = new BehaviorSubject<Employee[]>(this.loadEmployees());
  employees$ = this.employeesSubject.asObservable();

  constructor() {}

  private loadEmployees(): Employee[] {
    try {
      const saved = localStorage.getItem(EMPLOYEES_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [...INITIAL_EMPLOYEES];
  }

  private persistEmployees(): void {
    localStorage.setItem(EMPLOYEES_KEY, JSON.stringify(this.employeesSubject.value));
  }

  getEmployees(): Employee[] {
    return this.employeesSubject.value;
  }

  getEmployeeById(id: string): Employee | undefined {
    return this.employeesSubject.value.find(e => e.id === id);
  }

  addEmployee(emp: Omit<Employee, 'id'>): Employee {
    const id = 'emp-' + Date.now();
    const newEmp: Employee = { ...emp, id };
    const updated = [...this.employeesSubject.value, newEmp];
    this.employeesSubject.next(updated);
    this.persistEmployees();
    return newEmp;
  }

  updateEmployee(id: string, updates: Partial<Employee>): void {
    const updated = this.employeesSubject.value.map(e => e.id === id ? { ...e, ...updates } : e);
    this.employeesSubject.next(updated);
    this.persistEmployees();
  }

  updateAttendance(id: string, status: 'Present' | 'On Break' | 'Absent' | 'Off Duty'): void {
    this.updateEmployee(id, { attendanceStatus: status });
  }

  deleteEmployee(id: string): void {
    const updated = this.employeesSubject.value.filter(e => e.id !== id);
    this.employeesSubject.next(updated);
    this.persistEmployees();
  }

  resetEmployees(): void {
    this.employeesSubject.next([...INITIAL_EMPLOYEES]);
    this.persistEmployees();
  }
}
