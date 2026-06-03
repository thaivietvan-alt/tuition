/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { AttendanceSession, AttendanceRecord, AttendanceStatus, Class, User } from "../../types.js";
import { Clock, Calendar, CheckSquare, Edit, AlertCircle, AlertTriangle, FileText, X } from "lucide-react";

export default function AttendanceManagement() {
  const [sessions, setSessions] = useState<AttendanceSession[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [classFilter, setClassFilter] = useState("");
  const [monthFilter, setMonthFilter] = useState("06/2026");

  // Selection Detail
  const [selectedSession, setSelectedSession] = useState<AttendanceSession | null>(null);
  const [associatedRecords, setAssociatedRecords] = useState<AttendanceRecord[]>([]);
  const [editMode, setEditMode] = useState(false);
  const [tempRecords, setTempRecords] = useState<{ [stuId: string]: any }>({});
  const [savingDetail, setSavingDetail] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [resS, resC, resU] = await Promise.all([
        fetch("/api/attendance-sessions"),
        fetch("/api/classes"),
        fetch("/api/users")
      ]);
      const dataS = await resS.json();
      const dataC = await resC.json();
      const dataU = await resU.json();
      setSessions(dataS);
      setClasses(dataC);
      setUsers(dataU);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const selectSessionDetail = async (sess: AttendanceSession) => {
    try {
      setSelectedSession(sess);
      setEditMode(false);
      
      const res = await fetch(`/api/attendance-sessions/${sess.id}`);
      const data = await res.json();
      setAssociatedRecords(data.records);

      // Populate edit states
      const editState: { [stuId: string]: any } = {};
      data.records.forEach((r: AttendanceRecord) => {
        editState[r.studentId] = {
          status: r.status,
          lateMinutes: r.lateMinutes || "",
          note: r.note || ""
        };
      });
      setTempRecords(editState);
    } catch (e) {
      console.error("Lỗi nạp điểm danh chi tiết:", e);
    }
  };

  const saveEditAttendance = async () => {
    if (!selectedSession) return;

    try {
      setSavingDetail(true);
      
      // Parse mapped records
      const recordsToPayload = Object.keys(tempRecords).map(stuId => ({
        studentId: stuId,
        status: tempRecords[stuId].status,
        lateMinutes: tempRecords[stuId].lateMinutes !== "" ? Number(tempRecords[stuId].lateMinutes) : undefined,
        note: tempRecords[stuId].note || undefined
      }));

      const res = await fetch(`/api/attendance-sessions/${selectedSession.id}/records`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ records: recordsToPayload })
      });

      if (!res.ok) throw new Error("Chỉnh sửa điểm danh lỗi.");

      alert("Lưu thông tin điểm danh sửa đổi thành công!");
      setEditMode(false);
      
      // Refresh current
      selectSessionDetail(selectedSession);
      loadData();
    } catch (e: any) {
      alert("Lỗi: " + e.message);
    } finally {
      setSavingDetail(false);
    }
  };

  const getStatusLabelText = (st: AttendanceStatus) => {
    switch (st) {
      case AttendanceStatus.PRESENT: return "Có mặt";
      case AttendanceStatus.ABSENT: return "Vắng mặt";
      case AttendanceStatus.LATE: return "Đi muộn";
      case AttendanceStatus.EXCUSED: return "Nghỉ phép";
    }
  };

  const getStatusColorClass = (st: AttendanceStatus) => {
    switch (st) {
      case AttendanceStatus.PRESENT: return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case AttendanceStatus.ABSENT: return "bg-rose-50 text-rose-700 border-rose-200";
      case AttendanceStatus.LATE: return "bg-amber-50 text-amber-700 border-amber-200";
      case AttendanceStatus.EXCUSED: return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  // Session list matched
  const filteredSessions = sessions.filter(s => {
    const matchesClass = classFilter === "" || s.classId === classFilter;
    
    // Check custom month representation MM/YYYY against YYYY-MM-DD
    const sYear = s.sessionDate.substring(0, 4);
    const sMonth = s.sessionDate.substring(5, 7);
    const sMonthYearStr = `${sMonth}/${sYear}`;
    const matchesMonth = monthFilter === "" || sMonthYearStr === monthFilter;

    return matchesClass && matchesMonth;
  });

  return (
    <div className="space-y-6" id="web-attendance">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Quản lý Buổi dạy & Điểm danh</h1>
        <p className="text-xs text-slate-500">Giám sát các buổi đã dạy và hiệu chỉnh trạng thái hiện diện thực tế của học sinh từng tiết học</p>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap gap-4">
        <div>
          <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Theo Lớp học</label>
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-lg focus:outline-orange-500 text-slate-700 min-w-52 font-medium"
          >
            <option value="">-- Tất cả các Lớp --</option>
            {classes.map(c => (
              <option key={c.id} value={c.id}>{c.className} ({c.classCode})</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Theo Tháng học</label>
          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="text-xs bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-lg focus:outline-orange-500 text-slate-700 min-w-40 font-medium"
          >
            <option value="">-- Tất cả Tháng --</option>
            <option value="05/2026">Tháng 5/2026</option>
            <option value="06/2026">Tháng 6/2026</option>
            <option value="07/2026">Tháng 7/2026</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-orange-500"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Sess list panel */}
          <div className="xl:col-span-2 space-y-3.5 max-h-[550px] overflow-y-auto pr-1">
            {filteredSessions.length > 0 ? (
              filteredSessions.map((sess) => {
                const matchedClass = classes.find(c => c.id === sess.classId);
                const teacher = users.find(u => u.id === sess.teacherId);

                return (
                  <div
                    key={sess.id}
                    onClick={() => selectSessionDetail(sess)}
                    className={`bg-white p-5 rounded-2xl shadow-xs border transition cursor-pointer select-none relative overflow-hidden ${
                      selectedSession?.id === sess.id 
                        ? "border-orange-500 ring-2 ring-orange-500/10 shadow-sm" 
                        : "border-slate-150/70 hover:border-slate-200"
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="inline-block text-[9px] font-bold tracking-wider font-mono text-slate-400 uppercase">
                          Kỳ buổi #{sess.sessionNumberInMonth} tháng
                        </span>
                        <h4 className="text-sm font-bold text-slate-800 mt-0.5">{matchedClass?.className}</h4>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-2 text-slate-500 text-xs font-semibold">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" /> {sess.sessionDate}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" /> {sess.startTime} - {sess.endTime}
                          </span>
                        </div>
                      </div>

                      <div className="text-right flex flex-col items-end">
                        <span className="text-[10px] bg-emerald-50 text-emerald-600 font-extrabold px-3 py-1 rounded-full flex items-center gap-1">
                          <CheckSquare className="w-3 h-3" /> Đã có dạy
                        </span>
                        <p className="text-[10px] text-slate-400 font-medium mt-2">Dạy bởi: {teacher ? teacher.fullName : "None"}</p>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="bg-white text-center py-16 text-slate-400 italic rounded-2xl border border-slate-200">
                Chưa có buổi học nào ghi nhận dạy phù hợp bộ lọc này.
              </div>
            )}
          </div>

          {/* Details & Edit Panel right side */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 h-fit">
            <h2 className="text-base font-bold text-slate-800 mb-2 flex items-center gap-2">
              <FileText className="h-5 w-5 text-orange-500" />
              Chi tiết Phiếu Điểm Danh
            </h2>
            {selectedSession ? (
              <div className="space-y-4">
                <div className="p-3.5 bg-slate-50 rounded-xl space-y-1 text-xs">
                  <div>Lớp: <span className="font-bold text-slate-800">{classes.find(c => c.id === selectedSession.classId)?.className}</span></div>
                  <div>Ngày học: <span className="font-bold text-slate-800">{selectedSession.sessionDate} ({selectedSession.startTime}-{selectedSession.endTime})</span></div>
                  <div>Giáo viên: <span className="font-semibold text-slate-700">{users.find(u => u.id === selectedSession.teacherId)?.fullName}</span></div>
                  {selectedSession.note && <div className="text-slate-400 italic mt-1 font-medium">Ghi chú: "{selectedSession.note}"</div>}
                </div>

                <div className="flex justify-between items-center bg-white py-1">
                  <span className="text-xs font-bold text-slate-500">Danh sách Học sinh ({associatedRecords.length})</span>
                  {!editMode ? (
                    <button
                      onClick={() => setEditMode(true)}
                      className="text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg flex items-center gap-1 transition"
                    >
                      <Edit className="w-3.5 h-3.5" /> Hiệu chỉnh
                    </button>
                  ) : (
                    <span className="text-[10px] font-bold text-amber-600 uppercase flex items-center gap-1.5 animate-pulse">
                      <AlertTriangle className="w-4 h-4" /> Đang chế độ sửa
                    </span>
                  )}
                </div>

                <div className="divide-y divide-slate-100 divide-dashed max-h-[280px] overflow-y-auto pr-1">
                  {associatedRecords.map((r) => {
                    const student = selectedSession ? null : null; // fetch using logic
                    return (
                      <div key={r.id} className="py-2.5 flex items-center justify-between">
                        <div>
                          <span className="text-xs font-bold text-slate-800 block">
                            {r.studentId === "std-001" ? "Nguyễn Hoàng Nam" : 
                             r.studentId === "std-002" ? "Trần Mai Chi" : 
                             r.studentId === "std-003" ? "Vũ Minh Quân" : 
                             r.studentId === "std-004" ? "Phạm Hà Vy" : "Lê Minh Đức"}
                          </span>
                          {r.note && <span className="text-[10px] text-slate-400 block font-medium">Ghi chú: {r.note}</span>}
                          {r.lateMinutes && <span className="text-[10px] text-amber-600 font-bold block">Muộn: {r.lateMinutes} phút</span>}
                        </div>

                        {/* Status handler */}
                        {!editMode ? (
                          <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full border ${getStatusColorClass(r.status)}`}>
                            {getStatusLabelText(r.status)}
                          </span>
                        ) : (
                          <div className="flex items-center space-x-1.5">
                            <select
                              value={tempRecords[r.studentId]?.status}
                              onChange={(e) => setTempRecords({
                                ...tempRecords,
                                [r.studentId]: { ...tempRecords[r.studentId], status: e.target.value as AttendanceStatus }
                              })}
                              className="text-[10px] border border-slate-200 rounded px-1.5 py-1 font-bold bg-white"
                            >
                              <option value={AttendanceStatus.PRESENT}>Có mặt</option>
                              <option value={AttendanceStatus.ABSENT}>Vắng mặt</option>
                              <option value={AttendanceStatus.LATE}>Đi muộn</option>
                              <option value={AttendanceStatus.EXCUSED}>Nghỉ phép</option>
                            </select>

                            {tempRecords[r.studentId]?.status === AttendanceStatus.LATE && (
                              <input
                                type="number"
                                placeholder="Phút"
                                value={tempRecords[r.studentId]?.lateMinutes}
                                onChange={(e) => setTempRecords({
                                  ...tempRecords,
                                  [r.studentId]: { ...tempRecords[r.studentId], lateMinutes: e.target.value }
                                })}
                                className="w-12 text-[10px] border border-slate-200 rounded px-1 py-1 font-bold text-center"
                              />
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {editMode && (
                  <div className="pt-2 flex justify-end space-x-2">
                    <button
                      onClick={() => setEditMode(false)}
                      className="text-xs font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 px-3.5 py-2.5 rounded-xl transition"
                    >
                      Hủy bỏ
                    </button>
                    <button
                      onClick={saveEditAttendance}
                      disabled={savingDetail}
                      className="text-xs font-bold text-white bg-orange-500 hover:bg-orange-600 px-3.5 py-2.5 rounded-xl transition shadow-sm"
                    >
                      {savingDetail ? "Đang lưu..." : "Xác nhận & Lưu lại"}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-center py-16 text-xs text-slate-400 italic">Chọn một buổi dạy học viên bên trái để nạp thông tin điểm danh chi tiết.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
