/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { MessageTemplate, MessageQueueItem, Student, Class } from "../../types.js";
import { Send, FileText, Settings, Copy, Check, MessageSquare, Plus, Mail, X } from "lucide-react";

export default function MessageManagement() {
  const [templates, setTemplates] = useState<MessageTemplate[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // New Generation
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [customMonth, setCustomMonth] = useState("06/2026");
  const [generating, setGenerating] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [resT, resH, resS, resC] = await Promise.all([
        fetch("/api/message-templates"),
        fetch("/api/messages/history"),
        fetch("/api/students"),
        fetch("/api/classes")
      ]);
      const dataT = await resT.json();
      const dataH = await resH.json();
      const dataS = await resS.json();
      const dataC = await resC.json();

      setTemplates(dataT);
      setHistory(dataH);
      setStudents(dataS);
      setClasses(dataC);

      if (dataS.length > 0) setSelectedStudentId(dataS[0].id);
      if (dataT.length > 0) setSelectedTemplateId(dataT[0].id);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const copyMessageContent = (item: any) => {
    navigator.clipboard.writeText(item.content);
    setCopiedId(item.id);

    // Update status to Copied
    fetch(`/api/messages/${item.id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "COPIED" })
    }).then(() => loadData());

    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleGenerateMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setGenerating(true);
      const res = await fetch("/api/messages/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: selectedStudentId,
          templateId: selectedTemplateId,
          month: customMonth
        })
      });

      if (!res.ok) {
        throw new Error("Lỗi máy chủ phát sinh tin gửi.");
      }

      alert("Khởi tạo nội dung nhắn tin từ biểu mẫu thành công!");
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      alert("Lỗi: " + err.message);
    } finally {
      setGenerating(false);
    }
  };

  const deleteMessageLog = (item: any) => {
    // Basic helper to mock delete log records
  };

  return (
    <div className="space-y-6" id="web-messages">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Thông báo & Soạn nhắn tin Phụ huynh</h1>
          <p className="text-xs text-slate-500">Quản lý các biểu mẫu tin tự động (nhắc phí, báo đủ buổi), xem lịch sử nhắn và lấy nội dung chia sẻ nhanh qua zalo</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-4 py-2.5 rounded-xl text-sm transition flex items-center gap-1.5"
        >
          <Plus className="w-4.5 h-4.5" /> Khởi tạo SMS thủ công
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-orange-500"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Templates list */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-1.5">
              <Settings className="w-5 h-5 text-orange-500" /> Cấu hình các biểu mẫu mẫu
            </h2>
            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {templates.map(tmpl => (
                <div key={tmpl.id} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <div className="font-bold text-xs text-slate-800 block">{tmpl.name}</div>
                  <div className="text-[10px] text-slate-400 bg-white p-2 rounded-lg leading-relaxed whitespace-pre-wrap font-medium">
                    {tmpl.body}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Messages queue log */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-1.5">
              <MessageSquare className="w-5 h-5 text-orange-500" /> Hộp thư chờ gửi (Message Queue)
            </h2>
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
              {history.length > 0 ? (
                history.map((item) => (
                  <div key={item.id} className="p-4 bg-slate-50/50 rounded-2xl border border-slate-150/75 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="space-y-1 w-full max-w-xl">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] bg-indigo-50 text-indigo-700 font-extrabold px-1.5 py-0.5 rounded">
                          Gửi phụ huynh: {item.studentName}
                        </span>
                        <span className="text-[10px] text-slate-400 font-semibold font-mono">
                          SĐT: {item.parentPhone}
                        </span>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                          item.status === "READY" ? "bg-amber-50 text-amber-600 border-amber-200" : "bg-emerald-50 text-emerald-600 border-emerald-200"
                        }`}>
                          {item.status === "READY" ? "Chờ xử lý" : "Đã copy gửi"}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-800 pt-1">{item.title}</h4>
                      <div className="text-[11px] text-slate-500 bg-white p-2.5 rounded-lg border border-slate-200 leading-normal whitespace-pre-wrap font-medium">
                        {item.content}
                      </div>
                    </div>

                    <div className="self-end md:self-auto flex items-center space-x-2">
                      <button
                        onClick={() => copyMessageContent(item)}
                        className={`text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1 transition ${
                          copiedId === item.id 
                            ? "bg-emerald-50 text-emerald-600" 
                            : "bg-slate-900 text-white hover:bg-slate-800"
                        }`}
                      >
                        {copiedId === item.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedId === item.id ? "Đã copy" : "Copy gửi nhanh"}
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center py-16 text-xs text-slate-400 italic">Không có thư báo nào chờ xử lý.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Manual generator modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
            <div className="bg-slate-950 px-5 py-4 flex justify-between items-center text-white">
              <h2 className="text-sm font-bold flex items-center gap-1">
                <Mail className="w-5 h-5 text-orange-400" /> Khởi tạo SMS thông báo
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white transition">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleGenerateMessage} className="p-5 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Chọn học viên đối chiếu *</label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full text-xs border border-slate-200 px-3 py-2.5 rounded-lg focus:outline-orange-500 font-semibold"
                  required
                >
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.fullName} ({s.studentCode})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Chọn mẫu biểu thông báo *</label>
                <select
                  value={selectedTemplateId}
                  onChange={(e) => setSelectedTemplateId(e.target.value)}
                  className="w-full text-xs border border-slate-200 px-3 py-2.5 rounded-lg focus:outline-orange-500 font-semibold"
                  required
                >
                  {templates.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Gán kỳ tháng chốt học phí *</label>
                <select
                  value={customMonth}
                  onChange={(e) => setCustomMonth(e.target.value)}
                  className="w-full text-xs border border-slate-200 px-3 py-2.5 rounded-lg bg-white font-semibold text-slate-800"
                >
                  <option value="05/2026">Tháng 5/2026</option>
                  <option value="06/2026">Tháng 6/2026</option>
                  <option value="07/2026">Tháng 7/2026</option>
                </select>
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="text-xs font-bold text-slate-500 bg-slate-100 hover:bg-slate-200 px-3.5 py-2.5 rounded-lg"
                >
                  Đóng lại
                </button>
                <button
                  type="submit"
                  disabled={generating}
                  className="text-xs font-bold text-white bg-orange-500 hover:bg-orange-600 px-4 py-2.5 rounded-lg transition"
                >
                  {generating ? "Đang xử lý..." : "Xác nhận Phát hành"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
