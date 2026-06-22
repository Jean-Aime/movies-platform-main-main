import { query, mutation } from './_generated/server';
import { v } from 'convex/values';

export const getMyProfile = query({
  args: {},
  handler: async (ctx) => {
    // Auth disabled - return null
    return null;
  },
});

export const updateProfile = mutation({
  args: {
    full_name: v.optional(v.string()),
    preferred_language: v.optional(v.string()),
    avatar_url: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Auth disabled - do nothing
  },
});
