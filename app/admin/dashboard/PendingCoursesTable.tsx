"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { CheckCircle, XCircle } from "lucide-react";

interface PendingCourse {
  id: string;
  title: string;
  status: string;
  instructor: { name: string | null; email: string | null };
  _count: { sections: number };
}

interface PendingCoursesTableProps {
  courses: PendingCourse[];
}

export function PendingCoursesTable({ courses }: PendingCoursesTableProps) {
  const router = useRouter();
  const [updating, setUpdating] = useState<string | null>(null);

  const handleAction = async (courseId: string, action: "approve" | "reject") => {
    setUpdating(courseId);
    try {
      const res = await fetch(`/api/courses/${courseId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: action === "approve" ? "PUBLISHED" : "ARCHIVED",
        }),
      });

      if (res.ok) {
        router.refresh();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setUpdating(null);
    }
  };

  if (courses.length === 0) {
    return (
      <div className="rounded-xl border bg-card p-8 text-center text-muted-foreground">
        No pending courses
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border">
      <table className="w-full text-sm">
        <thead className="bg-muted/50">
          <tr>
            <th className="px-4 py-3 text-left font-medium">Course</th>
            <th className="px-4 py-3 text-left font-medium">Instructor</th>
            <th className="px-4 py-3 text-left font-medium">Sections</th>
            <th className="px-4 py-3 text-left font-medium">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {courses.map((course) => (
            <tr key={course.id} className="hover:bg-muted/30">
              <td className="px-4 py-3 font-medium">{course.title}</td>
              <td className="px-4 py-3 text-muted-foreground">
                {course.instructor.name || course.instructor.email || "Unknown"}
              </td>
              <td className="px-4 py-3">{course._count.sections}</td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleAction(course.id, "approve")}
                    disabled={updating === course.id}
                    className="inline-flex items-center gap-1 rounded-lg bg-green-100 px-3 py-1.5 text-xs font-medium text-green-700 transition hover:bg-green-200 disabled:opacity-50 dark:bg-green-900/30 dark:text-green-400"
                  >
                    <CheckCircle className="h-3.5 w-3.5" />
                    Approve
                  </button>
                  <button
                    onClick={() => handleAction(course.id, "reject")}
                    disabled={updating === course.id}
                    className="inline-flex items-center gap-1 rounded-lg bg-red-100 px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-200 disabled:opacity-50 dark:bg-red-900/30 dark:text-red-400"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Reject
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
