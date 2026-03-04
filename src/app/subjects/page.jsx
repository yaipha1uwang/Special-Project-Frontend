"use client";

import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  X,
  Calendar,
  AlertTriangle,
  Book,
  ChevronDown,
  ChevronUp,
  Edit,
  Trash2,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

export default function SubjectsPage() {
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [expandedSubject, setExpandedSubject] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // Fetch subjects
  const { data: subjectsData, isLoading } = useQuery({
    queryKey: ["subjects"],
    queryFn: async () => {
      const response = await fetch("/api/subjects");
      if (!response.ok) throw new Error("Failed to fetch subjects");
      return response.json();
    },
  });

  const subjects = subjectsData?.subjects || [];

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const response = await fetch(`/api/subjects?id=${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete subject");
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["subjects"] });
      const previousSubjects = queryClient.getQueryData(["subjects"]);

      // Optimistically remove subject
      queryClient.setQueryData(["subjects"], (old) => {
        if (!old?.subjects) return old;
        return {
          ...old,
          subjects: old.subjects.filter((s) => s.id !== id),
        };
      });

      return { previousSubjects };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData(["subjects"], context.previousSubjects);
      toast.error("Failed to delete subject");
      console.error("Delete error:", err);
    },
    onSuccess: () => {
      toast.success("Subject deleted successfully");
      setDeleteConfirm(null);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  const handleDelete = (id) => {
    deleteMutation.mutate(id);
  };

  const handleEdit = (subject) => {
    setEditingSubject(subject);
  };

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold text-[#0D0D0D] dark:text-white mb-2 font-libre-caslon">
              Subjects
            </h1>
            <p className="text-[#6F6E6B] dark:text-[#B0B0B0]">
              Manage your study subjects and topics
            </p>
          </div>
          <button
            onClick={() => setIsCreating(true)}
            className="px-6 py-3 rounded-2xl bg-[#8B70F6] hover:bg-[#7A5FE8] text-white font-medium transition-colors flex items-center gap-2"
          >
            <Plus size={20} />
            Add Subject
          </button>
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 border border-[#E0E0E0] dark:border-[#404040] animate-pulse"
              >
                <div className="h-6 bg-[#F5F4F0] dark:bg-[#262626] rounded-2xl w-3/4 mb-4"></div>
                <div className="h-4 bg-[#F5F4F0] dark:bg-[#262626] rounded-2xl w-1/2 mb-2"></div>
                <div className="h-4 bg-[#F5F4F0] dark:bg-[#262626] rounded-2xl w-2/3"></div>
              </div>
            ))}
          </div>
        ) : subjects.length === 0 ? (
          /* Empty State */
          <div className="text-center py-20">
            <div className="w-24 h-24 bg-[#8B70F6]/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <Book size={48} className="text-[#8B70F6]" />
            </div>
            <h3 className="text-2xl font-bold text-[#0D0D0D] dark:text-white mb-2">
              No subjects yet
            </h3>
            <p className="text-[#6F6E6B] dark:text-[#B0B0B0] mb-8 max-w-md mx-auto">
              Get started by adding your first subject. You can track topics,
              exam dates, and tasks for each subject.
            </p>
            <button
              onClick={() => setIsCreating(true)}
              className="px-6 py-3 rounded-2xl bg-[#8B70F6] hover:bg-[#7A5FE8] text-white font-medium transition-colors inline-flex items-center gap-2"
            >
              <Plus size={20} />
              Add Your First Subject
            </button>
          </div>
        ) : (
          /* Subjects Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-8">
            {subjects.map((subject) => (
              <SubjectCard
                key={subject.id}
                subject={subject}
                isExpanded={expandedSubject === subject.id}
                onToggleExpand={() =>
                  setExpandedSubject(
                    expandedSubject === subject.id ? null : subject.id,
                  )
                }
                onEdit={() => handleEdit(subject)}
                onDelete={() => setDeleteConfirm(subject)}
              />
            ))}
          </div>
        )}

        {/* Add/Edit Modal */}
        {(isCreating || editingSubject) && (
          <SubjectModal
            subject={editingSubject}
            onClose={() => {
              setIsCreating(false);
              setEditingSubject(null);
            }}
            onSuccess={() => {
              queryClient.invalidateQueries({ queryKey: ["subjects"] });
              setIsCreating(false);
              setEditingSubject(null);
            }}
          />
        )}

        {/* Delete Confirmation Modal */}
        {deleteConfirm && (
          <DeleteConfirmModal
            subject={deleteConfirm}
            onConfirm={() => handleDelete(deleteConfirm.id)}
            onCancel={() => setDeleteConfirm(null)}
            isDeleting={deleteMutation.isPending}
          />
        )}
      </div>
    </DashboardLayout>
  );
}

function SubjectCard({
  subject,
  isExpanded,
  onToggleExpand,
  onEdit,
  onDelete,
}) {
  const formatDate = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const topics = (() => {
    try {
      return subject.weak_areas ? JSON.parse(subject.weak_areas) : [];
    } catch {
      return subject.weak_areas
        ? subject.weak_areas.split(",").map((t) => t.trim())
        : [];
    }
  })();

  const topicCount = Array.isArray(topics) ? topics.length : 0;
  const isExamSoon =
    subject.exam_date &&
    new Date(subject.exam_date) <=
      new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

  return (
    <div className="bg-white dark:bg-[#1E1E1E] rounded-3xl border border-[#E0E0E0] dark:border-[#404040] overflow-hidden group transition-all hover:shadow-lg">
      {/* Color Bar */}
      <div
        className="h-2"
        style={{ backgroundColor: subject.color || "#8B70F6" }}
      />

      {/* Card Content */}
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 min-w-0">
            <h3 className="text-xl font-bold text-[#0D0D0D] dark:text-white mb-2 truncate">
              {subject.name}
            </h3>

            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {subject.is_weak && (
                <span className="px-2 py-1 rounded-lg text-xs font-medium bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 flex items-center gap-1">
                  <AlertTriangle size={12} />
                  Needs Focus
                </span>
              )}

              {topicCount > 0 && (
                <span className="px-2 py-1 rounded-lg text-xs font-medium bg-[#8B70F6]/10 text-[#8B70F6]">
                  {topicCount} {topicCount === 1 ? "topic" : "topics"}
                </span>
              )}

              {subject.pending_tasks_count > 0 && (
                <span className="px-2 py-1 rounded-lg text-xs font-medium bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400">
                  {subject.pending_tasks_count} pending
                </span>
              )}
            </div>

            {/* Exam Date */}
            {subject.exam_date && (
              <div
                className={`flex items-center gap-2 text-sm ${
                  isExamSoon
                    ? "text-red-600 dark:text-red-400 font-medium"
                    : "text-[#6F6E6B] dark:text-[#B0B0B0]"
                }`}
              >
                <Calendar size={14} />
                Exam: {formatDate(subject.exam_date)}
                {isExamSoon && " (Soon!)"}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
            <button
              onClick={onEdit}
              className="p-2 rounded-xl hover:bg-[#F5F4F0] dark:hover:bg-[#262626] transition-colors"
            >
              <Edit size={16} className="text-[#6F6E6B] dark:text-[#B0B0B0]" />
            </button>
            <button
              onClick={onDelete}
              className="p-2 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
            >
              <Trash2 size={16} className="text-red-600 dark:text-red-400" />
            </button>
          </div>
        </div>

        {/* Topics Toggle */}
        {topicCount > 0 && (
          <>
            <button
              onClick={onToggleExpand}
              className="w-full flex items-center justify-between py-2 px-3 rounded-xl hover:bg-[#F5F4F0] dark:hover:bg-[#262626] transition-colors"
            >
              <span className="text-sm font-medium text-[#0D0D0D] dark:text-white">
                View Topics
              </span>
              {isExpanded ? (
                <ChevronUp
                  size={16}
                  className="text-[#6F6E6B] dark:text-[#B0B0B0]"
                />
              ) : (
                <ChevronDown
                  size={16}
                  className="text-[#6F6E6B] dark:text-[#B0B0B0]"
                />
              )}
            </button>

            {/* Topics List */}
            {isExpanded && (
              <div className="mt-3 space-y-2 bg-[#F5F4F0] dark:bg-[#262626] rounded-xl p-3">
                {topics.map((topic, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 text-sm text-[#0D0D0D] dark:text-white"
                  >
                    <CheckCircle2
                      size={14}
                      className="text-[#8B70F6] flex-shrink-0"
                    />
                    <span>{topic}</span>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function SubjectModal({ subject, onClose, onSuccess }) {
  const isEditing = !!subject;
  const [formData, setFormData] = useState({
    name: subject?.name || "",
    exam_date: subject?.exam_date || "",
    color: subject?.color || "#8B70F6",
    is_weak: subject?.is_weak || false,
    topics: (() => {
      try {
        return subject?.weak_areas ? JSON.parse(subject.weak_areas) : [];
      } catch {
        return subject?.weak_areas
          ? subject.weak_areas.split(",").map((t) => t.trim())
          : [];
      }
    })(),
  });
  const [newTopic, setNewTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAddTopic = () => {
    if (newTopic.trim() && !formData.topics.includes(newTopic.trim())) {
      setFormData({
        ...formData,
        topics: [...formData.topics, newTopic.trim()],
      });
      setNewTopic("");
    }
  };

  const handleRemoveTopic = (index) => {
    setFormData({
      ...formData,
      topics: formData.topics.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const url = "/api/subjects";
      const method = isEditing ? "PUT" : "POST";
      const body = isEditing ? { id: subject.id, ...formData } : formData;

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to save subject");
      }

      toast.success(isEditing ? "Subject updated!" : "Subject created!");
      onSuccess();
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
      setLoading(false);
    }
  };

  const colorPresets = [
    "#8B70F6",
    "#FF6B6B",
    "#4ECDC4",
    "#FFA07A",
    "#98D8C8",
    "#F7B731",
    "#5F27CD",
    "#00D2D3",
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-[#1E1E1E] rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-[#0D0D0D] dark:text-white">
            {isEditing ? "Edit Subject" : "Add Subject"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-2xl hover:bg-[#F5F4F0] dark:hover:bg-[#262626] transition-colors"
          >
            <X size={24} className="text-[#6F6E6B] dark:text-[#B0B0B0]" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Subject Name */}
          <div>
            <label className="block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2">
              Subject Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="e.g., Advanced Mathematics"
              className="w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]"
            />
          </div>

          {/* Exam Date */}
          <div>
            <label className="block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2">
              Exam Date
            </label>
            <input
              type="date"
              value={formData.exam_date}
              onChange={(e) =>
                setFormData({ ...formData, exam_date: e.target.value })
              }
              className="w-full px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]"
            />
          </div>

          {/* Color Picker */}
          <div>
            <label className="block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2">
              Color Theme
            </label>
            <div className="flex items-center gap-3">
              {colorPresets.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setFormData({ ...formData, color })}
                  className={`w-10 h-10 rounded-full transition-all ${
                    formData.color === color
                      ? "ring-4 ring-offset-2 ring-[#8B70F6] scale-110"
                      : "hover:scale-105"
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          {/* Weak Subject Toggle */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-[#F5F4F0] dark:bg-[#262626]">
            <div className="flex items-center gap-3">
              <AlertTriangle
                size={20}
                className="text-yellow-600 dark:text-yellow-400"
              />
              <div>
                <div className="font-medium text-[#0D0D0D] dark:text-white">
                  Mark as Weak Subject
                </div>
                <div className="text-sm text-[#6F6E6B] dark:text-[#B0B0B0]">
                  This subject needs extra focus
                </div>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_weak}
                onChange={(e) =>
                  setFormData({ ...formData, is_weak: e.target.checked })
                }
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-[#E0E0E0] dark:bg-[#404040] peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#8B70F6]/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#8B70F6]"></div>
            </label>
          </div>

          {/* Topics */}
          <div>
            <label className="block text-sm font-medium text-[#0D0D0D] dark:text-white mb-2">
              Topics
            </label>

            {/* Add Topic Input */}
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
                onKeyPress={(e) =>
                  e.key === "Enter" && (e.preventDefault(), handleAddTopic())
                }
                placeholder="Add a topic..."
                className="flex-1 px-4 py-3 rounded-2xl border border-[#E0E0E0] dark:border-[#404040] bg-white dark:bg-[#262626] text-[#0D0D0D] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B70F6]"
              />
              <button
                type="button"
                onClick={handleAddTopic}
                className="px-4 py-3 rounded-2xl bg-[#8B70F6] hover:bg-[#7A5FE8] text-white font-medium transition-colors"
              >
                <Plus size={20} />
              </button>
            </div>

            {/* Topics List */}
            {formData.topics.length > 0 && (
              <div className="space-y-2 bg-[#F5F4F0] dark:bg-[#262626] rounded-2xl p-3">
                {formData.topics.map((topic, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between bg-white dark:bg-[#1E1E1E] rounded-xl px-3 py-2"
                  >
                    <span className="text-sm text-[#0D0D0D] dark:text-white">
                      {topic}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTopic(index)}
                      className="p-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                      <X size={14} className="text-red-600 dark:text-red-400" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && (
            <div className="rounded-2xl bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-600 dark:text-red-400">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 rounded-2xl bg-[#F5F4F0] dark:bg-[#262626] text-[#0D0D0D] dark:text-white font-medium hover:bg-[#ECEAE7] dark:hover:bg-[#333333] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 rounded-2xl bg-[#8B70F6] hover:bg-[#7A5FE8] text-white font-medium transition-colors disabled:opacity-50"
            >
              {loading
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Create Subject"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DeleteConfirmModal({ subject, onConfirm, onCancel, isDeleting }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-[#1E1E1E] rounded-3xl p-8 max-w-md w-full">
        <div className="w-16 h-16 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertTriangle size={32} className="text-red-600 dark:text-red-400" />
        </div>

        <h3 className="text-xl font-bold text-[#0D0D0D] dark:text-white text-center mb-2">
          Delete Subject?
        </h3>

        <p className="text-[#6F6E6B] dark:text-[#B0B0B0] text-center mb-6">
          Are you sure you want to delete <strong>{subject.name}</strong>? This
          will also delete all related tasks. This action cannot be undone.
        </p>

        <div className="flex items-center gap-3">
          <button
            onClick={onCancel}
            disabled={isDeleting}
            className="flex-1 px-6 py-3 rounded-2xl bg-[#F5F4F0] dark:bg-[#262626] text-[#0D0D0D] dark:text-white font-medium hover:bg-[#ECEAE7] dark:hover:bg-[#333333] transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className="flex-1 px-6 py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-medium transition-colors disabled:opacity-50"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
