import { query, mutation } from './_generated/server';
import { v } from 'convex/values';

export const getMyWatchlist = query({
  args: {},
  handler: async (ctx) => {
    // Auth disabled - return empty
    return [];
  },
});

export const getMyWatchlistIds = query({
  args: {},
  handler: async (ctx) => {
    // Auth disabled - return empty
    return [];
  },
});

export const getWatchlistCount = query({
  args: {},
  handler: async (ctx) => {
    // Auth disabled - return 0
    return 0;
  },
});

export const add = mutation({
  args: { movie_id: v.id('movies') },
  handler: async (ctx, args) => {
    // Auth disabled - do nothing
  },
});

export const remove = mutation({
  args: { movie_id: v.id('movies') },
  handler: async (ctx, args) => {
    // Auth disabled - do nothing
  },
});
