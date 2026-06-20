"use client";

import { useEffect, useState } from "react";

interface TextTypeProps {
  words: string[];
  speed?: number;
  deletionSpeed?: number;
  pauseDuration?: number;
}

export default function TextType({
  words,
  speed = 75,
  deletionSpeed = 45,
  pauseDuration = 1000,
}: TextTypeProps) {
  const [currentWord, setCurrentWord] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const targetWord = words[currentIndex % words.length];

    const timer = window.setTimeout(() => {
      if (!isDeleting) {
        if (currentWord === targetWord) {
          window.setTimeout(() => setIsDeleting(true), pauseDuration);
          return;
        }
        setCurrentWord(targetWord.slice(0, currentWord.length + 1));
        return;
      }

      if (currentWord === "") {
        setIsDeleting(false);
        setCurrentIndex((prev) => (prev + 1) % words.length);
        return;
      }

      setCurrentWord(targetWord.slice(0, currentWord.length - 1));
    }, isDeleting ? deletionSpeed : speed);

    return () => window.clearTimeout(timer);
  }, [currentWord, currentIndex, deletionSpeed, isDeleting, pauseDuration, speed, words]);

  return (
    <span className="inline-flex items-center font-semibold text-slate-900">
      {currentWord}
      <span className="ml-1 h-6 w-[2px] animate-pulse rounded-full bg-slate-400" />
    </span>
  );
}
