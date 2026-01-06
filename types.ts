
export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  venue: string;
  registrationDeadline: string;
  capacity: number;
  createdAt: number;
}

export enum AttendanceStatus {
  PENDING = 'PENDING',
  PRESENT = 'PRESENT'
}

export interface Registration {
  id: string;
  eventId: string;
  name: string;
  email: string;
  phone: string;
  organization?: string;
  qrCodeData: string; // contains eventId:registrationId
  registrationId: string; // ✅ add this
  attendanceStatus: AttendanceStatus;
  registeredAt: number;
  attendedAt?: number;
}

export interface Admin {
  id: string;
  email: string;
  isAuthenticated: boolean;
}

export interface DashboardStats {
  totalEvents: number;
  totalRegistrations: number;
  totalAttendance: number;
  attendanceRate: number;
}
