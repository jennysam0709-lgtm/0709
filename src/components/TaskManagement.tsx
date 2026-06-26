import React, { useState } from "react";
import { Plus, ClipboardList, CheckCircle2, Circle, Edit2, Trash2, Calendar, Search, Filter, RefreshCw, FolderOpen } from "lucide-react";
import { Task, createTask, updateTask, deleteTask } from "../firebase";
import { useToast } from "./Toast";
import { motion } from "motion/react";

interface TaskManagementProps {
  tasks: Task[];
  onRefresh: () => void;
  isLoading: boolean;
}

export default function TaskManagement({ tasks, onRefresh, isLoading }: TaskManagementProps) {
  const { showToast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"全部" | "待辦" | "已完成">("全部");
  const [categoryFilter, setCategoryFilter] = useState<"全部" | "工作" | "任務">("全部");

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  // Form states
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    status: "待辦" as "待辦" | "已完成",
    dueDate: "",
    category: "工作",
  });

  // Open Add Modal
  const handleOpenAdd = () => {
    setFormData({
      title: "",
      status: "待辦",
      dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      category: "工作",
    });
    setIsAddOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (task: Task) => {
    setSelectedTask(task);
    setFormData({
      title: task.title,
      status: task.status,
      dueDate: task.dueDate,
      category: task.category,
    });
    setIsEditOpen(true);
  };

  // Open Delete Modal
  const handleOpenDelete = (task: Task) => {
    setSelectedTask(task);
    setIsDeleteOpen(true);
  };

  // Create Task in Firestore
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      showToast("請填寫任務標題", "error");
      return;
    }
    try {
      await createTask(formData);
      showToast(`已成功新增任務：${formData.title}！`, "success");
      setIsAddOpen(false);
      onRefresh();
    } catch (err) {
      showToast("新增任務失敗，請檢查 Firestore 雲端連接", "error");
    }
  };

  // Update Task in Firestore
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask || !selectedTask.id) return;
    if (!formData.title.trim()) {
      showToast("請填寫任務標題", "error");
      return;
    }
    try {
      await updateTask(selectedTask.id, formData);
      showToast(`已成功更新任務：${formData.title}！`, "success");
      setIsEditOpen(false);
      setSelectedTask(null);
      onRefresh();
    } catch (err) {
      showToast("更新任務失敗", "error");
    }
  };

  // Toggle Task Status (Pending / Done) Instantly
  const handleToggleStatus = async (task: Task) => {
    if (!task.id) return;
    const newStatus = task.status === "待辦" ? "已完成" : "待辦";
    try {
      await updateTask(task.id, { status: newStatus });
      showToast(
        newStatus === "已完成"
          ? `✓ 任務「${task.title}」已標記為完成！`
          : `○ 任務「${task.title}」已重設為待辦`,
        "success"
      );
      onRefresh();
    } catch (err) {
      showToast("狀態修改失敗", "error");
    }
  };

  // Delete Task from Firestore
  const handleDeleteConfirm = async () => {
    if (!selectedTask || !selectedTask.id) return;
    try {
      await deleteTask(selectedTask.id);
      showToast(`已刪除任務：${selectedTask.title}`, "success");
      setIsDeleteOpen(false);
      setSelectedTask(null);
      onRefresh();
    } catch (err) {
      showToast("刪除任務失敗", "error");
    }
  };

  // Filter and Search logic
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "全部" || task.status === statusFilter;
    const matchesCategory = categoryFilter === "全部" || task.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  return (
    <div className="space-y-6 animate-fade-in" id="task-management-view">
      {/* Module Title Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold font-serif text-[#5a5a40] flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-[#5a5a40]" />
            任務與工作管理模組
          </h2>
          <p className="text-xs md:text-sm text-[#7a7a60]">
            追蹤認養流程中的待辦工作、中心維護任務以及領養者的預約家庭審查。
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 bg-[#5a5a40] hover:bg-[#4a4a32] text-white font-bold text-sm rounded-2xl shadow-sm transition-all self-start sm:self-auto hover:-translate-y-0.5 border border-[#5a5a40]"
          id="add-task-btn"
        >
          <Plus className="w-4 h-4" />
          新增待辦任務
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-5 rounded-3xl border border-[#ece9e2] shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
          {/* Search Input */}
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9a9a80]" />
            <input
              type="text"
              placeholder="搜尋工作、任務內容..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-sm pl-10 pr-4 py-2.5 bg-[#f5f2ed] border border-[#e5e0d8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:bg-white text-[#4a4a40] transition-all"
            />
          </div>

          <button
            onClick={onRefresh}
            title="重新整理雲端資料"
            className="self-end md:self-auto p-2.5 bg-[#f5f2ed] hover:bg-[#e8e4db] text-[#7a7a60] hover:text-[#5a5a40] rounded-xl transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          </button>
        </div>

        {/* Double Filter Row */}
        <div className="flex flex-wrap items-center gap-6 pt-3 border-t border-[#ece9e2] text-xs">
          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#9a9a80] shrink-0 uppercase tracking-wider">任務狀態:</span>
            {(["全部", "待辦", "已完成"] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setStatusFilter(filter)}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 ${
                  statusFilter === filter
                    ? "bg-[#5a5a40] text-white shadow-sm"
                    : "bg-[#f5f2ed] text-[#7a7a60] hover:bg-[#e8e4db]"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>

          {/* Category Filter */}
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#9a9a80] shrink-0 uppercase tracking-wider">分類類型:</span>
            {(["全部", "工作", "任務"] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setCategoryFilter(filter)}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 ${
                  categoryFilter === filter
                    ? "bg-[#4a4a32] text-white shadow-sm"
                    : "bg-[#f5f2ed] text-[#7a7a60] hover:bg-[#e8e4db]"
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main List / Table */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-[#ece9e2]">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#5a5a40]"></div>
          <p className="text-xs text-[#9a9a80] mt-4 font-medium">正在為您讀取任務庫中...</p>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="p-12 bg-white rounded-3xl border border-dashed border-[#d4cfc4] text-center space-y-3">
          <ClipboardList className="w-14 h-14 text-[#9a9a80] mx-auto" />
          <h3 className="text-base font-bold text-[#7a7a60]">目前沒有符合篩選條件的任務</h3>
          <p className="text-xs text-[#9a9a80] max-w-sm mx-auto">
            沒有待辦事項嗎？太棒了！或者您可以點選右上角的「新增待辦任務」來建立新工作。
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-[#ece9e2] shadow-sm overflow-hidden">
          <div className="divide-y divide-[#ece9e2]">
            {filteredTasks.map((task) => (
              <motion.div
                layout
                key={task.id}
                className="p-4 md:p-5 flex items-center justify-between gap-4 hover:bg-[#f5f2ed]/40 transition-all group"
              >
                {/* Left: Checkbox + Title / Date / Category */}
                <div className="flex items-start md:items-center gap-3.5 min-w-0">
                  <button
                    onClick={() => handleToggleStatus(task)}
                    className="shrink-0 mt-1 md:mt-0 p-1 rounded-lg hover:bg-[#f5f2ed] text-[#9a9a80] hover:text-[#5a5a40] transition-colors"
                    title={task.status === "待辦" ? "標記為已完成" : "標記為待辦"}
                  >
                    {task.status === "已完成" ? (
                      <CheckCircle2 className="w-5.5 h-5.5 text-[#558b2f] fill-[#f1f8e9]" />
                    ) : (
                      <Circle className="w-5.5 h-5.5 text-[#d4cfc4] group-hover:text-[#5a5a40]" />
                    )}
                  </button>

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`font-serif font-bold text-sm md:text-base break-words text-[#5a5a40] ${
                          task.status === "已完成" ? "line-through text-[#9a9a80]" : ""
                        }`}
                      >
                        {task.title}
                      </span>
                      <span
                        className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${
                          task.category === "工作"
                            ? "bg-[#f5f2ed] text-[#7a7a60] border border-[#e5e0d8]"
                            : "bg-[#e8e4db] text-[#5a5a40] border border-[#d4cfc4]"
                        }`}
                      >
                        {task.category}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-[#9a9a80] font-bold uppercase tracking-wider">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#9a9a80]" />
                        到期日: {task.dueDate}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Actions */}
                <div className="shrink-0 flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEdit(task)}
                    className="p-2 text-[#7a7a60] hover:text-[#5a5a40] hover:bg-[#e8e4db] rounded-lg transition-colors"
                    title="編輯任務"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleOpenDelete(task)}
                    className="p-2 text-[#7a7a60] hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="刪除任務"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Add Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl p-6 space-y-4 border border-[#ece9e2]">
            <div className="flex justify-between items-center pb-2 border-b border-[#ece9e2]">
              <h3 className="text-lg font-bold font-serif text-[#5a5a40] flex items-center gap-1.5">
                <ClipboardList className="w-5 h-5 text-[#5a5a40]" />
                新增待辦任務
              </h3>
              <button
                onClick={() => setIsAddOpen(false)}
                className="p-1 rounded-lg text-[#9a9a80] hover:text-[#5a5a40] hover:bg-[#f5f2ed] transition-colors"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#7a7a60] mb-1">
                  工作 / 任務標題 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="例如：採購浪浪飼料、斑斑獸醫預約等"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#7a7a60] mb-1">類型分類</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all bg-white"
                  >
                    <option value="工作">工作</option>
                    <option value="任務">任務</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#7a7a60] mb-1">
                    到期日期 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#7a7a60] mb-1">狀態</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as "待辦" | "已完成" })}
                  className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all bg-white"
                >
                  <option value="待辦">待辦</option>
                  <option value="已完成">已完成</option>
                </select>
              </div>

              <div className="flex gap-3 pt-3 border-t border-[#ece9e2]">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="flex-1 py-2 text-sm font-semibold text-[#7a7a60] bg-[#f5f2ed] hover:bg-[#e8e4db] rounded-xl transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 text-sm font-semibold text-white bg-[#5a5a40] hover:bg-[#4a4a32] rounded-xl transition-colors shadow-sm"
                >
                  登載任務
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditOpen && selectedTask && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl p-6 space-y-4 border border-[#ece9e2]">
            <div className="flex justify-between items-center pb-2 border-b border-[#ece9e2]">
              <h3 className="text-lg font-bold font-serif text-[#5a5a40] flex items-center gap-1.5">
                <Edit2 className="w-5 h-5 text-[#5a5a40]" />
                編輯任務內容
              </h3>
              <button
                onClick={() => setIsEditOpen(false)}
                className="p-1 rounded-lg text-[#9a9a80] hover:text-[#5a5a40] hover:bg-[#f5f2ed] transition-colors"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#7a7a60] mb-1">
                  工作 / 任務標題 <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#7a7a60] mb-1">類型分類</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all bg-white"
                  >
                    <option value="工作">工作</option>
                    <option value="任務">任務</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#7a7a60] mb-1">
                    到期日期 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#7a7a60] mb-1">狀態</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as "待辦" | "已完成" })}
                  className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all bg-white"
                >
                  <option value="待辦">待辦</option>
                  <option value="已完成">已完成</option>
                </select>
              </div>

              <div className="flex gap-3 pt-3 border-t border-[#ece9e2]">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="flex-1 py-2 text-sm font-semibold text-[#7a7a60] bg-[#f5f2ed] hover:bg-[#e8e4db] rounded-xl transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 text-sm font-semibold text-white bg-[#5a5a40] hover:bg-[#4a4a32] rounded-xl transition-colors shadow-sm"
                >
                  確認儲存
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {isDeleteOpen && selectedTask && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full shadow-2xl p-6 text-center space-y-4 border border-[#ece9e2]">
            <div className="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
              <Trash2 className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-bold text-slate-800">確定刪除此待辦任務？</h3>
              <p className="text-xs text-slate-400">
                您正準備將「{selectedTask.title}」這項工作徹底自雲端資料庫抹除。
              </p>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setIsDeleteOpen(false)}
                className="flex-1 py-2 text-sm font-semibold text-[#7a7a60] bg-[#f5f2ed] hover:bg-[#e8e4db] rounded-xl transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="flex-1 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl transition-colors shadow-sm"
              >
                確認刪除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
