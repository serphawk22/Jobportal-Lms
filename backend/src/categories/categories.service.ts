import { Injectable, ConflictException, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateCategoryDto, UpdateCategoryDto } from "./dto/category.dto";

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.category.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { courses: true } } },
    });
  }

  async findById(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { courses: true } } },
    });

    if (!category) {
      throw new NotFoundException("Category not found");
    }

    return category;
  }

  async create(dto: CreateCategoryDto) {
    const slug = dto.name.toLowerCase().replace(/[^\w\s-]/g, "").replace(/[\s_]+/g, "-");

    const existing = await this.prisma.category.findUnique({ where: { slug } });

    if (existing) {
      throw new ConflictException("Category already exists");
    }

    return this.prisma.category.create({
      data: { name: dto.name, slug, icon: dto.icon },
    });
  }

  async update(id: string, dto: UpdateCategoryDto) {
    const category = await this.prisma.category.findUnique({ where: { id } });

    if (!category) {
      throw new NotFoundException("Category not found");
    }

    const data: any = {};
    if (dto.name) {
      data.name = dto.name;
      data.slug = dto.name.toLowerCase().replace(/[^\w\s-]/g, "").replace(/[\s_]+/g, "-");
    }
    if (dto.icon !== undefined) data.icon = dto.icon;

    return this.prisma.category.update({ where: { id }, data });
  }

  async remove(id: string) {
    const category = await this.prisma.category.findUnique({ where: { id } });

    if (!category) {
      throw new NotFoundException("Category not found");
    }

    await this.prisma.category.delete({ where: { id } });

    return { message: "Category deleted" };
  }
}
