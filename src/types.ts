/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// User and Auth Roles
export enum UserRole {
  SUPER_ADMIN = "SUPER_ADMIN",
  ADMIN = "ADMIN",
  ACCOUNTANT = "ACCOUNTANT",
  TEACHER = "TEACHER",
  TA = "TA",
  VIEWER = "VIEWER"
}

export interface User {
  id: string;
  username: string;
  fullName: string;
  role: UserRole;
  isActive: boolean;
  assignedClassIds?: string[]; // for Teachers and TAs
  createdAt: string;
  updatedAt: string;
}

// Branch
export interface Branch {
  id: string;
  name: string;
  address: string;
}

// Class Model
export enum ClassStatus {
  ACTIVE = "ACTIVE",   // Đang học
  PAUSED = "PAUSED",   // Tạm dừng
  ENDED = "ENDED"      // Đã kết thúc
}

export interface Class {
  id: string;
  classCode: string;
  className: string;
  branch: string;
  room: string;
  teacherId: string; // Foreing key to User
  taIds: string[];   // Foreign keys to User
  schedule: string;  // e.g. "T2, T4 (18:00 - 19:30)"
  defaultFee: number; // e.g. 1600000 vnđ
  sessionsPerMonth: number; // default is 8
  status: ClassStatus;
  createdAt: string;
  updatedAt: string;
}

// Student Fee Types
export enum FeeType {
  STANDARD = "STANDARD",
  FREE = "FREE",
  HALF_PRICE = "HALF_PRICE",
  DISCOUNT = "DISCOUNT"
}

export enum StudentStatus {
  ACTIVE = "ACTIVE",  // Đang học
  PAUSED = "PAUSED",  // Tạm nghỉ
  INACTIVE = "INACTIVE" // Đã nghỉ
}

// Student Model
export interface Student {
  id: string;
  studentCode: string;
  fullName: string;
  nickname?: string;
  gender: "MALE" | "FEMALE" | "OTHER";
  dateOfBirth: string;
  classId: string;    // Foreign key to Class
  parentName: string;
  parentPhone: string;
  parentEmail?: string;
  feeType: FeeType;
  customFee?: number;      // specific fee if not class default
  discountPercent?: number; // custom discount percent
  status: StudentStatus;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

// Attendance Session Model (Buổi học)
export enum SessionStatus {
  UNCONFIRMED = "UNCONFIRMED", // Chưa xác nhận
  CONFIRMED = "CONFIRMED",     // Đã có dạy
  CLOSED = "CLOSED"            // Đã khóa
}

export interface AttendanceSession {
  id: string;
  classId: string;
  sessionDate: string; // YYYY-MM-DD
  startTime: string;   // HH:MM
  endTime: string;     // HH:MM
  teacherId: string;
  taId?: string;
  teachingConfirmed: boolean;
  countedForFee: boolean;
  sessionNumberInMonth: number; // 1 to 8 (or more)
  status: SessionStatus;
  note?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// Attendance Record Model
export enum AttendanceStatus {
  PRESENT = "PRESENT", // Có mặt
  ABSENT = "ABSENT",   // Vắng mặt (Vẫn tính buổi học phí)
  LATE = "LATE",       // Đi muộn
  EXCUSED = "EXCUSED"   // Nghỉ có phép
}

export interface AttendanceRecord {
  id: string;
  sessionId: string;
  studentId: string;
  status: AttendanceStatus;
  lateMinutes?: number;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

// Tuition Invoice Model
export enum InvoiceStatus {
  UNPAID = "UNPAID",     // Chưa đóng
  PARTIAL = "PARTIAL",   // Đóng một phần
  PAID = "PAID",         // Đã đóng đủ
  OVERPAID = "OVERPAID", // Đóng dư
  EXEMPT = "EXEMPT"      // Miễn phí
}

export interface TuitionInvoice {
  id: string;
  studentId: string;
  classId: string;
  month: string;      // MM/YYYY or YYYY-MM
  year: number;
  expectedFee: number;
  paidAmount: number;
  debtAmount: number;
  discountAmount: number;
  status: InvoiceStatus;
  dueDate: string;     // YYYY-MM-DD
  note?: string;
  createdAt: string;
  updatedAt: string;
}

// Payment Model
export interface Payment {
  id: string;
  tuitionInvoiceId: string;
  studentId: string;
  amount: number;
  method: "CASH" | "TRANSFER" | "OTHER";
  paymentDate: string; // YYYY-MM-DD HH:mm:ss
  status: "PENDING" | "CONFIRMED" | "REJECTED";
  transactionCode?: string;
  note?: string;
  createdBy: string;
  createdAt: string;
}

// Debt Log
export interface DebtLog {
  id: string;
  studentId: string;
  invoiceId: string;
  debtBefore: number;
  debtAfter: number;
  action: "INVOICE_GENERATED" | "PAYMENT_RECEIVED" | "WRITE_OFF";
  note?: string;
  createdAt: string;
}

// Message Template
export interface MessageTemplate {
  id: string;
  name: string;
  subject: string;
  body: string; // contains placeholders like {{studentName}}, {{dueDate}}, etc.
  type: "TUITION_ALERT" | "EIGHT_SESSIONS" | "CONFIRM_PAYMENT" | "DEBT_NOTICE" | "SCHEDULE_INFO";
}

// Message Queue Item
export interface MessageQueueItem {
  id: string;
  studentId: string;
  templateId?: string;
  title: string;
  content: string;
  status: "DRAFT" | "READY" | "SENT" | "FAILED" | "COPIED";
  sentAt?: string;
  error?: string;
  createdAt: string;
}

// Notification Model
export interface AppNotification {
  id: string;
  title: string;
  content: string;
  type: "INFO" | "WARNING" | "CRITICAL" | "SUCCESS";
  isRead: boolean;
  classId?: string;
  studentId?: string;
  createdAt: string;
}

// Google Sheets Settings
export interface GoogleSheetsSettings {
  spreadsheetId: string;
  clientEmail: string; // service account email
  privateKey: string;  // service account private key
  studentTabName: string;
  classTabName: string;
  tuitionTabName: string;
  autoSyncEnabled: boolean;
  lastSyncAt?: string;
  status: "CONNECTED" | "DISCONNECTED" | "NOT_CONFIGURED" | "SIMULATED";
}

// Sync Log
export interface SyncLog {
  id: string;
  type: "IMPORT_STUDENTS" | "IMPORT_CLASSES" | "EXPORT_TUITION" | "EXPORT_ATTENDANCE" | "TWO_WAY_SYNC";
  triggeredBy: string;
  status: "SUCCESS" | "FAILED";
  recordsProcessed: number;
  errorsCount: number;
  details: string; // details or list of errors
  createdAt: string;
}

// Audit Log
export interface AuditLog {
  id: string;
  userId: string;
  username: string;
  userRole: UserRole;
  action: string;      // e.g. "Sửa học sinh", "Thanh toán học phí", "Xóa lớp"
  tableName: string;   // e.g. "students", "classes", "payments", "attendance"
  recordId: string;
  dataBefore?: string; // stringified JSON
  dataAfter?: string;  // stringified JSON
  ipAddress?: string;
  createdAt: string;
}

// System Settings
export interface SystemSettings {
  centerName: string;
  hotline: string;
  email: string;
  address: string;
  defaultSessionsPerMonth: number; // usually 8
  paymentDueDateDay: number; // e.g. 5th of next month
  transferInstructions: string; // e.g. "Chuyển khoản theo cú pháp: [Tên Học Sinh] - [Mã Lớp]"
  defaultFee: number;
  themeColor?: "orange" | "blue" | "emerald" | "violet" | "indigo";
}

// Unified Store Type (For server database serialization)
export interface DatabaseSchema {
  users: User[];
  classes: Class[];
  students: Student[];
  attendanceSessions: AttendanceSession[];
  attendanceRecords: AttendanceRecord[];
  tuitionInvoices: TuitionInvoice[];
  payments: Payment[];
  debtLogs: DebtLog[];
  messageTemplates: MessageTemplate[];
  messageQueue: MessageQueueItem[];
  notifications: AppNotification[];
  googleSheetsSettings: GoogleSheetsSettings;
  syncLogs: SyncLog[];
  auditLogs: AuditLog[];
  systemSettings: SystemSettings;
}
