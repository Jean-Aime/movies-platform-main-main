import { mutation, query } from './_generated/server';
import { v } from 'convex/values';
import { getAuthUserId } from '@convex-dev/auth/server';

/** Generate an upload URL for a file — client uploads directly to Convex Storage */
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Unauthorized');
    return await ctx.storage.generateUploadUrl();
  },
});

/** After upload, convert storageId to a real public URL */
export const getUploadUrl = mutation({
  args: { storageId: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error('Unauthorized');
    const url = await ctx.storage.getUrl(args.storageId);
    return url;
  },
});

/** Return the public URL for a stored file by its storageId */
export const getUrl = query({
  args: { storageId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.storage.getUrl(args.storageId);
  },
});
