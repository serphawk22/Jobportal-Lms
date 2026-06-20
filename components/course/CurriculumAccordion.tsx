"use client";

import { useState } from "react";
import { formatDuration } from "@/lib/utils";
import { ChevronDown, Lock, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface Lesson {
  id: string;
  title: string;
  duration: number | null;
  isFree: boolean;
  order: number;
}

interface Section {
  id: string;
  title: string;
  order: number;
  lessons: Lesson[];
}

interface CurriculumAccordionProps {
  sections: Section[];
}

export function CurriculumAccordion({ sections }: CurriculumAccordionProps) {
  const [openSections, setOpenSections] = useState<Set<string>>(new Set());

  const toggleSection = (id: string) => {
    const next = new Set(openSections);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setOpenSections(next);
  };

  return (
    <div className="divide-y rounded-xl border">
      {sections.map((section) => {
        const isOpen = openSections.has(section.id);
        const totalDuration = section.lessons.reduce(
          (acc, l) => acc + (l.duration || 0),
          0
        );

        return (
          <div key={section.id}>
            <button
              onClick={() => toggleSection(section.id)}
              className="flex w-full items-center justify-between bg-muted/50 px-6 py-4 text-left transition hover:bg-muted"
            >
              <div className="flex items-center gap-2">
                <ChevronDown
                  className={cn(
                    "h-4 w-4 text-muted-foreground transition",
                    isOpen && "rotate-180"
                  )}
                />
                <span className="font-medium">
                  Section {section.order}: {section.title}
                </span>
              </div>
              <span className="text-sm text-muted-foreground">
                {section.lessons.length} lessons • {formatDuration(totalDuration)}
              </span>
            </button>
            {isOpen && (
              <div className="divide-y">
                {section.lessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    className="flex items-center justify-between px-6 py-3 pl-14 text-sm transition hover:bg-accent/50"
                  >
                    <div className="flex items-center gap-3">
                      {lesson.isFree ? (
                        <PlayCircle className="h-4 w-4 text-primary" />
                      ) : (
                        <Lock className="h-4 w-4 text-muted-foreground" />
                      )}
                      <span>{lesson.title}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      {lesson.isFree && (
                        <span className="text-xs font-medium text-green-600">
                          Preview
                        </span>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {formatDuration(lesson.duration)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
