"use client";

import { useState } from "react";
import { useAdminCourses } from "@/hooks/useAuth";
import { Loader2, CheckCircle, XCircle } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import api from "@/lib/axios";
import { useQueryClient } from "@tanstack/react-query";

export default function AdminCoursesPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useAdminCourses(page, 20);
  const queryClient = useQueryClient();
  const courses = data?.data || [];
  const totalPages = data?.totalPages || 1;

  const handleApprove = async (id: string) => {
    await api.patch(`/admin/courses/${id}/approve`);
    queryClient.invalidateQueries({ queryKey: ["admin-courses"] });
  };

  const handleReject = async (id: string) => {
    await api.patch(`/admin/courses/${id}/reject`);
    queryClient.invalidateQueries({ queryKey: ["admin-courses"] });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-3xl font-bold">Manage Courses</h1>
      <p className="text-muted-foreground">Approve and manage courses</p>

      {isLoading ? (
        <div className="flex min-h-[30vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <>
          <div className="mt-6 overflow-x-auto rounded-xl border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium">Title</th>
                  <th className="px-4 py-3 text-left font-medium">Instructor</th>
                  <th className="px-4 py-3 text-left font-medium">Price</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((c: any) => (
                  <tr key={c.id} className="border-b hover:bg-accent/30">
                    <td className="px-4 py-3 font-medium">{c.title}</td>
                    <td className="px-4 py-3 text-muted-foreground">{c.instructor?.name || "Unknown"}</td>
                    <td className="px-4 py-3">{c.isFree ? "Free" : formatPrice(c.price)}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs ${
                        c.status === "PUBLISHED" ? "bg-green-100 text-green-700" :
                        c.status === "PENDING" ? "bg-yellow-100 text-yellow-700" :
                        "bg-gray-100 text-gray-700"
                      }`}>{c.status}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {c.status !== "PUBLISHED" && (
                          <button onClick={() => handleApprove(c.id)} className="rounded-lg border p-1.5 text-green-600 hover:bg-green-50">
                            <CheckCircle className="h-4 w-4" />
                          </button>
                        )}
                        {c.status !== "REJECTED" && (
                          <button onClick={() => handleReject(c.id)} className="rounded-lg border p-1.5 text-red-600 hover:bg-red-50">
                            <XCircle className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-center gap-2">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border px-3 py-1.5 text-sm hover:bg-accent disabled:opacity-50">Previous</button>
              <span className="text-sm text-muted-foreground">Page {page} of {totalPages}</span>
              <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="rounded-lg border px-3 py-1.5 text-sm hover:bg-accent disabled:opacity-50">Next</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
