import type { Prisma } from "@prisma/client";
import type { inferAsyncReturnType } from "@trpc/server";
import { z } from "zod";

import {
  createTRPCRouter,
  publicProcedure,
  protectedProcedure,
} from "~/server/api/trpc";
import type { createTRPCContext } from "~/server/api/trpc";

export const postRouter = createTRPCRouter({
  infiniteProfileFeed: publicProcedure
    .input(
      z.object({
        userId: z.string(),
        type: z.string().optional(),
        limit: z.number().optional(),
        cursor: z.string().optional(),
      })
    )
    .query(async ({ input: { limit = 10, userId, cursor, type }, ctx }) => {
      return await getInfinitePosts({
        limit,
        ctx,
        cursor,
        whereClause: {
          authorId: userId,
          ...(type && type !== "all" && { type }),
        },
      });
    }),
  infiniteFeed: publicProcedure
    .input(
      z.object({
        onlyFollowing: z.boolean().optional(),
        type: z.string().optional(),
        limit: z.number().optional(),
        cursor: z.string().optional(),
      })
    )
    .query(
      async ({
        input: { limit = 10, onlyFollowing = false, cursor, type },
        ctx,
      }) => {
        const currentUserId = ctx.session?.user.id;
        return await getInfinitePosts({
          limit,
          ctx,
          cursor,
          whereClause: {
            ...(currentUserId == null || !onlyFollowing
              ? {}
              : {
                  author: {
                    followers: { some: { id: currentUserId } },
                  },
                }),
            ...(type && type !== "all" && { type }),
          },
        });
      }
    ),
  create: protectedProcedure
    .input(
      z.object({
        content: z.string().min(1).max(1000),
        type: z
          .enum([
            "general",
            "testimony",
            "prayer_request",
            "devotional",
            "verse_share",
          ])
          .default("general"),
        verseReference: z.string().optional(),
        imageUrl: z.string().optional(),
      })
    )
    .mutation(
      async ({ input: { content, type, verseReference, imageUrl }, ctx }) => {
        const post = await ctx.prisma.post.create({
          data: {
            content,
            type,
            verseReference,
            imageUrl,
            authorId: ctx.session.user.id,
          },
        });

        void ctx.revalidateSSG?.(`/profiles/${ctx.session.user.id}`);

        return post;
      }
    ),
  togglePrayer: protectedProcedure
    .input(z.object({ postId: z.string() }))
    .mutation(async ({ input: { postId }, ctx }) => {
      const data = { postId, userId: ctx.session.user.id };

      const existingPrayer = await ctx.prisma.prayer.findUnique({
        where: { postId_userId: data },
      });

      if (existingPrayer == null) {
        await ctx.prisma.prayer.create({ data });
        return { addedPrayer: true };
      } else {
        await ctx.prisma.prayer.delete({ where: { postId_userId: data } });
        return { addedPrayer: false };
      }
    }),
  toggleSave: protectedProcedure
    .input(z.object({ postId: z.string() }))
    .mutation(async ({ input: { postId }, ctx }) => {
      const data = { postId, userId: ctx.session.user.id };

      const existingSave = await ctx.prisma.savedPost.findUnique({
        where: { postId_userId: data },
      });

      if (existingSave == null) {
        await ctx.prisma.savedPost.create({ data });
        return { addedSave: true };
      } else {
        await ctx.prisma.savedPost.delete({ where: { postId_userId: data } });
        return { addedSave: false };
      }
    }),
  getComments: publicProcedure
    .input(
      z.object({
        postId: z.string(),
        limit: z.number().optional(),
        cursor: z.string().optional(),
      })
    )
    .query(async ({ input: { postId, limit = 20, cursor }, ctx }) => {
      const comments = await ctx.prisma.comment.findMany({
        take: limit + 1,
        cursor: cursor ? { id: cursor } : undefined,
        where: { postId },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          content: true,
          createdAt: true,
          author: {
            select: { id: true, name: true, image: true },
          },
        },
      });

      let nextCursor: typeof cursor | undefined;
      if (comments.length > limit) {
        const nextItem = comments.pop();
        if (nextItem != null) {
          nextCursor = nextItem.id;
        }
      }

      return { comments, nextCursor };
    }),
  addComment: protectedProcedure
    .input(
      z.object({
        postId: z.string(),
        content: z.string().min(1).max(500),
      })
    )
    .mutation(async ({ input: { postId, content }, ctx }) => {
      const comment = await ctx.prisma.comment.create({
        data: {
          content,
          postId,
          authorId: ctx.session.user.id,
        },
        select: {
          id: true,
          content: true,
          createdAt: true,
          author: {
            select: { id: true, name: true, image: true },
          },
        },
      });

      return comment;
    }),
});

async function getInfinitePosts({
  whereClause,
  ctx,
  limit,
  cursor,
}: {
  whereClause?: Prisma.PostWhereInput;
  limit: number;
  cursor: string | undefined;
  ctx: inferAsyncReturnType<typeof createTRPCContext>;
}) {
  const currentUserId = ctx.session?.user.id;

  const data = await ctx.prisma.post.findMany({
    take: limit + 1,
    cursor: cursor ? { id: cursor } : undefined,
    orderBy: { createdAt: "desc" },
    where: whereClause,
    include: {
      author: {
        select: { name: true, id: true, image: true },
      },
      _count: {
        select: { prayers: true, comments: true },
      },
      prayers: currentUserId
        ? { where: { userId: currentUserId }, select: { id: true } }
        : false,
    },
  });

  let nextCursor: typeof cursor | undefined;
  if (data.length > limit) {
    const nextItem = data.pop();
    if (nextItem != null) {
      nextCursor = nextItem.id;
    }
  }

  return {
    posts: data.map((post) => {
      const prayers = post.prayers as { id: string }[] | false;
      return {
        id: post.id,
        content: post.content,
        type: post.type,
        verseReference: post.verseReference,
        imageUrl: post.imageUrl,
        createdAt: post.createdAt,
        prayerCount: post._count.prayers,
        commentCount: post._count.comments,
        author: post.author,
        prayedByMe: Array.isArray(prayers) && prayers.length > 0,
      };
    }),
    nextCursor,
  };
}
