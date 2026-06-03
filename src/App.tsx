/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import Dashboard from "./components/WebAdmin/Dashboard.js";
import ClassManagement from "./components/WebAdmin/ClassManagement.js";
import StudentManagement from "./components/WebAdmin/StudentManagement.js";
import AttendanceManagement from "./components/WebAdmin/AttendanceManagement.js";
import TuitionManagement from "./components/WebAdmin/TuitionManagement.js";
import DebtLedger from "./components/WebAdmin/DebtLedger.js";
import MessageManagement from "./components/WebAdmin/MessageManagement.js";
import GoogleSheetsSync from "./components/WebAdmin/GoogleSheetsSync.js";
import AuditLogViewer from "./components/WebAdmin/AuditLogViewer.js";
import SystemSettings from "./components/WebAdmin/SystemSettings.js";
import MobileApp from "./components/MobileApp/index.js";
import { SystemSettings as ISystemSettings } from "./types.js";

import { 
  Building2, 
  BookOpen, 
  Users, 
  CheckSquare, 
  DollarSign, 
  Trash2, 
  MessageSquare, 
  FileSpreadsheet, 
  ShieldCheck,
  Laptop,
  Smartphone,
  Sparkles,
  Settings
} from "lucide-react";

type PortalType = "WEB" | "MOBILE";

// Complete whitelisted classes for the Tailwind scanner to prevent runtime purging
export interface ThemeClasses {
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
}

export const themeMap: Record<string, ThemeClasses> = {
  orange: {
    primary: "orange",
    bg: "bg-orange-500",
    bgHover: "hover:bg-orange-600",
    text: "text-orange-500",
    textDark: "text-orange-700",
    textLight: "text-orange-400",
    bgLight: "bg-orange-50",
    bgWhiteText: "text-orange-500 bg-orange-50",
    bgLightHover: "hover:bg-orange-100",
    borderLight: "border-orange-500/15",
    borderActive: "border-orange-500",
    badge: "bg-orange-500/15 text-orange-600",
    accent: "orange-500"
  },
  blue: {
    primary: "blue",
    bg: "bg-blue-600",
    bgHover: "hover:bg-blue-700",
    text: "text-blue-600",
    textDark: "text-blue-800",
    textLight: "text-blue-400",
    bgLight: "bg-blue-50",
    bgWhiteText: "text-blue-600 bg-blue-50",
    bgLightHover: "hover:bg-blue-100",
    borderLight: "border-blue-600/15",
    borderActive: "border-blue-600",
    badge: "bg-blue-600/15 text-blue-700",
    accent: "blue-600"
  },
  emerald: {
    primary: "emerald",
    bg: "bg-emerald-600",
    bgHover: "hover:bg-emerald-700",
    text: "text-emerald-600",
    textDark: "text-emerald-800",
    textLight: "text-emerald-400",
    bgLight: "bg-emerald-50",
    bgWhiteText: "text-emerald-600 bg-emerald-50",
    bgLightHover: "hover:bg-emerald-100",
    borderLight: "border-emerald-600/15",
    borderActive: "border-emerald-600",
    badge: "bg-emerald-600/15 text-emerald-700",
    accent: "emerald-600"
  },
  violet: {
    primary: "violet",
    bg: "bg-violet-600",
    bgHover: "hover:bg-violet-700",
    text: "text-violet-600",
    textDark: "text-violet-800",
    textLight: "text-violet-400",
    bgLight: "bg-violet-50",
    bgWhiteText: "text-violet-600 bg-violet-50",
    bgLightHover: "hover:bg-violet-100",
    borderLight: "border-violet-600/15",
    borderActive: "border-violet-600",
    badge: "bg-violet-600/15 text-violet-700",
    accent: "violet-600"
  },
  indigo: {
    primary: "indigo",
    bg: "bg-indigo-600",
    bgHover: "hover:bg-indigo-700",
    text: "text-indigo-600",
    textDark: "text-indigo-800",
    textLight: "text-indigo-400",
    bgLight: "bg-indigo-50",
    bgWhiteText: "text-indigo-600 bg-indigo-50",
    bgLightHover: "hover:bg-indigo-100",
    borderLight: "border-indigo-600/15",
    borderActive: "border-indigo-600",
    badge: "bg-indigo-600/15 text-indigo-700",
    accent: "indigo-600"
  }
};

export default function App() {
  const [portal, setPortal] = useState<PortalType>("WEB");
  const [webTab, setWebTab] = useState<"DASHBOARD" | "CLASSES" | "STUDENTS" | "ATTENDANCE" | "TUITION" | "DEBTS" | "MESSAGES" | "SHEETS" | "AUDIT" | "SETTINGS">("DASHBOARD");
  const [settings, setSettings] = useState<ISystemSettings | null>(null);

  // Load settings on startup
  useEffect(() => {
    fetch("/api/settings")
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then((data) => setSettings(data))
      .catch(() => {
        // Fallback
        setSettings({
          centerName: "Student Tuition & Attendance System",
          hotline: "1900 8198",
          email: "contact@tuitioncenter.edu.vn",
          address: "Số 15 Tạ Quang Bửu, Hai Bà Trưng, Hà Nội",
          defaultSessionsPerMonth: 8,
          paymentDueDateDay: 5,
          transferInstructions: "Chuyen khoan [MA_HOC_SINH] [MA_LOP]",
          defaultFee: 1500000,
          themeColor: "orange" as any
        });
      });
  }, []);

  const activeThemeColor = settings?.themeColor || "orange";
  const activeTheme = themeMap[activeThemeColor] || themeMap.orange;

  const sidebarMenu = [
    { key: "DASHBOARD", label: "Bảng tổng quan", icon: Sparkles },
    { key: "CLASSES", label: "Quản lý Lớp học", icon: BookOpen },
    { key: "STUDENTS", label: "Quản lý Học sinh", icon: Users },
    { key: "ATTENDANCE", label: "Điểm danh (Sổ buổi)", icon: CheckSquare },
    { key: "TUITION", label: "Đóng phí & Hóa đơn", icon: DollarSign },
    { key: "DEBTS", label: "Sổ Nợ & Gạch nợ", icon: Trash2 },
    { key: "MESSAGES", label: "Thông báo & Soạn SMS", icon: MessageSquare },
    { key: "SHEETS", label: "Đồng bộ Google Sheets", icon: FileSpreadsheet },
    { key: "AUDIT", label: "Nhật ký hệ thống", icon: ShieldCheck },
    { key: "SETTINGS", label: "Cài đặt hệ thống", icon: Settings }
  ] as const;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans select-none antialiased text-slate-800" id="main-root">
      
      {/* Dynamic Portal HUD Banner - Premium Dark-Slate theme matching Sleek design */}
      <header className="bg-[#1E293B] text-white shadow-lg border-b border-slate-800/85 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center space-x-3">
            <div className={`${activeTheme.bg} p-2.5 rounded-xl text-white shadow-md shadow-slate-900/40`}>
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-black tracking-tight leading-tight uppercase font-sans">
                {settings?.centerName || "Student Tuition & Attendance"}
              </h1>
              <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase mt-0.5">Trung Tâm Đào Tạo & Quản Lý Tổng Thể</p>
            </div>
          </div>

          {/* Quick toggle between platforms mockup */}
          <div className="bg-slate-900/60 p-1.5 rounded-2xl flex items-center border border-slate-800 shadow-inner">
            <button
              onClick={() => setPortal("WEB")}
              className={`px-4 py-2 text-xs font-bold rounded-xl flex items-center gap-2 transition duration-200 ${
                portal === "WEB" 
                  ? `${activeTheme.bg} text-white shadow-md shadow-slate-900/30` 
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Laptop className="w-4 h-4" />
              🖥️ Quản trị Web Admin
            </button>
            <button
              onClick={() => setPortal("MOBILE")}
              className={`px-4 py-2 text-xs font-bold rounded-xl flex items-center gap-2 transition duration-200 ${
                portal === "MOBILE" 
                  ? `${activeTheme.bg} text-white shadow-md shadow-slate-900/30` 
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Smartphone className="w-4 h-4" />
              📱 Mobile App
            </button>
          </div>
        </div>
      </header>

      {/* Primary Layout Engine */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6">
        
        {/* PORTAL A: WEB ADMIN */}
        {portal === "WEB" ? (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
            
            {/* Left sidebar nav - Upgraded to Sleek design dark-slate theme */}
            <aside className="bg-[#1E293B] p-5 rounded-2xl border border-slate-800 shadow-xl space-y-5">
              <div className="flex items-center gap-3 px-2 pb-2 border-b border-slate-800">
                <div className={`w-8 h-8 ${activeTheme.bg} rounded-lg flex items-center justify-center font-bold text-white text-base`}>S</div>
                <span className="text-white font-bold text-sm tracking-tight">STA Admin Portal</span>
              </div>
              <span className="text-[10px] uppercase font-black text-slate-500 tracking-widest block px-2">Phân hệ chức năng</span>
              <nav className="space-y-1.5">
                {sidebarMenu.map((item) => {
                  const IconComp = item.icon;
                  const isSelected = webTab === item.key;
                  return (
                    <button
                      key={item.key}
                      onClick={() => setWebTab(item.key as any)}
                      className={`w-full text-left px-3.5 py-3 rounded-xl text-xs font-bold flex items-center gap-3.5 transition duration-150 outline-none border ${
                        isSelected 
                          ? "bg-slate-800/80 text-white border-slate-700/50 shadow-inner font-extrabold" 
                          : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 border-transparent"
                      }`}
                    >
                      <IconComp className={`w-4.5 h-4.5 p-0.5 rounded-lg ${isSelected ? `${activeTheme.bg} text-white` : "text-slate-500"}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </aside>

            {/* Right section tabs panel body */}
            <section className="lg:col-span-3">
              <div className="bg-transparent rounded-2xl">
                {webTab === "DASHBOARD" && <Dashboard />}
                {webTab === "CLASSES" && <ClassManagement />}
                {webTab === "STUDENTS" && <StudentManagement />}
                {webTab === "ATTENDANCE" && <AttendanceManagement />}
                {webTab === "TUITION" && <TuitionManagement />}
                {webTab === "DEBTS" && <DebtLedger />}
                {webTab === "MESSAGES" && <MessageManagement />}
                {webTab === "SHEETS" && <GoogleSheetsSync />}
                {webTab === "AUDIT" && <AuditLogViewer />}
                {webTab === "SETTINGS" && (
                  <SystemSettings 
                    settings={settings} 
                    onSettingsUpdate={(newS) => setSettings(newS)} 
                    theme={activeTheme} 
                  />
                )}
              </div>
            </section>

          </div>
        ) : (
          
          /* PORTAL B: PHONE SIMULATOR frame view with background shadows */
          <div className="flex flex-col items-center justify-center py-6">
            <div className="text-center mb-6 max-w-sm">
              <div className={`inline-block ${activeTheme.badge} text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-2`}>
                Mobile View Simulator
              </div>
              <h2 className="text-lg font-black text-slate-800">Cổng di động chuyên nghiệp</h2>
              <p className="text-xs text-slate-500 mt-1">Giả lập tỷ lệ màn hình điện thoại thực tế cho giảng viên và trợ giảng thao tác điểm danh và quản lý học kỳ</p>
            </div>

            <MobileApp 
              themeClass={activeTheme} 
              settings={settings} 
              onSettingsUpdate={(newS) => setSettings(newS)} 
            />
          </div>
        )}

      </main>

      <footer className="bg-white border-t border-slate-200/90 py-6 mt-12 select-none">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center text-xs text-slate-400 font-medium gap-4">
          <p>© 2026 {settings?.centerName || "Student Tuition & Attendance System"}. All rights reserved.</p>
          <div className="flex space-x-4">
            <span>Hệ Thống Phân Quyền Bảo Mật</span>
            <span>•</span>
            <span>Tích hợp Google Sheets API</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
