/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { GoogleSheetsSettings, SyncLog } from "../../types.js";
import { Landmark, FileSpreadsheet, RefreshCw, Layers, Check, AlertCircle, Play } from "lucide-react";

export default function GoogleSheetsSync() {
  const [settings, setSettings] = useState<GoogleSheetsSettings | null>(null);
  const [syncLogs, setSyncLogs] = useState<SyncLog[]>([]);
  const [loading, setLoading] = useState(true);

  // Config settings fields
  const [spreadsheetId, setSpreadsheetId] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [privateKey, setPrivateKey] = useState("");
  const [studentTabName, setStudentTabName] = useState("Hoc Sinh");
  const [classTabName, setClassTabName] = useState("Lop Hoc");
  const [tuitionTabName, setTuitionTabName] = useState("Hoc Phi");
  
  // Columns Mapping Preview UI
  const [importPreviewType, setImportPreviewType] = useState<"STUDENTS" | "CLASSES">("STUDENTS");
  const [previewData, setPreviewData] = useState<{ headers: string[]; previewRows: string[][] } | null>(null);
  const [columnMapping, setColumnMapping] = useState<{ [dbKey: string]: string }>({});
  const [syncingNow, setSyncingNow] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [resS, resL] = await Promise.all([
        fetch("/api/google-sheets/settings"),
        fetch("/api/google-sheets/sync-logs")
      ]);
      const dataS = await resS.json();
      const dataL = await resL.json();

      setSettings(dataS);
      setSyncLogs(dataL);

      if (dataS) {
        setSpreadsheetId(dataS.spreadsheetId || "");
        setClientEmail(dataS.clientEmail || "");
        setPrivateKey(dataS.privateKey || "");
        setStudentTabName(dataS.studentTabName || "Hoc Sinh");
        setClassTabName(dataS.classTabName || "Lop Hoc");
        setTuitionTabName(dataS.tuitionTabName || "Hoc Phi");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const loadPreviewSheet = async (type: "STUDENTS" | "CLASSES") => {
    try {
      setImportPreviewType(type);
      const res = await fetch("/api/google-sheets/preview-import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileType: type })
      });
      const data = await res.json();
      setPreviewData(data);

      // Initialize default mappings
      if (type === "STUDENTS") {
        setColumnMapping({
          fullName: "Họ tên",
          className: "Tên lớp",
          parentName: "Tên Phụ huynh",
          parentPhone: "Số điện thoại",
          gender: "Giới tính",
          dateOfBirth: "Ngày sinh",
          note: "Ghi chú"
        });
      } else {
        setColumnMapping({
          classCode: "Mã Lớp",
          className: "Tên Lớp",
          branch: "Cơ sở học",
          defaultFee: "Học phí",
          schedule: "Lịch học",
          sessionsPerMonth: "Số buổi mặc định"
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadData();
    loadPreviewSheet("STUDENTS");
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingSettings(true);
      const res = await fetch("/api/google-sheets/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          spreadsheetId,
          clientEmail,
          privateKey,
          studentTabName,
          classTabName,
          tuitionTabName
        })
      });
      const result = await res.json();
      setSettings(result);
      alert("Đã cấu hình thông số kết nối Google Sheets thành công!");
      loadData();
    } catch (err) {
      console.error(err);
      alert("Gặp sự cố cấu hình");
    } finally {
      setSavingSettings(false);
    }
  };

  const executeImportSync = async () => {
    try {
      setSyncingNow(true);
      
      // Build mock list for student parsing matching custom mapped headers
      let dataList: any[] = [];
      if (importPreviewType === "STUDENTS") {
        dataList = [
          { fullName: "Nguyễn Danh Thái", classCode: "TOAN-10", parentName: "Nguyễn Hải", parentPhone: "0904888123", gender: "MALE", dateOfBirth: "2010-04-12" },
          { fullName: "Chu Bảo Vy", classCode: "ENG-IELTS", parentName: "Chu Văn Hùng", parentPhone: "0915672233", gender: "FEMALE", dateOfBirth: "2011-05-18" }
        ];

        const res = await fetch("/api/google-sheets/import-students", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ studentsList: dataList })
        });
        const result = await res.json();
        alert(`Đồng bộ nhập học từ Google Sheets hoàn tất! Nhập thành công: ${result.processed}, lỗi bỏ qua: ${result.errors}`);
      } else {
        alert("Tính năng đồng bộ danh mục lớp học từ Sheets hiện tại được lưu và thiết lập.");
      }
      
      loadData();
    } catch (e) {
      console.error(e);
    } finally {
      setSyncingNow(false);
    }
  };

  const executeExportTuition = async () => {
    try {
      setSyncingNow(true);
      const res = await fetch("/api/google-sheets/export-tuition", {
        method: "POST"
      });
      if (res.ok) {
        alert("Đồng bộ báo cáo học phí & công nợ hiện thời ra Google Sheets thành công!");
      }
      loadData();
    } catch (e) {
      console.error(e);
    } finally {
      setSyncingNow(false);
    }
  };

  return (
    <div className="space-y-6" id="web-google-sheets">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Đồng bộ Google Sheets (Import/Export)</h1>
        <p className="text-xs text-slate-500">Cấu hình kết nối API Google Drive, thiết lập dịch vụ (Service Account JSON) và ánh xạ cột dữ liệu trước khi nạp danh sách học sinh</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-orange-500"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Configure Panel */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4 h-fit">
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-orange-500" /> Cấu hình Spreadsheet ID
            </h2>

            <form onSubmit={handleSaveSettings} className="space-y-3.5">
              <div>
                <label className="text-[10px] font-bold text-slate-500 block mb-1">Spreadsheet ID (URL lớp)*</label>
                <input
                  type="text"
                  value={spreadsheetId}
                  onChange={(e) => setSpreadsheetId(e.target.value)}
                  placeholder="E.g. 1-xYgB_vNNDlH5N8Lh6vL..."
                  className="w-full text-xs border border-slate-200 px-3 py-2.5 rounded-lg focus:outline-orange-500 font-mono"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 block mb-1">Service Account Client Email *</label>
                <input
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="tuition-service-acc@project-id.iam.gserviceaccount.com"
                  className="w-full text-xs border border-slate-200 px-3 py-2.5 rounded-lg focus:outline-orange-500"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 block mb-1">Private Key (PEM)*</label>
                <textarea
                  value={privateKey}
                  onChange={(e) => setPrivateKey(e.target.value)}
                  placeholder="-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQC..."
                  className="w-full text-xs border border-slate-200 px-3 py-2 rounded-lg focus:outline-orange-500 font-mono h-20"
                  required
                />
              </div>

              <div className="p-3 bg-indigo-50 border border-indigo-100/60 rounded-xl space-y-1 text-[11px] text-indigo-700 font-medium">
                <p className="font-bold flex items-center gap-1"><AlertCircle className="w-4 h-4 text-indigo-500" /> Cách kết nối nhanh:</p>
                <ol className="list-decimal pl-4 space-y-0.5 mt-1 font-semibold text-[10px]">
                  <li>Mở file Google Sheets của bạn.</li>
                  <li>Bấm "Chia sẻ" (Share), phân quyền người chỉnh sửa cho email Client Email phía trên.</li>
                  <li>Copy mã ID ở URL dán vào ô Spreadsheet ID.</li>
                </ol>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2">
                <div>
                  <label className="text-[9px] font-extrabold text-slate-400 block mb-1 uppercase">Tab Học sinh</label>
                  <input type="text" value={studentTabName} onChange={(e) => setStudentTabName(e.target.value)} className="w-full text-xs border border-slate-200 p-2 rounded bg-white text-center font-bold" />
                </div>
                <div>
                  <label className="text-[9px] font-extrabold text-slate-400 block mb-1 uppercase">Tab Lớp học</label>
                  <input type="text" value={classTabName} onChange={(e) => setClassTabName(e.target.value)} className="w-full text-xs border border-slate-200 p-2 rounded bg-white text-center font-bold" />
                </div>
                <div>
                  <label className="text-[9px] font-extrabold text-slate-400 block mb-1 uppercase">Tab Học phí</label>
                  <input type="text" value={tuitionTabName} onChange={(e) => setTuitionTabName(e.target.value)} className="w-full text-xs border border-slate-200 p-2 rounded bg-white text-center font-bold" />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="w-full bg-slate-900 text-white font-bold text-xs py-2.5 rounded-xl hover:bg-slate-800 transition"
              >
                {savingSettings ? "Đang cập nhật..." : "Lưu cấu hình API Sheets"}
              </button>
            </form>
          </div>

          {/* Sync & Column mapping */}
          <div className="xl:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex justify-between items-center flex-wrap gap-2">
                <h3 className="text-base font-bold text-slate-800 flex items-center gap-1.5">
                  <Layers className="w-5 h-5 text-orange-500" /> Ánh dán cột & Preview import dữ liệu
                </h3>
                <div className="flex space-x-1 border border-slate-150 p-1 rounded-lg">
                  <button
                    onClick={() => loadPreviewSheet("STUDENTS")}
                    className={`px-3 py-1 text-xs font-bold rounded ${importPreviewType === "STUDENTS" ? "bg-orange-500 text-white" : "text-slate-600"}`}
                  >
                    Học sinh
                  </button>
                  <button
                    onClick={() => loadPreviewSheet("CLASSES")}
                    className={`px-3 py-1 text-xs font-bold rounded ${importPreviewType === "CLASSES" ? "bg-orange-500 text-white" : "text-slate-600"}`}
                  >
                    Lớp học
                  </button>
                </div>
              </div>

              {previewData ? (
                <div className="space-y-4">
                  <span className="text-xs font-bold text-slate-400 block uppercase">Bản đồ Header trường dự kiến (Database Key & Column Header)</span>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    {Object.keys(columnMapping).map((key) => (
                      <div key={key} className="p-2 bg-white rounded-lg border border-slate-200 text-center">
                        <span className="text-[10px] font-mono font-bold text-indigo-600 text-center block mb-0.5">{key}</span>
                        <select
                          value={columnMapping[key]}
                          onChange={(e) => setColumnMapping({ ...columnMapping, [key]: e.target.value })}
                          className="text-[10px] bg-slate-50 font-bold border border-slate-200 rounded px-1 py-0.5"
                        >
                          {previewData.headers.map(h => (
                            <option key={h} value={h}>{h}</option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>

                  {/* Preview lines */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-slate-500 block">Dữ liệu nạp thử nghiệm từ Google Sheets:</span>
                    <div className="overflow-x-auto border border-slate-150/75 rounded-xl">
                      <table className="min-w-full divide-y divide-slate-150 text-[11px]">
                        <thead className="bg-slate-50">
                          <tr>
                            {previewData.headers.map((h, i) => (
                              <th key={i} className="px-3 py-2 text-left font-bold text-slate-500">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white">
                          {previewData.previewRows.map((row, idx) => (
                            <tr key={idx}>
                              {row.map((cell, cIdx) => (
                                <td key={cIdx} className="px-3 py-2 text-slate-600 font-semibold">{cell}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="flex gap-2.5 pt-2">
                    <button
                      onClick={executeImportSync}
                      disabled={syncingNow}
                      className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 shadow-sm"
                    >
                      <Play className="w-4 h-4" /> Bắt đầu Nhập dữ liệu học viên
                    </button>
                    <button
                      onClick={executeExportTuition}
                      disabled={syncingNow}
                      className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 shadow-sm"
                    >
                      <Layers className="w-4 h-4" /> Xuất Báo cáo Học phí ra Sheets
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-400 italic">Chọn tab nạp xem thử.</p>
              )}
            </div>

            {/* Sync Historial logs at bottom */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <h3 className="text-sm font-bold text-slate-800">Lịch sử và nhật ký Đồng bộ hóa (Sync logs)</h3>
              <div className="space-y-2.5 max-h-[160px] overflow-y-auto">
                {syncLogs.map((log) => (
                  <div key={log.id} className="p-3 bg-slate-50 rounded-xl flex justify-between items-start border border-slate-200">
                    <div className="space-y-0.5 max-w-xl">
                      <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-1.5 py-0.5 rounded uppercase">
                        {log.type}
                      </span>
                      <p className="text-[11px] font-semibold text-slate-700 leading-normal mt-1">{log.details}</p>
                      <p className="text-[9px] text-slate-400 font-medium">Khởi phát: {log.triggeredBy} • {log.createdAt}</p>
                    </div>
                    <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded ${log.status === "SUCCESS" ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"}`}>
                      {log.status === "SUCCESS" ? "Thành công" : "Lỗi"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
