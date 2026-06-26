import React, { useState, useEffect } from "react";
import { User, Mail, Phone, FileText, Camera, Save, RefreshCw, UserCheck, Shield } from "lucide-react";
import { UserProfile, fetchProfile, saveProfile } from "../firebase";
import { useToast } from "./Toast";

interface ProfileSettingsProps {
  userId: string;
  onRefresh: () => void;
}

export default function ProfileSettings({ userId, onRefresh }: ProfileSettingsProps) {
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [profile, setProfile] = useState<Omit<UserProfile, "id">>({
    displayName: "系統管理員",
    email: "admin@petadopt.org.tw",
    phone: "0912-345-678",
    bio: "熱愛毛孩的志工管理員。負責監督本收容中心的日常寵物登載、健康檢查登記，以及預約領養家庭的面談追蹤。",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
  });

  // Load profile from Firestore on mount/change
  useEffect(() => {
    let active = true;
    const loadData = async () => {
      setIsLoading(true);
      try {
        const data = await fetchProfile(userId);
        if (data && active) {
          setProfile({
            displayName: data.displayName,
            email: data.email,
            phone: data.phone,
            bio: data.bio,
            avatarUrl: data.avatarUrl,
          });
        }
      } catch (err) {
        console.error("Failed to load profile from Firestore:", err);
      } finally {
        if (active) setIsLoading(false);
      }
    };
    loadData();
    return () => {
      active = false;
    };
  }, [userId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile.displayName.trim()) {
      showToast("顯示名稱為必填項目", "error");
      return;
    }
    if (!profile.email.trim()) {
      showToast("聯絡信箱為必填項目", "error");
      return;
    }

    setIsSaving(true);
    try {
      await saveProfile(userId, profile);
      showToast("個人資料已成功同步至 Firestore 雲端資料庫！", "success");
      onRefresh();
    } catch (err) {
      showToast("保存失敗，請確認資料庫權限", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSelectAvatar = (url: string) => {
    setProfile((prev) => ({ ...prev, avatarUrl: url }));
    showToast("頭像已更新（點擊下方「儲存設定」按鈕將同步至雲端）", "info");
  };

  // Pre-configured avatars for quick selecting
  const sampleAvatars = [
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80", // Woman
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80", // Man
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80", // Woman 2
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80", // Man 2
    "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80", // Woman 3
  ];

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 bg-white rounded-3xl border border-[#ece9e2] shadow-sm animate-pulse">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#5a5a40]"></div>
        <p className="text-xs text-[#9a9a80] mt-4 font-semibold">正在自雲端同步您的個人設定檔...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in" id="profile-settings-view">
      {/* Module Title */}
      <div>
        <h2 className="text-xl md:text-2xl font-bold font-serif text-[#5a5a40] flex items-center gap-2">
          <User className="w-6 h-6 text-[#5a5a40]" />
          管理員個人資料設定
        </h2>
        <p className="text-xs md:text-sm text-[#7a7a60]">
          管理您在本寵物認養系統中的公開聯絡資訊、頭像與自我介紹，以便領養家長能順利聯絡您。
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Avatar selector card (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-[#ece9e2] shadow-sm text-center space-y-4">
            <h3 className="text-sm font-bold font-serif text-[#5a5a40] text-left">大頭貼管理</h3>
            
            {/* Active Avatar */}
            <div className="relative w-28 h-28 mx-auto group">
              <img
                src={profile.avatarUrl}
                alt="Profile Avatar"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover rounded-full ring-4 ring-[#f5f2ed] border-2 border-white shadow-md"
              />
              <div className="absolute inset-0 bg-slate-900/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer">
                <Camera className="w-5 h-5 text-white" />
              </div>
            </div>

            <div className="space-y-1">
              <h4 className="font-serif font-bold text-[#5a5a40] text-lg">{profile.displayName}</h4>
              <p className="text-xs text-[#9a9a80] font-mono flex items-center justify-center gap-1 font-bold uppercase tracking-wider">
                <Shield className="w-3 h-3 text-[#5a5a40]" /> 認養系統管理員
              </p>
            </div>

            {/* Quick avatar list */}
            <div className="pt-4 border-t border-[#ece9e2] space-y-2">
              <p className="text-[11px] font-bold text-[#9a9a80] text-left uppercase tracking-wider">快速更換大頭貼:</p>
              <div className="flex justify-center gap-2">
                {sampleAvatars.map((url, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleSelectAvatar(url)}
                    className={`w-8 h-8 rounded-full overflow-hidden transition-all hover:scale-110 active:scale-95 ${
                      profile.avatarUrl === url ? "ring-2 ring-[#5a5a40] ring-offset-1 scale-105" : "opacity-75 hover:opacity-100"
                    }`}
                  >
                    <img src={url} alt={`Avatar option ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Stats banner */}
          <div className="bg-[#5a5a40] text-[#fdfbf7] p-5 rounded-3xl space-y-3 shadow-sm border border-[#5a5a40]">
            <div className="flex items-center gap-2 text-[#e8e4db] font-bold text-xs uppercase tracking-wider">
              <UserCheck className="w-4 h-4" />
              管理員狀態
            </div>
            <p className="text-[11px] text-[#f5f2ed]/90 leading-relaxed font-medium">
              您的更動會安全地儲存在 Google Firestore 全球分散式 NoSQL 資料庫中。一旦保存，中心的其他同仁、協作者，將會看見您的最新聯絡資料。
            </p>
          </div>
        </div>

        {/* Right Side: Settings Fields (8 cols) */}
        <div className="lg:col-span-8">
          <form onSubmit={handleSave} className="bg-white p-6 rounded-3xl border border-[#ece9e2] shadow-sm space-y-5">
            <h3 className="text-sm font-bold font-serif text-[#5a5a40] pb-2 border-b border-[#ece9e2]">基本聯絡資料</h3>
            
            {/* Display Name */}
            <div>
              <label className="block text-xs font-bold text-[#7a7a60] mb-1.5 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#9a9a80]" />
                管理員暱稱/顯示名稱 <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={profile.displayName}
                onChange={(e) => setProfile({ ...profile, displayName: e.target.value })}
                className="w-full text-sm px-3.5 py-2.5 bg-[#f5f2ed] border border-[#e5e0d8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:bg-white text-[#4a4a40] transition-all"
                placeholder="例如：王小明"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Contact Email */}
              <div>
                <label className="block text-xs font-bold text-[#7a7a60] mb-1.5 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#9a9a80]" />
                  聯絡電子信箱 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={profile.email}
                  onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                  className="w-full text-sm px-3.5 py-2.5 bg-[#f5f2ed] border border-[#e5e0d8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:bg-white text-[#4a4a40] transition-all"
                  placeholder="admin@petadopt.org"
                />
              </div>

              {/* Contact Phone */}
              <div>
                <label className="block text-xs font-bold text-[#7a7a60] mb-1.5 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#9a9a80]" />
                  聯絡電話
                </label>
                <input
                  type="text"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  className="w-full text-sm px-3.5 py-2.5 bg-[#f5f2ed] border border-[#e5e0d8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:bg-white text-[#4a4a40] transition-all"
                  placeholder="0912-345-678"
                />
              </div>
            </div>

            {/* Avatar Input Link */}
            <div>
              <label className="block text-xs font-bold text-[#7a7a60] mb-1.5">
                自訂大頭貼圖片 URL (可輸入任何公開網路圖片網址)
              </label>
              <input
                type="url"
                value={profile.avatarUrl}
                onChange={(e) => setProfile({ ...profile, avatarUrl: e.target.value })}
                className="w-full text-sm px-3.5 py-2.5 bg-[#f5f2ed] border border-[#e5e0d8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:bg-white text-[#4a4a40] transition-all"
                placeholder="https://images.unsplash.com/..."
              />
            </div>

            {/* Biography */}
            <div>
              <label className="block text-xs font-bold text-[#7a7a60] mb-1.5 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#9a9a80]" />
                志工與職責簡介
              </label>
              <textarea
                rows={4}
                value={profile.bio}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                className="w-full text-sm px-3.5 py-2.5 bg-[#f5f2ed] border border-[#e5e0d8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:bg-white text-[#4a4a40] transition-all"
                placeholder="稍微介紹您在中心的工作範疇、認養面談審核流程等..."
              />
            </div>

            {/* Save Buttons */}
            <div className="flex justify-end pt-4 border-t border-[#ece9e2]">
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-[#5a5a40] hover:bg-[#4a4a32] disabled:bg-[#9a9a80] text-white font-bold text-sm rounded-2xl shadow-sm transition-all hover:-translate-y-0.5 active:translate-y-0 border border-[#5a5a40]"
                id="save-profile-btn"
              >
                {isSaving ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    正在雲端同步...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    儲存設定
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
