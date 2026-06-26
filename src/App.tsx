import React, { useState, useEffect } from "react";
import { LayoutDashboard, Heart, ClipboardList, User, Shield, RefreshCw, AlertCircle, Sparkles } from "lucide-react";
import { fetchPets, fetchTasks, createPet, createTask, Pet, Task } from "./firebase";
import Dashboard from "./components/Dashboard";
import PetManagement from "./components/PetManagement";
import TaskManagement from "./components/TaskManagement";
import ProfileSettings from "./components/ProfileSettings";
import { ToastProvider, useToast } from "./components/Toast";

function AppContent() {
  const { showToast } = useToast();
  const [currentTab, setCurrentTab] = useState<string>("dashboard");
  const [pets, setPets] = useState<Pet[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [dbStatus, setDbStatus] = useState<"connected" | "fallback" | "checking">("checking");
  const [dbErrorMsg, setDbErrorMsg] = useState<string | null>(null);

  // A persistent user ID for local mock / Firestore profile settings
  const userId = "admin_volunteer_01";

  // Fetch / Seed data
  const refreshData = async (silent = false) => {
    if (!silent) setIsLoading(true);
    try {
      let pList = await fetchPets();
      let tList = await fetchTasks();

      // If Firestore fetched empty results, let's auto-seed the database
      // to offer a fully populated, highly polished experience on initial load
      if (pList.length === 0 && tList.length === 0) {
        console.log("Firestore empty, seeding default records...");
        
        const defaultPets = [
          {
            name: "斑斑",
            status: "認養中" as const,
            deadline: "2026-07-25",
            breed: "經典虎斑貓",
            age: "2歲",
            description: "溫柔黏人的小橘貓，喜歡曬太陽和玩逗貓棒。已完成常規疫苗接種與絕育手術，個性穩定，對其他貓咪極度友善。",
            imageUrl: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=500&auto=format&fit=crop&q=60"
          },
          {
            name: "可樂",
            status: "認養中" as const,
            deadline: "2026-08-10",
            breed: "黃金獵犬",
            age: "1歲",
            description: "活力充沛的黃金獵犬，熱愛奔跑、接飛盤。性格親人親狗，是完美的家庭伴侶與忠實玩伴，正在等待有溫度的家。",
            imageUrl: "https://images.unsplash.com/photo-1552053831-71594a27632d?w=500&auto=format&fit=crop&q=60"
          },
          {
            name: "雪球",
            status: "已認養" as const,
            deadline: "2026-06-20",
            breed: "薩摩耶",
            age: "3歲",
            description: "治癒力滿點的快樂大白薩摩耶！在兩週前順利通過領養家庭審查，現已在新家開心地生活，過著倍受寵愛的生活。",
            imageUrl: "https://images.unsplash.com/photo-1529429617329-84d1e0c08007?w=500&auto=format&fit=crop&q=60"
          }
        ];

        const defaultTasks = [
          {
            title: "預約斑斑的結紮術後獸醫複診",
            status: "待辦" as const,
            dueDate: "2026-07-05",
            category: "工作"
          },
          {
            title: "補充愛心貓砂盆、成貓飼料與貓罐頭",
            status: "已完成" as const,
            dueDate: "2026-06-25",
            category: "任務"
          },
          {
            title: "接待黃先生一家進行「可樂」的家庭環境認養訪問",
            status: "待辦" as const,
            dueDate: "2026-07-12",
            category: "工作"
          }
        ];

        for (const pet of defaultPets) {
          await createPet(pet);
        }
        for (const task of defaultTasks) {
          await createTask(task);
        }

        pList = await fetchPets();
        tList = await fetchTasks();
      }

      setPets(pList);
      setTasks(tList);
      setDbStatus("connected");
      setDbErrorMsg(null);
    } catch (error: any) {
      console.error("Firestore loading error:", error);
      setDbStatus("fallback");
      setDbErrorMsg(error?.message || "無法連接到 Firestore 雲端資料庫");
      
      // Fallback state in case Firestore rules deny access or config has quota limits
      // This ensures the App remains 100% interactive and usable with local mock data!
      setPets([
        {
          id: "local_1",
          name: "斑斑 (本地暫存)",
          status: "認養中" as const,
          deadline: "2026-07-25",
          breed: "經典虎斑貓",
          age: "2歲",
          description: "溫柔黏人的小橘貓，喜歡曬太陽和玩逗貓棒。已完成疫苗與絕育，正在等待家長。",
          imageUrl: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=500&auto=format&fit=crop&q=60"
        },
        {
          id: "local_2",
          name: "可樂 (本地暫存)",
          status: "認養中" as const,
          deadline: "2026-08-10",
          breed: "黃金獵犬",
          age: "1歲",
          description: "活力充沛的黃金獵犬，熱愛奔跑、接飛盤。親人親狗，完美家犬之選。",
          imageUrl: "https://images.unsplash.com/photo-1552053831-71594a27632d?w=500&auto=format&fit=crop&q=60"
        }
      ]);
      setTasks([
        {
          id: "task_local_1",
          title: "預約斑斑的結紮術後獸醫複診 (本地暫存)",
          status: "待辦" as const,
          dueDate: "2026-07-05",
          category: "工作"
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleNavigate = (tab: string) => {
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#fdfbf7] text-[#4a4a40] pb-24 md:pb-8 flex flex-col font-sans">
      
      {/* Top Banner indicating Fallback Mode if Firestore fails (Highly friendly for first-time builders) */}
      {dbStatus === "fallback" && (
        <div className="bg-[#f5f2ed] border-b border-[#e5e0d8] text-[#5a5a40] px-4 py-3 text-xs md:text-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-[#7a7a60] shrink-0" />
            <span>
              <strong>連線狀態提示：</strong>目前的 Firebase Firestore 資料庫因認證、規則設定或限制而未對此網域開放。
              系統已自動切換至<strong>「本地高效暫存模式」</strong>以確保前台展示與操作一切正常。
            </span>
          </div>
          <button 
            onClick={() => {
              showToast("重新嘗試與雲端 Firestore 同步中...", "info");
              refreshData();
            }} 
            className="shrink-0 px-3 py-1 bg-[#5a5a40] hover:bg-[#4a4a32] text-white font-semibold rounded-full text-xs transition-colors"
          >
            重新連線
          </button>
        </div>
      )}

      {/* Main Container Layout */}
      <div className="flex flex-1 flex-col md:flex-row">
        
        {/* Navigation Sidebar (Desktop) / Bottom Bar (Mobile) */}
        <aside className="w-full md:w-64 bg-[#f5f2ed] border-r border-[#e5e0d8] shrink-0 md:flex flex-col justify-between hidden md:block">
          <div className="p-6 space-y-8">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#5a5a40] flex items-center justify-center text-white shadow-sm">
                <Heart className="w-5.5 h-5.5 fill-[#fdfbf7] text-white" />
              </div>
              <div>
                <h1 className="font-bold font-serif text-[#5a5a40] text-base tracking-tight">浪浪守護中心</h1>
                <p className="text-[10px] text-[#9a9a80] font-bold tracking-wider uppercase">寵物認養系統</p>
              </div>
            </div>

            {/* Nav List */}
            <nav className="space-y-1">
              <button
                onClick={() => handleNavigate("dashboard")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  currentTab === "dashboard"
                    ? "bg-[#e8e4db] text-[#5a5a40]"
                    : "text-[#7a7a60] hover:bg-[#ece9e2] hover:text-[#5a5a40]"
                }`}
              >
                <LayoutDashboard className="w-5 h-5" />
                控制台首頁
              </button>

              <button
                onClick={() => handleNavigate("pets")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  currentTab === "pets"
                    ? "bg-[#e8e4db] text-[#5a5a40]"
                    : "text-[#7a7a60] hover:bg-[#ece9e2] hover:text-[#5a5a40]"
                }`}
              >
                <Heart className="w-5 h-5" />
                寵物管理模組
              </button>

              <button
                onClick={() => handleNavigate("tasks")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  currentTab === "tasks"
                    ? "bg-[#e8e4db] text-[#5a5a40]"
                    : "text-[#7a7a60] hover:bg-[#ece9e2] hover:text-[#5a5a40]"
                }`}
              >
                <ClipboardList className="w-5 h-5" />
                任務與工作
              </button>

              <button
                onClick={() => handleNavigate("profile")}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  currentTab === "profile"
                    ? "bg-[#e8e4db] text-[#5a5a40]"
                    : "text-[#7a7a60] hover:bg-[#ece9e2] hover:text-[#5a5a40]"
                }`}
              >
                <User className="w-5 h-5" />
                個人資料設定
              </button>
            </nav>
          </div>

          {/* Sidebar Footer */}
          <div className="p-6 border-t border-[#e5e0d8] space-y-4">
            <div className="flex items-center gap-2.5 p-3 rounded-xl bg-[#ece9e2] border border-[#d4cfc4]">
              <div className="relative shrink-0">
                <span className={`absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full ring-2 ring-[#ece9e2] ${
                  dbStatus === "connected" ? "bg-emerald-600" : dbStatus === "checking" ? "bg-amber-500" : "bg-rose-500"
                }`}></span>
                <div className="w-8 h-8 rounded-full bg-[#d4cfc4] overflow-hidden flex items-center justify-center font-bold text-[#5a5a40] text-xs">
                  A
                </div>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#5a5a40] truncate">志工管理員</p>
                <p className="text-[10px] text-[#7a7a60] font-mono truncate">
                  {dbStatus === "connected" ? "Firestore 已串接" : "本地暫存模式"}
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* Mobile Header */}
        <header className="md:hidden bg-[#f5f2ed] border-b border-[#e5e0d8] px-4 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#5a5a40] flex items-center justify-center text-white shadow-sm">
              <Heart className="w-4.5 h-4.5 fill-[#fdfbf7] text-white" />
            </div>
            <div>
              <h1 className="font-bold font-serif text-[#5a5a40] text-xs">浪浪守護中心</h1>
              <p className="text-[9px] text-[#9a9a80] font-bold uppercase tracking-wider">寵物認養系統</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`h-2.5 w-2.5 rounded-full ${
              dbStatus === "connected" ? "bg-emerald-600" : "bg-rose-500"
            }`}></span>
            <span className="text-[11px] text-[#5a5a40] font-bold">
              {dbStatus === "connected" ? "雲端" : "本地"}
            </span>
          </div>
        </header>

        {/* Main Workspace Frame */}
        <main className="flex-1 p-4 md:p-8 lg:p-10 max-w-7xl mx-auto w-full overflow-hidden">
          
          {/* Active Section Router */}
          {currentTab === "dashboard" && (
            <Dashboard
              pets={pets}
              tasks={tasks}
              isLoading={isLoading}
              onRefresh={() => refreshData(true)}
              onNavigate={handleNavigate}
            />
          )}

          {currentTab === "pets" && (
            <PetManagement
              pets={pets}
              isLoading={isLoading}
              onRefresh={() => refreshData(true)}
            />
          )}

          {currentTab === "tasks" && (
            <TaskManagement
              tasks={tasks}
              isLoading={isLoading}
              onRefresh={() => refreshData(true)}
            />
          )}

          {currentTab === "profile" && (
            <ProfileSettings
              userId={userId}
              onRefresh={() => refreshData(true)}
            />
          )}
        </main>
      </div>

      {/* Mobile Floating Bottom Menu Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-[#f5f2ed]/95 backdrop-blur-md border-t border-[#e5e0d8] py-2.5 px-6 z-40 flex items-center justify-between shadow-[0_-4px_16px_rgba(0,0,0,0.04)]">
        <button
          onClick={() => handleNavigate("dashboard")}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold ${
            currentTab === "dashboard" ? "text-[#5a5a40]" : "text-[#9a9a80]"
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          控制台
        </button>

        <button
          onClick={() => handleNavigate("pets")}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold ${
            currentTab === "pets" ? "text-[#5a5a40]" : "text-[#9a9a80]"
          }`}
        >
          <Heart className="w-5 h-5" />
          寵物管理
        </button>

        <button
          onClick={() => handleNavigate("tasks")}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold ${
            currentTab === "tasks" ? "text-[#5a5a40]" : "text-[#9a9a80]"
          }`}
        >
          <ClipboardList className="w-5 h-5" />
          任務工作
        </button>

        <button
          onClick={() => handleNavigate("profile")}
          className={`flex flex-col items-center gap-1 text-[10px] font-bold ${
            currentTab === "profile" ? "text-[#5a5a40]" : "text-[#9a9a80]"
          }`}
        >
          <User className="w-5 h-5" />
          設定
        </button>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
}
