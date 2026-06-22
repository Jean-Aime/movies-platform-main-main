import { internalQuery } from './_generated/server';

export const exportNonAuthData = internalQuery({
  handler: async (ctx) => {
    // Export only user content, not auth sessions
    const movies = await ctx.db.query('movies').collect();
    const episodes = await ctx.db.query('episodes').collect();
    const interpreters = await ctx.db.query('interpreters').collect();
    const comments = await ctx.db.query('comments').collect();
    const advertisements = await ctx.db.query('advertisements').collect();
    const watchlist = await ctx.db.query('watchlist').collect();
    const watchHistory = await ctx.db.query('watch_history').collect();
    
    return {
      movies: movies.length,
      episodes: episodes.length,
      interpreters: interpreters.length,
      comments: comments.length,
      advertisements: advertisements.length,
      watchlist: watchlist.length,
      watchHistory: watchHistory.length,
    };
  },
});
