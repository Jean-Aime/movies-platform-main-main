import { query, mutation } from './_generated/server';
import { v } from 'convex/values';

export const getByMovie = query({
  args: { movie_id: v.id('movies') },
  handler: async (ctx, args) => {
    const comments = await ctx.db
      .query('comments')
      .withIndex('by_movie', (q) => q.eq('movie_id', args.movie_id))
      .order('desc')
      .collect();
    return comments;
  },
});

export const create = mutation({
  args: {
    movie_id: v.id('movies'),
    content: v.string(),
    userId: v.optional(v.string()),
    guest_name: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (!args.content.trim()) return;
    // Must have either a logged-in user or a guest name
    if (!args.userId && !args.guest_name?.trim()) return;
    await ctx.db.insert('comments', {
      user_id: args.userId ? (args.userId as any) : undefined,
      guest_name: args.userId ? undefined : args.guest_name?.trim(),
      movie_id: args.movie_id,
      content: args.content.trim(),
    });
  },
});

export const update = mutation({
  args: {
    id: v.id('comments'),
    content: v.string(),
    userId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (!args.userId) return;
    const comment = await ctx.db.get(args.id);
    if (!comment || comment.user_id !== (args.userId as any)) return;
    await ctx.db.patch(args.id, {
      content: args.content.trim(),
      edited: true,
      updated_at: Date.now(),
    });
  },
});

export const remove = mutation({
  args: { id: v.id('comments'), userId: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (!args.userId) return;
    const comment = await ctx.db.get(args.id);
    if (!comment || comment.user_id !== (args.userId as any)) return;
    await ctx.db.delete(args.id);
  },
});
