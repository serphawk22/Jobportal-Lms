async function uploadFile(
  file: File,
  folder: string = "thumbnails"
): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", folder);

  const res = await fetch("/api/upload/image", {
    method: "POST",
    body: formData,
  });

  const json = await res.json();

  if (!res.ok) {
    throw new Error(json.error || "Upload failed");
  }

  return json.url;
}

export async function uploadImage(
  file: File,
  folder: string = "thumbnails"
): Promise<string> {
  return uploadFile(file, folder);
}

export async function uploadVideo(
  file: File,
  folder: string = "videos"
): Promise<string> {
  return uploadFile(file, folder);
}

export async function deleteImage(url: string) {
  const BUCKET = "course-assets";
  const path = url.split(`/object/public/${BUCKET}/`)[1];
  if (!path) return;

  await fetch(`/api/upload/image`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ path }),
  });
}
