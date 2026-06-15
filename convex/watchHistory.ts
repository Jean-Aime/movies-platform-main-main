import { query, mutation } from './_generated/server';
import { v } from 'convex/values';
import { getAuthUserId } from '@convex-dev/auth/server';

export const getProgress = query({
  args: { movie_id: v.id('movies') },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return 0;
    const record = await ctx.db
      .query('watch_history')
      .withIndex('by_user_movie', (q) => q.eq('user_id', userId).eq('movie_id', args.movie_id))
      .first();
    return record?.progress_seconds ?? 0;
  },
});

export const getContinueWatching = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    const history = await ctx.db
      .query('watch_history')
      .withIndex('by_user', (q) => q.eq('user_id', userId))
      .collect();
    const notCompleted = history
      .filter((h) => !h.completed)
      .sort((a, b) => b.last_watched_at - a.last_watched_at)
      .slice(0, 8);
    const movies = await Promise.all(notCompleted.map((h) => ctx.db.get(h.movie_id)));
    return movies.filter(Boolean);
  },
});

export const getWatchCount = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return 0;
    const history = await ctx.db
      .query('watch_history')
      .withIndex('by_user', (q) => q.eq('user_id', userId))
      .collect();
    return history.length;
  },
});

export const saveProgress = mutation({
  args: {
    movie_id: v.id('movies'),
    episode_id: v.optional(v.id('episodes')),
    progress_seconds: v.number(),
    completed: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return;
    const existing = await ctx.db
      .query('watch_history')
      .withIndex('by_user_movie', (q) => q.eq('user_id', userId).eq('movie_id', args.movie_id))
      .first();
    if (existing) {
      await ctx.db.patch(existing._id, {
        progress_seconds: args.progress_seconds,
        last_watched_at: Date.now(),
        completed: args.completed ?? existing.completed,
        episode_id: args.episode_id,
      });
    } else {
      await ctx.db.insert('watch_history', {
        user_id: userId,
        movie_id: args.movie_id,
        episode_id: args.episode_id,
        progress_seconds: args.progress_seconds,
        last_watched_at: Date.now(),
        completed: args.completed ?? false,
      });
    }
  },
});
