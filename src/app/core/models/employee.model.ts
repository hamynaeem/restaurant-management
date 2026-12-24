import { UserRole } from './user.model';

export type ShiftType = 'Morning (08:00 - 16:00)' | 'Evening (16:00 - 00:00)' | 'Night (00:00 - 08:00)' | 'Full Day';

export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  shift: ShiftType;
  salary: number;
  hireDate: string;
  status: 'Active' | 'On Leave' | 'Terminated';
  attendanceStatus: 'Present' | 'On Break' | 'Absent' | 'Off Duty';
  avatar: string;
}
