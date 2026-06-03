/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { TuitionInvoice, InvoiceStatus, Class, Student, Payment } from "../../types.js";
import { DollarSign, CheckCircle, AlertTriangle, ListFilter, Plus, FileText, Landmark, X } from "lucide-react";

export default function TuitionManagement() {
  const [invoices, setInvoices] = useState<TuitionInvoice[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [monthFilter, setMonthFilter] = useState("06/2026");

  // Modals
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<TuitionInvoice | null>(null);
  
  // Payment Form Fields
  const [amount, setAmount] = useState<number>(0);
  const [method, setMethod] = useState<"CASH" | "TRANSFER" | "OTHER">("TRANSFER");
  const [transactionCode, setTransactionCode] = useState("");
  const [paymentNote, setPaymentNote] = useState("");
  const [submittingPay, setSubmittingPay] = useState(false);

  // Manual Bill Generation Fields
  const [isBillModalOpen, setIsBillModalOpen] = useState(false);
  const [billStudentId, setBillStudentId] = useState("");
  const [billClassId, setBillClassId] = useState("");
  const [billMonth, setBillMonth] = useState("06/2026");
  const [billExpectedFee, setBillExpectedFee] = useState<number>(1500000);
  const [submittingBill, setSubmittingBill] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [resI, resClasses, resStudents, resP] = await Promise.all([
        fetch("/api/tuition-invoices"),
        fetch("/api/classes"),
        fetch("/api/students"),
        fetch("/api/payments")
      ]);
      const invoicesData = await resI.json();
      const classesData = await resClasses.json();
      const studentsData = await resStudents.json();
      const paymentsData = await resP.json();

      setInvoices(invoicesData);
      setClasses(classesData);
      setStudents(studentsData);
      setPayments(paymentsData);

      if (studentsData.length > 0) {
        setBillStudentId(studentsData[0].id);
      }
      if (classesData.length > 0) {
        setBillClassId(classesData[0].id);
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

  const openPayModal = (inv: TuitionInvoice) => {
    setSelectedInvoice(inv);
    // Suggest outstanding debt amount as payment default
    setAmount(inv.debtAmount);
    setMethod("TRANSFER");
    setTransactionCode("");
    setPaymentNote("");
    setIsPayModalOpen(true);
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;

    if (amount <= 0) {
      alert("Số tiền thanh toán phải lớn hơn 0");
      return;
    }

    try {
      setSubmittingPay(true);
      const payload = {
        tuitionInvoiceId: selectedInvoice.id,
        amount,
        method,
        transactionCode: method === "TRANSFER" ? transactionCode.toUpperCase().trim() : undefined,
        note: paymentNote.trim()
      };

      const res = await fetch("/api/payments/quick-pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.error || "Ghi nhận thanh toán thất bại.");
      }

      alert("Ghi nhận đóng học phí thành công! Biên lai đã được in và tin nhắn thông báo đã sẵn sàng.");
      setIsPayModalOpen(false);
      loadData();
    } catch (err: any) {
      alert("Lỗi: " + err.message);
    } finally {
      setSubmittingPay(false);
    }
  };

  const handleGenerateBill = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmittingBill(true);
      const res = await fetch("/api/tuition-invoices/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: billStudentId,
          classId: billClassId,
          month: billMonth,
          expectedFee: billExpectedFee
        })
      });

      const result = await res.json();
      if (!res.ok) {
        throw new Error(result.error || "Lỗi tạo hóa đơn");
      }

      alert("Tạo hóa đơn học phí thủ công thành công!");
      setIsBillModalOpen(false);
      loadData();
    } catch (err: any) {
      alert("Lỗi: " + err.message);
    } finally {
      setSubmittingBill(false);
    }
  };

  const getInvoiceStatusBadge = (status: InvoiceStatus) => {
    switch (status) {
      case InvoiceStatus.PAID:
        return "bg-emerald-50 text-emerald-600 border border-emerald-200";
      case InvoiceStatus.PARTIAL:
        return "bg-amber-50 text-amber-600 border border-amber-200";
      case InvoiceStatus.UNPAID:
        return "bg-red-50 text-red-600 border border-red-200";
      case InvoiceStatus.EXEMPT:
        return "bg-slate-100 text-slate-500 border border-slate-200";
      default:
        return "bg-slate-50 text-slate-600";
    }
  };

  const getInvoiceStatusText = (status: InvoiceStatus) => {
    switch (status) {
      case InvoiceStatus.PAID: return "Đã đóng đủ";
      case InvoiceStatus.PARTIAL: return "Đóng một phần";
      case InvoiceStatus.UNPAID: return "Chưa nộp học phí";
      case InvoiceStatus.EXEMPT: return "Miễn phí (Học bổng)";
      default: return status;
    }
  };

  // Filter computation
  const filteredInvoices = invoices.filter(inv => {
    const matchesStatus = statusFilter === "" || inv.status === statusFilter;
    const matchesClass = classFilter === "" || inv.classId === classFilter;
    const matchesMonth = monthFilter === "" || inv.month === monthFilter;
    return matchesStatus && matchesClass && matchesMonth;
  });

  return (
    <div className="space-y-6" id="web-tuition">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Quản lý Phạt & Thu học phí</h1>
          <p className="text-xs text-slate-500">Giám sát danh sách hóa đơn học phí tương ứng với các lớp, lập hồ sơ nộp tiền mặt/chuyển khoản và in biên lai</p>
        </div>
        <button
          onClick={() => setIsBillModalOpen(true)}
          className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-4 py-2.5 rounded-xl text-sm shadow-xs flex items-center gap-1.5 transition"
        >
          <Plus className="w-4.5 h-4.5" /> Tạo hóa đơn lẻ thủ công
        </button>
      </div>

      {/* Filters and statistics header */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs grid grid-cols-1 md:grid-cols-4 gap-3">
        <div>
          <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Theo Lớp</label>
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="w-full text-xs bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl focus:outline-orange-500"
          >
            <option value="">-- Tất cả Lớp --</option>
            {classes.map(c => (
              <option key={c.id} value={c.id}>{c.className} ({c.classCode})</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Theo Tháng nộp</label>
          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="w-full text-xs bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl focus:outline-orange-500"
          >
            <option value="">-- Tất cả kỳ --</option>
            <option value="05/2026">Tháng 5/2026</option>
            <option value="06/2026">Tháng 6/2026</option>
            <option value="07/2026">Tháng 7/2026</option>
          </select>
        </div>

        <div>
          <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Theo Trạng thái đóng phí</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full text-xs bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl focus:outline-orange-500 font-medium"
          >
            <option value="">-- Tất cả Trạng thái --</option>
            <option value={InvoiceStatus.PAID}>Đã đóng đủ</option>
            <option value={InvoiceStatus.PARTIAL}>Đóng một phần</option>
            <option value={InvoiceStatus.UNPAID}>Chưa đóng học phí</option>
            <option value={InvoiceStatus.EXEMPT}>Được miễn học phí</option>
          </select>
        </div>

        <div className="bg-orange-50/40 p-2.5 rounded-xl border border-orange-100 flex flex-col justify-center">
          <span className="text-[10px] uppercase font-bold text-orange-600">Đã nộp học phí</span>
          <span className="text-sm font-black text-orange-700 mt-1">
            {filteredInvoices.reduce((sum, inv) => sum + inv.paidAmount, 0).toLocaleString()} VNĐ
          </span>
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
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Mã học sinh / Họ tên</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Lớp / Kỳ tháng</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Phải đóng (VNĐ)</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Đã đóng / Còn nợ</th>
                <th className="px-6 py-4 text-center text-xs font-semibold text-slate-500 uppercase">Trạng thái</th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-slate-500 uppercase">Thu học phí</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {filteredInvoices.length > 0 ? (
                filteredInvoices.map((inv) => {
                  const student = students.find(s => s.id === inv.studentId);
                  const cls = classes.find(c => c.id === inv.classId);

                  return (
                    <tr key={inv.id} className="hover:bg-slate-50/50">
                      <td className="px-6 py-4">
                        <span className="font-mono text-[9px] bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded font-bold">{student?.studentCode || "Học viên"}</span>
                        <div className="text-sm font-bold text-slate-800 mt-1">{student?.fullName || "Học viên ẩn"}</div>
                        <div className="text-[10px] text-slate-400 font-medium">Phụ huynh: {student?.parentName} • {student?.parentPhone}</div>
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-800">
                        <div>{cls?.className}</div>
                        <span className="text-[9px] bg-slate-100 text-slate-500 font-bold px-2 py-0.5 rounded inline-block mt-1">Kỳ: {inv.month}</span>
                      </td>
                      <td className="px-6 py-4 text-slate-900 font-bold">
                        <div className="text-sm">{inv.expectedFee.toLocaleString()}</div>
                        {inv.discountAmount > 0 && <span className="text-[9px] text-emerald-600 font-semibold block">Đã khuyến khích -{inv.discountAmount.toLocaleString()}</span>}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-bold text-emerald-600">Thu: {inv.paidAmount.toLocaleString()} VNĐ</div>
                        <div className="font-bold text-rose-600 mt-0.5">Nợ: {inv.debtAmount.toLocaleString()} VNĐ</div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-block font-extrabold px-3 py-1 rounded-full text-[10px] ${getInvoiceStatusBadge(inv.status)}`}>
                          {getInvoiceStatusText(inv.status)}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-center whitespace-nowrap">
                        {inv.debtAmount > 0 && inv.status !== InvoiceStatus.EXEMPT ? (
                          <button
                            onClick={() => openPayModal(inv)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-xl inline-flex items-center gap-1 transition text-xs shadow-sm"
                          >
                            <DollarSign className="w-3.5 h-3.5" /> Nộp học phí
                          </button>
                        ) : (
                          <span className="text-emerald-600 font-bold flex items-center justify-center gap-0.5">
                            <CheckCircle className="w-4 h-4" /> Hoàn tất
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400 italic">Không có hóa đơn học phí nào trong bộ lọc hiện thời.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Pay Modal */}
      {isPayModalOpen && selectedInvoice && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
            <div className="bg-slate-900 px-5 py-4 flex justify-between items-center text-white">
              <h2 className="text-sm font-bold flex items-center gap-1.5">
                <Landmark className="w-5 h-5 text-emerald-400" /> Xác nhận thu Học phí nhanh
              </h2>
              <button onClick={() => setIsPayModalOpen(false)} className="text-slate-400 hover:text-white transition">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handlePaymentSubmit} className="p-5 space-y-4">
              <div>
                <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-widest">Học viên thực hiện đóng phí</span>
                <span className="text-base font-extrabold text-slate-900 block mt-0.5">
                  {students.find(s => s.id === selectedInvoice.studentId)?.fullName}
                </span>
                <span className="text-xs text-slate-400 block mt-0.5">
                  Lớp: {classes.find(c => c.id === selectedInvoice.classId)?.className} • Kỳ học {selectedInvoice.month}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3.5 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Cần thu</span>
                  <span className="text-sm font-black text-rose-600">{selectedInvoice.debtAmount.toLocaleString()}đ</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Mức tổng kì</span>
                  <span className="text-sm font-bold text-slate-700">{selectedInvoice.expectedFee.toLocaleString()}đ</span>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Số tiền n nộp thanh toán (VNĐ) *</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full text-xs font-bold border border-slate-200 px-3 py-2.5 rounded-lg focus:outline-emerald-500 text-slate-800"
                  max={selectedInvoice.debtAmount}
                  min={1}
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Phương thức đóng phí *</label>
                <select
                  value={method}
                  onChange={(e: any) => setMethod(e.target.value)}
                  className="w-full text-xs border border-slate-200 px-2 py-2 rounded-lg focus:outline-emerald-500 font-semibold"
                >
                  <option value="TRANSFER">Chuyển khoản Ngân hàng (CK)</option>
                  <option value="CASH">Nộp Tiền mặt trực tiếp (TM)</option>
                  <option value="OTHER">Thẻ/Phương thức khác</option>
                </select>
              </div>

              {method === "TRANSFER" && (
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Mã tham chiếu ngân hàng (Transaction code / FT) *</label>
                  <input
                    type="text"
                    value={transactionCode}
                    onChange={(e) => setTransactionCode(e.target.value)}
                    placeholder="E.g. FT26060101"
                    className="w-full text-xs font-mono uppercase border border-slate-200 px-3 py-2.5 rounded-lg focus:outline-emerald-500"
                    required
                  />
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Ghi chú biên nhận</label>
                <textarea
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  placeholder="Người nộp thay thế ông ngoại/bà nội..."
                  className="w-full text-xs border border-slate-200 px-3 py-2 rounded-lg focus:outline-emerald-500 h-16"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPayModalOpen(false)}
                  className="text-xs font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 px-3.5 py-2.5 rounded-lg"
                >
                  Đóng lại
                </button>
                <button
                  type="submit"
                  disabled={submittingPay}
                  className="text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 rounded-lg transition shadow-sm"
                >
                  {submittingPay ? "Đang cập nhật..." : "Xác nhận & Thu phí"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manual Bill Modal */}
      {isBillModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
            <div className="bg-slate-950 px-5 py-4 flex justify-between items-center text-white">
              <h2 className="text-sm font-bold flex items-center gap-1">
                <FileText className="w-5 h-5 text-orange-400" /> Phát sinh hóa đơn lẻ thủ công
              </h2>
              <button onClick={() => setIsBillModalOpen(false)} className="text-slate-400 hover:text-white transition">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleGenerateBill} className="p-5 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Chọn học sinh thụ lý *</label>
                <select
                  value={billStudentId}
                  onChange={(e) => setBillStudentId(e.target.value)}
                  className="w-full text-xs border border-slate-200 px-3 py-2.5 rounded-lg focus:outline-orange-500 font-semibold"
                  required
                >
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.fullName} ({s.studentCode})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Gán theo lớp môn học *</label>
                <select
                  value={billClassId}
                  onChange={(e) => setBillClassId(e.target.value)}
                  className="w-full text-xs border border-slate-200 px-3 py-2.5 rounded-lg focus:outline-orange-500 font-semibold"
                  required
                >
                  {classes.map(c => (
                    <option key={c.id} value={c.id}>{c.className} ({c.classCode})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Kỳ thu phí (Tháng) *</label>
                  <select
                    value={billMonth}
                    onChange={(e) => setBillMonth(e.target.value)}
                    className="w-full text-xs border border-slate-200 px-3 py-2.5 rounded-lg bg-white"
                  >
                    <option value="05/2026">Tháng 5/2026</option>
                    <option value="06/2026">Tháng 6/2026</option>
                    <option value="07/2026">Tháng 7/2026</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 block mb-1">Số lượng học phí ước tính *</label>
                  <input
                    type="number"
                    value={billExpectedFee}
                    onChange={(e) => setBillExpectedFee(Number(e.target.value))}
                    className="w-full text-xs border border-slate-200 px-3 py-2.5 rounded-lg focus:outline-orange-500 font-mono font-bold text-slate-800"
                    step={50000}
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsBillModalOpen(false)}
                  className="text-xs font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 px-3.5 py-2.5 rounded-lg"
                >
                  Đóng lại
                </button>
                <button
                  type="submit"
                  disabled={submittingBill}
                  className="text-xs font-bold text-white bg-orange-500 hover:bg-orange-600 px-4 py-2.5 rounded-lg transition"
                >
                  {submittingBill ? "Đang khởi tạo..." : "Xác nhận Phát sinh"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
