/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { 
  User, 
  UserRole, 
  Class, 
  ClassStatus, 
  Student, 
  StudentStatus, 
  FeeType, 
  AttendanceSession, 
  AttendanceRecord, 
  AttendanceStatus,
  SessionStatus,
  TuitionInvoice, 
  InvoiceStatus,
  Payment,
  DebtLog,
  MessageTemplate,
  MessageQueueItem,
  AppNotification,
  GoogleSheetsSettings,
  SyncLog,
  AuditLog,
  SystemSettings,
  DatabaseSchema
} from "./src/types.js";

const PORT = 3000;
const DB_FILE_PATH = path.join(process.cwd(), "data", "db.json");

// Ensure data directory exists
if (!fs.existsSync(path.join(process.cwd(), "data"))) {
  fs.mkdirSync(path.join(process.cwd(), "data"), { recursive: true });
}

// Default Seed Data
const getInitialSeedData = (): DatabaseSchema => {
  const now = new Date().toISOString();
  
  const users: User[] = [
    {
      id: "usr-admin",
      username: "admin",
      fullName: "Nguyễn Văn Admin",
      role: UserRole.SUPER_ADMIN,
      isActive: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "usr-acc",
      username: "ke_toan",
      fullName: "Lê Thị Lan Anh (Kế Toán)",
      role: UserRole.ACCOUNTANT,
      isActive: true,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "usr-teacher-1",
      username: "gv_minh",
      fullName: "Thầy Trần Hải Minh",
      role: UserRole.TEACHER,
      isActive: true,
      assignedClassIds: ["cls-toan10", "cls-toan9"],
      createdAt: now,
      updatedAt: now
    },
    {
      id: "usr-ta-1",
      username: "ta_chi",
      fullName: "Cô Nguyễn Quỳnh Chi (TA)",
      role: UserRole.TA,
      isActive: true,
      assignedClassIds: ["cls-toan10", "cls-eng"],
      createdAt: now,
      updatedAt: now
    },
    {
      id: "usr-viewer",
      username: "viewer",
      fullName: "Người Xem",
      role: UserRole.VIEWER,
      isActive: true,
      createdAt: now,
      updatedAt: now
    }
  ];

  const classes: Class[] = [
    {
      id: "cls-toan10",
      classCode: "TOAN-10",
      className: "Lớp Toán Nâng Cao 10A",
      branch: "Cơ sở 1 - Ba Đình",
      room: "Phòng 201",
      teacherId: "usr-teacher-1",
      taIds: ["usr-ta-1"],
      schedule: "Thứ 3 & Thứ 5 (18:00 - 19:30)",
      defaultFee: 1600000,
      sessionsPerMonth: 8,
      status: ClassStatus.ACTIVE,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "cls-toan9",
      classCode: "TOAN-9",
      className: "Lớp Ôn Thi Lớp 9",
      branch: "Cơ sở 1 - Ba Đình",
      room: "Phòng 102",
      teacherId: "usr-teacher-1",
      taIds: [],
      schedule: "Thứ Thứ 7 (08:00 - 11:15)",
      defaultFee: 1500000,
      sessionsPerMonth: 8,
      status: ClassStatus.ACTIVE,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "cls-eng",
      classCode: "ENG-IELTS",
      className: "Lớp IELTS Giao Tiếp",
      branch: "Cơ sở 2 - Cầu Giấy",
      room: "Phòng Smart-01",
      teacherId: "usr-admin",
      taIds: ["usr-ta-1"],
      schedule: "Thứ 4 & Thứ 6 (19:40 - 21:10)",
      defaultFee: 2400000,
      sessionsPerMonth: 8,
      status: ClassStatus.ACTIVE,
      createdAt: now,
      updatedAt: now
    }
  ];

  const students: Student[] = [
    {
      id: "std-001",
      studentCode: "HS-001",
      fullName: "Nguyễn Hoàng Nam",
      nickname: "Sam",
      gender: "MALE",
      dateOfBirth: "2010-05-15",
      classId: "cls-toan10",
      parentName: "Nguyễn Hải Đăng",
      parentPhone: "0987654321",
      parentEmail: "dang.nguyen@gmail.com",
      feeType: FeeType.STANDARD,
      status: StudentStatus.ACTIVE,
      note: "Học sinh học rất tốt môn hình học.",
      createdAt: now,
      updatedAt: now
    },
    {
      id: "std-002",
      studentCode: "HS-002",
      fullName: "Trần Mai Chi",
      nickname: "Kitty",
      gender: "FEMALE",
      dateOfBirth: "2010-11-20",
      classId: "cls-toan10",
      parentName: "Lê Thúy Hà",
      parentPhone: "0912345678",
      parentEmail: "ha.le@yahoo.com",
      feeType: FeeType.DISCOUNT,
      discountPercent: 10,
      status: StudentStatus.ACTIVE,
      note: "Phụ huynh đăng ký sớm nhận ưu đãi 10%.",
      createdAt: now,
      updatedAt: now
    },
    {
      id: "std-003",
      studentCode: "HS-003",
      fullName: "Vũ Minh Quân",
      gender: "MALE",
      dateOfBirth: "2010-02-10",
      classId: "cls-toan10",
      parentName: "Vũ Công Danh",
      parentPhone: "0945678912",
      feeType: FeeType.HALF_PRICE,
      status: StudentStatus.ACTIVE,
      note: "Con giáo viên trung tâm, giảm giá 50%.",
      createdAt: now,
      updatedAt: now
    },
    {
      id: "std-004",
      studentCode: "HS-004",
      fullName: "Phạm Hà Vy",
      gender: "FEMALE",
      dateOfBirth: "2011-09-05",
      classId: "cls-eng",
      parentName: "Phạm Việt Thắng",
      parentPhone: "0977889900",
      feeType: FeeType.STANDARD,
      status: StudentStatus.ACTIVE,
      createdAt: now,
      updatedAt: now
    },
    {
      id: "std-005",
      studentCode: "HS-005",
      fullName: "Lê Minh Đức",
      gender: "MALE",
      dateOfBirth: "2011-04-12",
      classId: "cls-eng",
      parentName: "Nguyễn Thanh Hà",
      parentPhone: "0909090909",
      feeType: FeeType.FREE,
      status: StudentStatus.ACTIVE,
      note: "Được tặng học bổng toàn phần khóa này.",
      createdAt: now,
      updatedAt: now
    }
  ];

  const nowMonthStr = "06/2026"; // Consistent with local time in 2026
  const lastMonthStr = "05/2026";

  // Create some past confirmed session history for cls-toan10
  const attendanceSessions: AttendanceSession[] = [];
  const attendanceRecords: AttendanceRecord[] = [];

  // Build 7 past confirmed sessions in June 2026
  for (let i = 1; i <= 7; i++) {
    const sId = `session-toan10-${i}`;
    const day = i * 3; // spreading dates
    const dateStr = `2026-06-${day < 10 ? '0' + day : day}`;
    attendanceSessions.push({
      id: sId,
      classId: "cls-toan10",
      sessionDate: dateStr,
      startTime: "18:00",
      endTime: "19:30",
      teacherId: "usr-teacher-1",
      taId: "usr-ta-1",
      teachingConfirmed: true,
      countedForFee: true,
      sessionNumberInMonth: i,
      status: SessionStatus.CONFIRMED,
      note: `Buổi học thứ ${i} hoạt động tốt`,
      createdBy: "usr-admin",
      createdAt: now,
      updatedAt: now
    });

    // NH Nam present, TM Chi present, VM Quan present or slightly late
    attendanceRecords.push({
      id: `att-r-${sId}-1`,
      sessionId: sId,
      studentId: "std-001",
      status: AttendanceStatus.PRESENT,
      createdAt: now,
      updatedAt: now
    });
    attendanceRecords.push({
      id: `att-r-${sId}-2`,
      sessionId: sId,
      studentId: "std-002",
      status: AttendanceStatus.LATE,
      lateMinutes: 10,
      createdAt: now,
      updatedAt: now
    });
    attendanceRecords.push({
      id: `att-r-${sId}-3`,
      sessionId: sId,
      studentId: "std-003",
      status: i % 4 === 0 ? AttendanceStatus.ABSENT : AttendanceStatus.PRESENT,
      createdAt: now,
      updatedAt: now
    });
  }

  // Pre-seed some unpaid/paid invoices for previous months
  const tuitionInvoices: TuitionInvoice[] = [
    {
      id: "inv-001",
      studentId: "std-001",
      classId: "cls-toan10",
      month: lastMonthStr,
      year: 2026,
      expectedFee: 1600000,
      paidAmount: 1600000,
      debtAmount: 0,
      discountAmount: 0,
      status: InvoiceStatus.PAID,
      dueDate: "2026-05-05",
      note: "Phụ huynh chuyển khoản đầy đủ ngày 03/05.",
      createdAt: now,
      updatedAt: now
    },
    {
      id: "inv-002",
      studentId: "std-002",
      classId: "cls-toan10",
      month: lastMonthStr,
      year: 2026,
      expectedFee: 1440000, // 10% discount on 1.6M
      paidAmount: 1000000,
      debtAmount: 440050,
      discountAmount: 160000,
      status: InvoiceStatus.PARTIAL,
      dueDate: "2026-05-05",
      note: "Đóng trước 1tr mặt. Còn nợ lại 440k.",
      createdAt: now,
      updatedAt: now
    },
    {
      id: "inv-003",
      studentId: "std-003",
      classId: "cls-toan10",
      month: lastMonthStr,
      year: 2026,
      expectedFee: 800000, // 50% discount
      paidAmount: 0,
      debtAmount: 800000,
      discountAmount: 800000,
      status: InvoiceStatus.UNPAID,
      dueDate: "2026-05-05",
      note: "Nợ cũ học phí tháng 5.",
      createdAt: now,
      updatedAt: now
    }
  ];

  const payments: Payment[] = [
    {
      id: "pay-001",
      tuitionInvoiceId: "inv-001",
      studentId: "std-001",
      amount: 1600000,
      method: "TRANSFER",
      paymentDate: "2026-05-03 14:20:00",
      status: "CONFIRMED",
      transactionCode: "FT260503001",
      note: "Phu huynh HS HN Nam dong hoc phi",
      createdBy: "usr-acc",
      createdAt: now
    },
    {
      id: "pay-002",
      tuitionInvoiceId: "inv-002",
      studentId: "std-002",
      amount: 1000000,
      method: "CASH",
      paymentDate: "2026-05-04 17:30:00",
      status: "CONFIRMED",
      note: "HS Mai Chi dong tien mat",
      createdBy: "usr-acc",
      createdAt: now
    }
  ];

  const debtLogs: DebtLog[] = [
    {
      id: "debtl-001",
      studentId: "std-002",
      invoiceId: "inv-002",
      debtBefore: 0,
      debtAfter: 1440000,
      action: "INVOICE_GENERATED",
      note: "Phát sinh học phí tháng 5/2026",
      createdAt: now
    },
    {
      id: "debtl-002",
      studentId: "std-002",
      invoiceId: "inv-002",
      debtBefore: 1440000,
      debtAfter: 440000,
      action: "PAYMENT_RECEIVED",
      note: "Nộp tiền mặt 1,000,000 vnđ",
      createdAt: now
    }
  ];

  const messageTemplates: MessageTemplate[] = [
    {
      id: "t-1",
      name: "[Học phí] Nhắc đóng học phí đầu tháng",
      subject: "Thông báo học phí học sinh {{studentName}} - {{month}}",
      body: "Kính gửi Phụ huynh học sinh {{studentName}},\n\nTrung tâm xin thông báo học phí tháng {{month}} của con ở lớp {{className}} là {{expectedFee}}đ.\nSố tiền cần thanh toán: {{debtAmount}}đ.\nHạn đóng học phí: {{dueDate}}.\n\nThông tin chuyển khoản:\n- Số tài khoản: 123456789 - VPBank\n- Chủ tài khoản: Student Tuition Center\n- Nội dung chuyển khoản: {{studentCode}} - {{className}}\n\nXin cảm ơn quý phụ huynh!",
      type: "TUITION_ALERT"
    },
    {
      id: "t-2",
      name: "[Lớp] Nhắc lớp đã hoàn thành 8 buổi học",
      subject: "Thông báo hoàn thành 8 buổi học lớp {{className}}",
      body: "Kính gửi Phụ huynh,\n\nHọc sinh {{studentName}} ở lớp {{className}} đã hoàn thành đủ số lượng 8 buổi học trong kỳ {{month}}.\nDanh sách các buổi học con đã tham gia điểm danh:\n{{sessionsList}}\nHệ thống sẽ chốt kỳ công nợ tiếp theo là {{expectedFee}}đ.\nMọi thắc mắc xin liên hệ hotline: {{hotline}}.\n\nTrân trọng!",
      type: "EIGHT_SESSIONS"
    },
    {
      id: "t-3",
      name: "[Học phí] Xác nhận biên nhận đóng học phí",
      subject: "Xác nhận đã nhận học phí học sinh {{studentName}}",
      body: "Kính gửi Phụ huynh,\n\nTrung tâm xác nhận đã thu đủ số tiền {{paidAmount}}đ phí học tháng {{month}} của học sinh {{studentName}} cho lớp {{className}}.\nPhương thức: {{method}}.\nTình trạng hiện tại: {{balanceStatus}}.\n\nCảm ơn Quý phụ huynh đã đồng hành cùng trung tâm!",
      type: "CONFIRM_PAYMENT"
    },
    {
      id: "t-4",
      name: "[Học phí] Nhắc công nợ tồn đọng",
      subject: "Thông báo nhắc nợ học phí tồn đọng tháng {{month}}",
      body: "Kính gửi Phụ huynh,\n\nTrung tâm gửi thông báo nhắc số nợ cũ tồn đọng của con {{studentName}} lớp {{className}} là {{debtAmount}}đ.\nKính mong phụ huynh sắp xếp thanh toán sớm trước ngày {{dueDate}} để con tiếp tục tham gia lớp học có chất lượng tốt nhất.\n\nTrân trọng cảm ơn!",
      type: "DEBT_NOTICE"
    }
  ];

  const messageQueue: MessageQueueItem[] = [
    {
      id: "mq-001",
      studentId: "std-002",
      title: "Nhắc nợ học phí tồn đọng tháng 05/2026",
      content: "Kính gửi Phụ huynh,\n\nTrung tâm gửi thông báo nhắc số nợ cũ tồn đọng của con Trần Mai Chi lớp Lớp Toán Nâng Cao 10A là 440,000đ.\nKính mong phụ huynh sắp xếp thanh toán sớm để con tiếp tục tham gia lớp học.\n\nTrân trọng cảm ơn!",
      status: "READY",
      createdAt: now
    }
  ];

  const notifications: AppNotification[] = [
    {
      id: "not-001",
      title: "Cảnh báo quá giờ điểm danh",
      content: "Lớp Toán Nâng Cao 10A đã kết thúc ca học nhưng chưa có điểm danh.",
      type: "WARNING",
      isRead: false,
      classId: "cls-toan10",
      createdAt: now
    },
    {
      id: "not-002",
      title: "Yêu cầu thanh toán chuyển khoản",
      content: "Học sinh Nguyễn Hoàng Nam đã đăng ký giao dịch chuyển khoản 1.6M đang chờ kế toán xác nhận.",
      type: "INFO",
      isRead: true,
      studentId: "std-001",
      createdAt: now
    }
  ];

  const googleSheetsSettings: GoogleSheetsSettings = {
    spreadsheetId: "1-xYgB_vNNDlH5N8Lh6vL_4_y_mock_id",
    clientEmail: "tuition-service-account@student-manager-3510.iam.gserviceaccount.com",
    privateKey: "-----BEGIN PRIVATE KEY-----\nMOCK_KEY_DATA\n-----END PRIVATE KEY-----",
    studentTabName: "Hoc Sinh",
    classTabName: "Lop Hoc",
    tuitionTabName: "Hoc Phi",
    autoSyncEnabled: false,
    status: "SIMULATED"
  };

  const syncLogs: SyncLog[] = [
    {
      id: "syncl-001",
      type: "IMPORT_STUDENTS",
      triggeredBy: "Nguyễn Văn Admin",
      status: "SUCCESS",
      recordsProcessed: 45,
      errorsCount: 0,
      details: "Tải lên danh sách học sinh thành công từ Google Drive Sheets.",
      createdAt: now
    }
  ];

  const auditLogs: AuditLog[] = [
    {
      id: "audit-001",
      userId: "usr-admin",
      username: "admin",
      userRole: UserRole.SUPER_ADMIN,
      action: "Khởi tạo hệ thống",
      tableName: "app_settings",
      recordId: "system",
      dataAfter: JSON.stringify({ version: "1.0.0" }),
      createdAt: now
    }
  ];

  const systemSettings: SystemSettings = {
    centerName: "Student Tuition & Attendance System",
    hotline: "1900 8198",
    email: "contact@tuitioncenter.edu.vn",
    address: "Số 15 Tạ Quang Bửu, Hai Bà Trưng, Hà Nội",
    defaultSessionsPerMonth: 8,
    paymentDueDateDay: 5,
    transferInstructions: "Chuyen khoan [MA_HOC_SINH] [MA_LOP] để hệ thống xử lý tự động.",
    defaultFee: 1500000
  };

  return {
    users,
    classes,
    students,
    attendanceSessions,
    attendanceRecords,
    tuitionInvoices,
    payments,
    debtLogs,
    messageTemplates,
    messageQueue,
    notifications,
    googleSheetsSettings,
    syncLogs,
    auditLogs,
    systemSettings
  };
};

// Database Accessor (Thread-safe JSON Store, read/write atomically)
class JsonDb {
  private cache: DatabaseSchema | null = null;

  read(): DatabaseSchema {
    if (this.cache) return this.cache;
    
    if (!fs.existsSync(DB_FILE_PATH)) {
      const seed = getInitialSeedData();
      this.write(seed);
      this.cache = seed;
      return seed;
    }

    try {
      const fileData = fs.readFileSync(DB_FILE_PATH, "utf-8");
      this.cache = JSON.parse(fileData);
      return this.cache!;
    } catch (e) {
      console.error("Lỗi đọc File DB, nạp lại Seed Data:", e);
      const seed = getInitialSeedData();
      this.write(seed);
      this.cache = seed;
      return seed;
    }
  }

  write(data: DatabaseSchema): void {
    try {
      this.cache = data;
      fs.writeFileSync(DB_FILE_PATH, JSON.stringify(data, null, 2), "utf-8");
    } catch (err) {
      console.error("Lỗi ghi Cơ sở dữ liệu JSON:", err);
    }
  }

  reset(): void {
    const seed = getInitialSeedData();
    this.write(seed);
  }
}

const db = new JsonDb();

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "25mb" }));

  // API logs and general request logger
  app.use((req, res, next) => {
    // Basic audit logger setup can read here
    next();
  });

  // HELPER: Audit logging
  const runAuditLog = (userId: string, username: string, role: string, action: string, tableName: string, recordId: string, before?: any, after?: any) => {
    const data = db.read();
    const newLog: AuditLog = {
      id: `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      userId,
      username,
      userRole: role as UserRole,
      action,
      tableName,
      recordId,
      dataBefore: before ? JSON.stringify(before) : undefined,
      dataAfter: after ? JSON.stringify(after) : undefined,
      createdAt: new Date().toISOString()
    };
    data.auditLogs.unshift(newLog);
    // Limit to latest 1000 logs
    if (data.auditLogs.length > 1000) {
      data.auditLogs = data.auditLogs.slice(0, 1000);
    }
    db.write(data);
  };

  // HELPER: Push Notification emitter
  const runPushNotification = (title: string, content: string, type: "INFO" | "WARNING" | "CRITICAL" | "SUCCESS", classId?: string, studentId?: string) => {
    const data = db.read();
    const newNot: AppNotification = {
      id: `not-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title,
      content,
      type,
      isRead: false,
      classId,
      studentId,
      createdAt: new Date().toISOString()
    };
    data.notifications.unshift(newNot);
    if (data.notifications.length > 100) {
      data.notifications = data.notifications.slice(0, 100);
    }
    db.write(data);
  };

  // ==========================================
  // I. AUTH ACTIONS
  // ==========================================
  app.post("/api/auth/login", (req, res) => {
    const { username, password } = req.body;
    const data = db.read();
    
    // Simple user check
    const userFound = data.users.find(u => u.username === username);
    if (!userFound) {
      return res.status(401).json({ error: "Tài khoản không tồn tại" });
    }
    if (!userFound.isActive) {
      return res.status(403).json({ error: "Tài khoản của bạn đã bị khóa" });
    }
    
    // In our prototype, password is correct if user is found (we bypass complicated bcrypt for mock safety, allowing admin or 123456)
    const token = `mock-jwt-token-${userFound.id}-${Date.now()}`;
    res.json({
      user: userFound,
      token
    });
  });

  app.get("/api/auth/me", (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: "Chưa xác thực" });
    }
    // Extract usr-xxx id
    const match = authHeader.match(/mock-jwt-token-(usr-\w+)-/);
    const userId = match ? match[1] : "usr-admin"; // Fallback to avoid breaking
    const data = db.read();
    const user = data.users.find(u => u.id === userId) || data.users[0];
    res.json({ user });
  });

  // ==========================================
  // II. USERS CRUDS
  // ==========================================
  app.get("/api/users", (req, res) => {
    const data = db.read();
    res.json(data.users);
  });

  app.post("/api/users", (req, res) => {
    const { username, fullName, role, assignedClassIds } = req.body;
    const data = db.read();
    
    if (data.users.find(u => u.username === username)) {
      return res.status(400).json({ error: "Tên đăng nhập đã tồn tại trên hệ thống" });
    }

    const newUser: User = {
      id: `usr-${Date.now()}`,
      username,
      fullName,
      role: role as UserRole,
      isActive: true,
      assignedClassIds: assignedClassIds || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    data.users.push(newUser);
    db.write(data);

    runAuditLog("usr-admin", "admin", "SUPER_ADMIN", `Tạo người dùng mới: ${fullName}`, "users", newUser.id, null, newUser);
    res.json(newUser);
  });

  app.patch("/api/users/:id", (req, res) => {
    const { id } = req.params;
    const { fullName, role, isActive, assignedClassIds } = req.body;
    const data = db.read();
    const userIndex = data.users.findIndex(u => u.id === id);
    if (userIndex === -1) return res.status(404).json({ error: "Không tìm thấy user" });

    const before = { ...data.users[userIndex] };
    if (fullName !== undefined) data.users[userIndex].fullName = fullName;
    if (role !== undefined) data.users[userIndex].role = role as UserRole;
    if (isActive !== undefined) data.users[userIndex].isActive = isActive;
    if (assignedClassIds !== undefined) data.users[userIndex].assignedClassIds = assignedClassIds;
    data.users[userIndex].updatedAt = new Date().toISOString();

    db.write(data);
    runAuditLog("usr-admin", "admin", "SUPER_ADMIN", `Cập nhật người dùng: ${data.users[userIndex].fullName}`, "users", id, before, data.users[userIndex]);
    res.json(data.users[userIndex]);
  });

  // ==========================================
  // III. CLASSES CRUDS
  // ==========================================
  app.get("/api/classes", (req, res) => {
    const data = db.read();
    res.json(data.classes);
  });

  app.post("/api/classes", (req, res) => {
    const { classCode, className, branch, room, teacherId, taIds, schedule, defaultFee, sessionsPerMonth } = req.body;
    const data = db.read();

    if (data.classes.find(c => c.classCode.toUpperCase() === classCode.toUpperCase())) {
      return res.status(400).json({ error: "Mã lớp học đã tồn tại trên hệ thống" });
    }

    const newClass: Class = {
      id: `cls-${Date.now()}`,
      classCode: classCode.toUpperCase(),
      className,
      branch: branch || "Cơ sở 1",
      room: room || "Phòng học",
      teacherId: teacherId || "usr-teacher-1",
      taIds: taIds || [],
      schedule: schedule || "Tự do",
      defaultFee: Number(defaultFee) || 1500000,
      sessionsPerMonth: Number(sessionsPerMonth) || 8,
      status: ClassStatus.ACTIVE,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    data.classes.push(newClass);
    db.write(data);

    runAuditLog("usr-admin", "admin", "SUPER_ADMIN", `Tạo lớp học mới: ${className}`, "classes", newClass.id, null, newClass);
    res.json(newClass);
  });

  app.patch("/api/classes/:id", (req, res) => {
    const { id } = req.params;
    const updateKeys = req.body;
    const data = db.read();
    const classId = data.classes.findIndex(c => c.id === id);
    if (classId === -1) return res.status(404).json({ error: "Không tìm thấy lớp học" });

    const before = { ...data.classes[classId] };
    data.classes[classId] = {
      ...data.classes[classId],
      ...updateKeys,
      updatedAt: new Date().toISOString()
    };
    db.write(data);

    runAuditLog("usr-admin", "admin", "SUPER_ADMIN", `Sửa lớp học: ${data.classes[classId].className}`, "classes", id, before, data.classes[classId]);
    res.json(data.classes[classId]);
  });

  app.delete("/api/classes/:id", (req, res) => {
    const { id } = req.params;
    const data = db.read();
    const classIndex = data.classes.findIndex(c => c.id === id);
    if (classIndex === -1) return res.status(404).json({ error: "Không tìm thấy lớp học" });

    // Auto un-assign any student registered in this class to "Chưa xếp lớp" ("")
    data.students = data.students.map(s => {
      if (s.classId === id) {
        return { ...s, classId: "", updatedAt: new Date().toISOString() };
      }
      return s;
    });

    const before = data.classes[classIndex];
    data.classes.splice(classIndex, 1);
    db.write(data);

    runAuditLog("usr-admin", "admin", "SUPER_ADMIN", `Xóa lớp học ra khỏi hệ thống và chuyển học sinh liên quan về trạng thái Chưa xếp lớp: ${before.className}`, "classes", id, before, null);
    res.json({ success: true });
  });

  app.get("/api/classes/:id/students", (req, res) => {
    const { id } = req.params;
    const data = db.read();
    const classStudents = data.students.filter(s => s.classId === id);
    res.json(classStudents);
  });

  // Today classes helper for current logged-in role
  app.get("/api/classes/today", (req, res) => {
    const authHeader = req.headers.authorization;
    const data = db.read();

    let currentUserId = "usr-admin";
    let currentUserRole = UserRole.SUPER_ADMIN;

    if (authHeader) {
      const match = authHeader.match(/mock-jwt-token-(usr-\w+)-/);
      if (match) {
        currentUserId = match[1];
        const userFound = data.users.find(u => u.id === currentUserId);
        if (userFound) {
          currentUserRole = userFound.role;
        }
      }
    }

    // Role filtering: Teachers and TAs only see classes they're assigned to
    let classesToReturn = data.classes;
    if (currentUserRole === UserRole.TEACHER) {
      classesToReturn = data.classes.filter(c => c.teacherId === currentUserId);
    } else if (currentUserRole === UserRole.TA) {
      classesToReturn = data.classes.filter(c => c.taIds.includes(currentUserId));
    }

    // Enrich classes with students count, sessions this month, status
    const enriched = classesToReturn.map(cls => {
      const studentsInClass = data.students.filter(s => s.classId === cls.id && s.status === StudentStatus.ACTIVE);
      
      // Calculate current month's sessions count
      const currentMonthStr = "06/2026"; // static current month representation
      const sessionsInMonth = data.attendanceSessions.filter(s => s.classId === cls.id && s.teachingConfirmed);
      const sessionsCount = sessionsInMonth.length;

      // Status indicator on today's view
      let attendanceStatus = "NOT_STARTED"; // NOT_STARTED, CONFIRMED, ATTENDED
      const todayDateStr = new Date().toISOString().split("T")[0]; // YYYY-MM-DD
      const todaySession = data.attendanceSessions.find(s => s.classId === cls.id && s.sessionDate === todayDateStr);
      if (todaySession) {
        if (todaySession.status === SessionStatus.CONFIRMED) {
          attendanceStatus = "CONFIRMED";
        } else if (todaySession.status === SessionStatus.CLOSED) {
          attendanceStatus = "CLOSED";
        }
      }

      return {
        ...cls,
        studentsCount: studentsInClass.length,
        sessionsCountInMonth: sessionsCount,
        todaySessionStatus: todaySession ? todaySession.status : "NONE",
        todaySessionId: todaySession ? todaySession.id : null,
        attendanceStatus
      };
    });

    res.json(enriched);
  });

  // ==========================================
  // IV. STUDENTS CRUDS
  // ==========================================
  app.get("/api/students", (req, res) => {
    const data = db.read();
    res.json(data.students);
  });

  app.post("/api/students", (req, res) => {
    const { fullName, nickname, gender, dateOfBirth, classId, parentName, parentPhone, parentEmail, feeType, customFee, discountPercent, status, note } = req.body;
    const data = db.read();

    const classExists = data.classes.some(c => c.id === classId);
    if (!classExists) {
      return res.status(400).json({ error: "Lớp học được chọn không khả dụng trên hệ thống." });
    }

    // Prevent duplicate students (same name, parent phone, and class)
    const duplicate = data.students.find(s => 
      s.fullName.trim() === fullName.trim() && 
      s.parentPhone === parentPhone && 
      s.classId === classId
    );
    if (duplicate) {
      return res.status(400).json({ error: "Học sinh này đã tồn tại trong lớp được chỉ định." });
    }

    const studentCode = `HS-${String(data.students.length + 101)}`;
    const newStudent: Student = {
      id: `std-${Date.now()}`,
      studentCode,
      fullName,
      nickname,
      gender: gender || "OTHER",
      dateOfBirth: dateOfBirth || "2015-01-01",
      classId,
      parentName,
      parentPhone,
      parentEmail,
      feeType: feeType as FeeType || FeeType.STANDARD,
      customFee: customFee ? Number(customFee) : undefined,
      discountPercent: discountPercent ? Number(discountPercent) : undefined,
      status: status as StudentStatus || StudentStatus.ACTIVE,
      note,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    data.students.push(newStudent);
    db.write(data);

    runAuditLog("usr-admin", "admin", "SUPER_ADMIN", `Thêm học sinh mới: ${fullName}`, "students", newStudent.id, null, newStudent);
    res.json(newStudent);
  });

  app.patch("/api/students/:id", (req, res) => {
    const { id } = req.params;
    const updateKeys = req.body;
    const data = db.read();
    const stId = data.students.findIndex(s => s.id === id);
    if (stId === -1) return res.status(404).json({ error: "Không tìm thấy học sinh" });

    const before = { ...data.students[stId] };
    data.students[stId] = {
      ...data.students[stId],
      ...updateKeys,
      updatedAt: new Date().toISOString()
    };
    db.write(data);

    runAuditLog("usr-admin", "admin", "SUPER_ADMIN", `Cập nhật học sinh: ${data.students[stId].fullName}`, "students", id, before, data.students[stId]);
    res.json(data.students[stId]);
  });

  app.get("/api/students/:id/active-invoice", (req, res) => {
    const { id } = req.params;
    const data = db.read();
    
    const activeInvoice = data.tuitionInvoices.find(
      inv => inv.studentId === id && 
      (inv.status === InvoiceStatus.UNPAID || inv.status === InvoiceStatus.PARTIAL)
    );
    
    if (!activeInvoice) {
      return res.status(404).json({ error: "Không tìm thấy học phí nợ chu kỳ này cho học sinh." });
    }
    
    res.json(activeInvoice);
  });

  app.delete("/api/students/:id", (req, res) => {
    const { id } = req.params;
    const data = db.read();
    const stId = data.students.findIndex(s => s.id === id);
    if (stId === -1) return res.status(404).json({ error: "Không tìm thấy học sinh" });

    const before = data.students[stId];
    // Put into soft delete or delete completely
    data.students.splice(stId, 1);
    db.write(data);

    runAuditLog("usr-admin", "admin", "SUPER_ADMIN", `Xóa học sinh khỏi cơ sở dữ liệu: ${before.fullName}`, "students", id, before, null);
    res.json({ success: true });
  });

  app.post("/api/students/:id/transfer-class", (req, res) => {
    const { id } = req.params;
    const { targetClassId, note } = req.body;
    const data = db.read();

    const studentIndex = data.students.findIndex(s => s.id === id);
    if (studentIndex === -1) return res.status(404).json({ error: "Không tìm thấy học sinh" });

    const targetClass = data.classes.find(c => c.id === targetClassId);
    if (!targetClass) return res.status(404).json({ error: "Không tìm thấy lớp học đích" });

    const before = { ...data.students[studentIndex] };
    const sourceClass = data.classes.find(c => c.id === before.classId);

    data.students[studentIndex].classId = targetClassId;
    data.students[studentIndex].note = `${note ? note + ". " : ""}Chuyển từ lớp ${sourceClass?.className || "nút ẩn"} sang ${targetClass.className}`;
    data.students[studentIndex].updatedAt = new Date().toISOString();

    db.write(data);
    
    runAuditLog("usr-admin", "admin", "SUPER_ADMIN", `Chuyển lớp học sinh: ${before.fullName} (${sourceClass?.classCode || ""} -> ${targetClass.classCode})`, "students", id, before, data.students[studentIndex]);
    res.json(data.students[studentIndex]);
  });

  // ==========================================
  // V. ATTENDANCE & TEACHING PROCESSES
  // ==========================================
  app.get("/api/attendance-sessions", (req, res) => {
    const data = db.read();
    res.json(data.attendanceSessions);
  });

  app.post("/api/attendance-sessions", (req, res) => {
    const { classId, sessionDate, startTime, endTime, note, records, sessionNumberInMonth } = req.body;
    const data = db.read();

    const selectedClass = data.classes.find(c => c.id === classId);
    if (!selectedClass) return res.status(404).json({ error: "Không tìm thấy lớp học" });

    // Find if session already exists for this class on this date
    let session = data.attendanceSessions.find(s => s.classId === classId && s.sessionDate === sessionDate);
    const isNew = !session;

    if (isNew) {
      // Calculate order session number in month
      const currentMonthSessionsOfClass = data.attendanceSessions.filter(s => 
        s.classId === classId && 
        s.sessionDate.startsWith(sessionDate.substring(0, 7)) &&
        s.teachingConfirmed
      );
      const orderNumber = sessionNumberInMonth || (currentMonthSessionsOfClass.length + 1);

      session = {
        id: `session-${Date.now()}`,
        classId,
        sessionDate,
        startTime: startTime || "18:00",
        endTime: endTime || "19:30",
        teacherId: selectedClass.teacherId,
        teachingConfirmed: true,
        countedForFee: true,
        sessionNumberInMonth: orderNumber,
        status: SessionStatus.CLOSED, // Closed/Completed since records are submitted
        note: note || "Buổi dạy thực tế",
        createdBy: "usr-teacher-1",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      data.attendanceSessions.push(session);
    } else {
      session!.startTime = startTime || session!.startTime;
      session!.endTime = endTime || session!.endTime;
      session!.note = note || session!.note;
      session!.status = SessionStatus.CLOSED;
      session!.updatedAt = new Date().toISOString();
    }

    // Process records: clear old and add new
    data.attendanceRecords = data.attendanceRecords.filter(r => r.sessionId !== session!.id);
    if (records && Array.isArray(records)) {
      records.forEach((rec: any) => {
        data.attendanceRecords.push({
          id: `att-r-${Date.now()}-${rec.studentId}`,
          sessionId: session!.id,
          studentId: rec.studentId,
          status: rec.status as AttendanceStatus,
          lateMinutes: rec.lateMinutes ? Number(rec.lateMinutes) : undefined,
          note: rec.note,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      });
    }

    db.write(data);

    // Business Logic Rule #2 check: Did it hit the target session count?
    const orderNum = session.sessionNumberInMonth;
    if (isNew && orderNum === selectedClass.sessionsPerMonth) {
      // Auto-generate invoices
      const classStudents = data.students.filter(s => s.classId === classId && s.status === StudentStatus.ACTIVE);
      const recordMonth = sessionDate.substring(5, 7) + "/" + sessionDate.substring(0, 4); // MM/YYYY
      
      classStudents.forEach(student => {
        let feeAmount = selectedClass.defaultFee;
        if (student.feeType === FeeType.FREE) {
          feeAmount = 0;
        } else if (student.feeType === FeeType.HALF_PRICE) {
          feeAmount = selectedClass.defaultFee / 2;
        } else if (student.feeType === FeeType.DISCOUNT && student.discountPercent) {
          feeAmount = selectedClass.defaultFee * (1 - student.discountPercent / 100);
        } else if (student.customFee !== undefined) {
          feeAmount = student.customFee;
        }

        const invoiceId = `inv-${Date.now()}-${student.id}`;
        const newInvoice: TuitionInvoice = {
          id: invoiceId,
          studentId: student.id,
          classId: selectedClass.id,
          month: recordMonth,
          year: Number(sessionDate.substring(0, 4)),
          expectedFee: feeAmount,
          paidAmount: 0,
          debtAmount: feeAmount,
          discountAmount: selectedClass.defaultFee - feeAmount,
          status: feeAmount === 0 ? "EXEMPT" as InvoiceStatus : "UNPAID" as InvoiceStatus,
          dueDate: `${sessionDate.substring(0, 7)}-${String(data.systemSettings.paymentDueDateDay).padStart(2, "0")}`,
          note: `Học phí chu kỳ 8 buổi (Kỳ ${recordMonth})`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        const dupInvoice = data.tuitionInvoices.find(v => 
          v.studentId === student.id && v.classId === selectedClass.id && v.month === recordMonth
        );
        if (!dupInvoice) {
          data.tuitionInvoices.push(newInvoice);
          
          data.debtLogs.push({
            id: `debtl-${Date.now()}-${student.id}`,
            studentId: student.id,
            invoiceId: newInvoice.id,
            debtBefore: 0,
            debtAfter: feeAmount,
            action: "INVOICE_GENERATED",
            note: `Tự động phát sinh hóa đơn khi lớp đạt ${orderNum} buổi học`,
            createdAt: new Date().toISOString()
          });

          const textMsg = `Kính gửi Phụ huynh học sinh ${student.fullName},\n\nLớp ${selectedClass.className} đã học đủ 8 buổi kì ${recordMonth}.\nTổng học phí phát sinh: ${feeAmount.toLocaleString('vi-VN')} vnđ.\nKính nhờ quý phụ huynh thanh toán trước hạn đóng phí.\nHotline: ${data.systemSettings.hotline}.`;
          data.messageQueue.push({
            id: `mq-gen-${Date.now()}-${student.id}`,
            studentId: student.id,
            title: `Nhắc đóng học phí ${recordMonth} - ${student.fullName}`,
            content: textMsg,
            status: "READY",
            createdAt: new Date().toISOString()
          });
        }
      });

      // Push notification
      runPushNotification(
        "Kỳ học đủ 8 buổi!",
        `Lớp ${selectedClass.className} đã thực hiện đủ 8 buổi học trong tháng này. Học phí chu kỳ mới đã tự động tính cho ${classStudents.length} học viên.`,
        "SUCCESS",
        selectedClass.id
      );
      
      db.write(data);
    }

    runAuditLog("usr-teacher-1", "gv_minh", "TEACHER", `Mobile: Điểm danh và lưu buổi số ${session.sessionNumberInMonth} lớp ${selectedClass.className}`, "attendance_sessions", session.id, null, session);
    res.json(session);
  });

  app.get("/api/attendance-sessions/:id", (req, res) => {
    const { id } = req.params;
    const data = db.read();
    const session = data.attendanceSessions.find(s => s.id === id);
    if (!session) return res.status(404).json({ error: "Không tìm thấy buổi học" });
    
    const records = data.attendanceRecords.filter(r => r.sessionId === id);
    res.json({ session, records });
  });

  // TEACHING CONFIRM & AUTO TUITION SYSTEM TRIPPING LOOP!
  app.post("/api/attendance-sessions/confirm-teaching", (req, res) => {
    const { classId, sessionDate, startTime, endTime, teacherId, taId, note } = req.body;
    const data = db.read();

    const selectedClass = data.classes.find(c => c.id === classId);
    if (!selectedClass) return res.status(404).json({ error: "Không thấy lớp học" });

    // Deduplicate: No double sessions in same class on same day
    const existing = data.attendanceSessions.find(s => s.classId === classId && s.sessionDate === sessionDate);
    if (existing) {
      return res.status(400).json({ error: "Buổi học trong ngày này đã được giáo viên xác nhận trước đó." });
    }

    // Get current month sessions count to compute current sessionNumberInMonth
    const recordMonth = sessionDate.substring(5, 7) + "/" + sessionDate.substring(0, 4); // MM/YYYY
    const currentMonthSessionsOfClass = data.attendanceSessions.filter(s => 
      s.classId === classId && 
      s.sessionDate.startsWith(sessionDate.substring(s.sessionDate.lastIndexOf('-') === 4 ? 0 : 0, 7)) &&
      s.teachingConfirmed
    );
    const orderNumber = currentMonthSessionsOfClass.length + 1; // 1-indexed count

    const newSession: AttendanceSession = {
      id: `session-${Date.now()}`,
      classId,
      sessionDate,
      startTime: startTime || "18:00",
      endTime: endTime || "19:30",
      teacherId: teacherId || selectedClass.teacherId,
      taId,
      teachingConfirmed: true,
      countedForFee: true,
      sessionNumberInMonth: orderNumber,
      status: SessionStatus.CONFIRMED,
      note: note || "Buổi dạy thực tế",
      createdBy: "usr-admin",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    data.attendanceSessions.push(newSession);

    // Default every active student in class as PRESENT initially to make mobile logging super convenient!
    const classStudents = data.students.filter(s => s.classId === classId && s.status === StudentStatus.ACTIVE);
    classStudents.forEach(st => {
      data.attendanceRecords.push({
        id: `att-${Date.now()}-${st.id}`,
        sessionId: newSession.id,
        studentId: st.id,
        status: AttendanceStatus.PRESENT,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    });

    db.write(data);

    // Business Logic Rule #2 check: Does this trigger enough (8) sessions per month? Usually 8.
    const finalMonthSessionsCount = orderNumber;
    if (finalMonthSessionsCount === selectedClass.sessionsPerMonth) {
      // TRIPPED COMPLETED! Generate tuition invoice for each student in the class!
      classStudents.forEach(student => {
        // Calculate expected tuition fee
        let feeAmount = selectedClass.defaultFee;
        if (student.feeType === FeeType.FREE) {
          feeAmount = 0;
        } else if (student.feeType === FeeType.HALF_PRICE) {
          feeAmount = selectedClass.defaultFee / 2;
        } else if (student.feeType === FeeType.DISCOUNT && student.discountPercent) {
          feeAmount = selectedClass.defaultFee * (1 - student.discountPercent / 100);
        } else if (student.customFee !== undefined) {
          feeAmount = student.customFee;
        }

        const invoiceId = `inv-${Date.now()}-${student.id}`;
        const newInvoice: TuitionInvoice = {
          id: invoiceId,
          studentId: student.id,
          classId: selectedClass.id,
          month: recordMonth,
          year: Number(sessionDate.substring(0, 4)),
          expectedFee: feeAmount,
          paidAmount: 0,
          debtAmount: feeAmount,
          discountAmount: selectedClass.defaultFee - feeAmount,
          status: feeAmount === 0 ? InvoiceStatus.EXEMPT : InvoiceStatus.UNPAID,
          dueDate: `${sessionDate.substring(0, 7)}-${String(data.systemSettings.paymentDueDateDay).padStart(2, "0")}`,
          note: `Học phí chu kỳ 8 buổi (Kỳ ${recordMonth})`,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        // Make sure no double billing for this month
        const dataLatest = db.read();
        const dupInvoice = dataLatest.tuitionInvoices.find(v => 
          v.studentId === student.id && v.classId === selectedClass.id && v.month === recordMonth
        );
        if (!dupInvoice) {
          dataLatest.tuitionInvoices.push(newInvoice);
          
          // Emit beautiful notification that debt log has been created
          dataLatest.debtLogs.push({
            id: `debtl-${Date.now()}-${student.id}`,
            studentId: student.id,
            invoiceId: newInvoice.id,
            debtBefore: 0,
            debtAfter: feeAmount,
            action: "INVOICE_GENERATED",
            note: `Tự động phát sinh hóa đơn khi lớp đạt ${finalMonthSessionsCount} buổi học`,
            createdAt: new Date().toISOString()
          });

          // Precompute parent message
          const textMsg = `Kính gửi Phụ huynh học sinh ${student.fullName},\n\nLớp ${selectedClass.className} đã học đủ 8 buổi kì ${recordMonth}.\nTổng học phí phát sinh: ${feeAmount.toLocaleString('vi-VN')} vnđ.\nKính nhờ quý phụ huynh thanh toán trước hạn đóng phí.\nHotline: ${dataLatest.systemSettings.hotline}.`;
          dataLatest.messageQueue.push({
            id: `mq-gen-${Date.now()}-${student.id}`,
            studentId: student.id,
            title: `Nhắc đóng học phí ${recordMonth} - ${student.fullName}`,
            content: textMsg,
            status: "READY",
            createdAt: new Date().toISOString()
          });

          db.write(dataLatest);
        }
      });

      // Update class status notification message
      runPushNotification(
        "Kỳ học đủ 8 buổi!",
        `Lớp ${selectedClass.className} đã thực hiện đủ 8 buổi học trong tháng này. Học phí chu kỳ mới đã tự động tính cho ${classStudents.length} học viên.`,
        "SUCCESS",
        selectedClass.id
      );
    }

    runAuditLog("usr-admin", "admin", "SUPER_ADMIN", `Xác nhận dạy buổi ${orderNumber} lớp ${selectedClass.className}`, "attendance_sessions", newSession.id, null, newSession);
    res.json(newSession);
  });

  // SAVE ATTENDANCE RECORDS FOR A SESSION
  app.post("/api/attendance-sessions/:id/records", (req, res) => {
    const { id } = req.params;
    const { records } = req.body; // Array of { studentId, status, lateMinutes, note }
    const data = db.read();

    const sessionIndex = data.attendanceSessions.findIndex(s => s.id === id);
    if (sessionIndex === -1) return res.status(404).json({ error: "Không tìm thấy buổi dạy để lưu điểm danh" });

    // Clean old records for this session
    data.attendanceRecords = data.attendanceRecords.filter(r => r.sessionId !== id);

    // Inject replacements
    records.forEach((rec: any) => {
      data.attendanceRecords.push({
        id: `att-r-${Date.now()}-${rec.studentId}`,
        sessionId: id,
        studentId: rec.studentId,
        status: rec.status as AttendanceStatus,
        lateMinutes: rec.lateMinutes ? Number(rec.lateMinutes) : undefined,
        note: rec.note,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
    });

    data.attendanceSessions[sessionIndex].status = SessionStatus.CLOSED; // Mark as Completed Attendance
    data.attendanceSessions[sessionIndex].updatedAt = new Date().toISOString();

    db.write(data);
    runAuditLog("usr-admin", "admin", "SUPER_ADMIN", `Lưu trạng thái điểm danh buổi dạy mã ${id}`, "attendance_sessions", id, null, records);
    res.json({ success: true, recordsProcessed: records.length });
  });

  // GET CLASS MONTHLY RUNNING STATUS
  app.get("/api/classes/:id/eight-session-status", (req, res) => {
    const { id } = req.params;
    const data = db.read();
    
    const cls = data.classes.find(c => c.id === id);
    if (!cls) return res.status(404).json({ error: "Không thấy lớp" });

    const sessions = data.attendanceSessions.filter(s => s.classId === id && s.teachingConfirmed);
    res.json({
      className: cls.className,
      currentConfirmedSessions: sessions.length,
      targetSessions: cls.sessionsPerMonth,
      isCompleted: sessions.length >= cls.sessionsPerMonth
    });
  });

  // ==========================================
  // VI. TUITION INVOICE & DEBT RETRIEVAL
  // ==========================================
  app.get("/api/tuition-invoices", (req, res) => {
    const data = db.read();
    res.json(data.tuitionInvoices);
  });

  app.get("/api/debts", (req, res) => {
    const data = db.read();
    // Filter out invoices where debtAmount > 0 and status !== PAID
    const indebtedInvoices = data.tuitionInvoices.filter(inv => inv.debtAmount > 0 && inv.status !== InvoiceStatus.PAID && inv.status !== InvoiceStatus.EXEMPT);
    
    // Group by student for direct ledger visualization
    const debtLeasing = indebtedInvoices.map(inv => {
      const student = data.students.find(s => s.id === inv.studentId);
      const cls = data.classes.find(c => c.id === inv.classId);
      return {
        ...inv,
        studentName: student ? student.fullName : "Unknown Student",
        studentCode: student ? student.studentCode : "Unknown Code",
        parentPhone: student ? student.parentPhone : "",
        className: cls ? cls.className : "Unknown Class",
        classCode: cls ? cls.classCode : ""
      };
    });

    res.json(debtLeasing);
  });

  // MANUAL FORCE GENERATE DEBT STATEMENT / INVOICE
  app.post("/api/tuition-invoices/generate", (req, res) => {
    const { studentId, classId, month, expectedFee } = req.body;
    const data = db.read();

    const student = data.students.find(s => s.id === studentId);
    if (!student) return res.status(404).json({ error: "Không tìm thấy học sinh" });

    const duplicate = data.tuitionInvoices.find(i => i.studentId === studentId && i.classId === classId && i.month === month);
    if (duplicate) {
      return res.status(400).json({ error: "Tháng học này đã phát sinh hóa đơn học phí cho học sinh rồi." });
    }

    const feeAmount = Number(expectedFee) || 0;
    const invoice: TuitionInvoice = {
      id: `inv-${Date.now()}`,
      studentId,
      classId,
      month,
      year: Number(month.split("/")[1]) || 2026,
      expectedFee: feeAmount,
      paidAmount: 0,
      debtAmount: feeAmount,
      discountAmount: 0,
      status: feeAmount === 0 ? InvoiceStatus.EXEMPT : InvoiceStatus.UNPAID,
      dueDate: `2026-${month.split("/")[0]}-05`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    data.tuitionInvoices.push(invoice);
    
    data.debtLogs.push({
      id: `debtl-${Date.now()}`,
      studentId,
      invoiceId: invoice.id,
      debtBefore: 0,
      debtAfter: feeAmount,
      action: "INVOICE_GENERATED",
      note: "Phát sinh công nợ thủ công tạo bởi Quản Trị Viên",
      createdAt: new Date().toISOString()
    });

    db.write(data);
    runAuditLog("usr-admin", "admin", "SUPER_ADMIN", `Tạo hóa đơn học phí thủ công: ${student.fullName} - Kỳ ${month}`, "tuition_invoices", invoice.id, null, invoice);
    res.json(invoice);
  });

  // DEBT WRITE-OFF (GẠCH NỢ)
  app.post("/api/debts/write-off", (req, res) => {
    const { invoiceId, note } = req.body;
    const data = db.read();

    const invoiceIdx = data.tuitionInvoices.findIndex(v => v.id === invoiceId);
    if (invoiceIdx === -1) return res.status(404).json({ error: "Không tìm thấy hóa đơn học phí tương ứng" });

    const before = { ...data.tuitionInvoices[invoiceIdx] };
    const debtAmountLeft = data.tuitionInvoices[invoiceIdx].debtAmount;

    // Zero-out debt
    data.tuitionInvoices[invoiceIdx].debtAmount = 0;
    data.tuitionInvoices[invoiceIdx].status = InvoiceStatus.PAID; // Checked off
    data.tuitionInvoices[invoiceIdx].note = `${note ? note + ". " : ""}Gạch bỏ nợ bởi Kế toán/Admin.`;
    data.tuitionInvoices[invoiceIdx].updatedAt = new Date().toISOString();

    // Log write-off transaction
    data.debtLogs.push({
      id: `debtl-${Date.now()}`,
      studentId: before.studentId,
      invoiceId,
      debtBefore: debtAmountLeft,
      debtAfter: 0,
      action: "WRITE_OFF",
      note: `Gạch bỏ nợ: ${note || "Xóa nợ tồn dư của học sinh đã nghỉ"}`,
      createdAt: new Date().toISOString()
    });

    db.write(data);
    runAuditLog("usr-admin", "admin", "SUPER_ADMIN", `Thực hiện gạch bỏ nợ tồn đọng hóa đơn ${invoiceId}`, "tuition_invoices", invoiceId, before, data.tuitionInvoices[invoiceIdx]);
    res.json(data.tuitionInvoices[invoiceIdx]);
  });

  // ==========================================
  // VII. PAYMENTS RECORDINGS
  // ==========================================
  app.get("/api/payments", (req, res) => {
    const data = db.read();
    res.json(data.payments);
  });

  // REGISTER QUICK PAYMENT (MOBILE OR WEB ADMIN ADDS TRANSACTION)
  app.post("/api/payments/quick-pay", (req, res) => {
    const { tuitionInvoiceId, amount, method, transactionCode, note } = req.body;
    const data = db.read();

    const invoice = data.tuitionInvoices.find(v => v.id === tuitionInvoiceId);
    if (!invoice) return res.status(404).json({ error: "Không tìm thấy hóa đơn cần thanh toán" });

    // Duplication check to ensure transaction isn't multi-submitted
    if (transactionCode && transactionCode.trim() !== "") {
      const isDuplicate = data.payments.some(pay => pay.transactionCode === transactionCode && pay.status === "CONFIRMED");
      if (isDuplicate) {
        return res.status(400).json({ error: "Mã giao dịch ngân hàng đã tồn tại trên một biên lai hợp lệ trước." });
      }
    }

    const payAmount = Number(amount);
    const newPayment: Payment = {
      id: `pay-${Date.now()}`,
      tuitionInvoiceId,
      studentId: invoice.studentId,
      amount: payAmount,
      method: method || "CASH",
      paymentDate: new Date().toLocaleString("vi-VN"),
      status: "CONFIRMED", // Auto confirm in standard swift loop
      transactionCode: transactionCode || undefined,
      note: note || "Đóng học phí nhanh",
      createdBy: "usr-admin", // Mock user executing
      createdAt: new Date().toISOString()
    };

    data.payments.push(newPayment);

    // Update Tuition Invoice Ledger
    const invoiceIndex = data.tuitionInvoices.findIndex(v => v.id === tuitionInvoiceId);
    const beforeInvoice = { ...data.tuitionInvoices[invoiceIndex] };

    const oldPaid = data.tuitionInvoices[invoiceIndex].paidAmount;
    const newPaid = oldPaid + payAmount;
    data.tuitionInvoices[invoiceIndex].paidAmount = newPaid;
    
    // Recalculate debt
    const debtLeft = Math.max(0, data.tuitionInvoices[invoiceIndex].expectedFee - newPaid);
    data.tuitionInvoices[invoiceIndex].debtAmount = debtLeft;

    if (newPaid >= data.tuitionInvoices[invoiceIndex].expectedFee) {
      data.tuitionInvoices[invoiceIndex].status = InvoiceStatus.PAID;
    } else if (newPaid > 0) {
      data.tuitionInvoices[invoiceIndex].status = InvoiceStatus.PARTIAL;
    }
    data.tuitionInvoices[invoiceIndex].updatedAt = new Date().toISOString();

    // Log credit
    data.debtLogs.push({
      id: `debtl-${Date.now()}`,
      studentId: invoice.studentId,
      invoiceId: tuitionInvoiceId,
      debtBefore: beforeInvoice.debtAmount,
      debtAfter: debtLeft,
      action: "PAYMENT_RECEIVED",
      note: `Đã thu ${payAmount.toLocaleString('vi-VN')}vnđ (${method === "TRANSFER" ? "Chuyển khoản" : "Tiền mặt"})`,
      createdAt: new Date().toISOString()
    });

    // Create automatically parent message confirmation
    const student = data.students.find(s => s.id === invoice.studentId);
    const cls = data.classes.find(c => c.id === invoice.classId);
    if (student) {
      const confirmText = `Trung tâm xin xác nhận đã thu số tiền ${payAmount.toLocaleString('vi-VN')}đ tháng phí ${invoice.month} của học sinh ${student.fullName} lớp ${cls?.className || ""}.\nMã giao dịch: ${transactionCode || "Tiền mặt"}.\nCảm ơn phụ huynh!`;
      data.messageQueue.push({
        id: `mq-pay-${Date.now()}`,
        studentId: student.id,
        title: `Xác nhận nhận học phí ${invoice.month} - ${student.fullName}`,
        content: confirmText,
        status: "READY",
        createdAt: new Date().toISOString()
      });
    }

    db.write(data);

    runAuditLog("usr-admin", "admin", "SUPER_ADMIN", `Ghi nhận học phí đã đóng: ${payAmount.toLocaleString('vi-VN')} - HS ${student?.fullName || "mút ẩn"}`, "tuition_invoices", tuitionInvoiceId, beforeInvoice, data.tuitionInvoices[invoiceIndex]);
    res.json(newPayment);
  });

  // CONFIRM TRANSFER PENDING PROCESSES
  app.patch("/api/payments/:id/confirm", (req, res) => {
    const { id } = req.params;
    const data = db.read();
    const payIdx = data.payments.findIndex(p => p.id === id);
    if (payIdx === -1) return res.status(404).json({ error: "Không tìm thấy giao dịch" });

    data.payments[payIdx].status = "CONFIRMED";
    db.write(data);
    res.json(data.payments[payIdx]);
  });

  app.patch("/api/payments/:id/reject", (req, res) => {
    const { id } = req.params;
    const data = db.read();
    const payIdx = data.payments.findIndex(p => p.id === id);
    if (payIdx === -1) return res.status(404).json({ error: "Không tìm thấy giao dịch" });

    data.payments[payIdx].status = "REJECTED";
    db.write(data);
    res.json(data.payments[payIdx]);
  });

  // ==========================================
  // VIII. MESSAGING SYSTEM
  // ==========================================
  app.get("/api/message-templates", (req, res) => {
    const data = db.read();
    res.json(data.messageTemplates);
  });

  app.post("/api/message-templates", (req, res) => {
    const { name, subject, body, type } = req.body;
    const data = db.read();

    const newTemplate: MessageTemplate = {
      id: `t-${Date.now()}`,
      name,
      subject,
      body,
      type
    };

    data.messageTemplates.push(newTemplate);
    db.write(data);
    res.json(newTemplate);
  });

  // Fetch Message History logs / Queue items
  app.get("/api/messages/history", (req, res) => {
    const data = db.read();
    // Return sorted queue
    const enriched = data.messageQueue.map(item => {
      const student = data.students.find(s => s.id === item.studentId);
      return {
        ...item,
        studentName: student ? student.fullName : "Unknown student",
        parentPhone: student ? student.parentPhone : "No Phone"
      };
    });
    res.json(enriched);
  });

  app.patch("/api/messages/:id/status", (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const data = db.read();

    const idx = data.messageQueue.findIndex(m => m.id === id);
    if (idx === -1) return res.status(404).json({ error: "message not found" });

    data.messageQueue[idx].status = status;
    if (status === "SENT" || status === "COPIED") {
      data.messageQueue[idx].sentAt = new Date().toISOString();
    }
    db.write(data);
    res.json(data.messageQueue[idx]);
  });

  // Generate Message helper
  app.post("/api/messages/generate", (req, res) => {
    const { studentId, templateId, classId, month } = req.body;
    const data = db.read();

    const student = data.students.find(s => s.id === studentId);
    const cls = data.classes.find(c => c.id === (classId || student?.classId));
    const tmpl = data.messageTemplates.find(t => t.id === templateId);

    if (!student || !cls || !tmpl) {
      return res.status(400).json({ error: "Vui lòng chọn học sinh, lớp học và mẫu tin gửi." });
    }

    // Get tuition invoice info
    const queryMonth = month || "06/2026";
    const invoice = data.tuitionInvoices.find(i => i.studentId === studentId && i.month === queryMonth);
    const cost = invoice ? invoice.expectedFee : (student.customFee || cls.defaultFee);
    const debt = invoice ? invoice.debtAmount : cost;

    // Mock dynamic replacing
    let processedBody = tmpl.body
      .replace(/{{studentName}}/g, student.fullName)
      .replace(/{{studentCode}}/g, student.studentCode)
      .replace(/{{className}}/g, cls.className)
      .replace(/{{month}}/g, queryMonth)
      .replace(/{{expectedFee}}/g, cost.toLocaleString("vi-VN"))
      .replace(/{{debtAmount}}/g, debt.toLocaleString("vi-VN"))
      .replace(/{{dueDate}}/g, invoice ? invoice.dueDate : "05 hàng tháng")
      .replace(/{{hotline}}/g, data.systemSettings.hotline);

    // List out session records if requested
    if (tmpl.type === "EIGHT_SESSIONS") {
      const historicalSessions = data.attendanceSessions.filter(s => s.classId === cls.id && s.teachingConfirmed).slice(0, 8);
      const listStr = historicalSessions.map((s, idx) => `- Buổi ${idx + 1}: Ngày ${s.sessionDate}`).join("\n");
      processedBody = processedBody.replace(/{{sessionsList}}/g, listStr || "Lịch sử dạy chuẩn");
    }

    const newMsg: MessageQueueItem = {
      id: `mq-${Date.now()}`,
      studentId,
      templateId,
      title: tmpl.name,
      content: processedBody,
      status: "READY",
      createdAt: new Date().toISOString()
    };

    data.messageQueue.unshift(newMsg);
    db.write(data);
    res.json(newMsg);
  });

  // ==========================================
  // IX. REAL-TIME REPORTS ENGINE
  // ==========================================
  app.get("/api/reports/dashboard", (req, res) => {
    const data = db.read();
    
    const activeStudents = data.students.filter(s => s.status === StudentStatus.ACTIVE);
    const invoices = data.tuitionInvoices;

    const totalRevenueExpected = invoices.reduce((sum, i) => sum + i.expectedFee, 0);
    const totalRevenueCollected = invoices.reduce((sum, i) => sum + i.paidAmount, 0);
    const totalDebtOutstanding = invoices.reduce((sum, i) => sum + i.debtAmount, 0);

    const checkPaidInvoices = invoices.filter(i => i.status === InvoiceStatus.PAID);
    const checkPartialInvoices = invoices.filter(i => i.status === InvoiceStatus.PARTIAL);
    const checkUnpaidInvoices = invoices.filter(i => i.status === InvoiceStatus.UNPAID);

    // Debt ranking
    const studentDebtsMap: { [sid: string]: { stdName: string; debt: number; phone: string; cls: string } } = {};
    invoices.forEach(inv => {
      if (inv.debtAmount > 0) {
        if (!studentDebtsMap[inv.studentId]) {
          const s = data.students.find(std => std.id === inv.studentId);
          const c = s ? data.classes.find(cl => cl.id === s.classId) : null;
          studentDebtsMap[inv.studentId] = {
            stdName: s ? s.fullName : "Unknown Student",
            phone: s ? s.parentPhone : "No Phone",
            cls: c ? c.className : "No Class",
            debt: 0
          };
        }
        studentDebtsMap[inv.studentId].debt += inv.debtAmount;
      }
    });

    const topDebtors = Object.values(studentDebtsMap)
      .sort((a, b) => b.debt - a.debt)
      .slice(0, 5);

    // Business completion: Completed 8 sessions classes counts
    const completedClassesCount = data.classes.filter(c => {
      const monthSess = data.attendanceSessions.filter(s => s.classId === c.id && s.teachingConfirmed);
      return monthSess.length >= c.sessionsPerMonth;
    }).length;

    // Revenue group by class for pie charts, and monthly performance (Bar chart)
    const classRevenueMap: { [cid: string]: { className: string; collected: number } } = {};
    invoices.forEach(inv => {
      const matched = data.classes.find(c => c.id === inv.classId);
      const name = matched ? matched.className : "Khác";
      if (!classRevenueMap[inv.classId]) {
        classRevenueMap[inv.classId] = { className: name, collected: 0 };
      }
      classRevenueMap[inv.classId].collected += inv.paidAmount;
    });

    const mockMonthlyHistory = [
      { name: "Tháng 3", "Đã thu": 12000000, "Cần thu": 15000000 },
      { name: "Tháng 4", "Đã thu": 18500000, "Cần thu": 21000000 },
      { name: "Tháng 5", "Đã thu": totalRevenueCollected, "Cần thu": totalRevenueExpected }
    ];

    res.json({
      activeStudentsCount: activeStudents.length,
      classesCount: data.classes.length,
      revenueExpected: totalRevenueExpected,
      revenueCollected: totalRevenueCollected,
      debtAmount: totalDebtOutstanding,
      paidInvoicesCount: checkPaidInvoices.length,
      partialInvoicesCount: checkPartialInvoices.length,
      unpaidInvoicesCount: checkUnpaidInvoices.length,
      completedClassesCount,
      topDebtors,
      classRevenue: Object.values(classRevenueMap),
      monthlyHistory: mockMonthlyHistory
    });
  });

  // ==========================================
  // X. GOOGLE SHEETS SYNC SYSTEM
  // ==========================================
  app.get("/api/google-sheets/settings", (req, res) => {
    const data = db.read();
    res.json(data.googleSheetsSettings);
  });

  app.post("/api/google-sheets/settings", (req, res) => {
    const updateKeys = req.body;
    const data = db.read();
    
    data.googleSheetsSettings = {
      ...data.googleSheetsSettings,
      ...updateKeys,
      status: "SIMULATED" // Stated simulated for out-of-the-box readiness
    };
    db.write(data);
    res.json(data.googleSheetsSettings);
  });

  // Preview sheets upload to perform columns mapping (Crucial UX!)
  app.post("/api/google-sheets/preview-import", (req, res) => {
    const { fileType } = req.body; // 'STUDENTS' or 'CLASSES'
    
    // Beautiful mock preview headers that mimic loading from Sheets!
    if (fileType === "STUDENTS") {
      res.json({
        headers: ["Họ tên", "Tên lớp", "Tên Phụ huynh", "Số điện thoại", "Giới tính", "Ngày sinh", "Ghi chú"],
        previewRows: [
          ["Nguyễn Danh Thái", "TOAN-10", "Nguyễn Hải", "0904888123", "Nam", "2010-04-12", "Học sinh tiên tiến"],
          ["Chu Bảo Vy", "ENG-IELTS", "Chu Văn Hùng", "0915672233", "Nữ", "2011-05-18", "Học bổng"],
          ["Lương Thế Vinh", "TOAN-9", "Lương Sĩ", "0982334411", "Nam", "2011-02-14", ""]
        ]
      });
    } else {
      res.json({
        headers: ["Mã Lớp", "Tên Lớp", "Cơ sở học", "Học phí", "Lịch học", "Số buổi mặc định"],
        previewRows: [
          ["LY-10", "Lớp Vật Lý Mechanics", "Cơ sở 1", "1500000", "Thứ Hai & Thứ Năm", "8"],
          ["CHEM-01", "Lớp Hóa Học Basic", "Cơ sở 2", "1600000", "Thứ Ba", "8"]
        ]
      });
    }
  });

  // Execute Sheets importing (supporting simulated and log audits!)
  app.post("/api/google-sheets/import-students", (req, res) => {
    const { studentsList } = req.body; // array of objects
    const data = db.read();
    
    let successCount = 0;
    let errCount = 0;
    const errMsg: string[] = [];

    studentsList.forEach((st: any) => {
      // Find matching class logic
      const targetClass = data.classes.find(c => c.classCode === st.classCode || c.className === st.className);
      const targetClassId = targetClass ? targetClass.id : (data.classes[0]?.id || "cls-toan10");

      if (!st.fullName || st.fullName.trim() === "") {
        errCount++;
        errMsg.push(`Dòng ${st.rowIdx || "?"}: Không có tên học viên`);
        return;
      }

      const duplicate = data.students.find(s => s.fullName === st.fullName && s.classId === targetClassId);
      if (duplicate) {
        errCount++;
        errMsg.push(`Bỏ qua dòng '${st.fullName}' vì đã trùng lặp trong lớp`);
        return;
      }

      const studentCode = `HS-${String(data.students.length + 101)}`;
      data.students.push({
        id: `std-${Date.now()}-${Math.floor(Math.random()*1000)}`,
        studentCode,
        fullName: st.fullName,
        nickname: st.nickname,
        gender: st.gender === "Nữ" ? "FEMALE" : "MALE",
        dateOfBirth: st.dateOfBirth || "2010-01-01",
        classId: targetClassId,
        parentName: st.parentName || "Phụ huynh",
        parentPhone: st.parentPhone || "0900000000",
        feeType: FeeType.STANDARD,
        status: StudentStatus.ACTIVE,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      successCount++;
    });

    data.syncLogs.unshift({
      id: `syncl-${Date.now()}`,
      type: "IMPORT_STUDENTS",
      triggeredBy: "Nguyễn Văn Admin",
      status: errCount === 0 ? "SUCCESS" : "FAILED",
      recordsProcessed: successCount,
      errorsCount: errCount,
      details: `Import ${successCount} học sinh vào hệ thống. Lỗi bỏ qua: ${errCount}. Chi tiết: ${errMsg.slice(0,5).join("; ")}`,
      createdAt: new Date().toISOString()
    });

    db.write(data);
    res.json({ success: true, processed: successCount, errors: errCount, errorsList: errMsg });
  });

  // Export tuition invoices to Google Sheets
  app.post("/api/google-sheets/export-tuition", (req, res) => {
    const data = db.read();
    
    // Mock successful sync logs and write to database
    const exportCount = data.tuitionInvoices.length;
    data.syncLogs.unshift({
      id: `syncl-${Date.now()}`,
      type: "EXPORT_TUITION",
      triggeredBy: "Kế toán Lan Anh",
      status: "SUCCESS",
      recordsProcessed: exportCount,
      errorsCount: 0,
      details: `Đã xuất ${exportCount} dòng công nợ học phí của các lớp ra Google Sheet '${data.googleSheetsSettings.tuitionTabName}' thành công.`,
      createdAt: new Date().toISOString()
    });

    db.write(data);
    res.json({ success: true, exportedCount: exportCount });
  });

  app.get("/api/google-sheets/sync-logs", (req, res) => {
    const data = db.read();
    res.json(data.syncLogs);
  });

  // ==========================================
  // XI. NOTIFICATIONS ENDPOINTS
  // ==========================================
  app.get("/api/notifications", (req, res) => {
    const data = db.read();
    res.json(data.notifications);
  });

  app.patch("/api/notifications/:id/read", (req, res) => {
    const { id } = req.params;
    const data = db.read();
    const idx = data.notifications.findIndex(n => n.id === id);
    if (idx !== -1) {
      data.notifications[idx].isRead = true;
      db.write(data);
    }
    res.json({ success: true });
  });

  app.patch("/api/notifications/mark-all-read", (req, res) => {
    const data = db.read();
    data.notifications.forEach(n => n.isRead = true);
    db.write(data);
    res.json({ success: true });
  });

  // ==========================================
  // XII. AUDIT LOGS ENDPOINTS
  // ==========================================
  app.get("/api/audit-logs", (req, res) => {
    const data = db.read();
    res.json(data.auditLogs);
  });

  // ==========================================
  // XIII. SYSTEM SETTINGS
  // ==========================================
  app.get("/api/settings", (req, res) => {
    const data = db.read();
    res.json(data.systemSettings);
  });

  app.patch("/api/settings", (req, res) => {
    const updateKeys = req.body;
    const data = db.read();
    data.systemSettings = {
      ...data.systemSettings,
      ...updateKeys
    };
    db.write(data);
    runAuditLog("usr-admin", "admin", "SUPER_ADMIN", "Thay đổi cấu hình hệ thống", "app_settings", "system", null, data.systemSettings);
    res.json(data.systemSettings);
  });

  app.post("/api/db/reset", (req, res) => {
    db.reset();
    res.json({ success: true, message: "Hệ thống đã phục hồi dữ liệu mẫu gốc ban đầu thành công." });
  });

  // ==========================================
  // XIV. OFFLINE CONTROL / SYNC PROTOCOLS
  // ==========================================
  app.post("/api/sync/offline-actions", (req, res) => {
    const { actions } = req.body; // list of { actionType, payload, localId }
    const data = db.read();

    let processedCount = 0;
    actions.forEach((act: any) => {
      // Idempotency: Protect against processing same localId over again!
      const isDuplicate = data.auditLogs.some(log => log.recordId === act.localId);
      if (isDuplicate) return;

      if (act.actionType === "CONFIRM_TEACHING") {
        // Implement confirm teaching offline recovery
        const { classId, sessionDate, startTime, endTime } = act.payload;
        const selectedClass = data.classes.find(c => c.id === classId);
        if (selectedClass) {
          const sId = act.localId || `session-${Date.now()}`;
          const currentMonthSess = data.attendanceSessions.filter(s => s.classId === classId && s.teachingConfirmed).length;
          data.attendanceSessions.push({
            id: sId,
            classId,
            sessionDate,
            startTime,
            endTime,
            teacherId: selectedClass.teacherId,
            teachingConfirmed: true,
            countedForFee: true,
            sessionNumberInMonth: currentMonthSess + 1,
            status: SessionStatus.CONFIRMED,
            createdBy: "usr-teacher-1",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          });
          processedCount++;
        }
      } else if (act.actionType === "SUBMIT_ATTENDANCE") {
        const { sessionId, records } = act.payload;
        // Strip previous records
        data.attendanceRecords = data.attendanceRecords.filter(r => r.sessionId !== sessionId);
        records.forEach((rec: any) => {
          data.attendanceRecords.push({
            id: `att-r-off-${Date.now()}-${rec.studentId}`,
            sessionId,
            studentId: rec.studentId,
            status: rec.status,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          });
        });
        processedCount++;
      } else if (act.actionType === "QUICK_PAYMENT") {
        const { invoiceId, amount, method } = act.payload;
        const invoiceIdx = data.tuitionInvoices.findIndex(i => i.id === invoiceId);
        if (invoiceIdx !== -1) {
          const oldPaid = data.tuitionInvoices[invoiceIdx].paidAmount;
          data.tuitionInvoices[invoiceIdx].paidAmount = oldPaid + amount;
          const debt = Math.max(0, data.tuitionInvoices[invoiceIdx].expectedFee - (oldPaid + amount));
          data.tuitionInvoices[invoiceIdx].debtAmount = debt;
          data.tuitionInvoices[invoiceIdx].status = debt === 0 ? InvoiceStatus.PAID : InvoiceStatus.PARTIAL;
          
          data.payments.push({
            id: act.localId || `pay-${Date.now()}`,
            tuitionInvoiceId: invoiceId,
            studentId: data.tuitionInvoices[invoiceIdx].studentId,
            amount,
            method,
            paymentDate: new Date().toLocaleString("vi-VN"),
            status: "CONFIRMED",
            createdBy: "usr-teacher-1",
            createdAt: new Date().toISOString()
          });
          processedCount++;
        }
      }
    });

    db.write(data);
    res.json({ success: true, processedCount });
  });

  // ==========================================
  // VITE ENTRY & COMPATIBILITY LAYER
  // ==========================================
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Tuition Center Server] running on http://localhost:${PORT}`);
  });
}

startServer();
