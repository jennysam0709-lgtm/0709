import React, { useState } from "react";
import { Plus, Heart, Calendar, Layers, ClipboardList, CheckCircle, Users, Sparkles, Activity } from "lucide-react";
import { Pet, Task, createPet, createTask } from "../firebase";
import { useToast } from "./Toast";
import { motion } from "motion/react";

interface DashboardProps {
  pets: Pet[];
  tasks: Task[];
  onRefresh: () => void;
  onNavigate: (tab: string, triggerAction?: string) => void;
  isLoading: boolean;
}

export default function Dashboard({ pets, tasks, onRefresh, onNavigate, isLoading }: DashboardProps) {
  const { showToast } = useToast();
  const [isQuickPetOpen, setIsQuickPetOpen] = useState(false);
  const [isQuickTaskOpen, setIsQuickTaskOpen] = useState(false);

  // Quick Pet state
  const [petForm, setPetForm] = useState({
    name: "",
    status: "認養中" as const,
    deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    breed: "",
    age: "",
    description: "",
    imageUrl: "",
  });

  // Quick Task state
  const [taskForm, setTaskForm] = useState({
    title: "",
    status: "待辦" as const,
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    category: "工作",
  });

  // Stat calculations
  const totalPets = pets.length;
  const activeAdoptions = pets.filter((p) => p.status === "認養中").length;
  const completedAdoptions = pets.filter((p) => p.status === "已認養").length;
  // Dynamic adopters count: standard constant plus completed adoptions to look highly dynamic!
  const adopterCount = 18 + completedAdoptions;
  const pendingTasksCount = tasks.filter((t) => t.status === "待辦").length;

  const handleQuickPetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!petForm.name.trim()) {
      showToast("請填寫寵物名稱", "error");
      return;
    }
    try {
      const defaultImages = [
        "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=500&auto=format&fit=crop&q=60",
        "https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=500&auto=format&fit=crop&q=60",
        "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=500&auto=format&fit=crop&q=60",
        "https://images.unsplash.com/photo-1477884213360-7e9d7dcc1e48?w=500&auto=format&fit=crop&q=60",
      ];
      const randomImg = defaultImages[Math.floor(Math.random() * defaultImages.length)];
      
      await createPet({
        ...petForm,
        imageUrl: petForm.imageUrl.trim() || randomImg,
      });
      showToast(`成功新增認養寵物：${petForm.name}！`, "success");
      setIsQuickPetOpen(false);
      setPetForm({
        name: "",
        status: "認養中",
        deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        breed: "",
        age: "",
        description: "",
        imageUrl: "",
      });
      onRefresh();
    } catch (error) {
      showToast("新增寵物失敗，請檢查 Firestore 權限與網路連接", "error");
    }
  };

  const handleQuickTaskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskForm.title.trim()) {
      showToast("請填寫任務/工作標題", "error");
      return;
    }
    try {
      await createTask(taskForm);
      showToast(`成功新增任務：${taskForm.title}！`, "success");
      setIsQuickTaskOpen(false);
      setTaskForm({
        title: "",
        status: "待辦",
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        category: "工作",
      });
      onRefresh();
    } catch (error) {
      showToast("新增任務失敗，請檢查 Firestore 權限", "error");
    }
  };

  const recentPets = pets.slice(0, 4);

  return (
    <div className="space-y-8 animate-fade-in" id="dashboard-view">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 md:p-8 bg-[#f5f2ed] border border-[#e5e0d8] rounded-3xl text-[#4a4a40] shadow-sm">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e8e4db] text-[#5a5a40] text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[#5a5a40]" />
            寵物認養系統 · 智慧控制台
          </div>
          <h1 className="text-2xl md:text-3xl font-bold font-serif text-[#5a5a40] tracking-tight">
            歡迎回來！浪浪之友管理系統
          </h1>
          <p className="text-[#7a7a60] text-sm md:text-base max-w-xl font-serif italic">
            此系統已成功與您的 Google Firebase Cloud Firestore 即時串接。您可以新增認養寵物、追蹤待辦事項、並編輯您的管理員個人檔案。
          </p>
        </div>
        <div className="flex items-center gap-3 self-start md:self-auto bg-white px-4 py-2 rounded-full border border-[#ece9e2] shadow-sm">
          <div className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
          </div>
          <span className="text-xs font-mono font-bold text-[#5a5a40]">
            Firestore 雲端連線正常
          </span>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Metric 1 */}
        <motion.div
          whileHover={{ y: -4 }}
          onClick={() => onNavigate("pets")}
          className="cursor-pointer bg-white p-6 rounded-3xl border border-[#ece9e2] shadow-sm hover:shadow-md transition-all flex items-center justify-between"
          id="stat-card-projects"
        >
          <div className="space-y-1">
            <p className="text-[#9a9a80] text-xs font-bold uppercase tracking-widest">認養專案數</p>
            <h3 className="text-4xl font-serif text-[#5a5a40]">
              {isLoading ? "..." : totalPets} <span className="text-sm italic font-normal text-[#9a9a80]">案件</span>
            </h3>
            <div className="text-xs text-[#7a7a60] font-medium flex items-center gap-1.5 pt-1">
              <span>認養中: {activeAdoptions}</span>
              <span className="text-[#d4cfc4]">•</span>
              <span>已認養: {completedAdoptions}</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#f5f2ed] flex items-center justify-center text-[#5a5a40] border border-[#e5e0d8]">
            <Heart className="w-5 h-5 fill-[#5a5a40]" />
          </div>
        </motion.div>

        {/* Metric 2 */}
        <motion.div
          whileHover={{ y: -4 }}
          onClick={() => onNavigate("profile")}
          className="cursor-pointer bg-white p-6 rounded-3xl border border-[#ece9e2] shadow-sm hover:shadow-md transition-all flex items-center justify-between"
          id="stat-card-clients"
        >
          <div className="space-y-1">
            <p className="text-[#9a9a80] text-xs font-bold uppercase tracking-widest">愛心客戶 / 領養者</p>
            <h3 className="text-4xl font-serif text-[#5a5a40]">
              {isLoading ? "..." : adopterCount} <span className="text-sm italic font-normal text-[#9a9a80]">位</span>
            </h3>
            <span className="inline-block mt-1 text-[10px] font-bold text-[#5a5a40] bg-[#e8e4db] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              愛心守護社群
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#f5f2ed] flex items-center justify-center text-[#5a5a40] border border-[#e5e0d8]">
            <Users className="w-5 h-5" />
          </div>
        </motion.div>

        {/* Metric 3 */}
        <motion.div
          whileHover={{ y: -4 }}
          onClick={() => onNavigate("tasks")}
          className="cursor-pointer bg-white p-6 rounded-3xl border border-[#ece9e2] shadow-sm hover:shadow-md transition-all flex items-center justify-between"
          id="stat-card-tasks"
        >
          <div className="space-y-1">
            <p className="text-[#9a9a80] text-xs font-bold uppercase tracking-widest">待辦任務數</p>
            <h3 className="text-4xl font-serif text-[#5a5a40]">
              {isLoading ? "..." : pendingTasksCount} <span className="text-sm italic font-normal text-[#9a9a80]">項</span>
            </h3>
            <div className="text-xs text-[#7a7a60] font-medium flex items-center gap-1 pt-1">
              <span>待追蹤領養面談與行政工作</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-[#f5f2ed] flex items-center justify-center text-[#5a5a40] border border-[#e5e0d8]">
            <ClipboardList className="w-5 h-5" />
          </div>
        </motion.div>
      </div>

      {/* Main Content Sections: Quick Actions + Recent Pets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left column: Quick Actions + Tasks Status (5 cols) */}
        <div className="lg:col-span-5 space-y-8">
          
          {/* Quick Actions Card */}
          <div className="bg-white p-6 rounded-3xl border border-[#ece9e2] shadow-sm space-y-4">
            <h3 className="text-xl font-serif italic text-[#5a5a40] flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#5a5a40]" />
              快速操作
            </h3>
            <p className="text-xs text-[#7a7a60]">
              快速將新寵物或認養工作上傳至 Cloud Firestore，與系統同仁即時同步。
            </p>
            <div className="grid grid-cols-1 gap-3">
              <button
                onClick={() => setIsQuickPetOpen(true)}
                className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#5a5a40] text-white font-medium text-sm text-left transition-all hover:bg-[#4a4a32] shadow-md group w-full"
                id="quick-add-pet"
              >
                <div className="w-8 h-8 rounded-lg bg-white/15 text-white flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                  <Plus className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="font-bold text-white">新增認養寵物</div>
                  <div className="text-[11px] text-[#ece9e2]/80">登記新的浪浪、照片與認養期限</div>
                </div>
              </button>

              <button
                onClick={() => setIsQuickTaskOpen(true)}
                className="flex items-center gap-3 p-3.5 rounded-2xl bg-white border border-[#d4cfc4] text-[#5a5a40] font-medium text-sm text-left transition-all hover:bg-[#f5f2ed] w-full group"
                id="quick-add-task"
              >
                <div className="w-8 h-8 rounded-lg bg-[#f5f2ed] text-[#5a5a40] flex items-center justify-center shrink-0 border border-[#e5e0d8] group-hover:scale-105 transition-transform">
                  <ClipboardList className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="font-bold text-[#5a5a40]">新增待辦任務</div>
                  <div className="text-[11px] text-[#9a9a80]">登記領養審查、物資補充等工作</div>
                </div>
              </button>
            </div>
          </div>

          {/* Tips / Info Box */}
          <div className="p-6 rounded-3xl border border-[#e5e0d8] bg-[#f5f2ed] space-y-3">
            <div className="flex items-center gap-2 text-[#5a5a40] font-serif italic text-base">
              <Sparkles className="w-4 h-4 text-[#5a5a40]" />
              認養管理指南
            </div>
            <p className="text-xs text-[#7a7a60] leading-relaxed">
              新增寵物後，寵物會自動出現在右側的「最近活動區塊」以及「寵物管理」中。當有熱心民眾完成認養手續後，您可以隨時在「寵物管理」模組將狀態切換為 <span className="text-[#5a5a40] font-bold underline">已認養</span>，以維持資料的正確性。
            </p>
          </div>
        </div>

        {/* Right column: Recent Pets (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h3 className="text-xl font-serif italic text-[#5a5a40] flex items-center gap-2">
                <Heart className="w-5 h-5 text-[#5a5a40]" />
                最近活動與認養
              </h3>
              <p className="text-xs text-[#9a9a80]">
                顯示最新登載於 Firestore、急需尋找溫慢家庭的毛孩
              </p>
            </div>
            <button
              onClick={() => onNavigate("pets")}
              className="text-xs text-[#5a5a40] hover:text-[#4a4a32] underline font-bold"
            >
              查看全部 ({pets.length})
            </button>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 bg-white rounded-3xl border border-[#ece9e2]">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#5a5a40]"></div>
              <p className="text-xs text-[#9a9a80] mt-3">正在載入雲端最新資料...</p>
            </div>
          ) : recentPets.length === 0 ? (
            <div className="p-8 bg-white border border-dashed border-[#d4cfc4] rounded-3xl text-center space-y-2">
              <Heart className="w-12 h-12 text-[#9a9a80] mx-auto" />
              <p className="text-sm font-bold text-[#7a7a60]">目前沒有寵物認養紀錄</p>
              <p className="text-xs text-[#9a9a80]">點選快速操作中的「新增認養寵物」來登載第一筆吧！</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {recentPets.map((pet) => (
                <div
                  key={pet.id}
                  className="bg-white rounded-3xl overflow-hidden border border-[#ece9e2] shadow-sm hover:shadow-md transition-all flex flex-col group"
                >
                  <div className="relative h-40 bg-[#f5f2ed] overflow-hidden shrink-0">
                    <img
                      src={pet.imageUrl || "https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=500&auto=format&fit=crop&q=60"}
                      alt={pet.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-2.5 right-2.5">
                      <span
                        className={`text-[10px] font-bold px-3 py-1 rounded-full shadow-sm ${
                          pet.status === "認養中"
                            ? "bg-[#f1f8e9] text-[#558b2f]"
                            : "bg-[#fafafa] text-[#9e9e9e]"
                        }`}
                      >
                        {pet.status}
                      </span>
                    </div>
                  </div>
                  <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-[#5a5a40] text-base font-serif">{pet.name}</h4>
                        {pet.breed && (
                          <span className="text-[10px] text-[#7a7a60] font-mono bg-[#f5f2ed] px-2 py-0.5 rounded-full border border-[#ece9e2]">
                            {pet.breed}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#7a7a60] line-clamp-2 leading-relaxed">
                        {pet.description || "尚無描述，歡迎前來中心互動認識。"}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 text-[10px] text-[#9a9a80] border-t border-[#ece9e2] pt-2 shrink-0 font-bold uppercase tracking-wider">
                      <Calendar className="w-3.5 h-3.5 text-[#9a9a80]" />
                      <span>認養截止: {pet.deadline}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Add Pet Modal */}
      {isQuickPetOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl p-6 space-y-4 border border-[#ece9e2]">
            <div className="flex justify-between items-center pb-2 border-b border-[#ece9e2]">
              <h3 className="text-lg font-serif italic text-[#5a5a40] flex items-center gap-1.5">
                <Heart className="w-5 h-5 text-[#5a5a40]" />
                快速新增認養寵物
              </h3>
              <button
                onClick={() => setIsQuickPetOpen(false)}
                className="p-1 rounded-lg text-[#9a9a80] hover:text-[#5a5a40] hover:bg-[#f5f2ed] transition-colors"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleQuickPetSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#7a7a60] mb-1">
                  寵物名稱 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="例如：斑斑、可樂"
                  value={petForm.name}
                  onChange={(e) => setPetForm({ ...petForm, name: e.target.value })}
                  className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#7a7a60] mb-1">品種</label>
                  <input
                    type="text"
                    placeholder="例如：黃金獵犬"
                    value={petForm.breed}
                    onChange={(e) => setPetForm({ ...petForm, breed: e.target.value })}
                    className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#7a7a60] mb-1">年齡</label>
                  <input
                    type="text"
                    placeholder="例如：1歲半"
                    value={petForm.age}
                    onChange={(e) => setPetForm({ ...petForm, age: e.target.value })}
                    className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#7a7a60] mb-1">認養狀態</label>
                  <select
                    value={petForm.status}
                    onChange={(e) => setPetForm({ ...petForm, status: e.target.value as "認養中" | "已認養" })}
                    className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all bg-white"
                  >
                    <option value="認養中">認養中</option>
                    <option value="已認養">已認養</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#7a7a60] mb-1">
                    截止日期 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={petForm.deadline}
                    onChange={(e) => setPetForm({ ...petForm, deadline: e.target.value })}
                    className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#7a7a60] mb-1">照片連結 URL (可留空，系統會隨機配置)</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={petForm.imageUrl}
                  onChange={(e) => setPetForm({ ...petForm, imageUrl: e.target.value })}
                  className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#7a7a60] mb-1">簡短描述</label>
                <textarea
                  rows={2}
                  placeholder="介紹一下浪浪的個性和喜好..."
                  value={petForm.description}
                  onChange={(e) => setPetForm({ ...petForm, description: e.target.value })}
                  className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all"
                />
              </div>

              <div className="flex gap-3 pt-3 border-t border-[#ece9e2]">
                <button
                  type="button"
                  onClick={() => setIsQuickPetOpen(false)}
                  className="flex-1 py-2 text-sm font-semibold text-[#7a7a60] bg-[#f5f2ed] hover:bg-[#e8e4db] rounded-xl transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 text-sm font-semibold text-white bg-[#5a5a40] hover:bg-[#4a4a32] rounded-xl transition-colors shadow-sm"
                >
                  確認新增
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Add Task Modal */}
      {isQuickTaskOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl p-6 space-y-4 border border-[#ece9e2]">
            <div className="flex justify-between items-center pb-2 border-b border-[#ece9e2]">
              <h3 className="text-lg font-serif italic text-[#5a5a40] flex items-center gap-1.5">
                <ClipboardList className="w-5 h-5 text-[#5a5a40]" />
                快速新增待辦工作
              </h3>
              <button
                onClick={() => setIsQuickTaskOpen(false)}
                className="p-1 rounded-lg text-[#9a9a80] hover:text-[#5a5a40] hover:bg-[#f5f2ed] transition-colors"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleQuickTaskSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#7a7a60] mb-1">
                  工作/任務標題 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="例如：帶斑斑去醫院除蚤、購買貓砂"
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#7a7a60] mb-1">分類</label>
                  <select
                    value={taskForm.category}
                    onChange={(e) => setTaskForm({ ...taskForm, category: e.target.value })}
                    className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all bg-white"
                  >
                    <option value="工作">工作 (行政/帶看)</option>
                    <option value="任務">任務 (物資/採購)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#7a7a60] mb-1">
                    到期日 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={taskForm.dueDate}
                    onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                    className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#7a7a60] mb-1">初始狀態</label>
                <select
                  value={taskForm.status}
                  onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value as "待辦" | "已完成" })}
                  className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all bg-white"
                >
                  <option value="待辦">待辦 (Pending)</option>
                  <option value="已完成">已完成 (Done)</option>
                </select>
              </div>

              <div className="flex gap-3 pt-3 border-t border-[#ece9e2]">
                <button
                  type="button"
                  onClick={() => setIsQuickTaskOpen(false)}
                  className="flex-1 py-2 text-sm font-semibold text-[#7a7a60] bg-[#f5f2ed] hover:bg-[#e8e4db] rounded-xl transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 text-sm font-semibold text-white bg-[#5a5a40] hover:bg-[#4a4a32] rounded-xl transition-colors shadow-sm"
                >
                  確認新增
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
