/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { MessageTemplate, TuitionInvoice } from "../../types.js";
import { Copy, PhoneCall, CheckSquare, Trash2, ShieldAlert, Check, RefreshCw } from "lucide-react";

interface DebtRecord extends TuitionInvoice {
  studentName: string;
  studentCode: string;
  parentPhone: string;
  className: string;
  classCode: string;
}

export default function DebtLedger() {
  const [debts, setDebts] = useState<DebtRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [classFilter, setClassFilter] = useState("");
  const [classes, setClasses] = useState<any[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchDebts = async () => {
    try {
      setLoading(true);
      const [resD, resC] = await Promise.all([
        fetch("/api/debts"),
        fetch("/api/classes")
      ]);
      const dataD = await resD.json();
      const dataC = await resC.json();
      setDebts(dataD);
      setClasses(dataC);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDebts();
  }, []);

  const handleWriteOff = async (item: DebtRecord) => {
    const reason = window.prompt(`Bạn muốn thực hiện gạch xóa nợ cho học viên ${item.studentName} lớp ${item.className} lượng nợ ${item.debtAmount.toLocaleString()}đ?\nHành động này gạch bỏ công nợ tồn và cho đóng hóa đơn học phí.\nVui lòng nhập lý do gạch nợ:`);
    if (reason === null) return; // cancelled

    try {
      const res = await fetch("/api/debts/write-off", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceId: item.id,
          note: reason || "Kế toán duyệt gạch nợ lý do bất khả kháng"
        })
      });

      if (!res.ok) {
        throw new Error("Lỗi thực hiện gạch nợ trên server.");
      }

      alert("Thao tác gạch nợ đã hoàn tất thành công. Sổ nợ kế toán đã cập nhật.");
      fetchDebts();
    } catch (err: any) {
      alert("Lỗi: " + err.message);
    }
  };

  const copyDebtReminder = (deb: DebtRecord) => {
    const text = `Kính gửi Phụ huynh học sinh ${deb.studentName},\nTrung tâm xin thông báo dư nợ học phí tồn đọng lớp ${deb.className} (kỳ ${deb.month}) hiện tại là ${deb.debtAmount.toLocaleString()}đ.\nKính nhờ quý phụ huynh thu xếp chuyển khoản đóng học phí sớm cho con.\nThông tin chuyển khoản: 123456789 - VPBank.\nXin cảm ơn tuyển Tập!`;
    navigator.clipboard.writeText(text);
    setCopiedId(deb.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleExportCSV = () => {
    if (debts.length === 0) {
      alert("Sổ nợ hiện tại đang trống để xuất.");
      return;
    }

    const headers = "Mã học sinh,Hải tên,Số nợ (VNĐ),Lớp,Kỳ tháng,SĐT Phụ huynh\n";
    const rows = debts.map(d => `"${d.studentCode}","${d.studentName}",${d.debtAmount},"${d.className}","${d.month}","${d.parentPhone}"`).join("\n");
    const blob = new Blob(["\uFEFF" + headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `So_No_Hoc_Vien_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredDebts = debts.filter(d => classFilter === "" || d.classId === classFilter);

  return (
    <div className="space-y-6" id="web-debt-ledger">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Sổ Nợ & Thống kê Công nợ tồn đọng</h1>
          <p className="text-xs text-slate-500">Giám sát tổng dư nợ tích lũy qua các chu kỳ, và thực hiện gạch nợ cho các học viên thôi học hoặc có lý do đặc biệt</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchDebts}
            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition"
            title="Đọc lại dữ liệu"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
          <button
            onClick={handleExportCSV}
            className="bg-slate-900 hover:bg-slate-800 font-semibold text-white px-4 py-2.5 rounded-xl text-sm transition"
          >
            Xuất file Sổ nợ (CSV)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-red-50/50 p-6 rounded-2xl border border-red-100 flex items-center space-x-4 col-span-2">
          <div className="p-3 bg-red-100 rounded-xl text-red-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase text-red-600 tracking-wider">Tổng nợ chưa hoàn trả</h3>
            <p className="text-2xl font-black text-rose-700 mt-1">
              {filteredDebts.reduce((sum, d) => sum + d.debtAmount, 0).toLocaleString()} VNĐ
            </p>
            <p className="text-[10px] text-red-400 font-medium mt-1">Tính trên {filteredDebts.length} chu kỳ nợ học phí đang lọc.</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-center">
          <div className="w-full">
            <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Lọc Sổ Công nợ theo Lớp</label>
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-xl font-medium"
            >
              <option value="">-- Tất cả Lớp --</option>
              {classes.map(c => (
                <option key={c.id} value={c.id}>{c.className} ({c.classCode})</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-orange-500"></div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Học sinh nợ</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Lớp học</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Tháng tồn nợ</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase">Số dư nợ còn lại</th>
                <th className="px-6 py-4 text-center text-xs font-semibold text-slate-500 uppercase">SMS Nhắc nợ</th>
                <th className="px-6 py-3 text-center text-xs font-semibold text-slate-500 uppercase">Gạch nợ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {filteredDebts.length > 0 ? (
                filteredDebts.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-mono text-[9px] text-red-600 bg-red-50/55 px-1.5 py-0.5 rounded w-fit mb-1 font-bold">{item.studentCode}</span>
                        <span className="text-sm font-bold text-slate-800">{item.studentName}</span>
                        <span className="text-[10px] text-slate-400 mt-1">SĐT: {item.parentPhone}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-700">{item.className}</td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md">Kỳ {item.month}</span>
                    </td>
                    <td className="px-6 py-4 text-rose-600 font-extrabold text-sm">{item.debtAmount.toLocaleString()} VNĐ</td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <button
                        onClick={() => copyDebtReminder(item)}
                        className={`font-semibold px-2.5 py-1.5 rounded-xl transition inline-flex items-center gap-1 text-[11px] ${
                          copiedId === item.id 
                            ? "bg-emerald-50 text-emerald-600 border border-emerald-100 font-bold" 
                            : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                        }`}
                      >
                        {copiedId === item.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedId === item.id ? "Đã copy mẫu" : "Copy mẫu SMS"}
                      </button>
                    </td>
                    <td className="px-6 py-3 text-center whitespace-nowrap">
                      <button
                        onClick={() => handleWriteOff(item)}
                        className="bg-red-50 hover:bg-red-100 text-red-600 font-bold px-3 py-1.5 rounded-xl inline-flex items-center gap-1 text-xs"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Gạch nợ
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400 italic">Sổ nợ trống. Không có học viên nào ghi nhận nợ đọng!</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
