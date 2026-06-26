import React, { useState } from "react";
import { Plus, Heart, Edit2, Trash2, Calendar, Search, Filter, Camera, RefreshCw, X } from "lucide-react";
import { Pet, createPet, updatePet, deletePet } from "../firebase";
import { useToast } from "./Toast";
import { motion } from "motion/react";

interface PetManagementProps {
  pets: Pet[];
  onRefresh: () => void;
  isLoading: boolean;
}

export default function PetManagement({ pets, onRefresh, isLoading }: PetManagementProps) {
  const { showToast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"全部" | "認養中" | "已認養">("全部");

  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  // Form states
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    status: "認養中" as "認養中" | "已認養",
    deadline: "",
    breed: "",
    age: "",
    description: "",
    imageUrl: "",
  });

  // Open Add Modal
  const handleOpenAdd = () => {
    setFormData({
      name: "",
      status: "認養中",
      deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      breed: "",
      age: "",
      description: "",
      imageUrl: "",
    });
    setIsAddOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (pet: Pet) => {
    setSelectedPet(pet);
    setFormData({
      name: pet.name,
      status: pet.status,
      deadline: pet.deadline,
      breed: pet.breed || "",
      age: pet.age || "",
      description: pet.description || "",
      imageUrl: pet.imageUrl || "",
    });
    setIsEditOpen(true);
  };

  // Open Delete Confirm Modal
  const handleOpenDelete = (pet: Pet) => {
    setSelectedPet(pet);
    setIsDeleteOpen(true);
  };

  // Create pet in Firestore
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      showToast("請填寫寵物名稱", "error");
      return;
    }
    if (!formData.deadline) {
      showToast("請填寫截止日期", "error");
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
        ...formData,
        imageUrl: formData.imageUrl.trim() || randomImg,
      });
      showToast(`已成功登載 ${formData.name} 的認養資料！`, "success");
      setIsAddOpen(false);
      onRefresh();
    } catch (err) {
      showToast("新增寵物失敗，請確認 Firestore 連接與權限", "error");
    }
  };

  // Update pet in Firestore
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPet || !selectedPet.id) return;
    if (!formData.name.trim()) {
      showToast("請填寫寵物名稱", "error");
      return;
    }
    try {
      await updatePet(selectedPet.id, formData);
      showToast(`已成功更新 ${formData.name} 的資料！`, "success");
      setIsEditOpen(false);
      setSelectedPet(null);
      onRefresh();
    } catch (err) {
      showToast("更新失敗，請再試一次", "error");
    }
  };

  // Delete pet in Firestore
  const handleDeleteConfirm = async () => {
    if (!selectedPet || !selectedPet.id) return;
    try {
      await deletePet(selectedPet.id);
      showToast(`已成功刪除 ${selectedPet.name} 的認養紀錄。`, "success");
      setIsDeleteOpen(false);
      setSelectedPet(null);
      onRefresh();
    } catch (err) {
      showToast("刪除失敗，請再試一次", "error");
    }
  };

  // Filter and search logic
  const filteredPets = pets.filter((pet) => {
    const matchesSearch =
      pet.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (pet.breed && pet.breed.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus =
      statusFilter === "全部" || pet.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-fade-in" id="pet-management-view">
      {/* Module Title Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold font-serif text-[#5a5a40] flex items-center gap-2">
            <Heart className="w-6 h-6 text-[#5a5a40] fill-[#f5f2ed]" />
            寵物認養管理模組
          </h2>
          <p className="text-xs md:text-sm text-[#7a7a60]">
            登錄與維護開放民眾認養的寵物資料，追蹤其認養進度並進行隨時異動。
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 bg-[#5a5a40] hover:bg-[#4a4a32] text-white font-bold text-sm rounded-2xl shadow-sm transition-all self-start sm:self-auto hover:-translate-y-0.5 border border-[#5a5a40]"
          id="add-pet-btn"
        >
          <Plus className="w-4 h-4" />
          登錄新認養寵物
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-[#ece9e2] shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
        {/* Search Input */}
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9a9a80]" />
          <input
            type="text"
            placeholder="搜尋寵物名稱、品種..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-sm pl-10 pr-4 py-2.5 bg-[#f5f2ed] border border-[#e5e0d8] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:bg-white text-[#4a4a40] transition-all"
          />
        </div>

        {/* Filter buttons */}
        <div className="flex items-center gap-2 self-start md:self-auto overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          <span className="text-xs font-bold text-[#9a9a80] shrink-0 flex items-center gap-1 mr-1 uppercase tracking-wider">
            <Filter className="w-3.5 h-3.5" /> 狀態篩選:
          </span>
          {(["全部", "認養中", "已認養"] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setStatusFilter(filter)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                statusFilter === filter
                  ? "bg-[#5a5a40] text-white shadow-sm"
                  : "bg-[#f5f2ed] text-[#7a7a60] hover:bg-[#e8e4db]"
              }`}
            >
              {filter}
            </button>
          ))}
          <button
            onClick={onRefresh}
            title="重新整理雲端資料"
            className="p-2 bg-[#f5f2ed] hover:bg-[#e8e4db] text-[#7a7a60] hover:text-[#5a5a40] rounded-xl shrink-0 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Main Grid / Data View */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-[#ece9e2]">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#5a5a40]"></div>
          <p className="text-xs text-[#9a9a80] mt-4 font-medium">正在為您加載最新認養數據...</p>
        </div>
      ) : filteredPets.length === 0 ? (
        <div className="p-12 bg-white rounded-3xl border border-dashed border-[#d4cfc4] text-center space-y-3">
          <Heart className="w-14 h-14 text-[#9a9a80] mx-auto" />
          <h3 className="text-base font-bold text-[#7a7a60]">未找到符合條件的寵物</h3>
          <p className="text-xs text-[#9a9a80] max-w-sm mx-auto">
            試著修改您的搜尋關鍵字或點選「登錄新認養寵物」按鈕，立即在雲端新增一筆寵物。
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPets.map((pet) => (
            <motion.div
              layout
              key={pet.id}
              className="bg-white rounded-3xl overflow-hidden border border-[#ece9e2] shadow-sm hover:shadow-md transition-all flex flex-col justify-between group"
            >
              <div>
                {/* Photo Header */}
                <div className="relative h-48 bg-[#f5f2ed] overflow-hidden">
                  <img
                    src={pet.imageUrl || "https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=500&auto=format&fit=crop&q=60"}
                    alt={pet.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3.5 right-3.5">
                    <span
                      className={`text-[10px] font-bold px-3 py-1 rounded-full shadow-md ${
                        pet.status === "認養中"
                          ? "bg-[#f1f8e9] text-[#558b2f]"
                          : "bg-[#fafafa] text-[#9e9e9e]"
                      }`}
                    >
                      {pet.status}
                    </span>
                  </div>
                </div>

                {/* Info body */}
                <div className="p-5 space-y-4">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-bold font-serif text-[#5a5a40]">{pet.name}</h3>
                      {pet.breed && (
                        <span className="text-[10px] text-[#7a7a60] font-mono bg-[#f5f2ed] px-2.5 py-0.5 rounded-full border border-[#ece9e2]">
                          {pet.breed}
                        </span>
                      )}
                    </div>
                    {pet.age && (
                      <p className="text-xs text-[#9a9a80] font-bold uppercase tracking-wider">預估年齡: {pet.age}</p>
                    )}
                  </div>

                  <p className="text-xs text-[#7a7a60] line-clamp-3 leading-relaxed">
                    {pet.description || "尚無詳細介紹，歡迎前來認養中心親自互動了解個體狀況。"}
                  </p>
                </div>
              </div>

              {/* Bottom Details & Actions */}
              <div className="p-5 bg-[#f5f2ed]/40 border-t border-[#ece9e2] flex items-center justify-between mt-auto">
                <div className="flex items-center gap-1.5 text-xs text-[#9a9a80] font-bold uppercase tracking-wider">
                  <Calendar className="w-3.5 h-3.5 text-[#9a9a80]" />
                  <span>截止日: {pet.deadline}</span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEdit(pet)}
                    className="p-2 text-[#7a7a60] hover:text-[#5a5a40] hover:bg-[#e8e4db] rounded-lg transition-all"
                    title="編輯寵物資料"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleOpenDelete(pet)}
                    className="p-2 text-[#7a7a60] hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                    title="刪除寵物資料"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl p-6 space-y-4 border border-[#ece9e2]">
            <div className="flex justify-between items-center pb-2 border-b border-[#ece9e2]">
              <h3 className="text-lg font-bold font-serif text-[#5a5a40] flex items-center gap-1.5">
                <Heart className="w-5 h-5 text-[#5a5a40]" />
                登錄新認養寵物
              </h3>
              <button
                onClick={() => setIsAddOpen(false)}
                className="p-1 rounded-lg text-[#9a9a80] hover:text-[#5a5a40] hover:bg-[#f5f2ed] transition-colors"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#7a7a60] mb-1">
                    寵物名稱 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="如：花花、嘟嘟"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#7a7a60] mb-1">品種</label>
                  <input
                    type="text"
                    placeholder="如：混種貓、柯基"
                    value={formData.breed}
                    onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
                    className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#7a7a60] mb-1">預估年齡</label>
                  <input
                    type="text"
                    placeholder="如：3個月、2歲"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#7a7a60] mb-1">
                    截止日期 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.deadline}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                    className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#7a7a60] mb-1">認養狀態</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as "認養中" | "已認養" })}
                    className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all bg-white"
                  >
                    <option value="認養中">認養中</option>
                    <option value="已認養">已認養</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#7a7a60] mb-1">照片連結 (URL)</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#7a7a60] mb-1">詳細描述</label>
                <textarea
                  rows={3}
                  placeholder="詳細介紹這隻寵物，包括健康狀況、性格偏好、是否有節育 or 打疫苗..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all"
                />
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
                  登載至雲端
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditOpen && selectedPet && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl p-6 space-y-4 border border-[#ece9e2]">
            <div className="flex justify-between items-center pb-2 border-b border-[#ece9e2]">
              <h3 className="text-lg font-bold font-serif text-[#5a5a40] flex items-center gap-1.5">
                <Edit2 className="w-5 h-5 text-[#5a5a40]" />
                編輯寵物資料 ({selectedPet.name})
              </h3>
              <button
                onClick={() => setIsEditOpen(false)}
                className="p-1 rounded-lg text-[#9a9a80] hover:text-[#5a5a40] hover:bg-[#f5f2ed] transition-colors"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#7a7a60] mb-1">
                    寵物名稱 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#7a7a60] mb-1">品種</label>
                  <input
                    type="text"
                    value={formData.breed}
                    onChange={(e) => setFormData({ ...formData, breed: e.target.value })}
                    className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#7a7a60] mb-1">預估年齡</label>
                  <input
                    type="text"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#7a7a60] mb-1">
                    截止日期 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.deadline}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                    className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#7a7a60] mb-1">認養狀態</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as "認養中" | "已認養" })}
                    className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all bg-white"
                  >
                    <option value="認養中">認養中</option>
                    <option value="已認養">已認養</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#7a7a60] mb-1">照片連結 (URL)</label>
                  <input
                    type="url"
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#7a7a60] mb-1">詳細描述</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full text-sm px-3.5 py-2 border border-[#d4cfc4] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5a5a40] focus:border-transparent transition-all"
                />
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
                  儲存更新
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {isDeleteOpen && selectedPet && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full shadow-2xl p-6 text-center space-y-4 border border-[#ece9e2]">
            <div className="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
              <Trash2 className="w-5 h-5" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-base font-bold text-slate-800">確定刪除此寵物？</h3>
              <p className="text-xs text-slate-400">
                您正準備刪除「{selectedPet.name}」的認養紀錄。此操作會將資料永久自 Google Cloud Firestore 移除，且無法復原。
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
