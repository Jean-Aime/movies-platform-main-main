import { internalMutation } from './_generated/server';

export const clearAuthSessions = internalMutation({
  handler: async (ctx) => {
    // Clear all auth sessions
    const sessions = await ctx.db.query('authSessions').collect();
    for (const session of sessions) {
      await ctx.db.delete(session._id);
    }

    // Clear all refresh tokens
    const tokens = await ctx.db.query('authRefreshTokens').collect();
    for (const token of tokens) {
      await ctx.db.delete(token._id);
    }

    return {
      deletedSessions: sessions.length,
      deletedTokens: tokens.length,
    };
  },
});
