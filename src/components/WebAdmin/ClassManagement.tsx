/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { Class, ClassStatus, User, UserRole } from "../../types.js";
import { Plus, Edit2, Trash2, Users, BookOpen, Clock, MapPin, DollarSign, X } from "lucide-react";

export default function ClassManagement() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const [deleteTargetClass, setDeleteTargetClass] = useState<Class | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Form Fields
  const [classCode, setClassCode] = useState("");
  const [className, setClassName] = useState("");
  const [branch, setBranch] = useState("Cơ sở 1 - Ba Đình");
  const [room, setRoom] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [selectedTas, setSelectedTas] = useState<string[]>([]);
  const [schedule, setSchedule] = useState("");
  const [defaultFee, setDefaultFee] = useState(1600000);
  const [sessionsPerMonth, setSessionsPerMonth] = useState(8);
  const [status, setStatus] = useState<ClassStatus>(ClassStatus.ACTIVE);
  
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [selectedClassStudents, setSelectedClassStudents] = useState<any[]>([]);
  const [activeStudentViewClass, setActiveStudentViewClass] = useState<Class | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [resC, resU] = await Promise.all([
        fetch("/api/classes"),
        fetch("/api/users")
      ]);
      const dataC = await resC.json();
      const dataU = await resU.json();
      setClasses(dataC);
      setUsers(dataU);

      // Auto set teacher default in form
      const teachers = dataU.filter((u: User) => u.role === UserRole.TEACHER);
      if (teachers.length > 0) {
        setTeacherId(teachers[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddModal = () => {
    setEditingClass(null);
    setClassCode("");
    setClassName("");
    setBranch("Cơ sở 1 - Ba Đình");
    setRoom("");
    const teachers = users.filter(u => u.role === UserRole.TEACHER);
    setTeacherId(teachers[0]?.id || "");
    setSelectedTas([]);
    setSchedule("");
    setDefaultFee(1600000);
    setSessionsPerMonth(8);
    setStatus(ClassStatus.ACTIVE);
    setErrorMsg("");
    setSuccessMsg("");
    setIsModalOpen(true);
  };

  const openEditModal = (cls: Class) => {
    setEditingClass(cls);
    setClassCode(cls.classCode);
    setClassName(cls.className);
    setBranch(cls.branch);
    setRoom(cls.room);
    setTeacherId(cls.teacherId);
    setSelectedTas(cls.taIds || []);
    setSchedule(cls.schedule);
    setDefaultFee(cls.defaultFee);
    setSessionsPerMonth(cls.sessionsPerMonth);
    setStatus(cls.status);
    setErrorMsg("");
    setSuccessMsg("");
    setIsModalOpen(true);
  };

  const handleCheckboxTa = (taId: string) => {
    if (selectedTas.includes(taId)) {
      setSelectedTas(selectedTas.filter(id => id !== taId));
    } else {
      setSelectedTas([...selectedTas, taId]);
    }
  };

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!classCode || !className || !schedule) {
      setErrorMsg("Vui lòng điền đầy đủ các thông tin mã lớp, tên lớp và lịch học.");
      return;
    }

    try {
      setSubmitting(true);
      setErrorMsg("");
      setSuccessMsg("");

      const payload = {
        classCode: classCode.trim().toUpperCase(),
        className: className.trim(),
        branch,
        room: room.trim(),
        teacherId,
        taIds: selectedTas,
        schedule: schedule.trim(),
        defaultFee: Number(defaultFee),
        sessionsPerMonth: Number(sessionsPerMonth),
        status
      };

      let res;
      if (editingClass) {
        res = await fetch(`/api/classes/${editingClass.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch("/api/classes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      }

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.error || "Giao thức máy chủ thất bại");
      }

      setSuccessMsg(editingClass ? "Cập nhật lớp học thành công!" : "Tạo mới lớp học thành công!");
      setTimeout(() => {
        setIsModalOpen(false);
        loadData();
      }, 1000);

    } catch (err: any) {
      setErrorMsg(err.message || "Đã xảy ra sự cố mạng");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteClass = (cls: Class) => {
    setDeleteTargetClass(cls);
  };

  const confirmAndExecuteDeleteClass = async () => {
    if (!deleteTargetClass) return;
    try {
      setSubmitting(true);
      const res = await fetch(`/api/classes/${deleteTargetClass.id}`, {
        method: "DELETE"
      });
      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.error || "Không thể thực hiện yêu cầu.");
      }
      setToastMsg(`Đã xóa thành công lớp học "${deleteTargetClass.className}"!`);
      setTimeout(() => setToastMsg(null), 4500);
      loadData();
    } catch (err: any) {
      setToastMsg("Không thể xóa: " + err.message);
      setTimeout(() => setToastMsg(null), 4500);
    } finally {
      setSubmitting(false);
      setDeleteTargetClass(null);
    }
  };

  const viewClassStudents = async (cls: Class) => {
    try {
      setActiveStudentViewClass(cls);
      setSelectedClassStudents([]);
      const res = await fetch(`/api/classes/${cls.id}/students`);
      const list = await res.json();
      setSelectedClassStudents(list);
    } catch (err) {
      console.error(err);
    }
  };

  const teachers = users.filter(u => u.role === UserRole.TEACHER);
  const tas = users.filter(u => u.role === UserRole.TA);

  return (
    <div className="space-y-6" id="web-classes">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Quản lý Lớp học</h1>
          <p className="text-xs text-slate-500">Cấu hình thời khóa biểu, giáo viên phụ trách, trợ giảng TA và thiết lập định phí</p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-orange-500 hover:bg-orange-600 font-semibold text-white px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm shadow-sm transition"
        >
          <Plus className="h-4.5 w-4.5" />
          Thêm Lớp mới
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-orange-500"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 space-y-4">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <table className="min-w-full divide-y divide-slate-100">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Mã / Tên Lớp</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Phòng học & Cơ sở</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Nhân sự Phụ trách</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Học phí / Số buổi</th>
                    <th className="px-6 py-3 text-center text-xs font-semibold text-slate-500 uppercase">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 divide-dotted">
                  {classes.map((cls) => {
                    const t = users.find(u => u.id === cls.teacherId);
                    const matchedTas = users.filter(u => cls.taIds?.includes(u.id));

                    return (
                      <tr 
                        key={cls.id} 
                        className={`hover:bg-slate-50/50 cursor-pointer transition ${activeStudentViewClass?.id === cls.id ? "bg-orange-50/20" : ""}`}
                        onClick={() => viewClassStudents(cls)}
                      >
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span className="text-xs font-bold font-mono text-orange-600 bg-orange-50 px-2 py-0.5 rounded w-fit mb-1">{cls.classCode}</span>
                            <span className="text-sm font-bold text-slate-800">{cls.className}</span>
                            <span className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 inline" /> {cls.schedule}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-slate-700 font-semibold">{cls.room}</div>
                          <div className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                            <MapPin className="w-3.5 h-3.5 inline text-slate-300" /> {cls.branch}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-xs">
                            <span className="font-semibold text-slate-800">GV: {t ? t.fullName : "None"}</span>
                          </div>
                          {matchedTas.length > 0 && (
                            <div className="text-[10px] text-slate-400 mt-1 block">
                              TA: {matchedTas.map(ta => ta.fullName).join(", ")}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-bold text-slate-900">{cls.defaultFee.toLocaleString()} VNĐ</div>
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium mt-1 inline-block">
                            {cls.sessionsPerMonth} buổi / kỳ học
                          </span>
                        </td>
                        <td className="px-6 py-3 text-center whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center space-x-2">
                            <button
                              onClick={() => openEditModal(cls)}
                              className="p-1 px-2.5 text-xs font-bold text-blue-600 bg-blue-50 rounded hover:bg-blue-100 transition flex items-center gap-1"
                            >
                              <Edit2 className="w-3.5 h-3.5" /> Sửa
                            </button>
                            <button
                              onClick={() => deleteClass(cls)}
                              className="p-1 px-2.5 text-xs font-bold text-red-600 bg-red-50 rounded hover:bg-red-100 transition flex items-center gap-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Xóa
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Student list sidebar view */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 h-fit">
            <h2 className="text-base font-bold text-slate-800 mb-2 flex items-center gap-2">
              <Users className="h-5 w-5 text-orange-500" />
              Học viên lớp đang chọn
            </h2>
            {activeStudentViewClass ? (
              <div>
                <p className="text-xs text-slate-400 mb-4">Lớp: <span className="font-semibold text-slate-700">{activeStudentViewClass.className}</span></p>
                <div className="space-y-3.5 max-h-[400px] overflow-y-auto pr-1">
                  {selectedClassStudents.length > 0 ? (
                    selectedClassStudents.map((st) => (
                      <div key={st.id} className="p-3 bg-slate-50/50 rounded-xl border border-slate-200 flex justify-between items-center">
                        <div>
                          <h4 className="text-xs font-bold text-slate-800">{st.fullName}</h4>
                          <p className="text-[10px] text-slate-400 mt-1">SĐT: {st.parentPhone} • Mã HS: {st.studentCode}</p>
                        </div>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${st.status === "ACTIVE" ? "bg-emerald-50 text-emerald-600 border border-emerald-120" : "bg-slate-100 text-slate-500"}`}>
                          {st.status === "ACTIVE" ? "Đang học" : "Tạm nghỉ"}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-center py-6 text-xs text-slate-400 italic">Chưa có học sinh nào được gán vào lớp này.</p>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-center py-12 text-xs text-slate-400 italic">Bấm chọn một lớp học ở danh sách bên trái để lấy danh sách học viên.</p>
            )}
          </div>
        </div>
      )}

      {/* Form Dialog Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in duration-150">
            <div className="bg-slate-900 px-6 py-4 flex justify-between items-center text-white">
              <h2 className="text-base font-bold">{editingClass ? "Chỉnh sửa Lớp học" : "Khởi tạo Lớp học mới"}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white transition">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={submitForm} className="p-6 space-y-4">
              {errorMsg && <div className="text-xs font-semibold bg-red-50 text-red-600 p-3 rounded-lg">{errorMsg}</div>}
              {successMsg && <div className="text-xs font-semibold bg-emerald-50 text-emerald-600 p-3 rounded-lg">{successMsg}</div>}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Mã Lớp *</label>
                  <input
                    type="text"
                    value={classCode}
                    onChange={(e) => setClassCode(e.target.value)}
                    placeholder="E.g. TOAN-10"
                    className="w-full text-xs border border-slate-200 px-3 py-2 rounded-lg focus:outline-orange-500 font-mono uppercase"
                    disabled={editingClass !== null}
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Tên Lớp học *</label>
                  <input
                    type="text"
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                    placeholder="E.g. Lớp Toán Nâng Cao"
                    className="w-full text-xs border border-slate-200 px-3 py-2 rounded-lg focus:outline-orange-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Chi nhánh cơ sở *</label>
                  <select
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    className="w-full text-xs border border-slate-200 px-2 py-2 rounded-lg focus:outline-orange-500"
                  >
                    <option value="Cơ sở 1 - Ba Đình">Cơ sở 1 - Ba Đình</option>
                    <option value="Cơ sở 2 - Cầu Giấy">Cơ sở 2 - Cầu Giấy</option>
                    <option value="Cơ sở 3 - Đống Đa">Cơ sở 3 - Đống Đa</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Phòng học *</label>
                  <input
                    type="text"
                    value={room}
                    onChange={(e) => setRoom(e.target.value)}
                    placeholder="E.g. Phòng 302"
                    className="w-full text-xs border border-slate-200 px-3 py-2 rounded-lg focus:outline-orange-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Giảng viên/Giáo viên phụ trách *</label>
                <select
                  value={teacherId}
                  onChange={(e) => setTeacherId(e.target.value)}
                  className="w-full text-xs border border-slate-200 px-2 py-2 rounded-lg focus:outline-orange-500 font-medium text-slate-700"
                >
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>{t.fullName} (Thầy/Cô)</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1.5">Trợ giảng phụ trách (TA - multi-select)</label>
                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-2.5 rounded-lg max-h-32 overflow-y-auto">
                  {tas.map(ta => (
                    <label key={ta.id} className="flex items-center space-x-2 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedTas.includes(ta.id)}
                        onChange={() => handleCheckboxTa(ta.id)}
                        className="rounded border-slate-300 text-orange-500 focus:ring-orange-500"
                      />
                      <span>{ta.fullName}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Lịch học chi tiết (E.g T2, T5: 18:00 - 19:30) *</label>
                <input
                  type="text"
                  value={schedule}
                  onChange={(e) => setSchedule(e.target.value)}
                  placeholder="Thứ 3 & Thứ 5 (18:00 - 19:30)"
                  className="w-full text-xs border border-slate-200 px-3 py-2 rounded-lg focus:outline-orange-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Mức học phí mặc định (VNĐ) *</label>
                  <input
                    type="number"
                    value={defaultFee}
                    onChange={(e) => setDefaultFee(Number(e.target.value))}
                    className="w-full text-xs border border-slate-200 px-3 py-2 rounded-lg focus:outline-orange-500 font-bold"
                    step={50000}
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Số buổi / Kỳ chốt học phí *</label>
                  <input
                    type="number"
                    value={sessionsPerMonth}
                    onChange={(e) => setSessionsPerMonth(Number(e.target.value))}
                    className="w-full text-xs border border-slate-200 px-3 py-2 rounded-lg focus:outline-orange-500"
                    required
                  />
                </div>
              </div>

              {editingClass && (
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Trạng thái lớp</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ClassStatus)}
                    className="w-full text-xs border border-slate-200 px-2 py-2 rounded-lg focus:outline-orange-500 font-semibold"
                  >
                    <option value={ClassStatus.ACTIVE}>Đang hoạt động</option>
                    <option value={ClassStatus.PAUSED}>Tạm dừng</option>
                    <option value={ClassStatus.ENDED}>Đã kết thúc</option>
                  </select>
                </div>
              )}

              <div className="pt-2 flex justify-end space-x-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="text-xs font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 px-4 py-2.5 rounded-lg transition"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="text-xs font-bold text-white bg-orange-500 hover:bg-orange-600 px-4 py-2.5 rounded-lg transition"
                >
                  {submitting ? "Đang lưu..." : "Xác nhận & Lưu lại"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Toast notifications */}
      {toastMsg && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-lg border border-slate-800 text-xs font-bold animate-in fade-in slide-in-from-top-4 duration-200">
          {toastMsg}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTargetClass && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-100">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden border border-slate-100 p-6 space-y-4">
            <h3 className="text-sm font-black text-rose-600 uppercase tracking-wide">Xác nhận xóa tài nguyên</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Bạn có chắc chắn muốn xóa vĩnh viễn lớp học <strong className="text-slate-900 font-extrabold">"{deleteTargetClass.className}" ({deleteTargetClass.classCode})</strong> khỏi hệ thống? 
              Tất cả dữ liệu điểm danh và công nợ liên quan sẽ bị loại bỏ. Học sinh của lớp này sẽ tự động chuyển về trạng thái <span className="underline decoration-indigo-400 font-bold text-indigo-600">chưa xếp lớp</span>.
            </p>
            <div className="flex justify-end space-x-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTargetClass(null)}
                className="text-xs font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 px-4 py-2.5 rounded-lg transition"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={confirmAndExecuteDeleteClass}
                className="text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 px-4 py-2.5 rounded-lg transition shadow-md"
              >
                Xác nhận xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
