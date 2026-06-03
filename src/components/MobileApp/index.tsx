/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { Class, Student, AttendanceStatus, FeeType } from "../../types.js";
import { 
  Check, 
  Clock, 
  ShieldCheck, 
  AlertTriangle, 
  MessageSquare, 
  Compass, 
  CreditCard, 
  User, 
  Wifi, 
  WifiOff,
  Trash2,
  Settings,
  Activity,
  Plus,
  BookOpen,
  Users
} from "lucide-react";

interface MobileAppProps {
  themeClass?: {
    primary: string;
    bg: string;
    bgHover: string;
    text: string;
    textDark: string;
    textLight: string;
    bgLight: string;
    bgWhiteText: string;
    bgLightHover: string;
    borderLight: string;
    borderActive: string;
    badge: string;
    accent: string;
  };
  settings?: any;
  onSettingsUpdate?: (newS: any) => void;
}

export default function MobileApp({ themeClass, settings, onSettingsUpdate }: MobileAppProps) {
  const theme = themeClass || {
    primary: "orange",
    bg: "bg-orange-500",
    bgHover: "hover:bg-orange-600",
    text: "text-orange-500",
    textLight: "text-orange-400",
    bgLight: "bg-orange-50",
    badge: "bg-orange-500/15 text-orange-600"
  };

  const [classes, setClasses] = useState<Class[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [mbDashboardData, setMbDashboardData] = useState<any>(null);

  // Bottom Navigation tabs: "TODAY" | "ATTENDANCE" | "QUICK_PAY" | "MESSAGES" | "ACCOUNT"
  const [activeTab, setActiveTab] = useState<"TODAY" | "ATTENDANCE" | "QUICK_PAY" | "MESSAGES" | "ACCOUNT">("TODAY");

  // User switcher (for testing Teacher/TA/Accountant)
  const [activeRole, setActiveRole] = useState<"TEACHER" | "ACCOUNTANT">("TEACHER");

  // Sub navigation tabs inside ACCOUNT view: "PROFILE" | "QUAN_LY" | "CAI_DAT"
  const [subAccountTab, setSubAccountTab] = useState<"PROFILE" | "QUAN_LY" | "CAI_DAT">("PROFILE");

  const [activeChartTab, setActiveChartTab] = useState<"FINANCE" | "ATTENDANCE">("FINANCE");

  // Management tab search filters
  const [manageClassSearch, setManageClassSearch] = useState("");
  const [manageStudentSearch, setManageStudentSearch] = useState("");

  // Live system configuration inputs inside Mobile UI
  const [mbCenterName, setMbCenterName] = useState("");
  const [mbHotline, setMbHotline] = useState("");
  const [mbDefaultFee, setMbDefaultFee] = useState<number>(1500000);
  const [mbThemeColor, setMbThemeColor] = useState<"orange" | "blue" | "emerald" | "violet" | "indigo">("orange");

  // Synchronize input controls when system-wide settings load/change
  useEffect(() => {
    if (settings) {
      setMbCenterName(settings.centerName || "");
      setMbHotline(settings.hotline || "");
      setMbDefaultFee(settings.defaultFee || 1500000);
      setMbThemeColor(settings.themeColor || "orange");
    }
  }, [settings]);

  // Offline status simulation
  const [isOnline, setIsOnline] = useState(true);
  const [offlineAttendanceQueue, setOfflineAttendanceQueue] = useState<any[]>([]);

  // Custom dialogs to prevent iframe alert/confirm blocking
  const [confirmDelClassId, setConfirmDelClassId] = useState<string | null>(null);
  const [confirmDelStudentId, setConfirmDelStudentId] = useState<string | null>(null);
  const [mbToastMsg, setMbToastMsg] = useState<string | null>(null);

  // Workflow states - Attendance Taking
  const [selectedClassId, setSelectedClassId] = useState("");
  const [classStudents, setClassStudents] = useState<Student[]>([]);
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split("T")[0]);
  const [sessionNum, setSessionNum] = useState(1);
  const [startTime, setStartTime] = useState("18:00");
  const [endTime, setEndTime] = useState("19:30");
  const [sessionNote, setSessionNote] = useState("");
  const [statusMap, setStatusMap] = useState<{ [stuId: string]: AttendanceStatus }>({});
  const [lateMinutesMap, setLateMinutesMap] = useState<{ [stuId: string]: string }>({});
  const [noteMap, setNoteMap] = useState<{ [stuId: string]: string }>({});
  const [isSavingAttendance, setIsSavingAttendance] = useState(false);

  // Workflow states - Quick Payment taking
  const [payStudentId, setPayStudentId] = useState("");
  const [payAmount, setPayAmount] = useState<number>(0);
  const [payMethod, setPayMethod] = useState<"CASH" | "TRANSFER">("TRANSFER");
  const [payRef, setPayRef] = useState("");
  const [isSavingPayment, setIsSavingPayment] = useState(false);

  // Load backend indices
  const loadMobileData = async () => {
    try {
      setLoading(true);
      const [resC, resS, resD] = await Promise.all([
        fetch("/api/classes"),
        fetch("/api/students"),
        fetch("/api/reports/dashboard").catch(() => null)
      ]);
      const dataC = await resC.json();
      const dataS = await resS.json();
      setClasses(dataC);
      setStudents(dataS);

      if (resD && resD.ok) {
        const dataD = await resD.json();
        setMbDashboardData(dataD);
      }

      if (dataC.length > 0) {
        setSelectedClassId(dataC[0].id);
        fetchClassStudents(dataC[0].id, dataS);
      }
      if (dataS.length > 0) {
        setPayStudentId(dataS[0].id);
      }

      // Check saved offline records
      const cached = localStorage.getItem("offline_attendance_queue");
      if (cached) {
        setOfflineAttendanceQueue(JSON.parse(cached));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClass = (classId: string) => {
    setConfirmDelClassId(classId);
  };

  const executeDeleteClass = async (classId: string) => {
    const clsName = classes.find(c => c.id === classId)?.className || "Lớp này";
    try {
      const res = await fetch(`/api/classes/${classId}`, { method: "DELETE" });
      if (!res.ok) {
        const resp = await res.json();
        throw new Error(resp.error || "Thất bại khi xóa lớp");
      }
      setMbToastMsg(`Đã xóa thành công lớp học "${clsName}"!`);
      setTimeout(() => setMbToastMsg(null), 4500);
      loadMobileData();
    } catch (err: any) {
      setMbToastMsg("Không thể xóa: " + err.message);
      setTimeout(() => setMbToastMsg(null), 4500);
    } finally {
      setConfirmDelClassId(null);
    }
  };

  const handleDeleteStudent = (studentId: string) => {
    setConfirmDelStudentId(studentId);
  };

  const executeDeleteStudent = async (studentId: string) => {
    const stdName = students.find(s => s.id === studentId)?.fullName || "Học sinh này";
    try {
      const res = await fetch(`/api/students/${studentId}`, { method: "DELETE" });
      if (!res.ok) {
        const resp = await res.json();
        throw new Error(resp.error || "Thất bại khi xóa học sinh");
      }
      setMbToastMsg(`Đã xóa học sinh "${stdName}" thành công!`);
      setTimeout(() => setMbToastMsg(null), 4500);
      loadMobileData();
    } catch (err: any) {
      setMbToastMsg("Không thể xóa: " + err.message);
      setTimeout(() => setMbToastMsg(null), 4500);
    } finally {
      setConfirmDelStudentId(null);
    }
  };

  const saveMobileSettings = async (overrideColor?: string) => {
    try {
      const payload = {
        centerName: mbCenterName,
        hotline: mbHotline,
        defaultFee: Number(mbDefaultFee),
        themeColor: overrideColor || mbThemeColor
      };
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("Cập nhật thất bại");
      const updated = await res.json();
      if (onSettingsUpdate) onSettingsUpdate(updated);
      alert("Đồng bộ màu sắc & cài đặt hệ thống từ xa thành công!");
    } catch (e: any) {
      alert("Lỗi lưu cấu hình: " + e.message);
    }
  };

  const fetchClassStudents = (cId: string, fullSList: Student[]) => {
    const list = fullSList.filter(s => s.classId === cId);
    setClassStudents(list);

    // Default all checkmarks to PRESENT
    const defStatus: { [stuId: string]: AttendanceStatus } = {};
    const defLates: { [stuId: string]: string } = {};
    const defNotes: { [stuId: string]: string } = {};

    list.forEach((st) => {
      defStatus[st.id] = AttendanceStatus.PRESENT;
      defLates[st.id] = "";
      defNotes[st.id] = "";
    });

    setStatusMap(defStatus);
    setLateMinutesMap(defLates);
    setNoteMap(defNotes);
  };

  useEffect(() => {
    loadMobileData();
  }, []);

  const handleClassSelectionChange = (cId: string) => {
    setSelectedClassId(cId);
    fetchClassStudents(cId, students);
  };

  const handleToggleOnline = () => {
    const nextOnlineState = !isOnline;
    setIsOnline(nextOnlineState);
    if (nextOnlineState && offlineAttendanceQueue.length > 0) {
      alert(`Đang có kết nối mạng Internet trở lại! Đồng bộ và xử lý ${offlineAttendanceQueue.length} bản ghi điểm danh Offline lưu tạm.`);
      triggerSyncOfflineQueue();
    }
  };

  const triggerSyncOfflineQueue = async () => {
    try {
      // Loop offline queue and submit to real server one by one
      for (const item of offlineAttendanceQueue) {
        await fetch("/api/attendance-sessions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(item)
        });
      }
      localStorage.removeItem("offline_attendance_queue");
      setOfflineAttendanceQueue([]);
      alert("Đã đồng bộ toàn bộ hàng chờ lên hệ thống chính thức thành công!");
      loadMobileData();
    } catch (err) {
      console.error(err);
      alert("Lỗi đồng bộ hóa dữ liệu từ hàng chờ.");
    }
  };

  // Submit took attendance
  const submitAttendance = async () => {
    if (classStudents.length === 0) {
      alert("Lớp học trống không có học sinh nào.");
      return;
    }

    const records = classStudents.map(st => ({
      studentId: st.id,
      status: statusMap[st.id],
      lateMinutes: statusMap[st.id] === AttendanceStatus.LATE ? Number(lateMinutesMap[st.id] || 0) : undefined,
      note: noteMap[st.id] || undefined
    }));

    const payload = {
      classId: selectedClassId,
      sessionDate: attendanceDate,
      sessionNumberInMonth: Number(sessionNum),
      startTime,
      endTime,
      note: sessionNote,
      records
    };

    if (!isOnline) {
      // Offline implementation - App queue! (Test 17)
      const nextQueue = [...offlineAttendanceQueue, payload];
      setOfflineAttendanceQueue(nextQueue);
      localStorage.setItem("offline_attendance_queue", JSON.stringify(nextQueue));
      alert("⚠️ Thiết bị hiện không kết nối Internet. Đã lưu phiếu điểm danh tạm thời vào hàng chờ ngoại tuyến (Offline Queue)!");
      return;
    }

    try {
      setIsSavingAttendance(true);
      const res = await fetch("/api/attendance-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.error || "Gặp sự cố lưu trữ");
      }

      alert("Lấy điểm danh thành công! Hệ thống đã ghi nhận nhật ký của giáo viên.");
      setSessionNote("");
      loadMobileData();
      setActiveTab("TODAY");
    } catch (err: any) {
      alert("Lỗi: " + err.message);
    } finally {
      setIsSavingAttendance(false);
    }
  };

  // Quick Payment submit
  const submitQuickPay = async () => {
    const finalAmt = Number(payAmount);
    if (finalAmt <= 0) {
      alert("Số tiền nộp phải lớn hơn 0");
      return;
    }

    // Attempt to search matches invoice for student
    try {
      setIsSavingPayment(true);
      const resInvoice = await fetch(`/api/students/${payStudentId}/active-invoice`);
      const inv = await resInvoice.json();

      if (!resInvoice.ok || !inv) {
        throw new Error("Không tìm thấy học phí nợ chu kỳ này cho học sinh đã chọn.");
      }

      const resPay = await fetch("/api/payments/quick-pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tuitionInvoiceId: inv.id,
          amount: finalAmt,
          method: payMethod,
          transactionCode: payMethod === "TRANSFER" ? payRef.toUpperCase().trim() : undefined,
          note: "Thu phí nhanh qua điện thoại di động"
        })
      });

      if (!resPay.ok) {
        const error = await resPay.json();
        throw new Error(error.error || "Lỗi đóng phí");
      }

      alert("Ghi nhận đóng phí di động thành công! Nhận tiền và cập nhật dư nợ hoàn tất.");
      setPayAmount(0);
      setPayRef("");
      loadMobileData();
    } catch (err: any) {
      alert("Lỗi: " + err.message);
    } finally {
      setIsSavingPayment(false);
    }
  };

  const getStatusButtonClass = (st: AttendanceStatus, target: AttendanceStatus) => {
    if (st !== target) return "bg-slate-50 border-slate-200 text-slate-500 font-semibold";
    switch (target) {
      case AttendanceStatus.PRESENT: return "bg-emerald-500 text-white font-bold border-emerald-500";
      case AttendanceStatus.ABSENT: return "bg-red-500 text-white font-bold border-red-500";
      case AttendanceStatus.LATE: return "bg-amber-500 text-white font-bold border-amber-500";
      case AttendanceStatus.EXCUSED: return "bg-slate-600 text-white font-bold border-slate-600";
    }
  };

  const selectedStudentData = students.find(s => s.id === payStudentId);

  return (
    <div className="flex justify-center items-start bg-transparent py-2 max-w-sm mx-auto" id="mobile-viewport">
      {/* Sleek Mobile Device Container - Black Onyx bezel */}
      <div className="w-[360px] bg-slate-900 rounded-[42px] p-2.5 shadow-2xl border-[6px] border-slate-800 relative overflow-hidden">
        {/* Device Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-5 bg-slate-800 rounded-b-xl flex items-center justify-center z-50">
          <div className="w-8 h-1 bg-slate-700 rounded-full"></div>
        </div>

        {/* Inner Phone Screen */}
        <div className="w-full bg-white h-[660px] rounded-[32px] overflow-hidden flex flex-col justify-between relative shadow-inner border border-slate-800/20">
          
          {/* Brand bar / top status - Upgraded to match Sleek theme color */}
          <div className="bg-[#1E293B] text-white px-4 py-3 flex justify-between items-center select-none pt-4">
            <div className="flex items-center gap-1.5">
              <span className={`text-[10px] ${theme.bg} text-white px-2 py-0.5 rounded-full font-bold`}>STA Staff</span>
              <span className="text-xs font-bold text-slate-200 text-ellipsis break-words max-w-[110px]">{activeRole === "TEACHER" ? "GV Minh Hằng" : "KT Phương Thảo"}</span>
            </div>

            <div className="flex items-center space-x-2">
              {/* Online toggler (Simulate Offline Test 17) */}
              <button
                onClick={handleToggleOnline}
                className={`p-1 rounded-md text-[10px] font-extrabold flex items-center gap-1 transition ${
                  isOnline ? "bg-emerald-500/20 text-emerald-400" : "bg-red-500/20 text-red-400"
                }`}
              >
                {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
                {isOnline ? "ONLINE" : "OFFLINE"}
              </button>
              <select
                value={activeRole}
                onChange={(e) => setActiveRole(e.target.value as any)}
                className="bg-slate-800 text-[10px] font-bold border border-slate-700 px-1 py-0.5 rounded text-slate-350 outline-none"
              >
                <option value="TEACHER">GV/TA</option>
                <option value="ACCOUNTANT">Thu Ngân</option>
              </select>
            </div>
          </div>

        {/* Offline cache warning alert bar */}
        {offlineAttendanceQueue.length > 0 && (
          <div className="bg-amber-500 text-slate-950 text-[11px] px-3 py-1 text-center font-bold flex justify-between items-center">
            <span>⚠️ Đang lưu {offlineAttendanceQueue.length} phiếu điểm danh ngoại tuyến (Offline)</span>
            {isOnline && (
              <button onClick={triggerSyncOfflineQueue} className="bg-slate-900 text-white font-extrabold text-[9px] px-1.5 py-0.5 rounded">
                Đồng bộ ngay
              </button>
            )}
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 p-4 overflow-y-auto max-h-[500px]">

          {/* LOADING STATE */}
          {loading ? (
            <div className="flex items-center justify-center p-12">
              <div className={`animate-spin rounded-full h-8 w-8 border-t-2 ${theme.text}`}></div>
            </div>
          ) : (
            <>
               {/* TAB 1: TODAY MODULE */}
              {activeTab === "TODAY" && (
                <div className="space-y-4">
                  <div className="bg-gradient-to-tr from-slate-900 to-indigo-950 p-4 rounded-2xl text-white">
                    <span className={`text-[10px] uppercase font-bold ${theme.textLight} tracking-wider`}>Hôm nay</span>
                    <h2 className="text-sm font-bold mt-1">Lịch dạy hiện tại của bạn</h2>
                    <p className="text-[11px] text-slate-400 mt-1">Hệ thống có {classes.length} lớp học hoạt động đợt này</p>
                  </div>

                  {/* MINI CHARTS SECTOR */}
                  <div className="bg-slate-50 border border-slate-150 rounded-2xl p-3.5 space-y-2.5">
                    <div className="flex justify-between items-center pb-2 border-b border-indigo-100">
                      <span className="text-[10px] font-black text-slate-700 uppercase tracking-wider flex items-center gap-1">
                        <Activity className={`w-3.5 h-3.5 ${theme.text}`} />
                        Biểu đồ di động
                      </span>
                      <div className="flex gap-1">
                        <button
                          onClick={() => setActiveChartTab("FINANCE")}
                          className={`text-[9.5px] px-2 py-0.5 rounded font-extrabold transition duration-150 ${activeChartTab === "FINANCE" ? `${theme.badge} border border-transparent` : "bg-slate-200 text-slate-500 hover:bg-slate-350"}`}
                        >
                          Tài chính
                        </button>
                        <button
                          onClick={() => setActiveChartTab("ATTENDANCE")}
                          className={`text-[9.5px] px-2 py-0.5 rounded font-extrabold transition duration-150 ${activeChartTab === "ATTENDANCE" ? `${theme.badge} border border-transparent` : "bg-slate-200 text-slate-500 hover:bg-slate-350"}`}
                        >
                          Chuyên cần
                        </button>
                      </div>
                    </div>

                    {activeChartTab === "FINANCE" ? (
                      <div className="space-y-2">
                        {(() => {
                          const collected = mbDashboardData?.revenueCollected || 15000000;
                          const debt = mbDashboardData?.debtAmount || 7500000;
                          const total = collected + debt;
                          const percent = total > 0 ? Math.round((collected / total) * 100) : 0;
                          return (
                            <div>
                              <div className="flex justify-between text-[10px] text-slate-500 font-extrabold">
                                <span>Đã thu: <strong className="text-emerald-600 font-mono">{collected.toLocaleString()}đ</strong></span>
                                <span>Nợ: <strong className="text-rose-600 font-mono">{debt.toLocaleString()}đ</strong></span>
                              </div>
                              <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden mt-1.5 flex shadow-inner">
                                <div style={{ width: `${percent}%` }} className="bg-emerald-500 h-full transition-all duration-300" />
                                <div style={{ width: `${100 - percent}%` }} className="bg-rose-400 h-full transition-all duration-300" />
                              </div>
                              <div className="flex justify-between items-center text-[10px] text-slate-400 mt-2">
                                <span className="font-medium">Chỉ số hoàn thành nợ:</span>
                                <span className="font-black text-slate-700">{percent}% Đã thu</span>
                              </div>

                              {/* Live SVG Sparkline line graph */}
                              <div className="pt-2">
                                <span className="text-[9px] text-slate-400 uppercase tracking-widest block font-bold mb-1">Xu hướng thu 5 tháng</span>
                                <svg viewBox="0 0 300 60" className="w-full h-11 overflow-visible">
                                  <defs>
                                    <linearGradient id="mbChartGrad" x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.25"/>
                                      <stop offset="100%" stopColor="#fff" stopOpacity="0"/>
                                    </linearGradient>
                                  </defs>
                                  <line x1="0" y1="10" x2="300" y2="10" stroke="#f1f5f9" strokeDasharray="2,2" />
                                  <line x1="0" y1="35" x2="300" y2="35" stroke="#f1f5f9" strokeDasharray="2,2" />
                                  <line x1="0" y1="58" x2="300" y2="58" stroke="#cbd5e1" />
                                  <path d="M 5,50 Q 75,18 150,42 T 295,14 L 295,58 L 5,58 Z" fill="url(#mbChartGrad)" />
                                  <path d="M 5,50 Q 75,18 150,42 T 295,14" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
                                  <circle cx="295" cy="14" r="3.5" className="fill-white" stroke="#10b981" strokeWidth="2.5" />
                                  <text x="5" y="55" className="text-[7.5px] fill-slate-400 font-mono">T1</text>
                                  <text x="75" y="55" className="text-[7.5px] fill-slate-400 font-mono">T2</text>
                                  <text x="150" y="55" className="text-[7.5px] fill-slate-400 font-mono">T3</text>
                                  <text x="225" y="55" className="text-[7.5px] fill-slate-400 font-mono">T4</text>
                                  <text x="280" y="55" className="text-[7.5px] fill-slate-500 font-bold">T5</text>
                                </svg>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="flex items-center justify-around gap-2.5 py-1">
                          <svg width="68" height="68" viewBox="0 0 36 36" className="transform -rotate-90">
                            <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f1f5f9" strokeWidth="3" />
                            <circle cx="18" cy="18" r="15.915" fill="none" stroke="#10B981" strokeWidth="3.5" strokeDasharray="80 20" strokeDashoffset="0" />
                            <circle cx="18" cy="18" r="15.915" fill="none" stroke="#EF4444" strokeWidth="3.5" strokeDasharray="12 88" strokeDashoffset="-80" />
                            <circle cx="18" cy="18" r="15.915" fill="none" stroke="#F59E0B" strokeWidth="3.5" strokeDasharray="8 92" strokeDashoffset="-92" />
                            <text x="18" y="20.5" className="text-[6.5px] font-black fill-slate-600" textAnchor="middle">
                              Sĩ số %
                            </text>
                          </svg>

                          <div className="space-y-1 text-[9.5px] font-bold text-slate-600 flex-1 pl-1">
                            <div className="flex justify-between items-center">
                              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 block"></span> Đi học đủ (80%)</span>
                              <span className="text-slate-400 font-mono">75%</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500 block"></span> Vắng học (12%)</span>
                              <span className="text-slate-400 font-mono">15%</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500 block"></span> Muôn trễ (8%)</span>
                              <span className="text-slate-400 font-mono">10%</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <span className="text-xs font-bold text-slate-500 block uppercase tracking-wider">Lớp học giao phó</span>
                  <div className="space-y-3">
                    {classes.map((cls) => (
                      <div key={cls.id} className="p-3.5 bg-slate-50 border border-slate-150 rounded-xl flex justify-between items-center hover:bg-slate-100/50">
                        <div>
                          <span className={`text-[9px] font-bold ${theme.badge} px-1.5 py-0.5 rounded font-mono uppercase`}>{cls.classCode}</span>
                          <h4 className="text-xs font-extrabold text-slate-800 mt-1">{cls.className}</h4>
                          <span className="text-[10px] text-slate-400 block mt-0.5">Giờ: {cls.schedule} • {cls.room}</span>
                        </div>
                        <button
                          onClick={() => {
                            handleClassSelectionChange(cls.id);
                            setActiveTab("ATTENDANCE");
                          }}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] px-3 py-2 rounded-lg"
                        >
                          Điểm danh
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 2: DETAILED ATTENDANCE WORKFLOW */}
              {activeTab === "ATTENDANCE" && (
                <div className="space-y-4">
                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase">1. Chọn lớp học</h3>
                    <select
                      value={selectedClassId}
                      onChange={(e) => handleClassSelectionChange(e.target.value)}
                      className="w-full text-xs font-bold border border-slate-200 px-3 py-2.5 rounded-xl bg-slate-50 mt-1 text-slate-700"
                    >
                      {classes.map(c => (
                        <option key={c.id} value={c.id}>{c.className} ({c.classCode})</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-0.5">Ngày học</label>
                      <input
                        type="date"
                        value={attendanceDate}
                        onChange={(e) => setAttendanceDate(e.target.value)}
                        className="w-full border border-slate-200 px-2 py-2 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-0.5">Buổi số lẻ</label>
                      <input
                        type="number"
                        value={sessionNum}
                        onChange={(e) => setSessionNum(Number(e.target.value))}
                        className="w-full border border-slate-200 px-2 py-2 rounded-lg text-center"
                        min={1}
                      />
                    </div>
                  </div>

                  {/* Class student rows */}
                  <div className="space-y-3.5 pt-2">
                    <h4 className="text-xs font-bold text-slate-500 uppercase flex justify-between">
                      <span>2. Danh sách học sinh ({classStudents.length})</span>
                      <span className="text-[10px] text-emerald-600">Trượt ngang nếu đủ</span>
                    </h4>

                    {classStudents.length > 0 ? (
                      classStudents.map((st) => {
                        const status = statusMap[st.id] || AttendanceStatus.PRESENT;
                        
                        return (
                          <div key={st.id} className="p-3 bg-slate-50 border border-slate-150 rounded-xl space-y-2">
                            <div className="flex justify-between items-center text-xs">
                              <div>
                                <span className="font-extrabold text-slate-800">{st.fullName}</span>
                                {st.nickname && <span className="text-slate-400 text-[10px] ml-1">({st.nickname})</span>}
                              </div>
                              <span className="text-[9px] text-slate-400 font-mono">{st.studentCode}</span>
                            </div>

                            {/* Options action buttons */}
                            <div className="grid grid-cols-4 gap-1">
                              <button
                                onClick={() => setStatusMap({ ...statusMap, [st.id]: AttendanceStatus.PRESENT })}
                                className={`text-[10px] py-1 px-1 rounded-md border text-center transition ${getStatusButtonClass(status, AttendanceStatus.PRESENT)}`}
                              >
                                Có mặt
                              </button>
                              <button
                                onClick={() => setStatusMap({ ...statusMap, [st.id]: AttendanceStatus.ABSENT })}
                                className={`text-[10px] py-1 px-1 rounded-md border text-center transition ${getStatusButtonClass(status, AttendanceStatus.ABSENT)}`}
                              >
                                Vắng
                              </button>
                              <button
                                onClick={() => setStatusMap({ ...statusMap, [st.id]: AttendanceStatus.LATE })}
                                className={`text-[10px] py-1 px-1 rounded-md border text-center transition ${getStatusButtonClass(status, AttendanceStatus.LATE)}`}
                              >
                                Muộn
                              </button>
                              <button
                                onClick={() => setStatusMap({ ...statusMap, [st.id]: AttendanceStatus.EXCUSED })}
                                className={`text-[10px] py-1 px-1 rounded-md border text-center transition ${getStatusButtonClass(status, AttendanceStatus.EXCUSED)}`}
                              >
                                Phép
                              </button>
                            </div>

                            {status === AttendanceStatus.LATE && (
                              <input
                                type="number"
                                placeholder="Đến muộn bao nhiêu phút? (E.g. 15)"
                                value={lateMinutesMap[st.id] || ""}
                                onChange={(e) => setLateMinutesMap({ ...lateMinutesMap, [st.id]: e.target.value })}
                                className="w-full text-[10px] border border-slate-200 rounded p-1"
                              />
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-xs text-slate-400 italic text-center py-6">Chưa có học sinh trong lớp này.</p>
                    )}
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block mb-1">Ghi chú / Nhận xét tổng chung buổi học</label>
                    <textarea
                      value={sessionNote}
                      onChange={(e) => setSessionNote(e.target.value)}
                      placeholder="Các em làm bài kiểm tra 15p chương 1..."
                      className="w-full text-xs border border-slate-200 p-2 rounded-lg h-12"
                    />
                  </div>

                  <button
                    onClick={submitAttendance}
                    disabled={isSavingAttendance}
                    className="w-full bg-slate-900 border hover:bg-slate-800 text-white font-bold text-xs py-3 rounded-xl transition"
                  >
                    {isSavingAttendance ? "Đang ghi nhận..." : "Xác nhận & Lưu điểm danh (Biểu mẫu)"}
                  </button>
                </div>
              )}

              {/* TAB 3: QUICK FEES / THU HỌC PHÍ DI ĐỘNG */}
              {activeTab === "QUICK_PAY" && (
                <div className="space-y-4">
                  <div className="bg-emerald-50/70 p-4 border border-emerald-100 rounded-2xl">
                    <span className="text-[10px] text-emerald-600 font-extrabold uppercase">Thu Ngân Thu học phí nhanh</span>
                    <h3 className="text-xs font-bold text-emerald-800 mt-1">Đăng ký phiếu nộp học phí nhanh khi phụ huynh gởi trực tiếp</h3>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-600 block mb-1">Chọn học viên nộp *</label>
                    <select
                      value={payStudentId}
                      onChange={(e) => setPayStudentId(e.target.value)}
                      className="w-full text-xs border border-slate-200 px-3 py-2.5 rounded-xl bg-slate-50 text-slate-800 font-semibold"
                    >
                      {students.map(s => (
                        <option key={s.id} value={s.id}>{s.fullName} ({s.studentCode})</option>
                      ))}
                    </select>

                    {selectedStudentData && (
                      <div className="mt-2 text-[10px] text-indigo-700 bg-indigo-50/50 p-2 rounded-lg font-medium">
                        Mức thu mặc định cơ bản. Phụ huynh: {selectedStudentData.parentName} ({selectedStudentData.parentPhone})
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-600 block mb-1">Số tiền thu thực nhận (VNĐ) *</label>
                    <input
                      type="number"
                      value={payAmount}
                      onChange={(e) => setPayAmount(Number(e.target.value))}
                      placeholder="E.g. 1500000"
                      className="w-full text-xs font-mono font-bold border border-slate-200 px-3 py-2.5 rounded-xl focus:outline-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-600 block mb-1">Phương pháp giao dịch *</label>
                    <select
                      value={payMethod}
                      onChange={(e: any) => setPayMethod(e.target.value)}
                      className="w-full text-xs border border-slate-200 px-3 py-2.5 rounded-xl font-semibold"
                    >
                      <option value="TRANSFER">Chuyển khoản / Quét QR ngân hàng</option>
                      <option value="CASH">Nộp tiền mặt trực tiếp</option>
                    </select>
                  </div>

                  {payMethod === "TRANSFER" && (
                    <div>
                      <label className="text-xs font-bold text-slate-600 block mb-1">Mã đối chiếu chuyển khoản (FT/Transaction code) *</label>
                      <input
                        type="text"
                        value={payRef}
                        onChange={(e) => setPayRef(e.target.value)}
                        placeholder="E.g FT001"
                        className="w-full text-xs font-mono uppercase border border-slate-200 px-3 py-2.5 rounded-xl"
                      />
                    </div>
                  )}

                  <button
                    onClick={submitQuickPay}
                    disabled={isSavingPayment}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs py-3 rounded-xl transition shadow-sm mt-2"
                  >
                    {isSavingPayment ? "Đang xử lý..." : "Xác nhận đóng phí di động"}
                  </button>
                </div>
              )}

              {/* TAB 4: BULLETINS AND TEMPLATES FOR SMS */}
              {activeTab === "MESSAGES" && (
                <div className="space-y-4">
                  <span className="text-xs font-bold text-slate-500 block uppercase">Danh bạ SMS nhanh cho phụ huynh</span>
                  
                  <div className="space-y-3">
                    {students.map((st) => (
                      <div key={st.id} className="p-3 bg-slate-50 border border-slate-150 rounded-xl space-y-1 text-xs">
                        <div className="flex justify-between items-center font-bold text-slate-800">
                          <span>{st.fullName}</span>
                          <span className="text-[10px] text-slate-400 font-mono">{st.parentPhone}</span>
                        </div>
                        <p className="text-[10px] text-slate-500">Phụ huynh: {st.parentName}</p>
                        <button
                          onClick={() => {
                            const text = `Kính gửi Phụ huynh em ${st.fullName},\nChúng tôi xin thông báo tình hình học tập và chuyên cần của em trong kỳ học vừa qua hoàn thành tốt.\nTrân trọng cảm ơn!`;
                            navigator.clipboard.writeText(text);
                            alert(`Đã sao chép SMS nhanh cho em ${st.fullName} vào bộ nhớ tạm!`);
                          }}
                          className="bg-slate-900 text-white text-[10px] font-bold px-2.5 py-1 rounded-md mt-1.5"
                        >
                          Copy tin mừng nhắn gửi
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: PROFILE, SYSTEM SETTINGS & DEV DELETIONS */}
              {activeTab === "ACCOUNT" && (
                <div className="space-y-4 text-xs text-slate-700">
                  {/* Account Header Navigation tabs */}
                  <div className="flex border-b border-slate-200 pb-1 justify-between gap-1">
                    <button
                      onClick={() => setSubAccountTab("PROFILE")}
                      className={`flex-grow text-center py-1.5 font-extrabold transition ${subAccountTab === "PROFILE" ? "text-indigo-600 border-b-2 border-indigo-600 font-black" : "text-slate-400"}`}
                    >
                      Cá nhân
                    </button>
                    <button
                      onClick={() => setSubAccountTab("QUAN_LY")}
                      className={`flex-grow text-center py-1.5 font-extrabold transition ${subAccountTab === "QUAN_LY" ? "text-indigo-600 border-b-2 border-indigo-600 font-black" : "text-slate-400"}`}
                    >
                      Dữ liệu
                    </button>
                    <button
                      onClick={() => setSubAccountTab("CAI_DAT")}
                      className={`flex-grow text-center py-1.5 font-extrabold transition ${subAccountTab === "CAI_DAT" ? "text-indigo-600 border-b-2 border-indigo-600 font-black" : "text-slate-400"}`}
                    >
                      Cài đặt
                    </button>
                  </div>

                  {/* PANEL 5A: PERSONAL PROFILE */}
                  {subAccountTab === "PROFILE" && (
                    <div className="text-center py-4 space-y-4">
                      <div className="w-16 h-16 bg-slate-200 text-slate-700 font-black flex items-center justify-center rounded-full mx-auto text-xl uppercase">
                        {activeRole === "TEACHER" ? "GV" : "TN"}
                      </div>
                      <div>
                        <h3 className="font-extrabold text-sm text-slate-800 mt-2">
                          {activeRole === "TEACHER" ? "Cô Nguyễn Minh Hằng" : "Thu ngân Trần Phương Thảo"}
                        </h3>
                        <p className="text-slate-400 mt-1">Vai trò hệ thống: {activeRole}</p>
                        <p className="text-slate-400 mt-0.5">Mã số thiết bị di động: #{activeRole === "TEACHER" ? "M-991" : "M-224"}</p>
                      </div>
                      <div className="pt-6 border-t border-slate-100">
                        <button
                          onClick={() => {
                            alert("Đăng xuất thành công khỏi thiết bị di động.");
                          }}
                          className="text-red-500 font-bold border border-red-200 px-4 py-2 rounded-xl"
                        >
                          Đăng xuất thiết bị
                        </button>
                      </div>
                    </div>
                  )}

                  {/* PANEL 5B: DATABASE OPERATIONS & DELETIONS */}
                  {subAccountTab === "QUAN_LY" && (
                    <div className="space-y-4 text-left">
                      <div className="bg-rose-50 border border-rose-100 p-3 rounded-xl">
                        <span className="text-[10px] text-rose-500 font-extrabold uppercase">Thao tác Quản trị</span>
                        <h4 className="text-[11px] font-bold text-slate-700 mt-1">Xóa các mục rác trực tiếp từ mô phỏng:</h4>
                      </div>

                      {/* SUB-SECTION 1: CLASSES MANAGER */}
                      <div className="space-y-2">
                        <span className="font-black text-slate-750 flex items-center gap-1">
                          <BookOpen className="w-3.5 h-3.5 text-indigo-505 text-indigo-500" />
                          Xóa Lớp học ({classes.length})
                        </span>
                        <input
                          type="text"
                          placeholder="Tìm nhanh lớp..."
                          value={manageClassSearch}
                          onChange={(e) => setManageClassSearch(e.target.value)}
                          className="w-full border border-slate-200 p-2 rounded-lg text-xs"
                        />
                        <div className="max-h-[140px] overflow-y-auto space-y-2 border border-slate-100 rounded-xl p-2 bg-slate-50">
                          {classes.filter(c => c.className.toLowerCase().includes(manageClassSearch.toLowerCase()) || c.classCode.toLowerCase().includes(manageClassSearch.toLowerCase())).length > 0 ? (
                            classes
                              .filter(c => c.className.toLowerCase().includes(manageClassSearch.toLowerCase()) || c.classCode.toLowerCase().includes(manageClassSearch.toLowerCase()))
                              .map(c => (
                                <div key={c.id} className="flex justify-between items-center bg-white p-2 rounded-lg border border-slate-10 shadow-sm text-xs">
                                  <div>
                                    <div className="font-extrabold text-slate-800">{c.className}</div>
                                    <div className="text-[9px] text-slate-400 font-mono">{c.classCode} • {c.room}</div>
                                  </div>
                                  <button
                                    onClick={() => handleDeleteClass(c.id)}
                                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition"
                                    title="Xóa lớp học"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))
                          ) : (
                            <p className="text-[10px] text-slate-400 italic text-center py-2">Không có kết quả lớp tìm thấy</p>
                          )}
                        </div>
                      </div>

                      {/* SUB-SECTION 2: STUDENTS MANAGER */}
                      <div className="space-y-2 pt-2 border-t border-slate-100">
                        <span className="font-black text-slate-750 flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-emerald-500" />
                          Xóa Học sinh ({students.length})
                        </span>
                        <input
                          type="text"
                          placeholder="Tìm học sinh cần gỡ bỏ..."
                          value={manageStudentSearch}
                          onChange={(e) => setManageStudentSearch(e.target.value)}
                          className="w-full border border-slate-200 p-2 rounded-lg text-xs"
                        />
                        <div className="max-h-[160px] overflow-y-auto space-y-2 border border-slate-100 rounded-xl p-2 bg-slate-50">
                          {students.filter(s => s.fullName.toLowerCase().includes(manageStudentSearch.toLowerCase()) || s.studentCode.toLowerCase().includes(manageStudentSearch.toLowerCase())).length > 0 ? (
                            students
                              .filter(s => s.fullName.toLowerCase().includes(manageStudentSearch.toLowerCase()) || s.studentCode.toLowerCase().includes(manageStudentSearch.toLowerCase()))
                              .map(s => (
                                <div key={s.id} className="flex justify-between items-center bg-white p-2 rounded-lg border border-slate-10 shadow-sm text-xs">
                                  <div>
                                    <div className="font-extrabold text-slate-800">{s.fullName}</div>
                                    <div className="text-[9px] text-slate-400 font-mono">{s.studentCode} • Phụ huynh: {s.parentName}</div>
                                  </div>
                                  <button
                                    onClick={() => handleDeleteStudent(s.id)}
                                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition"
                                    title="Xóa học sinh"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))
                          ) : (
                            <p className="text-[10px] text-slate-400 italic text-center py-2">Không có học sinh phù hợp tìm thấy</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* PANEL 5C: LIVE SYSTEM SETTINGS CONFIG */}
                  {subAccountTab === "CAI_DAT" && (
                    <div className="space-y-3 pt-1 text-left">
                      <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-xl flex items-center gap-2">
                        <Settings className="w-4.5 h-4.5 text-indigo-600" />
                        <div>
                          <h4 className="text-[11px] font-extrabold text-indigo-950 uppercase">Cài đặt trực quan</h4>
                          <p className="text-[9.5px] text-indigo-700">Đồng bộ tức thì lên thiết bị & Web Admin.</p>
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        <div>
                          <label className="text-[10px] font-black text-slate-500 uppercase block mb-1">Tên Trung tâm</label>
                          <input
                            type="text"
                            value={mbCenterName}
                            onChange={(e) => setMbCenterName(e.target.value)}
                            placeholder="Trung tâm đào tạo"
                            className="w-full border border-slate-200 p-2 rounded-lg text-xs font-bold focus:ring-1 focus:ring-indigo-400"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-black text-slate-500 uppercase block mb-1">Hotline liên hệ</label>
                          <input
                            type="text"
                            value={mbHotline}
                            onChange={(e) => setMbHotline(e.target.value)}
                            placeholder="1900 xxxx"
                            className="w-full border border-slate-200 p-2 rounded-lg text-xs font-mono font-semibold"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-black text-slate-500 uppercase block mb-1">Học phí chuẩn mỗi kì (VNĐ)</label>
                          <input
                            type="number"
                            value={mbDefaultFee}
                            onChange={(e) => setMbDefaultFee(Number(e.target.value))}
                            className="w-full border border-slate-200 p-2 rounded-lg text-xs font-mono font-bold"
                          />
                        </div>

                        {/* LIVE SYSTEM THEME COLOR PICKER */}
                        <div>
                          <label className="text-[10px] font-black text-slate-500 uppercase block mb-1.5">Màu sơn/Vỏ chủ đạo</label>
                          <div className="flex gap-2.5 items-center justify-between bg-slate-50 border border-slate-150 p-2 rounded-xl">
                            {[
                              { key: "orange", bg: "bg-orange-500", label: "Cam" },
                              { key: "blue", bg: "bg-blue-600", label: "Lam" },
                              { key: "emerald", bg: "bg-emerald-600", label: "Lục" },
                              { key: "violet", bg: "bg-violet-600", label: "Tím" },
                              { key: "indigo", bg: "bg-indigo-600", label: "Chàm" }
                            ].map((clr) => (
                              <button
                                key={clr.key}
                                onClick={() => {
                                  setMbThemeColor(clr.key as any);
                                  saveMobileSettings(clr.key);
                                }}
                                className={`w-7 h-7 rounded-full ${clr.bg} flex items-center justify-center text-white font-bold transition transform active:scale-95 ${mbThemeColor === clr.key ? "ring-4 ring-slate-900/30 scale-110" : ""}`}
                                title={clr.label}
                              >
                                {mbThemeColor === clr.key && <Check className="w-3.5 h-3.5" />}
                              </button>
                            ))}
                          </div>
                        </div>

                        <button
                          onClick={() => saveMobileSettings()}
                          className={`w-full ${theme.bg} hover:opacity-90 text-white font-extrabold py-2.5 rounded-xl transition shadow-md flex items-center justify-center gap-1.5 mt-4`}
                        >
                          <Settings className="w-3.5 h-3.5" />
                          Lưu & Đồng bộ Hệ thống
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Bottom tab bar items */}
        <div className="bg-slate-50 border-t border-slate-200 flex justify-around py-2.5 select-none text-[9px] font-bold text-slate-400">
          <button
            onClick={() => setActiveTab("TODAY")}
            className={`flex flex-col items-center gap-1 w-12 transition ${activeTab === "TODAY" ? theme.text : ""}`}
          >
            <Compass className="w-4.5 h-4.5" />
            <span>Hôm nay</span>
          </button>

          <button
            onClick={() => setActiveTab("ATTENDANCE")}
            className={`flex flex-col items-center gap-1 w-12 transition ${activeTab === "ATTENDANCE" ? theme.text : ""}`}
          >
            <Check className="w-4.5 h-4.5" />
            <span>Điểm danh</span>
          </button>

          <button
            onClick={() => setActiveTab("QUICK_PAY")}
            className={`flex flex-col items-center gap-1 w-12 transition ${activeTab === "QUICK_PAY" ? theme.text : ""}`}
          >
            <CreditCard className="w-4.5 h-4.5" />
            <span>Đóng học phí</span>
          </button>

          <button
            onClick={() => setActiveTab("MESSAGES")}
            className={`flex flex-col items-center gap-1 w-12 transition ${activeTab === "MESSAGES" ? theme.text : ""}`}
          >
            <MessageSquare className="w-4.5 h-4.5" />
            <span>Bản tin</span>
          </button>

          <button
            onClick={() => setActiveTab("ACCOUNT")}
            className={`flex flex-col items-center gap-1 w-12 transition ${activeTab === "ACCOUNT" ? theme.text : ""}`}
          >
            <User className="w-4.5 h-4.5" />
            <span>Tài khoản</span>
          </button>
        </div>
        </div>

        {/* Custom Toast alerts inside Mobile Simulator */}
        {mbToastMsg && (
          <div className="absolute top-4 left-4 right-4 z-[99] bg-slate-900 text-white px-4 py-2.5 rounded-lg shadow-md text-[11px] font-bold text-center duration-150 animate-in fade-in slide-in-from-top-3">
            {mbToastMsg}
          </div>
        )}

        {/* Mobile Custom Deletion Confirmation: Class */}
        {confirmDelClassId && (
          <div className="absolute inset-0 bg-black/40 backdrop-blur-3xs flex items-center justify-center p-4 z-[99] animate-in fade-in duration-100">
            <div className="bg-white w-full max-w-xs rounded-xl shadow-lg p-5 space-y-3.5 text-center">
              <span className="text-rose-500 font-bold text-xs uppercase block">Xác nhận xóa lớp</span>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Bạn có chắc chắn muốn xóa vĩnh viễn lớp học <strong>"{classes.find(c => c.id === confirmDelClassId)?.className}"</strong> khỏi hệ thống? Tất cả lịch sử dạy và điểm danh sẽ bị loại bỏ hoàn toàn.
              </p>
              <div className="flex gap-2 justify-center pt-1.5">
                <button
                  onClick={() => setConfirmDelClassId(null)}
                  className="bg-slate-100 text-slate-500 text-[10px] font-bold px-3 py-2 rounded-md hover:bg-slate-250 transition"
                >
                  Hủy bỏ
                </button>
                <button
                  onClick={() => executeDeleteClass(confirmDelClassId)}
                  className="bg-rose-500 text-white text-[10px] font-bold px-3 py-2 rounded-md hover:bg-rose-600 transition"
                >
                  Xác nhận
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Custom Deletion Confirmation: Student */}
        {confirmDelStudentId && (
          <div className="absolute inset-0 bg-black/40 backdrop-blur-3xs flex items-center justify-center p-4 z-[99] animate-in fade-in duration-100">
            <div className="bg-white w-full max-w-xs rounded-xl shadow-lg p-5 space-y-3.5 text-center">
              <span className="text-rose-500 font-bold text-xs uppercase block">Xác nhận xóa học sinh</span>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Bạn có chắc chắn muốn xóa học sinh <strong>"{students.find(s => s.id === confirmDelStudentId)?.fullName}"</strong> khỏi hệ thống? Dữ liệu lịch sử học tập và học phí liên quan sẽ được xóa bỏ.
              </p>
              <div className="flex gap-2 justify-center pt-1.5">
                <button
                  onClick={() => setConfirmDelStudentId(null)}
                  className="bg-slate-100 text-slate-500 text-[10px] font-bold px-3 py-2 rounded-md hover:bg-slate-250 transition"
                >
                  Hủy bỏ
                </button>
                <button
                  onClick={() => executeDeleteStudent(confirmDelStudentId)}
                  className="bg-rose-500 text-white text-[10px] font-bold px-3 py-2 rounded-md hover:bg-rose-600 transition"
                >
                  Xác nhận
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
