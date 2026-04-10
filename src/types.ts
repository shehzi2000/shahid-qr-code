export interface Member {
  id?: string;
  name: string;
  memberId: string;
  phone?: string;
  email?: string;
  qrCodeId: string;
  ownerId: string;
  createdAt: number;
}

export interface AttendanceRecord {
  id?: string;
  memberId: string;
  memberName: string;
  date: string; // YYYY-MM-DD
  timeIn: number;
  timeOut?: number;
  ownerId: string;
}
