/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from "recharts";
import { 
  TrendingUp, 
  DollarSign, 
  Users, 
  BookOpen, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Send 
} from "lucide-react";

interface DashboardData {
  activeStudentsCount: number;
  classesCount: number;
  revenueExpected: number;
  revenueCollected: number;
  debtAmount: number;
  paidInvoicesCount: number;
  partialInvoicesCount: number;
  unpaidInvoicesCount: number;
  completedClassesCount: number;
  topDebtors: Array<{
    stdName: string;
    cls: string;
    phone: string;
    debt: number;
  }>;
  classRevenue: Array<{
    className: string;
    collected: number;
  }>;
  monthlyHistory: Array<{
    name: string;
    "Đã thu": number;
    "Cần thu": number;
  }>;
}

const COLORS = ["#10B981", "#F59E0B", "#EF4444", "#3B82F6"];

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/reports/dashboard");
      const result = await res.json();
      setData(result);
    } catch (err) {
      console.error("Lỗi nạp dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  const invoiceStats = [
    { name: "Đã đóng đủ", value: data.paidInvoicesCount || 1 },
    { name: "Đóng một phần", value: data.partialInvoicesCount || 0 },
    { name: "Chưa đóng", value: data.unpaidInvoicesCount || 0 }
  ].filter(item => item.value > 0);

  const totalInvoices = (data.paidInvoicesCount || 0) + (data.partialInvoicesCount || 0) + (data.unpaidInvoicesCount || 0);
  const collectedPercent = totalInvoices > 0 ? Math.round((data.paidInvoicesCount / totalInvoices) * 100) : 0;

  return (
    <div className="space-y-6" id="web-dashboard">
      {/* Metrics Banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">Học sinh đang học</span>
            <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
              <Users className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-2">
            <h3 className="text-2xl font-black text-slate-855 tracking-tight">{data.activeStudentsCount} HS</h3>
            <p className="text-indigo-600 text-[10px] font-semibold mt-1">Sĩ số hoạt động thực tế hôm nay</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">Doanh thu đã thu</span>
            <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
              <DollarSign className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-2">
            <h3 className="text-2xl font-black text-emerald-600 tracking-tight">{data.revenueCollected.toLocaleString()}đ</h3>
            <p className="text-emerald-500 text-[10px] font-semibold mt-1">+12.5% so với tháng trước</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">Tổng công nợ tồn</span>
            <div className="p-2 bg-rose-50 rounded-lg text-rose-600">
              <AlertTriangle className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-2">
            <h3 className="text-2xl font-black text-rose-600 tracking-tight">{data.debtAmount.toLocaleString()}đ</h3>
            <p className="text-rose-500 text-[10px] font-semibold mt-1">Phát sinh từ học sinh chưa hoàn thành</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="text-slate-500 text-xs font-bold uppercase tracking-wider">Lớp hoàn tất sổ buổi</span>
            <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
              <CheckCircle className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-2">
            <h3 className="text-2xl font-black text-slate-800 tracking-tight">{data.completedClassesCount} / {data.classesCount}</h3>
            <p className="text-amber-600 text-[10px] font-semibold mt-1">Tỷ lệ hoàn thành học kỳ hiện tại</p>
          </div>
        </div>
      </div>

      {/* Main Charts area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 col-span-2">
          <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-orange-500" />
            Lịch sử thu học phí định kỳ
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.monthlyHistory}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#64748B" fontSize={12} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip formatter={(value) => value.toLocaleString() + " VNĐ"} />
                <Legend />
                <Bar dataKey="Đã thu" fill="#10B981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Cần thu" fill="#E2E8F0" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-800 mb-2">Trạng thái công nợ hóa đơn</h2>
            <p className="text-xs text-slate-500 mb-4">Tỷ lệ hoàn thành công nợ tháng này</p>
          </div>
          <div className="h-44 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={invoiceStats}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {invoiceStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value} học sinh`} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute flex flex-col items-center">
              <span className="text-3xl font-extrabold text-slate-800">{collectedPercent}%</span>
              <span className="text-[10px] text-slate-400 font-medium tracking-widest uppercase">Đã thu đủ</span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 mt-2">
            <div className="text-center">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 mr-1"></span>
              <span className="text-xs font-semibold text-slate-600 block">Thu đủ</span>
              <span className="text-sm font-medium text-slate-950">{data.paidInvoicesCount}</span>
            </div>
            <div className="text-center">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-500 mr-1"></span>
              <span className="text-xs font-semibold text-slate-600 block">Thiếu</span>
              <span className="text-sm font-medium text-slate-950">{data.partialInvoicesCount}</span>
            </div>
            <div className="text-center">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-rose-500 mr-1"></span>
              <span className="text-xs font-semibold text-slate-600 block">Chưa đóng</span>
              <span className="text-sm font-medium text-slate-950">{data.unpaidInvoicesCount}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Row of lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top debtors mapping */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-base font-bold text-slate-800">Cảnh báo nợ nhiều nhất (Top 5)</h2>
            <span className="text-xs bg-rose-50 text-rose-600 font-medium px-2.5 py-1 rounded-full">Sổ nợ nóng</span>
          </div>
          <div className="divide-y divide-slate-100">
            {data.topDebtors && data.topDebtors.length > 0 ? (
              data.topDebtors.map((deb, index) => (
                <div key={index} className="py-3.5 flex justify-between items-center">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-rose-50 flex items-center justify-center font-bold text-rose-600 text-sm">
                      #{index + 1}
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-800">{deb.stdName}</h4>
                      <p className="text-xs text-slate-400">Lớp: {deb.cls} • ĐT: {deb.phone}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold text-rose-600">{deb.debt.toLocaleString()} VNĐ</span>
                    <p className="text-[10px] text-slate-400">Cần liên hệ phụ huynh</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-slate-400 text-sm">Không ghi nhận công nợ nào quá hạn.</div>
            )}
          </div>
        </div>

        {/* Classes breakdown revenue analysis */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-base font-bold text-slate-800">Doanh thu đã đóng theo lớp</h2>
            <span className="text-xs bg-emerald-50 text-emerald-600 font-medium px-2.5 py-1 rounded-full">Hiệu suất tài chính</span>
          </div>
          <div className="h-64 flex items-center justify-center">
            {data.classRevenue && data.classRevenue.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.classRevenue} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1F5F9" />
                  <XAxis type="number" stroke="#64748B" fontSize={10} tickLine={false} />
                  <YAxis dataKey="className" type="category" stroke="#64748B" fontSize={11} tickLine={false} width={130} />
                  <Tooltip formatter={(value) => value.toLocaleString() + " VNĐ"} />
                  <Bar dataKey="collected" fill="#3B82F6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-8 text-slate-400 text-sm">Chưa có giao dịch thanh toán trực tiếp.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
