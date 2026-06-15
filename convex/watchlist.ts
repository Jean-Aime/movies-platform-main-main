import { query, mutation } from './_generated/server';
import { v } from 'convex/values';
import { getAuthUserId } from '@convex-dev/auth/server';

export const getMyWatchlist = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    const items = await ctx.db
      .query('watchlist')
      .withIndex('by_user', (q) => q.eq('user_id', userId))
      .collect();
    const movies = await Promise.all(items.map((item) => ctx.db.get(item.movie_id)));
    return movies.filter(Boolean);
  },
});

export const getMyWatchlistIds = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    const items = await ctx.db
      .query('watchlist')
      .withIndex('by_user', (q) => q.eq('user_id', userId))
      .collect();
    return items.map((i) => i.movie_id);
  },
});

export const getWatchlistCount = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return 0;
    const items = await ctx.db
      .query('watchlist')
      .withIndex('by_user', (q) => q.eq('user_id', userId))
      .collect();
    return items.length;
  },
});

export const add = mutation({
  args: { movie_id: v.id('movies') },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Unauthorized');
    const existing = await ctx.db
      .query('watchlist')
      .withIndex('by_user_movie', (q) => q.eq('user_id', userId).eq('movie_id', args.movie_id))
      .unique();
    if (!existing) {
      await ctx.db.insert('watchlist', { user_id: userId, movie_id: args.movie_id });
    }
  },
});

export const remove = mutation({
  args: { movie_id: v.id('movies') },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Unauthorized');
    const item = await ctx.db
      .query('watchlist')
      .withIndex('by_user_movie', (q) => q.eq('user_id', userId).eq('movie_id', args.movie_id))
      .unique();
    if (item) await ctx.db.delete(item._id);
  },
});
