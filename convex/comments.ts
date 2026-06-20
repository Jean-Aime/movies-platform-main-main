import { query, mutation } from './_generated/server';
import { v } from 'convex/values';
import { getAuthUserId } from '@convex-dev/auth/server';

export const getByMovie = query({
  args: { movie_id: v.id('movies') },
  handler: async (ctx, args) => {
    const comments = await ctx.db
      .query('comments')
      .withIndex('by_movie', (q) => q.eq('movie_id', args.movie_id))
      .order('desc')
      .collect();

    const commentsWithUsers = await Promise.all(
      comments.map(async (comment) => {
        const profile = await ctx.db
          .query('profiles')
          .withIndex('by_userId', (q) => q.eq('userId', comment.user_id))
          .first();
        
        return {
          ...comment,
          user_name: profile?.full_name || profile?.email?.split('@')[0] || 'Anonymous',
          user_avatar: profile?.avatar_url || null,
        };
      })
    );

    return commentsWithUsers;
  },
});

export const create = mutation({
  args: {
    movie_id: v.id('movies'),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Unauthorized');

    const content = args.content.trim();
    if (!content || content.length > 1000) {
      throw new Error('Comment must be between 1 and 1000 characters');
    }

    return await ctx.db.insert('comments', {
      user_id: userId,
      movie_id: args.movie_id,
      content,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id('comments'),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Unauthorized');

    const comment = await ctx.db.get(args.id);
    if (!comment) throw new Error('Comment not found');
    if (comment.user_id !== userId) throw new Error('Not authorized to edit this comment');

    const content = args.content.trim();
    if (!content || content.length > 1000) {
      throw new Error('Comment must be between 1 and 1000 characters');
    }

    await ctx.db.patch(args.id, {
      content,
      edited: true,
      updated_at: Date.now(),
    });
  },
});

export const remove = mutation({
  args: { id: v.id('comments') },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Unauthorized');

    const comment = await ctx.db.get(args.id);
    if (!comment) throw new Error('Comment not found');
    if (comment.user_id !== userId) throw new Error('Not authorized to delete this comment');

    await ctx.db.delete(args.id);
  },
});
