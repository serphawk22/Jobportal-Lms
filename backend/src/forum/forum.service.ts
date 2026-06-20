import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class ForumService {
  constructor(private readonly prisma: PrismaService) {}

  async createPost(data: {
    title: string;
    content: string;
    userId: string;
    courseId: string;
  }) {
    return this.prisma.forumPost.create({ data });
  }

  async getPosts(courseId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [posts, total] = await Promise.all([
      this.prisma.forumPost.findMany({
        where: { courseId },
        orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
        skip,
        take: limit,
        include: {
          user: { select: { id: true, name: true, avatar: true, role: true } },
          _count: { select: { replies: true, votes: true } },
        },
      }),
      this.prisma.forumPost.count({ where: { courseId } }),
    ]);
    return { posts, total, page, totalPages: Math.ceil(total / limit) };
  }

  async getPost(id: string) {
    // Increment view count
    await this.prisma.forumPost.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });

    return this.prisma.forumPost.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, avatar: true, role: true } },
        replies: {
          orderBy: [{ isSolution: "desc" }, { createdAt: "asc" }],
          include: {
            user: { select: { id: true, name: true, avatar: true, role: true } },
            children: {
              orderBy: { createdAt: "asc" },
              include: {
                user: { select: { id: true, name: true, avatar: true, role: true } },
              },
            },
            _count: { select: { votes: true } },
          },
        },
        _count: { select: { replies: true, votes: true } },
      },
    });
  }

  async createReply(data: {
    postId: string;
    userId: string;
    content: string;
    parentId?: string;
  }) {
    const reply = await this.prisma.forumReply.create({ data });

    // Update reply count on post
    await this.prisma.forumPost.update({
      where: { id: data.postId },
      data: { replyCount: { increment: 1 } },
    });

    // Auto-mark as instructor answer if user is instructor/admin
    const user = await this.prisma.user.findUnique({ where: { id: data.userId } });
    if (user?.role === "INSTRUCTOR" || user?.role === "ADMIN") {
      await this.prisma.forumReply.update({
        where: { id: reply.id },
        data: { isInstructorAnswer: true },
      });
    }

    return reply;
  }

  async vote(userId: string, postId?: string, replyId?: string, value = 1) {
    if (postId) {
      await this.prisma.forumVote.upsert({
        where: { userId_postId: { userId, postId } },
        update: { value },
        create: { userId, postId, value },
      });

      // Update vote count
      const aggregate = await this.prisma.forumVote.aggregate({
        where: { postId },
        _sum: { value: true },
      });
      await this.prisma.forumPost.update({
        where: { id: postId },
        data: { upvoteCount: aggregate._sum.value || 0 },
      });
    }

    if (replyId) {
      await this.prisma.forumVote.upsert({
        where: { userId_replyId: { userId, replyId } },
        update: { value },
        create: { userId, replyId, value },
      });

      const aggregate = await this.prisma.forumVote.aggregate({
        where: { replyId },
        _sum: { value: true },
      });
      await this.prisma.forumReply.update({
        where: { id: replyId },
        data: { upvoteCount: aggregate._sum.value || 0 },
      });
    }

    return { success: true };
  }

  async markSolution(postId: string, replyId: string, userId: string) {
    const post = await this.prisma.forumPost.findUnique({ where: { id: postId } });
    if (post?.userId !== userId) {
      throw new Error("Only the post author can mark a solution");
    }

    await this.prisma.forumReply.update({
      where: { id: replyId },
      data: { isSolution: true },
    });

    await this.prisma.forumPost.update({
      where: { id: postId },
      data: { isAnswered: true },
    });

    return { success: true };
  }

  async deletePost(id: string, userId: string) {
    const post = await this.prisma.forumPost.findFirst({
      where: { id, userId },
    });
    if (!post) throw new Error("Post not found or not authorized");
    return this.prisma.forumPost.delete({ where: { id } });
  }
}
