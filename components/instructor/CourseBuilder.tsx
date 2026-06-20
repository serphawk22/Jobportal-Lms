"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { slugify } from "@/lib/utils";
import { CurriculumEditor } from "./CurriculumEditor";
import { uploadImage } from "@/lib/supabase-storage";
import { ChevronLeft, ChevronRight, Save, Send, Upload, Loader2, Plus } from "lucide-react";

interface LessonData {
  id: string;
  title: string;
  videoUrl: string | null;
  duration: number | null;
  isFree: boolean;
  order: number;
}

interface SectionData {
  id: string;
  title: string;
  order: number;
  lessons: LessonData[];
}

interface CourseData {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  thumbnail: string | null;
  level: string;
  status: string;
  categoryId: string;
  sections: SectionData[];
}

interface CategoryOption {
  id: string;
  name: string;
}

const courseSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  categoryId: z.string().min(1, "Select a category"),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  price: z.coerce.number().min(0, "Price cannot be negative"),
  thumbnail: z.string().optional(),
});

type CourseFormData = z.infer<typeof courseSchema>;

interface CourseBuilderProps {
  initialData: CourseData | null;
  categories: CategoryOption[];
  isNew: boolean;
}

export function CourseBuilder({
  initialData,
  categories,
  isNew,
}: CourseBuilderProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState(0);
  const [sections, setSections] = useState<SectionData[]>(
    initialData?.sections || []
  );
  const [status, setStatus] = useState(initialData?.status || "DRAFT");
  const [thumbnail, setThumbnail] = useState<string | null>(
    initialData?.thumbnail || null
  );
  const [thumbnailUploading, setThumbnailUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [categoryList, setCategoryList] = useState(categories);
  const [addingCategory, setAddingCategory] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<CourseFormData>({
    resolver: zodResolver(courseSchema),
    defaultValues: initialData
      ? {
          title: initialData.title,
          description: initialData.description,
          categoryId: initialData.categoryId,
          level: initialData.level as any,
          price: initialData.price,
        }
      : {
          level: "BEGINNER" as const,
          price: 0,
        },
  });

  const watchedTitle = watch("title");
  const watchedDescription = watch("description");
  const watchedPrice = watch("price");

  const tabs = ["Basic Info", "Curriculum", "Pricing", "Publish"];

  const saveCourse = async (publishStatus?: string) => {
    setSaving(true);
    try {
      const formData = {
        title: watch("title"),
        description: watch("description"),
        categoryId: watch("categoryId"),
        level: watch("level"),
        price: watch("price"),
        thumbnail,
        sections,
        status: publishStatus || status,
      };

      const url = initialData?.id
        ? `/api/courses/${initialData.id}`
        : "/api/courses";

      const method = initialData?.id ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Failed to save (${res.status})`);
      }

      const data = await res.json();
      router.push(`/instructor/courses/${data.id}/edit`);
      router.refresh();
    } catch (e) {
      console.error(e);
      alert(e instanceof Error ? e.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (sections.length === 0) {
      alert("Add at least one section before publishing");
      return;
    }
    await saveCourse("PUBLISHED");
  };

  return (
    <div className="space-y-8">
      <div className="flex border-b">
        {tabs.map((tab, i) => (
          <button
            key={tab}
            onClick={() => setActiveTab(i)}
            className={`px-6 py-3 text-sm font-medium transition border-b-2 ${
              activeTab === i
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 0 && (
        <div className="max-w-2xl space-y-6">
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <input
              {...register("title")}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
              placeholder="e.g. Complete React Masterclass"
            />
            {errors.title && (
              <p className="mt-1 text-xs text-destructive">
                {errors.title.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">
              Description
            </label>
            <textarea
              {...register("description")}
              rows={4}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
              placeholder="Describe what students will learn..."
            />
            {errors.description && (
              <p className="mt-1 text-xs text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium mb-1">
                Category
              </label>
              <div className="flex gap-2">
                <select
                  {...register("categoryId")}
                  className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">Select category</option>
                  {categoryList.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setShowNewCategory(!showNewCategory)}
                  className="rounded-lg border border-input bg-background px-3 py-2 text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                  title="Add new category"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              {showNewCategory && (
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="Category name"
                    className="flex-1 rounded-lg border border-input bg-background px-3 py-1.5 text-sm"
                    onKeyDown={async (e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        if (!newCategoryName.trim()) return;
                        setAddingCategory(true);
                        try {
                          const res = await fetch("/api/categories", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ name: newCategoryName.trim() }),
                          });
                          const cat = await res.json();
                          if (res.ok) {
                            setCategoryList((prev) => [...prev, { id: cat.id, name: cat.name }]);
                            setNewCategoryName("");
                            setShowNewCategory(false);
                          }
                        } catch {} finally {
                          setAddingCategory(false);
                        }
                      }
                    }}
                  />
                  <button
                    type="button"
                    disabled={addingCategory || !newCategoryName.trim()}
                    onClick={async () => {
                      if (!newCategoryName.trim()) return;
                      setAddingCategory(true);
                      try {
                        const res = await fetch("/api/categories", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ name: newCategoryName.trim() }),
                        });
                        const cat = await res.json();
                        if (res.ok) {
                          setCategoryList((prev) => [...prev, { id: cat.id, name: cat.name }]);
                          setNewCategoryName("");
                          setShowNewCategory(false);
                        }
                      } catch {} finally {
                        setAddingCategory(false);
                      }
                    }}
                    className="rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                  >
                    {addingCategory ? "..." : "Add"}
                  </button>
                </div>
              )}
              {errors.categoryId && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.categoryId.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Level</label>
              <select
                {...register("level")}
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Thumbnail</label>
            <div className="flex items-start gap-4">
              {thumbnail && (
                <img
                  src={thumbnail}
                  alt="Thumbnail"
                  className="h-24 w-40 rounded-lg object-cover"
                />
              )}
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-input bg-background px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-accent transition-colors">
                {thumbnailUploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                {thumbnailUploading ? "Uploading..." : "Upload Image"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={thumbnailUploading}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setThumbnailUploading(true);
                    try {
                      const url = await uploadImage(file, "thumbnails");
                      setThumbnail(url);
                    } catch (e) {
                      console.error("Failed to upload thumbnail:", e);
                    } finally {
                      setThumbnailUploading(false);
                    }
                  }}
                />
              </label>
              {thumbnail && (
                <button
                  type="button"
                  onClick={() => setThumbnail(null)}
                  className="text-xs text-destructive hover:underline"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 1 && (
        <CurriculumEditor sections={sections} onChange={setSections} />
      )}

      {activeTab === 2 && (
        <div className="max-w-md space-y-6">
          <div>
            <label className="block text-sm font-medium mb-1">Price ($)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              {...register("price")}
              className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
              placeholder="0.00"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Set to 0 for free course
            </p>
            {errors.price && (
              <p className="mt-1 text-xs text-destructive">
                {errors.price.message}
              </p>
            )}
          </div>
        </div>
      )}

      {activeTab === 3 && (
        <div className="max-w-md space-y-6">
          <div className="rounded-xl border bg-card p-6">
            <h3 className="font-semibold">Course Preview</h3>
            <div className="mt-4 space-y-2 text-sm">
              <p>
                <span className="text-muted-foreground">Title:</span>{" "}
                {watchedTitle || "Not set"}
              </p>
              <p>
                <span className="text-muted-foreground">Description:</span>{" "}
                {watchedDescription
                  ? watchedDescription.slice(0, 80) + "..."
                  : "Not set"}
              </p>
              <p>
                <span className="text-muted-foreground">Price:</span>{" "}
                {watchedPrice === 0 ? "Free" : `$${watchedPrice}`}
              </p>
              <p>
                <span className="text-muted-foreground">Sections:</span>{" "}
                {sections.length}
              </p>
              <p>
                <span className="text-muted-foreground">Lessons:</span>{" "}
                {sections.reduce((acc, s) => acc + s.lessons.length, 0)}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => saveCourse()}
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition hover:bg-accent disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Draft"}
            </button>
            <button
              onClick={handlePublish}
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              {saving
                ? "Publishing..."
                : status === "PUBLISHED"
                ? "Update Published Course"
                : "Publish Course"}
            </button>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between border-t pt-6">
        <button
          onClick={() => setActiveTab(Math.max(0, activeTab - 1))}
          disabled={activeTab === 0}
          className="inline-flex items-center gap-1 rounded-lg border px-4 py-2 text-sm font-medium transition hover:bg-accent disabled:opacity-50"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </button>
        <button
          onClick={() => setActiveTab(Math.min(tabs.length - 1, activeTab + 1))}
          disabled={activeTab === tabs.length - 1}
          className="inline-flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
