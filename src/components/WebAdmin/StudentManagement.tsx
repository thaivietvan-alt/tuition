/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { Student, StudentStatus, Class, FeeType } from "../../types.js";
import { Plus, Edit2, Trash2, SwitchCamera, Search, Filter, MoreVertical, X } from "lucide-react";

export default function StudentManagement() {
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [transferringStudent, setTransferringStudent] = useState<Student | null>(null);
  const [deleteTargetStudent, setDeleteTargetStudent] = useState<Student | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  // Student Fields
  const [fullName, setFullName] = useState("");
  const [nickname, setNickname] = useState("");
  const [gender, setGender] = useState<"MALE" | "FEMALE" | "OTHER">("MALE");
  const [dateOfBirth, setDateOfBirth] = useState("2012-01-01");
  const [classId, setClassId] = useState("");
  const [parentName, setParentName] = useState("");
  const [parentPhone, setParentPhone] = useState("");
  const [parentEmail, setParentEmail] = useState("");
  const [feeType, setFeeType] = useState<FeeType>(FeeType.STANDARD);
  const [customFee, setCustomFee] = useState<number | "">("");
  const [discountPercent, setDiscountPercent] = useState<number | "">("");
  const [status, setStatus] = useState<StudentStatus>(StudentStatus.ACTIVE);
  const [note, setNote] = useState("");

  // Transfer Fields
  const [targetClassId, setTargetClassId] = useState("");
  const [transferReason, setTransferReason] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      const [resS, resC] = await Promise.all([
        fetch("/api/students"),
        fetch("/api/classes")
      ]);
      const dataS = await resS.json();
      const dataC = await resC.json();
      setStudents(dataS);
      setClasses(dataC);
      
      if (dataC.length > 0) {
        setClassId(dataC[0].id);
        setTargetClassId(dataC[0].id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddModal = () => {
    setEditingStudent(null);
    setFullName("");
    setNickname("");
    setGender("MALE");
    setDateOfBirth("2012-01-01");
    if (classes.length > 0) setClassId(classes[0].id);
    setParentName("");
    setParentPhone("");
    setParentEmail("");
    setFeeType(FeeType.STANDARD);
    setCustomFee("");
    setDiscountPercent("");
    setStatus(StudentStatus.ACTIVE);
    setNote("");
    setErrorMsg("");
    setSuccessMsg("");
    setIsModalOpen(true);
  };

  const openEditModal = (std: Student) => {
    setEditingStudent(std);
    setFullName(std.fullName);
    setNickname(std.nickname || "");
    setGender(std.gender);
    setDateOfBirth(std.dateOfBirth);
    setClassId(std.classId);
    setParentName(std.parentName);
    setParentPhone(std.parentPhone);
    setParentEmail(std.parentEmail || "");
    setFeeType(std.feeType);
    setCustomFee(std.customFee !== undefined ? std.customFee : "");
    setDiscountPercent(std.discountPercent !== undefined ? std.discountPercent : "");
    setStatus(std.status);
    setNote(std.note || "");
    setErrorMsg("");
    setSuccessMsg("");
    setIsModalOpen(true);
  };

  const openTransferModal = (std: Student) => {
    setTransferringStudent(std);
    setTargetClassId(classes.find(c => c.id !== std.classId)?.id || std.classId);
    setTransferReason("");
    setErrorMsg("");
    setSuccessMsg("");
    setIsTransferOpen(true);
  };

  const handleStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !parentPhone || !parentName || !classId) {
      setErrorMsg("Vui lòng điền đủ Họ và tên học sinh, Tên phụ huynh và Số điện thoại liên hệ.");
      return;
    }

    try {
      setSubmitting(true);
      setErrorMsg("");
      setSuccessMsg("");

      const payload = {
        fullName: fullName.trim(),
        nickname: nickname.trim() || undefined,
        gender,
        dateOfBirth,
        classId,
        parentName: parentName.trim(),
        parentPhone: parentPhone.trim(),
        parentEmail: parentEmail.trim() || undefined,
        feeType,
        customFee: customFee !== "" ? Number(customFee) : undefined,
        discountPercent: discountPercent !== "" ? Number(discountPercent) : undefined,
        status,
        note: note.trim() || undefined
      };

      let res;
      if (editingStudent) {
        res = await fetch(`/api/students/${editingStudent.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      } else {
        res = await fetch("/api/students", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      }

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Gặp lỗi lưu giữ dữ liệu học viên.");

      setSuccessMsg("Lưu thông tin học sinh thành công!");
      setTimeout(() => {
        setIsModalOpen(false);
        loadData();
      }, 1000);

    } catch (err: any) {
      setErrorMsg(err.message || "Không thể thực hiện kết nối mạng.");
    } finally {
      setSubmitting(false);
    }
  };

  const executeClassTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferringStudent) return;

    if (targetClassId === transferringStudent.classId) {
      setErrorMsg("Học viên đã học lớp này. Hãy chọn một lớp đích khác.");
      return;
    }

    try {
      setSubmitting(true);
      setErrorMsg("");
      setSuccessMsg("");

      const res = await fetch(`/api/students/${transferringStudent.id}/transfer-class`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetClassId,
          note: transferReason
        })
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error);

      setSuccessMsg("Chuyển lớp cho học sinh thành công!");
      setTimeout(() => {
        setIsTransferOpen(false);
        loadData();
      }, 1000);

    } catch (e: any) {
      setErrorMsg(e.message || "Lỗi mạng hoặc hệ thống.");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteStudent = (std: Student) => {
    setDeleteTargetStudent(std);
  };

  const confirmAndExecuteDeleteStudent = async () => {
    if (!deleteTargetStudent) return;
    try {
      setSubmitting(true);
      const res = await fetch(`/api/students/${deleteTargetStudent.id}`, { method: "DELETE" });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Không thể hoàn thành hành động.");
      }
      setToastMsg(`Đã xóa thành công học sinh "${deleteTargetStudent.fullName}" khỏi hệ thống.`);
      setTimeout(() => setToastMsg(null), 4500);
      loadData();
    } catch (err: any) {
      setToastMsg("Không thể xóa: " + err.message);
      setTimeout(() => setToastMsg(null), 4500);
    } finally {
      setSubmitting(false);
      setDeleteTargetStudent(null);
    }
  };

  // Searching filter matching
  const filteredStudents = students.filter(st => {
    const matchesSearch = 
      st.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      st.studentCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      st.parentPhone.includes(searchTerm);
    const matchesClass = classFilter === "" || st.classId === classFilter;
    const matchesStatus = statusFilter === "" || st.status === statusFilter;
    return matchesSearch && matchesClass && matchesStatus;
  });

  return (
    <div className="space-y-6" id="web-students">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Quản lý Học viên</h1>
          <p className="text-xs text-slate-500">Đăng tuyển, sửa thông tin chi tiết, gán miễn giảm học phí và điều phối điều chỉnh lớp học</p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-orange-500 hover:bg-orange-600 font-semibold text-white px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm shadow-sm transition"
        >
          <Plus className="h-4.5 w-4.5" />
          Thêm Học sinh mới
        </button>
      </div>

      {/* Filter panel */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="relative col-span-2">
          <Search className="absolute left-3.5 top-3 h-4.5 w-4.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo tên học sinh, mã HS hoặc SĐT phụ huynh..."
            className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-orange-500 text-slate-700"
          />
        </div>

        <div>
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="w-full text-xs bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl focus:outline-orange-500 text-slate-600 font-medium"
          >
            <option value="">-- Tất cả Lớp học --</option>
            {classes.map(c => (
              <option key={c.id} value={c.id}>{c.className} ({c.classCode})</option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full text-xs bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl focus:outline-orange-500 text-slate-600 font-medium"
          >
            <option value="">-- Tất cả Trạng thái --</option>
            <option value={StudentStatus.ACTIVE}>Đang học</option>
            <option value={StudentStatus.PAUSED}>Tạm nghỉ</option>
            <option value={StudentStatus.INACTIVE}>Đã nghỉ hẳn</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-orange-500"></div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Mã / Học viên</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Lớp học hiện tại</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Liên hệ Phụ Huynh</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Cơ chế định phí</th>
                <th className="px-6 py-4 text-[10px] text-center font-semibold text-slate-500 uppercase">Trạng thái</th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-slate-500 uppercase">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 divide-dotted text-xs text-slate-700">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((std) => {
                  const matchedClass = classes.find(c => c.id === std.classId);

                  let feeBadge = "";
                  if (std.feeType === FeeType.FREE) feeBadge = "Miễn học phí";
                  else if (std.feeType === FeeType.HALF_PRICE) feeBadge = "Giảm 50%";
                  else if (std.feeType === FeeType.DISCOUNT) feeBadge = `Giảm ${std.discountPercent}%`;
                  else feeBadge = `${matchedClass?.defaultFee?.toLocaleString() || "Standard"} VNĐ`;

                  return (
                    <tr key={std.id} className="hover:bg-slate-50/50">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-mono text-[9px] text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded w-fit mb-1 font-bold">{std.studentCode}</span>
                          <span className="text-sm font-bold text-slate-800">{std.fullName}</span>
                          {std.nickname && <span className="text-slate-400 text-[10px]">Biệt danh: {std.nickname}</span>}
                        </div>
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-700">
                        {matchedClass ? `${matchedClass.className} (${matchedClass.classCode})` : "Chưa xếp lớp"}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-800">{std.parentName}</div>
                        <div className="text-slate-400 font-mono mt-0.5">{std.parentPhone}</div>
                      </td>
                      <td className="px-6 py-4 text-slate-800 font-medium">
                        <span className={`px-2 py-0.5 text-xs rounded-md ${std.feeType !== FeeType.STANDARD ? "bg-amber-50 text-amber-700 font-bold" : "bg-slate-100 text-slate-700 font-semibold"}`}>
                          {feeBadge}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-block font-extrabold px-3 py-1 rounded-full text-[10px] ${
                          std.status === StudentStatus.ACTIVE ? "bg-emerald-50 text-emerald-600" :
                          std.status === StudentStatus.PAUSED ? "bg-amber-50 text-amber-600" : "bg-red-50 text-red-600"
                        }`}>
                          {std.status === StudentStatus.ACTIVE ? "Đang học" :
                           std.status === StudentStatus.PAUSED ? "Tạm nghỉ" : "Nghỉ hẳn"}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center space-x-2">
                          <button
                            onClick={() => openTransferModal(std)}
                            className="p-1 px-2 text-[10px] font-bold text-orange-600 bg-orange-50 rounded hover:bg-orange-100 transition flex items-center gap-1"
                            title="Điều chuyển lớp"
                          >
                            <SwitchCamera className="w-3.5 h-3.5" /> Chuyển lớp
                          </button>
                          <button
                            onClick={() => openEditModal(std)}
                            className="p-1 px-2.5 text-xs font-bold text-blue-600 bg-blue-50 rounded hover:bg-blue-100 transition flex items-center gap-1"
                          >
                            <Edit2 className="w-3.5 h-3.5" /> Sửa
                          </button>
                          <button
                            onClick={() => deleteStudent(std)}
                            className="p-1 px-2.5 text-xs font-bold text-red-600 bg-red-50 rounded hover:bg-red-100 transition flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400 italic">Không tìm thấy học sinh nào phù hợp bộ lọc tìm kiếm.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Creation Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-xl rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in duration-150">
            <div className="bg-slate-900 px-6 py-4 flex justify-between items-center text-white">
              <h2 className="text-base font-bold">{editingStudent ? "Sửa hồ sơ Học sinh" : "Đăng ký tuyển Học sinh mới"}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white transition">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleStudentSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {errorMsg && <div className="text-xs font-bold bg-red-50 text-red-600 p-3 rounded-lg">{errorMsg}</div>}
              {successMsg && <div className="text-xs font-bold bg-emerald-50 text-emerald-600 p-3 rounded-lg">{successMsg}</div>}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Họ và tên học viên *</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="E.g. Nguyễn Hoàng Nam"
                    className="w-full text-xs border border-slate-200 px-3 py-2.5 rounded-lg focus:outline-orange-500"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Tên thường gọi ở lớp</label>
                  <input
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="E.g. Sam"
                    className="w-full text-xs border border-slate-200 px-3 py-2.5 rounded-lg focus:outline-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Giới tính</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as any)}
                    className="w-full text-xs border border-slate-200 px-2 py-2.5 rounded-lg focus:outline-orange-500 font-medium text-slate-700"
                  >
                    <option value="MALE">Nam</option>
                    <option value="FEMALE">Nữ</option>
                    <option value="OTHER">Khác</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Ngày sinh</label>
                  <input
                    type="date"
                    value={dateOfBirth}
                    onChange={(e) => setDateOfBirth(e.target.value)}
                    className="w-full text-xs border border-slate-200 px-3 py-2 rounded-lg focus:outline-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Tên Phụ huynh bảo lãnh *</label>
                  <input
                    type="text"
                    value={parentName}
                    onChange={(e) => setParentName(e.target.value)}
                    placeholder="E.g. Nguyễn Hải Đăng"
                    className="w-full text-xs border border-slate-200 px-3 py-2.5 rounded-lg focus:outline-orange-500"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">SĐT Phụ huynh bảo lãnh *</label>
                  <input
                    type="tel"
                    value={parentPhone}
                    onChange={(e) => setParentPhone(e.target.value)}
                    placeholder="E.g. 0987654321"
                    className="w-full text-xs border border-slate-200 px-3 py-2.5 rounded-lg focus:outline-orange-500 font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Xếp vào Lớp đầu tiên *</label>
                  <select
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                    className="w-full text-xs border border-slate-200 px-2 py-2.5 rounded-lg focus:outline-orange-500 font-semibold"
                    disabled={editingStudent !== null}
                    required
                  >
                    {classes.map(c => (
                      <option key={c.id} value={c.id}>{c.className} ({c.classCode})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Email Phụ huynh</label>
                  <input
                    type="email"
                    value={parentEmail}
                    onChange={(e) => setParentEmail(e.target.value)}
                    placeholder="E.g. parent@gmail.com"
                    className="w-full text-xs border border-slate-200 px-3 py-2.5 rounded-lg focus:outline-orange-500"
                  />
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl space-y-3 border border-slate-200">
                <span className="text-xs font-bold text-orange-600 uppercase tracking-widest block">Chế độ thu học phí & Ưu đãi</span>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">Loại miễn giảm</label>
                    <select
                      value={feeType}
                      onChange={(e) => setFeeType(e.target.value as FeeType)}
                      className="w-full text-xs border border-slate-200 px-2 py-2 bg-white rounded-lg focus:outline-orange-500 font-semibold"
                    >
                      <option value={FeeType.STANDARD}>Học phí đầy đủ</option>
                      <option value={FeeType.FREE}>Miễn học phí</option>
                      <option value={FeeType.HALF_PRICE}>Giảm giá 50%</option>
                      <option value={FeeType.DISCOUNT}>Chiết khấu %</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">Học phí riêng biệt (Bỏ trống nếu xài lớp)</label>
                    <input
                      type="number"
                      value={customFee}
                      onChange={(e) => setCustomFee(e.target.value !== "" ? Number(e.target.value) : "")}
                      placeholder="E.g. 1400000"
                      className="w-full text-xs border border-slate-200 px-3 py-2 bg-white rounded-lg focus:outline-orange-500"
                      disabled={feeType === FeeType.FREE || feeType === FeeType.HALF_PRICE}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">Mức giảm theo %</label>
                    <input
                      type="number"
                      value={discountPercent}
                      onChange={(e) => setDiscountPercent(e.target.value !== "" ? Number(e.target.value) : "")}
                      placeholder="10%"
                      className="w-full text-xs border border-slate-200 px-3 py-2 bg-white rounded-lg focus:outline-orange-500"
                      disabled={feeType !== FeeType.DISCOUNT}
                      min={0}
                      max={100}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Ghi chú của tư vấn viên</label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Học lực khá, mục tiêu đầu ra IELTS 6.5..."
                  className="w-full text-xs border border-slate-200 px-3 py-2 rounded-lg focus:outline-orange-500 h-16"
                />
              </div>

              {editingStudent && (
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Trạng thái theo học</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as StudentStatus)}
                    className="w-full text-xs border border-slate-200 px-2 py-2.5 rounded-lg focus:outline-orange-500 font-extrabold text-slate-800"
                  >
                    <option value={StudentStatus.ACTIVE}>Đang theo học bình thường</option>
                    <option value={StudentStatus.PAUSED}>Tạm dừng tham gia (Bảo lưu)</option>
                    <option value={StudentStatus.INACTIVE}>Đã chính thức nghỉ học</option>
                  </select>
                </div>
              )}

              <div className="pt-2 flex justify-end space-x-2">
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
                  className="text-xs font-bold text-white bg-orange-500 hover:bg-orange-600 px-4 py-2.5 rounded-lg transition animate-pulse-once"
                >
                  {submitting ? "Đang xử lý..." : "Cập nhật hồ sơ học viên"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Class Transfer Modal */}
      {isTransferOpen && transferringStudent && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
            <div className="bg-amber-600 px-5 py-3.5 flex justify-between items-center text-white">
              <h2 className="text-sm font-bold flex items-center gap-1.5">
                <SwitchCamera className="w-5 h-5" /> Điều chuyển Lớp học viên
              </h2>
              <button onClick={() => setIsTransferOpen(false)} className="text-amber-200 hover:text-white transition">
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <form onSubmit={executeClassTransfer} className="p-5 space-y-4">
              {errorMsg && <div className="text-xs font-semibold bg-red-50 text-red-600 p-2.5 rounded-lg">{errorMsg}</div>}
              {successMsg && <div className="text-xs font-semibold bg-emerald-50 text-emerald-600 p-2.5 rounded-lg">{successMsg}</div>}

              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-widest">Học viên thực hiện</span>
                <span className="text-sm font-bold text-slate-800 block mt-0.5">{transferringStudent.fullName} ({transferringStudent.studentCode})</span>
                <span className="text-xs text-slate-400 block mt-0.5">Lớp hiện tại: {classes.find(c => c.id === transferringStudent.classId)?.className}</span>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Chọn lớp học đi chuyển đến *</label>
                <select
                  value={targetClassId}
                  onChange={(e) => setTargetClassId(e.target.value)}
                  className="w-full text-xs border border-slate-200 px-2 py-2.5 rounded-lg focus:outline-orange-500 font-bold"
                  required
                >
                  {classes.map(c => (
                    <option key={c.id} value={c.id}>{c.className} ({c.classCode})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Lý do điều chuyển học sinh</label>
                <textarea
                  value={transferReason}
                  onChange={(e) => setTransferReason(e.target.value)}
                  placeholder="Lớp cũ giờ không khớp lịch học phụ huynh đề xuất..."
                  className="w-full text-xs border border-slate-200 px-3 py-2 rounded-lg focus:outline-orange-500 h-20"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsTransferOpen(false)}
                  className="text-xs font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 px-3.5 py-2.5 rounded-lg transition"
                >
                  Quay lại
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 px-3.5 py-2.5 rounded-lg transition"
                >
                  {submitting ? "Đang xử lý..." : "Xác nhận Điều chuyển"}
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

      {/* Custom Delete Confirmation Modal */}
      {deleteTargetStudent && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-100">
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-xl border border-slate-100 p-6 space-y-4">
            <h3 className="text-sm font-black text-rose-600 uppercase tracking-wide">Yêu cầu xóa học viên</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Bạn có chắc chắn muốn xóa vĩnh viễn hồ sơ của học sinh <strong className="text-slate-900 font-extrabold">{deleteTargetStudent.fullName}</strong> ({deleteTargetStudent.studentCode}) khỏi cơ sở dữ liệu?
              Hành động này <span className="underline font-bold text-red-600">không thể phục hồi</span>. Hãy cân nhắc đổi trạng thái dừng học thay vì xóa bỏ hoàn toàn.
            </p>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTargetStudent(null)}
                className="text-xs font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 px-4 py-2.5 rounded-lg transition"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={confirmAndExecuteDeleteStudent}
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
