"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/axios";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, X, GripVertical, Save, Upload, Trash2 } from "lucide-react";

interface Lesson {
  id?: string;
  title: string;
  description: string;
  videoUrl: string;
  duration: number;
  isFree: boolean;
}

interface Section {
  id?: string;
  title: string;
  lessons: Lesson[];
}

export default function EditCoursePage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const courseId = params.id as string;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("0");
  const [isFree, setIsFree] = useState(false);
  const [categoryId, setCategoryId] = useState("");
  const [status, setStatus] = useState("DRAFT");
  const [categories, setCategories] = useState<any[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [thumbnail, setThumbnail] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      api.get("/categories"),
      api.get(`/courses/${courseId}`),
    ]).then(([catRes, courseRes]) => {
      setCategories(catRes.data);
      const c = courseRes.data;
      setTitle(c.title);
      setDescription(c.description || "");
      setPrice(c.price?.toString() || "0");
      setIsFree(c.isFree || false);
      setCategoryId(c.categoryId || "");
      setStatus(c.status);
      setThumbnail(c.thumbnail || "");
      setSections(
        (c.sections || []).map((s: any) => ({
          id: s.id,
          title: s.title,
          lessons: (s.lessons || []).map((l: any) => ({
            id: l.id,
            title: l.title,
            description: l.description || "",
            videoUrl: l.videoUrl || "",
            duration: l.duration || 0,
            isFree: l.isFree || false,
          })),
        }))
      );
    }).catch(() => {
      setError("Failed to load course");
    }).finally(() => {
      setLoading(false);
    });
  }, [courseId]);

  const addSection = () => {
    setSections([...sections, { title: "", lessons: [] }]);
  };

  const removeSection = (idx: number) => {
    setSections(sections.filter((_, i) => i !== idx));
  };

  const updateSection = (idx: number, title: string) => {
    const updated = [...sections];
    updated[idx].title = title;
    setSections(updated);
  };

  const addLesson = (sectionIdx: number) => {
    const updated = [...sections];
    updated[sectionIdx].lessons.push({ title: "", description: "", videoUrl: "", duration: 0, isFree: false });
    setSections(updated);
  };

  const removeLesson = (sectionIdx: number, lessonIdx: number) => {
    const updated = [...sections];
    updated[sectionIdx].lessons = updated[sectionIdx].lessons.filter((_, i) => i !== lessonIdx);
    setSections(updated);
  };

  const updateLesson = (sectionIdx: number, lessonIdx: number, field: keyof Lesson, value: any) => {
    const updated = [...sections];
    updated[sectionIdx].lessons[lessonIdx] = { ...updated[sectionIdx].lessons[lessonIdx], [field]: value };
    setSections(updated);
  };

  const handleUploadThumbnail = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await api.post("/upload/image", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setThumbnail(res.data.url);
    } catch {
      setError("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (newStatus?: string) => {
    setSaving(true);
    setError("");
    try {
      await api.patch(`/courses/${courseId}`, {
        title,
        description,
        price: isFree ? 0 : parseFloat(price),
        isFree,
        categoryId: categoryId || null,
        thumbnail: thumbnail || null,
        status: newStatus || status,
        sections: sections.map((s) => ({
          id: s.id,
          title: s.title,
          lessons: s.lessons.map((l) => ({
            id: l.id,
            title: l.title,
            description: l.description,
            videoUrl: l.videoUrl,
            duration: l.duration,
            isFree: l.isFree,
          })),
        })),
      });
      if (newStatus) setStatus(newStatus);
      queryClient.invalidateQueries({ queryKey: ["instructor-courses"] });
      queryClient.invalidateQueries({ queryKey: ["course"] });
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Edit Course</h1>
        <div className="flex items-center gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-medium ${
            status === "PUBLISHED" ? "bg-green-100 text-green-700" :
            status === "DRAFT" ? "bg-yellow-100 text-yellow-700" :
            "bg-gray-100 text-gray-700"
          }`}>{status}</span>
        </div>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="mt-8 space-y-6">
        {error && <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}

        <div className="rounded-xl border p-6 space-y-4">
          <h2 className="font-semibold text-lg">Course Details</h2>
          <div>
            <label className="text-sm font-medium">Title</label>
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required className="mt-1 w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
          <div>
            <label className="text-sm font-medium">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="mt-1 w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
          </div>
          <div>
            <label className="text-sm font-medium">Thumbnail</label>
            <div className="mt-1 flex items-center gap-4">
              {thumbnail && (
                <img src={thumbnail} alt="Thumbnail" className="h-20 w-36 rounded-lg object-cover" />
              )}
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-sm hover:bg-accent">
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                {uploading ? "Uploading..." : "Upload Image"}
                <input type="file" accept="image/*" onChange={handleUploadThumbnail} className="hidden" />
              </label>
              {thumbnail && (
                <button type="button" onClick={() => setThumbnail("")} className="text-destructive hover:underline text-sm">Remove</button>
              )}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium">Category</label>
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="mt-1 w-full rounded-lg border bg-background px-3 py-2 text-sm">
                <option value="">No category</option>
                {categories.map((cat: any) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Price</label>
              <div className="flex items-center gap-3 mt-1">
                <input type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} disabled={isFree} className="flex-1 rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50" />
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={isFree} onChange={(e) => setIsFree(e.target.checked)} /> Free
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-lg">Curriculum</h2>
            <button type="button" onClick={addSection} className="flex items-center gap-1 text-sm text-primary hover:underline"><Plus className="h-4 w-4" /> Add Section</button>
          </div>
          {sections.map((section, sIdx) => (
            <div key={sIdx} className="rounded-lg border p-4 space-y-3">
              <div className="flex items-center gap-2">
                <GripVertical className="h-4 w-4 text-muted-foreground" />
                <input type="text" value={section.title} onChange={(e) => updateSection(sIdx, e.target.value)} placeholder="Section title" className="flex-1 rounded-lg border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                <button type="button" onClick={() => addLesson(sIdx)} className="text-sm text-primary hover:underline"><Plus className="h-4 w-4" /></button>
                <button type="button" onClick={() => removeSection(sIdx)} className="text-destructive hover:underline"><X className="h-4 w-4" /></button>
              </div>
              {section.lessons.map((lesson, lIdx) => (
                <div key={lIdx} className="ml-6 rounded-lg border p-3 space-y-2 bg-muted/30">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Lesson {lIdx + 1}</span>
                    <button type="button" onClick={() => removeLesson(sIdx, lIdx)} className="text-destructive hover:underline"><X className="h-3 w-3" /></button>
                  </div>
                  <input type="text" value={lesson.title} onChange={(e) => updateLesson(sIdx, lIdx, "title", e.target.value)} placeholder="Lesson title" className="w-full rounded-lg border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                  <textarea value={lesson.description} onChange={(e) => updateLesson(sIdx, lIdx, "description", e.target.value)} placeholder="Lesson description" rows={2} className="w-full rounded-lg border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                  <input type="url" value={lesson.videoUrl} onChange={(e) => updateLesson(sIdx, lIdx, "videoUrl", e.target.value)} placeholder="Video URL" className="w-full rounded-lg border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input type="number" value={lesson.duration || ""} onChange={(e) => updateLesson(sIdx, lIdx, "duration", parseInt(e.target.value) || 0)} placeholder="Duration (seconds)" className="rounded-lg border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={lesson.isFree} onChange={(e) => updateLesson(sIdx, lIdx, "isFree", e.target.checked)} /> Preview (free)
                    </label>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="flex items-center gap-4">
          <button type="submit" disabled={saving} className="flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Draft
          </button>
          {status !== "PUBLISHED" && (
            <button type="button" onClick={() => handleSave("PUBLISHED")} disabled={saving} className="flex items-center gap-2 rounded-lg border px-6 py-2.5 font-medium hover:bg-accent disabled:opacity-50">
              Publish
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
