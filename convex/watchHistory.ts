import { query, mutation } from './_generated/server';
import { v } from 'convex/values';

export const getProgress = query({
  args: { movie_id: v.id('movies'), userId: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (!args.userId) return 0;
    const record = await ctx.db
      .query('watch_history')
      .withIndex('by_user_movie', (q) =>
        q.eq('user_id', args.userId as any).eq('movie_id', args.movie_id)
      )
      .first();
    return record?.progress_seconds ?? 0;
  },
});

export const getContinueWatching = query({
  args: { userId: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (!args.userId) return [];
    const history = await ctx.db
      .query('watch_history')
      .withIndex('by_user', (q) => q.eq('user_id', args.userId as any))
      .order('desc')
      .take(12);
    const incomplete = history.filter((h) => !h.completed && h.progress_seconds > 10);
    const movies = await Promise.all(incomplete.map((h) => ctx.db.get(h.movie_id)));
    return movies.filter(Boolean);
  },
});

export const getWatchCount = query({
  args: { userId: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (!args.userId) return 0;
    const items = await ctx.db
      .query('watch_history')
      .withIndex('by_user', (q) => q.eq('user_id', args.userId as any))
      .collect();
    return items.length;
  },
});

export const saveProgress = mutation({
  args: {
    movie_id: v.id('movies'),
    episode_id: v.optional(v.id('episodes')),
    progress_seconds: v.number(),
    completed: v.optional(v.boolean()),
    userId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (!args.userId) return;
    const existing = await ctx.db
      .query('watch_history')
      .withIndex('by_user_movie', (q) =>
        q.eq('user_id', args.userId as any).eq('movie_id', args.movie_id)
      )
      .first();
    const data = {
      user_id: args.userId as any,
      movie_id: args.movie_id,
      episode_id: args.episode_id,
      progress_seconds: args.progress_seconds,
      last_watched_at: Date.now(),
      completed: args.completed ?? false,
    };
    if (existing) {
      await ctx.db.patch(existing._id, data);
    } else {
      await ctx.db.insert('watch_history', data);
    }
  },
});
