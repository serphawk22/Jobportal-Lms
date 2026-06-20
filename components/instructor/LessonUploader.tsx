"use client";

import { UploadButton } from "@uploadthing/react";
import type { OurFileRouter } from "@/lib/uploadthing";

interface LessonUploaderProps {
  onUploadComplete: (url: string, name: string) => void;
}

export function LessonUploader({ onUploadComplete }: LessonUploaderProps) {
  return (
    <UploadButton<OurFileRouter, "videoUploader">
      endpoint="videoUploader"
      onClientUploadComplete={(res) => {
        if (res?.[0]) {
          onUploadComplete(res[0].url, res[0].name);
        }
      }}
    />
  );
}
