import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateCourseDto, UpdateCourseDto, FilterCourseDto } from "./dto/course.dto";

@Injectable()
export class CoursesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(filter: FilterCourseDto) {
    const where: any = { status: "PUBLISHED" };
    const page = filter.page || 1;
    const limit = filter.limit || 12;
    const skip = (page - 1) * limit;

    if (filter.category) {
      where.category = { slug: filter.category };
    }

    if (filter.level) {
      where.level = filter.level.toUpperCase();
    }

    if (filter.price === "free") {
      where.price = 0;
    } else if (filter.price === "paid") {
      where.price = { gt: 0 };
    }

    if (filter.q) {
      where.OR = [
        { title: { contains: filter.q, mode: "insensitive" } },
        { description: { contains: filter.q, mode: "insensitive" } },
      ];
    }

    let orderBy: any = { createdAt: "desc" };
    switch (filter.sort) {
      case "popular":
        orderBy = { enrollments: { _count: "desc" } };
        break;
      case "price-asc":
        orderBy = { price: "asc" };
        break;
      case "price-desc":
        orderBy = { price: "desc" };
        break;
    }

    const [courses, total] = await Promise.all([
      this.prisma.course.findMany({
        where,
        include: {
          instructor: { select: { id: true, name: true, avatar: true } },
          category: { select: { id: true, name: true, slug: true, icon: true } },
          reviews: { select: { rating: true } },
          _count: { select: { enrollments: true, reviews: true, sections: true } },
          sections: {
            include: { lessons: { select: { id: true, duration: true } } },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
      this.prisma.course.count({ where }),
    ]);

    return { courses, total, page, totalPages: Math.ceil(total / limit) };
  }

  async findBySlug(slug: string) {
    const course = await this.prisma.course.findUnique({
      where: { slug, status: "PUBLISHED" },
      include: {
        instructor: { select: { id: true, name: true, avatar: true, bio: true } },
        category: { select: { id: true, name: true, slug: true } },
        sections: {
          orderBy: { order: "asc" },
          include: {
            lessons: {
              orderBy: { order: "asc" },
              select: { id: true, title: true, duration: true, isFree: true, order: true },
            },
          },
        },
        reviews: {
          include: { user: { select: { id: true, name: true, avatar: true } } },
          orderBy: { createdAt: "desc" },
          take: 10,
        },
        _count: { select: { enrollments: true, reviews: true, sections: true } },
      },
    });

    if (!course) {
      throw new NotFoundException("Course not found");
    }

    return course;
  }

  async create(instructorId: string, dto: CreateCourseDto) {
    const slug = dto.title
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_]+/g, "-")
      .replace(/^-+|-+$/g, "");

    const existing = await this.prisma.course.findUnique({ where: { slug } });
    const finalSlug = existing ? `${slug}-${Date.now()}` : slug;

    return this.prisma.course.create({
      data: {
        title: dto.title,
        slug: finalSlug,
        description: dto.description,
        categoryId: dto.categoryId,
        level: dto.level || "BEGINNER",
        price: dto.price || 0,
        thumbnail: dto.thumbnail,
        previewVideo: dto.previewVideo,
        instructorId,
      },
    });
  }

  async update(id: string, userId: string, role: string, dto: UpdateCourseDto) {
    const course = await this.prisma.course.findUnique({ where: { id } });

    if (!course) {
      throw new NotFoundException("Course not found");
    }

    if (course.instructorId !== userId && role !== "ADMIN") {
      throw new ForbiddenException("Not authorized to update this course");
    }

    return this.prisma.course.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string, userId: string, role: string) {
    const course = await this.prisma.course.findUnique({ where: { id } });

    if (!course) {
      throw new NotFoundException("Course not found");
    }

    if (course.instructorId !== userId && role !== "ADMIN") {
      throw new ForbiddenException("Not authorized to delete this course");
    }

    await this.prisma.course.delete({ where: { id } });

    return { message: "Course deleted" };
  }

  async publish(id: string, userId: string, role: string, status: string) {
    const course = await this.prisma.course.findUnique({ where: { id } });

    if (!course) {
      throw new NotFoundException("Course not found");
    }

    if (course.instructorId !== userId && role !== "ADMIN") {
      throw new ForbiddenException("Not authorized");
    }

    const validStatuses = ["DRAFT", "PUBLISHED", "ARCHIVED"];
    if (!validStatuses.includes(status)) {
      throw new ConflictException("Invalid status");
    }

    return this.prisma.course.update({
      where: { id },
      data: { status: status as any },
    });
  }
}
