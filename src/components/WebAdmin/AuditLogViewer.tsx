/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { AuditLog } from "../../types.js";
import { ShieldCheck, UserCheck, Trash2, Calendar, HardDrive, RefreshCw } from "lucide-react";

export default function AuditLogViewer() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/audit-logs");
      const data = await res.json();
      setLogs(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div className="space-y-6" id="web-audit-logs">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Nhật ký Hoạt động hệ thống (Audit Logs)</h1>
          <p className="text-xs text-slate-500">Giám sát toàn bộ các hành động thêm mới học sinh, ghi nhận thanh toán hóa đơn, điểm danh hoặc chuyển giao lớp của nhân sự và quản trị viên</p>
        </div>
        <button
          onClick={fetchLogs}
          className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition flex items-center gap-1.5 text-xs font-semibold"
        >
          <RefreshCw className="w-4 h-4 animate-spin-once" /> Làm mới nhật ký
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-orange-500"></div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs max-h-[50vh] overflow-y-auto">
          <div className="divide-y divide-slate-100">
            {logs.length > 0 ? (
              logs.map((log) => (
                <div key={log.id} className="p-4 flex items-start space-x-3.5 hover:bg-slate-50/40 transition">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl mt-0.5">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div className="space-y-1 w-full">
                    <div className="flex flex-wrap justify-between items-start gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded uppercase font-mono">
                          {log.action}
                        </span>
                        <span className="text-xs text-slate-400 font-semibold">• bởi:</span>
                        <span className="text-xs font-bold text-slate-800 flex items-center gap-1">
                          <UserCheck className="w-3.5 h-3.5 inline text-slate-400" /> {log.operatorName} ({log.operatorRole})
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-medium font-mono flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-350" /> {log.createdAt}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-slate-600 leading-normal pt-1">{log.details}</p>
                    <span className="text-[10px] text-slate-400 font-semibold font-mono block">IP tham chiếu: {log.ipAddress || "127.0.0.1"}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center py-12 text-xs text-slate-400 italic">Không có hành động ghi nhận hoạt động nào trong hệ thống.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
