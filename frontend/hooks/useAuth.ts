import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/axios";

export function useCourses(filters?: Record<string, any>) {
  return useQuery({
    queryKey: ["courses", filters],
    queryFn: () => api.get("/courses", { params: filters }).then((r) => r.data),
  });
}

export function useCourse(slug: string) {
  return useQuery({
    queryKey: ["course", slug],
    queryFn: () => api.get(`/courses/${slug}`).then((r) => r.data),
    enabled: !!slug,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: () => api.get("/categories").then((r) => r.data),
  });
}

export function useEnrollments() {
  return useQuery({
    queryKey: ["enrollments"],
    queryFn: () => api.get("/enrollments/my").then((r) => r.data),
  });
}

export function useProgress(courseId: string) {
  return useQuery({
    queryKey: ["progress", courseId],
    queryFn: () => api.get(`/progress/${courseId}`).then((r) => r.data),
    enabled: !!courseId,
  });
}

export function useReviews(courseId: string) {
  return useQuery({
    queryKey: ["reviews", courseId],
    queryFn: () => api.get(`/reviews/${courseId}`).then((r) => r.data),
    enabled: !!courseId,
  });
}

export function useCreateReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { courseId: string; rating: number; comment?: string }) =>
      api.post("/reviews", data),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["reviews", vars.courseId] });
    },
  });
}

export function useMarkProgress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { lessonId: string; completed: boolean }) =>
      api.post("/progress", data),
  });
}

export function useCreateOrder() {
  return useMutation({
    mutationFn: (courseIds: string[]) =>
      api.post("/orders/checkout", { courseIds }),
  });
}

export function useInstructorCourses() {
  return useQuery({
    queryKey: ["instructor-courses"],
    queryFn: () => api.get("/courses").then((r) => r.data),
  });
}

export function useAdminStats() {
  return useQuery({
    queryKey: ["admin-stats"],
    queryFn: () => api.get("/admin/stats").then((r) => r.data),
  });
}

export function useAdminUsers(page = 1, limit = 20) {
  return useQuery({
    queryKey: ["admin-users", page, limit],
    queryFn: () => api.get("/admin/users", { params: { page, limit } }).then((r) => r.data),
  });
}

export function useAdminCourses(page = 1, limit = 20) {
  return useQuery({
    queryKey: ["admin-courses", page, limit],
    queryFn: () => api.get("/admin/courses", { params: { page, limit } }).then((r) => r.data),
  });
}
