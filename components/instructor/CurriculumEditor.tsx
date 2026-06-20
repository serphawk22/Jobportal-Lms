"use client";

import { useState } from "react";
import { Plus, GripVertical, Trash2, Video, Lock, Unlock, Upload, Loader2 } from "lucide-react";
import { uploadVideo } from "@/lib/supabase-storage";

interface LessonData {
  id: string;
  title: string;
  videoUrl: string | null;
  duration: number | null;
  isFree: boolean;
  order: number;
  uploading?: boolean;
}

interface SectionData {
  id: string;
  title: string;
  order: number;
  lessons: LessonData[];
}

interface CurriculumEditorProps {
  sections: SectionData[];
  onChange: (sections: SectionData[]) => void;
}

function getVideoDuration(file: File): Promise<number> {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(video.src);
      resolve(Math.round(video.duration));
    };
    video.onerror = () => {
      URL.revokeObjectURL(video.src);
      reject(new Error("Could not read video duration"));
    };
    video.src = URL.createObjectURL(file);
  });
}

let tempIdCounter = 0;
function genId() {
  tempIdCounter++;
  return `temp_${tempIdCounter}_${Date.now()}`;
}

export function CurriculumEditor({ sections, onChange }: CurriculumEditorProps) {
  const addSection = () => {
    onChange([
      ...sections,
      {
        id: genId(),
        title: `Section ${sections.length + 1}`,
        order: sections.length + 1,
        lessons: [],
      },
    ]);
  };

  const updateSection = (id: string, updates: Partial<SectionData>) => {
    onChange(
      sections.map((s) => (s.id === id ? { ...s, ...updates } : s))
    );
  };

  const removeSection = (id: string) => {
    onChange(
      sections
        .filter((s) => s.id !== id)
        .map((s, i) => ({ ...s, order: i + 1 }))
    );
  };

  const addLesson = (sectionId: string) => {
    const section = sections.find((s) => s.id === sectionId);
    if (!section) return;

    const newLesson: LessonData = {
      id: genId(),
      title: "New Lesson",
      videoUrl: null,
      duration: null,
      isFree: false,
      order: section.lessons.length + 1,
    };

    onChange(
      sections.map((s) =>
        s.id === sectionId
          ? { ...s, lessons: [...s.lessons, newLesson] }
          : s
      )
    );
  };

  const updateLesson = (
    sectionId: string,
    lessonId: string,
    updates: Partial<LessonData>
  ) => {
    onChange(
      sections.map((s) =>
        s.id === sectionId
          ? {
              ...s,
              lessons: s.lessons.map((l) =>
                l.id === lessonId ? { ...l, ...updates } : l
              ),
            }
          : s
      )
    );
  };

  const removeLesson = (sectionId: string, lessonId: string) => {
    onChange(
      sections.map((s) =>
        s.id === sectionId
          ? {
              ...s,
              lessons: s.lessons
                .filter((l) => l.id !== lessonId)
                .map((l, i) => ({ ...l, order: i + 1 })),
            }
          : s
      )
    );
  };

  return (
    <div className="space-y-6">
      {sections.map((section) => (
        <div key={section.id} className="rounded-xl border bg-card">
          <div className="flex items-center gap-2 border-b bg-muted/30 px-4 py-3">
            <GripVertical className="h-4 w-4 text-muted-foreground" />
            <input
              value={section.title}
              onChange={(e) => updateSection(section.id, { title: e.target.value })}
              className="flex-1 bg-transparent text-sm font-medium focus:outline-none"
              placeholder="Section title"
            />
            <button
              onClick={() => removeSection(section.id)}
              className="rounded-lg p-1 text-muted-foreground hover:text-destructive transition"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>

          <div className="divide-y">
            {section.lessons.map((lesson) => (
              <div key={lesson.id} className="flex items-center gap-3 px-4 py-3">
                <GripVertical className="h-4 w-4 shrink-0 text-muted-foreground" />
                <div className="grid flex-1 grid-cols-12 gap-2 items-center">
                  <input
                    value={lesson.title}
                    onChange={(e) =>
                      updateLesson(section.id, lesson.id, {
                        title: e.target.value,
                      })
                    }
                    className="col-span-4 rounded border border-input bg-background px-2 py-1 text-sm"
                    placeholder="Lesson title"
                  />
                  <div className="col-span-3">
                    <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-input bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
                      {lesson.uploading ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Upload className="h-3 w-3" />
                      )}
                      {lesson.uploading ? "Uploading..." : "Upload Video"}
                      <input
                        type="file"
                        accept="video/*"
                        className="hidden"
                        disabled={lesson.uploading}
                          onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          updateLesson(section.id, lesson.id, { uploading: true });
                          try {
                            const [url, duration] = await Promise.all([
                              uploadVideo(file, "videos"),
                              getVideoDuration(file),
                            ]);
                            updateLesson(section.id, lesson.id, { videoUrl: url, duration, uploading: false });
                          } catch {
                            updateLesson(section.id, lesson.id, { uploading: false });
                          }
                        }}
                      />
                    </label>
                  </div>
                  {lesson.videoUrl && (
                    <span className="col-span-1 flex items-center text-xs text-green-600">
                      <Video className="h-3 w-3 mr-1" />
                      OK
                    </span>
                  )}
                  <input
                    type="number"
                    value={lesson.duration || ""}
                    onChange={(e) =>
                      updateLesson(section.id, lesson.id, {
                        duration: parseInt(e.target.value) || 0,
                      })
                    }
                    className="col-span-2 rounded border border-input bg-background px-2 py-1 text-sm"
                    placeholder="Duration (s)"
                  />
                  <button
                    onClick={() =>
                      updateLesson(section.id, lesson.id, {
                        isFree: !lesson.isFree,
                      })
                    }
                    className={`col-span-1 flex items-center justify-center rounded p-1 text-xs transition ${
                      lesson.isFree
                        ? "text-green-600 bg-green-50"
                        : "text-muted-foreground"
                    }`}
                  >
                    {lesson.isFree ? (
                      <Unlock className="h-3 w-3" />
                    ) : (
                      <Lock className="h-3 w-3" />
                    )}
                  </button>
                  <button
                    onClick={() => removeLesson(section.id, lesson.id)}
                    className="col-span-1 flex items-center justify-center rounded p-1 text-muted-foreground hover:text-destructive transition"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t px-4 py-2">
            <button
              onClick={() => addLesson(section.id)}
              className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition"
            >
              <Plus className="h-4 w-4" />
              Add Lesson
            </button>
          </div>
        </div>
      ))}

      <button
        onClick={addSection}
        className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-sm font-medium text-muted-foreground transition hover:border-primary hover:text-primary"
      >
        <Plus className="h-4 w-4" />
        Add Section
      </button>
    </div>
  );
}
