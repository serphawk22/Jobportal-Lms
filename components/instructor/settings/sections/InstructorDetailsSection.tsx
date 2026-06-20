"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  GraduationCap,
  Briefcase,
  Code,
  Lightbulb,
  Link as LinkIcon,
  Globe,
  FolderOpen,
  Save,
  Loader2,
  Star,
  Users,
  BookOpen,
  DollarSign,
  Plus,
  X,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/Badge";

const instructorDetailsSchema = z.object({
  title: z.string().min(2, "Professional title is required"),
  experience: z.coerce
    .number()
    .min(0, "Minimum 0 years")
    .max(60, "Maximum 60 years"),
  linkedin: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  github: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  website: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  portfolio: z.string().url("Must be a valid URL").optional().or(z.literal("")),
});

type InstructorDetailsForm = z.infer<typeof instructorDetailsSchema>;

const EXPERTISE_OPTIONS = [
  "Frontend Development",
  "Backend Development",
  "Full Stack",
  "Mobile Development",
  "DevOps",
  "Cloud Computing",
  "Data Science",
  "Machine Learning",
  "AI",
  "Cybersecurity",
  "UI/UX Design",
  "Graphic Design",
  "Business",
  "Marketing",
  "Photography",
  "Music Production",
];

export function InstructorDetailsSection() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [skills, setSkills] = useState<string[]>([
    "JavaScript",
    "TypeScript",
    "React",
    "Node.js",
  ]);
  const [expertise, setExpertise] = useState<string[]>(["Frontend Development"]);
  const [newSkill, setNewSkill] = useState("");
  const [stats, setStats] = useState({
    avgRating: "—",
    totalStudents: "—",
    totalCourses: "—",
    totalRevenue: "—",
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<InstructorDetailsForm>({
    resolver: zodResolver(instructorDetailsSchema),
    defaultValues: {
      title: "",
      experience: 0,
      linkedin: "",
      github: "",
      website: "",
      portfolio: "",
    },
  });

  useEffect(() => {
    async function load() {
      try {
        const [profileRes, statsRes] = await Promise.all([
          fetch("/api/instructor/profile"),
          fetch("/api/instructor/dashboard"),
        ]);
        if (profileRes.ok) {
          const data = await profileRes.json();
          reset({
            title: data.title || "",
            experience: data.experience || 0,
            linkedin: data.linkedin || "",
            github: data.github || "",
            website: data.website || "",
            portfolio: data.portfolio || "",
          });
          if (data.skills) setSkills(data.skills);
          if (data.expertise) setExpertise(data.expertise);
        }
        if (statsRes.ok) {
          const data = await statsRes.json();
          setStats({
            avgRating: data.averageRating != null ? data.averageRating.toFixed(1) : "—",
            totalStudents: data.totalStudents?.toLocaleString() ?? "—",
            totalCourses: data.totalCourses?.toString() ?? "—",
            totalRevenue:
              data.totalRevenue != null
                ? `$${data.totalRevenue.toLocaleString()}`
                : "—",
          });
        }
      } catch {
        // use defaults
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [reset]);

  const addSkill = () => {
    const s = newSkill.trim();
    if (s && !skills.includes(s)) {
      setSkills((prev) => [...prev, s]);
      setNewSkill("");
    }
  };

  const removeSkill = (skill: string) => {
    setSkills((prev) => prev.filter((s) => s !== skill));
  };

  const toggleExpertise = (area: string) => {
    setExpertise((prev) =>
      prev.includes(area)
        ? prev.filter((a) => a !== area)
        : [...prev, area]
    );
  };

  const onSubmit = async (data: InstructorDetailsForm) => {
    setSaving(true);
    try {
      const res = await fetch("/api/instructor/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, skills, expertise }),
      });
      if (!res.ok) throw new Error("Failed to save");
      toast.success("Instructor details updated");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <GraduationCap className="h-5 w-5 text-primary" />
          Instructor Details
        </CardTitle>
        <CardDescription>
          Your professional background, expertise, and credentials
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Stats Row */}
        <div className="grid gap-3 sm:grid-cols-4">
          {[
            { icon: Star, label: "Rating", value: stats.avgRating },
            { icon: Users, label: "Students", value: stats.totalStudents },
            { icon: BookOpen, label: "Courses", value: stats.totalCourses },
            { icon: DollarSign, label: "Revenue", value: stats.totalRevenue },
          ].map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className="flex items-center gap-3 rounded-xl border bg-card p-3"
            >
              <div className="rounded-lg bg-primary/10 p-2">
                <Icon className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="text-sm font-bold">{value}</p>
              </div>
            </div>
          ))}
        </div>

        <Separator />

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="title">
                <Briefcase className="mr-1 inline h-3 w-3" />
                Professional Title
              </Label>
              <Input
                id="title"
                placeholder="e.g. Senior Software Engineer"
                {...register("title")}
              />
              {errors.title && (
                <p className="text-xs text-destructive">
                  {errors.title.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="experience">
                <Code className="mr-1 inline h-3 w-3" />
                Years of Experience
              </Label>
              <Input
                id="experience"
                type="number"
                min={0}
                max={60}
                {...register("experience")}
              />
              {errors.experience && (
                <p className="text-xs text-destructive">
                  {errors.experience.message}
                </p>
              )}
            </div>
          </div>

          {/* Skills */}
          <div className="space-y-2">
            <Label>
              <Code className="mr-1 inline h-3 w-3" />
              Skills
            </Label>
            <div className="flex flex-wrap gap-2 mb-2">
              {skills.map((skill) => (
                <Badge key={skill} variant="default" className="gap-1 px-3 py-1">
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(skill)}
                    className="ml-1 hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="Add a skill..."
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSkill();
                  }
                }}
              />
              <Button type="button" variant="outline" size="icon" onClick={addSkill}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Expertise Areas */}
          <div className="space-y-2">
            <Label>
              <Lightbulb className="mr-1 inline h-3 w-3" />
              Expertise Areas
            </Label>
            <div className="flex flex-wrap gap-2">
              {EXPERTISE_OPTIONS.map((area) => {
                const selected = expertise.includes(area);
                return (
                  <button
                    key={area}
                    type="button"
                    onClick={() => toggleExpertise(area)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium border transition-all ${
                      selected
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-background text-muted-foreground border-border hover:border-primary/50"
                    }`}
                  >
                    {area}
                  </button>
                );
              })}
            </div>
          </div>

          <Separator />

          {/* Social Links */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="linkedin">
                <LinkIcon className="mr-1 inline h-3 w-3" />
                LinkedIn URL
              </Label>
              <Input
                id="linkedin"
                placeholder="https://linkedin.com/in/..."
                {...register("linkedin")}
              />
              {errors.linkedin && (
                <p className="text-xs text-destructive">
                  {errors.linkedin.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="github">
                <LinkIcon className="mr-1 inline h-3 w-3" />
                GitHub URL
              </Label>
              <Input
                id="github"
                placeholder="https://github.com/..."
                {...register("github")}
              />
              {errors.github && (
                <p className="text-xs text-destructive">
                  {errors.github.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="website">
                <Globe className="mr-1 inline h-3 w-3" />
                Personal Website
              </Label>
              <Input
                id="website"
                placeholder="https://yoursite.com"
                {...register("website")}
              />
              {errors.website && (
                <p className="text-xs text-destructive">
                  {errors.website.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="portfolio">
                <FolderOpen className="mr-1 inline h-3 w-3" />
                Portfolio URL
              </Label>
              <Input
                id="portfolio"
                placeholder="https://portfolio.dev"
                {...register("portfolio")}
              />
              {errors.portfolio && (
                <p className="text-xs text-destructive">
                  {errors.portfolio.message}
                </p>
              )}
            </div>
          </div>

          <motion.div whileTap={{ scale: 0.98 }} className="flex pt-2">
            <Button type="submit" disabled={saving}>
              {saving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </motion.div>
        </form>
      </CardContent>
    </Card>
  );
}
