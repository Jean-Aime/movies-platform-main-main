import { query, mutation } from './_generated/server';
import { v } from 'convex/values';

// Helper: get user by session token stored in args (since auth is disabled we use userId directly)
// Since auth is disabled, we use a mock userId passed from client via localStorage

export const getMyWatchlist = query({
  args: { userId: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (!args.userId) return [];
    const items = await ctx.db
      .query('watchlist')
      .withIndex('by_user', (q) => q.eq('user_id', args.userId as any))
      .collect();
    const movies = await Promise.all(items.map((i) => ctx.db.get(i.movie_id)));
    return movies.filter(Boolean);
  },
});

export const getMyWatchlistIds = query({
  args: { userId: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (!args.userId) return [];
    const items = await ctx.db
      .query('watchlist')
      .withIndex('by_user', (q) => q.eq('user_id', args.userId as any))
      .collect();
    return items.map((i) => i.movie_id);
  },
});

export const getWatchlistCount = query({
  args: { userId: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (!args.userId) return 0;
    const items = await ctx.db
      .query('watchlist')
      .withIndex('by_user', (q) => q.eq('user_id', args.userId as any))
      .collect();
    return items.length;
  },
});

export const add = mutation({
  args: { movie_id: v.id('movies'), userId: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (!args.userId) return;
    const existing = await ctx.db
      .query('watchlist')
      .withIndex('by_user_movie', (q) =>
        q.eq('user_id', args.userId as any).eq('movie_id', args.movie_id)
      )
      .first();
    if (!existing) {
      await ctx.db.insert('watchlist', {
        user_id: args.userId as any,
        movie_id: args.movie_id,
      });
    }
  },
});

export const remove = mutation({
  args: { movie_id: v.id('movies'), userId: v.optional(v.string()) },
  handler: async (ctx, args) => {
    if (!args.userId) return;
    const existing = await ctx.db
      .query('watchlist')
      .withIndex('by_user_movie', (q) =>
        q.eq('user_id', args.userId as any).eq('movie_id', args.movie_id)
      )
      .first();
    if (existing) await ctx.db.delete(existing._id);
  },
});
