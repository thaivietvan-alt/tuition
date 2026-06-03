/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { SystemSettings as ISystemSettings } from "../../types.js";
import { 
  Settings, 
  Palette, 
  Save, 
  RefreshCw, 
  AlertTriangle, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  DollarSign, 
  Building2, 
  CheckCircle,
  HelpCircle
} from "lucide-react";

interface SystemSettingsProps {
  settings: ISystemSettings | null;
  onSettingsUpdate: (newSettings: ISystemSettings) => void;
  theme: any; // Theme classes from App.tsx
}

export default function SystemSettings({ settings, onSettingsUpdate, theme }: SystemSettingsProps) {
  const [formData, setFormData] = useState<Partial<ISystemSettings>>({
    centerName: "",
    hotline: "",
    email: "",
    address: "",
    defaultSessionsPerMonth: 8,
    paymentDueDateDay: 5,
    transferInstructions: "",
    defaultFee: 1500000,
    themeColor: "orange"
  });

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (settings) {
      setFormData({
        ...settings,
        themeColor: settings.themeColor || "orange"
      });
    }
  }, [settings]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const isNumber = name === "defaultSessionsPerMonth" || name === "paymentDueDateDay" || name === "defaultFee";
    setFormData(prev => ({
      ...prev,
      [name]: isNumber ? Number(value) : value
    }));
  };

  const handleThemeChange = async (color: "orange" | "blue" | "emerald" | "violet" | "indigo") => {
    try {
      setSaving(true);
      setErrorMsg("");
      setSuccessMsg("");
      const updated = { ...settings, ...formData, themeColor: color } as ISystemSettings;
      
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ themeColor: color })
      });
      if (!res.ok) throw new Error("Không thể cập nhật cấu hình giao diện.");
      const data = await res.json();
      
      onSettingsUpdate(data);
      setFormData(data);
      setSuccessMsg(`Đã đổi chủ đề màu chủ đạo thành ${color.toUpperCase()} thành công!`);
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (e: any) {
      setErrorMsg(e.message || "Đã xảy ra lỗi.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setErrorMsg("");
      setSuccessMsg("");

      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      if (!res.ok) throw new Error("Không thể lưu thay đổi cấu hình hệ thống.");
      const data = await res.json();
      
      onSettingsUpdate(data);
      setSuccessMsg("Lưu cấu hình hệ thống thành công!");
      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (e: any) {
      setErrorMsg(e.message || "Đã xảy ra lỗi khi lưu.");
    } finally {
      setSaving(false);
    }
  };

  const handleResetDB = async () => {
    const doubleCheck = window.confirm("CẢNH BÁO: Hành động này sẽ đặt lại toàn bộ cơ sở dữ liệu về trạng thái mẫu ban đầu, xóa toàn bộ các hóa đơn phát sinh, nhật ký học tập, công nợ tự tạo mới. Bạn có chắc chắn muốn thực hiện?");
    if (!doubleCheck) return;

    try {
      setResetting(true);
      const res = await fetch("/api/db/reset", { method: "POST" });
      if (!res.ok) throw new Error("Đặt lại cơ sở dữ liệu thất bại.");
      const result = await res.json();
      
      // Fetch newest settings
      const settingsRes = await fetch("/api/settings");
      if (settingsRes.ok) {
        const sData = await settingsRes.json();
        onSettingsUpdate(sData);
      }
      
      alert(result.message || "Khôi phục dữ liệu gốc thành công! Trang đang tải lại...");
      window.location.reload();
    } catch (e: any) {
      alert("Lỗi: " + e.message);
    } finally {
      setResetting(false);
    }
  };

  const colors: Array<"orange" | "blue" | "emerald" | "violet" | "indigo"> = ["orange", "blue", "emerald", "violet", "indigo"];
  const colorNames = {
    orange: "Cam ấm áp (Mặc định)",
    blue: "Xanh đại dương (Ocean Blue)",
    emerald: "Ngọc lục bảo (Emerald Green)",
    violet: "Tím hoàng gia (Royal Purple)",
    indigo: "Thạch anh (Indigo Tech)"
  };

  return (
    <div className="space-y-6" id="web-system-settings">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Settings className={`w-5 h-5 ${theme.text}`} />
            Cài đặt Hệ thống & Theme Giao diện
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Thiết lập các thông số vận hành của trung tâm hỗ trợ quy trình tính học phí và tùy biên tông màu chủ đạo đa nền tảng
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3.5 rounded-2xl flex items-center gap-2 text-xs font-bold leading-none animate-fade-in">
          <CheckCircle className="w-4.5 h-4.5 text-emerald-650 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3.5 rounded-2xl flex items-center gap-2 text-xs font-bold leading-none animate-fade-in">
          <AlertTriangle className="w-4.5 h-4.5 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left 2 cols: Standard parameters settings form */}
        <div className="xl:col-span-2 space-y-6">
          <form onSubmit={handleSaveSettings} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
            <div className="flex items-center gap-2 pb-2.5 border-b border-slate-150">
              <Building2 className={`w-4.5 h-4.5 ${theme.text}`} />
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Thông tin trung tâm & Tài chính</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-bold text-slate-450 uppercase block mb-1.5">Tên Trung tâm đào tạo (Màn hình chính)</label>
                <input
                  type="text"
                  name="centerName"
                  value={formData.centerName}
                  onChange={handleInputChange}
                  className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-slate-350 transition"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-450 uppercase block mb-1.5">Số điện thoại Hotline</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    name="hotline"
                    value={formData.hotline}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200 pl-9 pr-3.5 py-2 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-slate-350 transition"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-450 uppercase block mb-1.5">Email hỗ trợ phụ huynh</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200 pl-9 pr-3.5 py-2 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-slate-350 transition"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-450 uppercase block mb-1.5">Địa chỉ trụ sở chính</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200 pl-9 pr-3.5 py-2 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-slate-350 transition"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-450 uppercase block mb-1.5">Học phí trung tâm chuẩn (VNĐ / Khóa)</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-2.5 w-4 h-4 text-slate-450" />
                  <input
                    type="number"
                    name="defaultFee"
                    value={formData.defaultFee}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200 pl-9 pr-3.5 py-2 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-slate-350 transition"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-450 uppercase block mb-1.5">Hạn nộp học phí hàng tháng</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <select
                    name="paymentDueDateDay"
                    value={formData.paymentDueDateDay}
                    onChange={handleInputChange}
                    className="w-full bg-slate-50 border border-slate-200 pl-9 pr-3.5 py-2 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-slate-350 transition"
                  >
                    {[5, 10, 15, 20, 25, 28].map(d => (
                      <option key={d} value={d}>Ngày {d} hàng tháng</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-450 uppercase block mb-1.5">Hướng dẫn chuyển khoản ngân hàng (Hiển thị hóa đơn nợ)</label>
              <textarea
                name="transferInstructions"
                value={formData.transferInstructions}
                onChange={handleInputChange}
                rows={3}
                placeholder="Ví dụ: Chuyển khoản ngân hàng Vietcombank tài khoản 123456789. Nội dung: [Tên Học Sinh] - [Mã Lớp]"
                className="w-full bg-slate-50 border border-slate-200 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:border-slate-350 resize-y transition"
                required
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className={`px-5 py-2.5 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-md shadow-slate-100 ${theme.bg} ${theme.bgHover}`}
              >
                {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>Lưu cấu hình hệ thống</span>
              </button>
            </div>
          </form>

          {/* Business rules summary matching specifications */}
          <div className="bg-[#1E293B] hover:bg-[#1E293B]/95 border border-slate-800 p-5 rounded-2xl shadow-sm text-white flex flex-col md:flex-row gap-5 items-start">
            <div className="p-3 bg-slate-800 rounded-xl text-orange-400 shrink-0">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-bold text-xs tracking-wider uppercase text-slate-300">Quy tắc sinh học phí chu kỳ 8 buổi cố định</h3>
              <p className="text-slate-400 text-xs leading-relaxed font-medium">
                Hệ thống tuân thủ kiểm định: Khi lớp học ghi nhận và dạy đủ <strong>8 buổi trong khóa</strong> (hoặc đạt đúng chỉ tiêu <code>sessionsPerMonth</code>), 
                phiếu báo thu học phí và hóa đơn cho chu kỳ tiếp theo của mọi học sinh đang học (ACTIVE) sẽ tự động tạo lập, ghi nhận nợ, ghi chép nhật ký công nợ 
                và nạp SMS thông báo đóng học học phí vào SMS Queue tương ứng. Bạn có thể sửa các chỉ số này để phù hợp quy mô dạy học.
              </p>
            </div>
          </div>
        </div>

        {/* Right 1 col: Beautiful theme selection panel */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
            <div className="flex items-center gap-2 pb-2.5 border-b border-slate-150">
              <Palette className={`w-4.5 h-4.5 ${theme.text}`} />
              <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Mỹ thuật & Tông màu chủ đạo</h2>
            </div>

            <p className="text-xs text-slate-500 font-medium leading-relaxed mb-1">
              Chọn một chủ đề màu sắc yêu thích để hiệu chỉnh tức thì giao diện trên cả Cổng quản trị Web Admin và Màn hình Mobile App:
            </p>

            <div className="grid grid-cols-1 gap-2.5">
              {colors.map((color) => {
                const isActive = formData.themeColor === color;
                
                // Colors preview map
                const colorPreviewBg = {
                  orange: "bg-orange-500",
                  blue: "bg-blue-600",
                  emerald: "bg-emerald-600",
                  violet: "bg-violet-600",
                  indigo: "bg-indigo-600"
                }[color];

                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => handleThemeChange(color)}
                    className={`w-full p-3.5 rounded-xl border-2 text-left flex items-center justify-between transition cursor-pointer ${
                      isActive 
                        ? `bg-slate-50 border-slate-800` 
                        : "bg-white border-slate-150 hover:bg-slate-50/50"
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <span className={`w-5 h-5 rounded-full ${colorPreviewBg} block shadow-inner shrink-0`}></span>
                      <span className="text-xs font-bold text-slate-800">{colorNames[color]}</span>
                    </div>
                    {isActive && (
                      <span className="text-xs font-black text-slate-800 bg-[#E2E8F0] px-2 py-0.5 rounded-full uppercase tracking-widest text-[9px]">
                        Đang chọn
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Design Guideline notice */}
            <div className="p-3 bg-slate-50 rounded-xl space-y-1 text-slate-500 leading-normal border border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 block uppercase">Tiêu chí thủ công tinh tế</span>
              <p className="text-[10px] font-medium">
                Giao diện kế thừa hệ màu sang trọng, tối giản. Các thành phần bảng, biểu mẫu, nút và thẻ trạng thái sẽ đồng bộ hóa màu nhấn dựa trên cài đặt này để thể hiện tính nhất quán của sản phẩm phần mềm cao cấp.
              </p>
            </div>
          </div>

          {/* Restore / DB System Action Panel */}
          <div className="bg-white rounded-2xl border border-rose-150 p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-1.5">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
              <h2 className="text-sm font-bold text-rose-800">Cơ chế Cứu hộ dữ liệu</h2>
            </div>
            
            <p className="text-[11px] text-slate-500 leading-normal">
              Bạn có thể dễ dàng đặt lại toàn bộ hệ thống về dữ liệu gốc bất kỳ lúc nào để phục vụ quá trình huấn luyện, nghiệm thu thử nghiệm hoặc đồng bộ dữ liệu mẫu một cách sạch sẽ nhất.
            </p>

            <button
              onClick={handleResetDB}
              disabled={resetting}
              className="w-full bg-rose-50 hover:bg-rose-100/90 text-rose-700 hover:text-rose-850 p-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 border border-rose-200"
            >
              {resetting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              <span>Khôi phục Dữ liệu về mặc định</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
