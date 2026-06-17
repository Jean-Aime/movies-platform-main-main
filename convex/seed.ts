import { mutation, action, internalMutation } from './_generated/server';
import { v } from 'convex/values';
import { internal } from './_generated/api';
import { Scrypt } from 'lucia';

// ─────────────────────────────────────────────────────────────────────────────
// WIPE all auth + profile data so we start fresh
// ─────────────────────────────────────────────────────────────────────────────
export const wipeAuth = internalMutation({
  args: {},
  handler: async (ctx) => {
    for (const r of await ctx.db.query('authRefreshTokens').collect()) await ctx.db.delete(r._id);
    for (const r of await ctx.db.query('authSessions').collect()) await ctx.db.delete(r._id);
    for (const r of await ctx.db.query('authVerificationCodes').collect()) await ctx.db.delete(r._id);
    for (const r of await ctx.db.query('authVerifiers').collect()) await ctx.db.delete(r._id);
    for (const r of await ctx.db.query('authRateLimits').collect()) await ctx.db.delete(r._id);
    for (const r of await ctx.db.query('authAccounts').collect()) await ctx.db.delete(r._id);
    for (const r of await ctx.db.query('profiles').collect()) await ctx.db.delete(r._id);
    for (const r of await ctx.db.query('users').collect()) await ctx.db.delete(r._id);
    return 'auth wiped';
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Create admin via the Password provider (correct way — hashes + indexes properly)
// ─────────────────────────────────────────────────────────────────────────────
export const createAdmin = action({
  args: {},
  handler: async (ctx) => {
    // First wipe any broken auth state
    await ctx.runMutation(internal.seed.wipeAuth, {});

    // Re-seed content
    await ctx.runMutation(internal.seed.seedContent, {});

    // Create admin account
    await ctx.runMutation(internal.seed.registerAdmin, {});

    return { success: true, message: 'Admin created: admin@streamvault.com / Admin@1234' };
  },
});

export const registerAdmin = internalMutation({
  args: {},
  handler: async (ctx) => {
    const ADMIN_EMAIL = 'admin@streamvault.com';
    const ADMIN_PASSWORD = 'Admin@1234';

    const secret = await new Scrypt().hash(ADMIN_PASSWORD);

    const userId = await ctx.db.insert('users', { email: ADMIN_EMAIL });

    await ctx.db.insert('authAccounts', {
      userId,
      provider: 'password',
      providerAccountId: ADMIN_EMAIL,
      secret,
    });

    await ctx.db.insert('profiles', {
      userId,
      email: ADMIN_EMAIL,
      full_name: 'Stream Admin',
      role: 'admin',
      preferred_language: 'en',
    });

    return userId;
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Seed movies, series, episodes, ads
// ─────────────────────────────────────────────────────────────────────────────
export const seedContent = internalMutation({
  args: {},
  handler: async (ctx) => {
    // Wipe existing content
    for (const e of await ctx.db.query('episodes').collect()) await ctx.db.delete(e._id);
    for (const m of await ctx.db.query('movies').collect()) await ctx.db.delete(m._id);
    for (const a of await ctx.db.query('advertisements').collect()) await ctx.db.delete(a._id);

    const movieRecords = [
      { title: 'Inception', title_fr: 'Inception', title_rw: 'Inception', title_sw: 'Inception', description: 'A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.', description_fr: "Un voleur spécialisé dans l'extraction de secrets via les rêves reçoit la mission inverse de planter une idée dans l'esprit d'un PDG.", type: 'movie' as const, poster_url: 'https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg', backdrop_url: 'https://image.tmdb.org/t/p/original/s3TBrRGB1iav7gFOCNx3H31MoES.jpg', trailer_url: 'https://www.youtube.com/watch?v=YoHD9XEInc0', release_year: 2010, duration_minutes: 148, language: 'en', genre: ['Action', 'Sci-Fi', 'Thriller'], rating: 8.8, views_count: 15420, is_published: true, is_featured: true, is_trending: true },
      { title: 'The Dark Knight', title_fr: 'Le Chevalier Noir', title_rw: "Intwari y'Ijoro", title_sw: 'Shujaa wa Giza', description: 'When the Joker wreaks havoc on Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.', type: 'movie' as const, poster_url: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg', backdrop_url: 'https://image.tmdb.org/t/p/original/hqkIcbrOHL86UncnHIsHVcVmzue.jpg', trailer_url: 'https://www.youtube.com/watch?v=EXeTwQWrcwY', release_year: 2008, duration_minutes: 152, language: 'en', genre: ['Action', 'Crime', 'Drama'], rating: 9.0, views_count: 22300, is_published: true, is_featured: false, is_trending: true },
      { title: 'Interstellar', title_fr: 'Interstellaire', description: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.", type: 'movie' as const, poster_url: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg', backdrop_url: 'https://image.tmdb.org/t/p/original/rAiYTfKGqDCRIIqo664sY9XZIvQ.jpg', trailer_url: 'https://www.youtube.com/watch?v=zSWdZVtXT7E', release_year: 2014, duration_minutes: 169, language: 'en', genre: ['Adventure', 'Drama', 'Sci-Fi'], rating: 8.6, views_count: 18900, is_published: true, is_featured: false, is_trending: true },
      { title: 'The Matrix', description: 'A computer hacker learns from mysterious rebels about the true nature of his reality.', type: 'movie' as const, poster_url: 'https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg', backdrop_url: 'https://image.tmdb.org/t/p/original/fNG7i7RqMErkcqhohV2a6cV1Ehy.jpg', trailer_url: 'https://www.youtube.com/watch?v=vKQi3bBA1y8', release_year: 1999, duration_minutes: 136, language: 'en', genre: ['Action', 'Sci-Fi'], rating: 8.7, views_count: 14500, is_published: true, is_featured: false, is_trending: false },
      { title: 'Parasite', description: 'Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.', type: 'movie' as const, poster_url: 'https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg', backdrop_url: 'https://image.tmdb.org/t/p/original/ApiBzeaa95TNYLSKkEWbW4KCfVE.jpg', trailer_url: 'https://www.youtube.com/watch?v=5xH0HfJHsaY', release_year: 2019, duration_minutes: 132, language: 'en', genre: ['Comedy', 'Drama', 'Thriller'], rating: 8.5, views_count: 11200, is_published: true, is_featured: false, is_trending: true },
      { title: 'Avengers: Endgame', title_fr: 'Avengers : Fin de Partie', description: "After the devastating events of Infinity War, the Avengers assemble once more to undo Thanos' actions.", type: 'movie' as const, poster_url: 'https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg', backdrop_url: 'https://image.tmdb.org/t/p/original/7RyHsO4yDXtBv1zUU3mTpHeQ0d5.jpg', trailer_url: 'https://www.youtube.com/watch?v=TcMBFSGVi1c', release_year: 2019, duration_minutes: 181, language: 'en', genre: ['Action', 'Adventure', 'Fantasy'], rating: 8.4, views_count: 31000, is_published: true, is_featured: false, is_trending: true },
      { title: 'Joker', description: 'In Gotham City, mentally troubled comedian Arthur Fleck is disregarded by society and embarks on a downward spiral of crime.', type: 'movie' as const, poster_url: 'https://image.tmdb.org/t/p/w500/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg', backdrop_url: 'https://image.tmdb.org/t/p/original/n6bUvigpRFqSwmPp1ZIr5QbNgp8.jpg', trailer_url: 'https://www.youtube.com/watch?v=zAGVQLHvwOY', release_year: 2019, duration_minutes: 122, language: 'en', genre: ['Crime', 'Drama', 'Thriller'], rating: 8.4, views_count: 17600, is_published: true, is_featured: false, is_trending: false },
      { title: 'Spider-Man: No Way Home', description: "With Spider-Man's identity revealed, Peter asks Doctor Strange for help. When a spell goes wrong, dangerous foes appear.", type: 'movie' as const, poster_url: 'https://image.tmdb.org/t/p/w500/1g0dhYtq4irTY1GPXvft6k4YLjm.jpg', backdrop_url: 'https://image.tmdb.org/t/p/original/iQFcwSGbZXMkeyKrxbPnwnRo5fl.jpg', trailer_url: 'https://www.youtube.com/watch?v=JfVOs4VSpmA', release_year: 2021, duration_minutes: 148, language: 'en', genre: ['Action', 'Adventure', 'Fantasy'], rating: 8.3, views_count: 24100, is_published: true, is_featured: false, is_trending: true },
      { title: 'The Godfather', title_fr: 'Le Parrain', description: 'The aging patriarch of an organized crime dynasty transfers control of his empire to his reluctant youngest son.', type: 'movie' as const, poster_url: 'https://image.tmdb.org/t/p/w500/3bhkrj58Vtu7enYsLeBHOsiCnAt.jpg', backdrop_url: 'https://image.tmdb.org/t/p/original/tmU7GeKVybMWFButWEGl2M4GeiP.jpg', trailer_url: 'https://www.youtube.com/watch?v=sY1S34973zA', release_year: 1972, duration_minutes: 175, language: 'en', genre: ['Crime', 'Drama'], rating: 9.2, views_count: 8700, is_published: true, is_featured: false, is_trending: false },
      { title: 'Dune: Part One', title_fr: 'Dune : Première Partie', description: "A noble family becomes embroiled in a war for control over the galaxy's most valuable asset.", type: 'movie' as const, poster_url: 'https://image.tmdb.org/t/p/w500/d5NXSklpcvweUvqUKqgHFs5ljB.jpg', backdrop_url: 'https://image.tmdb.org/t/p/original/iopYFB1b6Bh7FWZh3onQhph1CZV.jpg', trailer_url: 'https://www.youtube.com/watch?v=8g18jFHCLXk', release_year: 2021, duration_minutes: 155, language: 'en', genre: ['Action', 'Adventure', 'Sci-Fi'], rating: 8.1, views_count: 9800, is_published: true, is_featured: false, is_trending: false },
    ];

    const seriesRecords = [
      { title: 'Breaking Bad', description: "A high school chemistry teacher turns to manufacturing methamphetamine after a terminal cancer diagnosis.", type: 'series' as const, poster_url: 'https://image.tmdb.org/t/p/w500/ggFHVNu6YYI5L9pCfOacjizRGt.jpg', backdrop_url: 'https://image.tmdb.org/t/p/original/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg', trailer_url: 'https://www.youtube.com/watch?v=HhesaQXLuRY', release_year: 2008, language: 'en', genre: ['Crime', 'Drama', 'Thriller'], rating: 9.5, views_count: 28900, is_published: true, is_featured: false, is_trending: true },
      { title: 'Game of Thrones', title_fr: 'Le Trône de Fer', title_rw: "Intebe y'Ubwami", title_sw: 'Mchezo wa Viti vya Enzi', description: 'Nine noble families fight for control over Westeros while an ancient enemy returns.', type: 'series' as const, poster_url: 'https://image.tmdb.org/t/p/w500/1XS1oqL89opfnbLl8WnZY1O1uJx.jpg', backdrop_url: 'https://image.tmdb.org/t/p/original/suopoADq0k8YZr4dQXcU6pToj6s.jpg', trailer_url: 'https://www.youtube.com/watch?v=KPLWWIOCOOQ', release_year: 2011, language: 'en', genre: ['Action', 'Adventure', 'Drama', 'Fantasy'], rating: 9.2, views_count: 35700, is_published: true, is_featured: true, is_trending: true },
      { title: 'Stranger Things', title_sw: 'Mambo ya Ajabu', description: 'When a young boy disappears, his mother and friends must confront terrifying supernatural forces.', type: 'series' as const, poster_url: 'https://image.tmdb.org/t/p/w500/49WJfeN0moxb9IPfGn8AIqMGskD.jpg', backdrop_url: 'https://image.tmdb.org/t/p/original/56v2KjBlU4XaOv9rVYEQypROD7P.jpg', trailer_url: 'https://www.youtube.com/watch?v=b9EkMc79ZSU', release_year: 2016, language: 'en', genre: ['Drama', 'Fantasy', 'Horror'], rating: 8.7, views_count: 26400, is_published: true, is_featured: false, is_trending: true },
      { title: 'Money Heist', title_fr: 'La Casa de Papel', title_rw: "Ubutero bw'Amafaranga", title_sw: 'Wizi wa Benki', description: 'An unusual group of robbers attempt the most perfect robbery in Spanish history.', type: 'series' as const, poster_url: 'https://image.tmdb.org/t/p/w500/reEMJA1uzscCbkpeRJeTT2bjqUp.jpg', backdrop_url: 'https://image.tmdb.org/t/p/original/gFk9pHzqGFtLJEMnKi5hFQKFWrx.jpg', trailer_url: 'https://www.youtube.com/watch?v=_4t7hQT3YcA', release_year: 2017, language: 'en', genre: ['Action', 'Crime', 'Drama'], rating: 8.3, views_count: 21800, is_published: true, is_featured: false, is_trending: true },
      { title: 'The Crown', description: "Follows the political rivalries and romance of Queen Elizabeth II's reign.", type: 'series' as const, poster_url: 'https://image.tmdb.org/t/p/w500/1M876KPjulVwppEpldhdc8V4o68.jpg', backdrop_url: 'https://image.tmdb.org/t/p/original/wSoYn6E8RqBpnAoRNmaZlv3tnBs.jpg', trailer_url: 'https://www.youtube.com/watch?v=JWtnJjn6ng0', release_year: 2016, language: 'en', genre: ['Drama'], rating: 8.6, views_count: 12300, is_published: true, is_featured: false, is_trending: false },
    ];

    for (const m of movieRecords) await ctx.db.insert('movies', m);

    const seriesIds: Record<string, any> = {};
    for (const s of seriesRecords) {
      seriesIds[s.title] = await ctx.db.insert('movies', s);
    }

    // Breaking Bad S1
    for (const ep of [
      { n: 1, title: 'Pilot', desc: 'Walter White is diagnosed with terminal lung cancer and turns to making meth.', min: 58 },
      { n: 2, title: "Cat's in the Bag", desc: 'Walter and Jesse try to dispose of two bodies.', min: 48 },
      { n: 3, title: "And the Bag's in the River", desc: 'Walter must decide what to do with the captive Krazy-8.', min: 48 },
      { n: 4, title: 'Cancer Man', desc: 'Walter finally tells his family about his cancer.', min: 48 },
      { n: 5, title: 'Gray Matter', desc: 'Walter turns down help from wealthy friends.', min: 48 },
    ]) {
      await ctx.db.insert('episodes', { movie_id: seriesIds['Breaking Bad'], season_number: 1, episode_number: ep.n, title: ep.title, description: ep.desc, duration_minutes: ep.min, thumbnail_url: 'https://image.tmdb.org/t/p/w500/ggFHVNu6YYI5L9pCfOacjizRGt.jpg' });
    }

    // Game of Thrones S1
    for (const ep of [
      { n: 1, title: 'Winter Is Coming', desc: "Lord Stark is troubled by reports from the Night's Watch.", min: 62 },
      { n: 2, title: 'The Kingsroad', desc: "Ned heads to King's Landing. Jon travels north.", min: 56 },
      { n: 3, title: 'Lord Snow', desc: "Jon begins training at Castle Black.", min: 58 },
      { n: 4, title: 'Cripples, Bastards, and Broken Things', desc: "Ned investigates Jon Arryn's murder.", min: 56 },
    ]) {
      await ctx.db.insert('episodes', { movie_id: seriesIds['Game of Thrones'], season_number: 1, episode_number: ep.n, title: ep.title, description: ep.desc, duration_minutes: ep.min, thumbnail_url: 'https://image.tmdb.org/t/p/w500/1XS1oqL89opfnbLl8WnZY1O1uJx.jpg' });
    }

    // Stranger Things S1
    for (const ep of [
      { n: 1, title: 'Chapter One: The Vanishing of Will Byers', desc: 'Young Will vanishes. A girl escapes a government lab.', min: 47 },
      { n: 2, title: 'Chapter Two: The Weirdo on Maple Street', desc: 'Eleven shows the boys something profound.', min: 55 },
      { n: 3, title: 'Chapter Three: Holly, Jolly', desc: 'Joyce tries to reach Will through the walls.', min: 51 },
    ]) {
      await ctx.db.insert('episodes', { movie_id: seriesIds['Stranger Things'], season_number: 1, episode_number: ep.n, title: ep.title, description: ep.desc, duration_minutes: ep.min, thumbnail_url: 'https://image.tmdb.org/t/p/w500/49WJfeN0moxb9IPfGn8AIqMGskD.jpg' });
    }

    // Ads
    await ctx.db.insert('advertisements', { title: 'StreamVault Premium', type: 'banner', image_url: 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=1200&h=200&fit=crop', click_url: 'https://example.com/premium', duration_seconds: 0, is_active: true, skip_after_seconds: 0, clicks_count: 0, position: 'top' });
    await ctx.db.insert('advertisements', { title: 'StreamVault Plus — 30 Days Free', type: 'preroll', media_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', click_url: 'https://example.com/plus', image_url: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&h=450&fit=crop', duration_seconds: 15, is_active: true, skip_after_seconds: 5, clicks_count: 0, position: 'pre-video' });

    return { movies: movieRecords.length, series: seriesRecords.length };
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Public entry point — run everything
// ─────────────────────────────────────────────────────────────────────────────
export const run = mutation({
  args: {},
  handler: async (ctx) => {
    // Wipe auth + content
    for (const e of await ctx.db.query('episodes').collect()) await ctx.db.delete(e._id);
    for (const m of await ctx.db.query('movies').collect()) await ctx.db.delete(m._id);
    for (const a of await ctx.db.query('advertisements').collect()) await ctx.db.delete(a._id);
    return { note: 'Content wiped. Run seed:createAdmin next.' };
  },
});

export const promoteAdmin = mutation({
  args: { email: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const targetEmail = args.email ?? 'admin@streamvault.com';
    const profiles = await ctx.db.query('profiles').collect();
    const profile = profiles.find((p) => p.email === targetEmail);
    if (!profile) return { success: false, message: `No profile found for ${targetEmail}` };
    await ctx.db.patch(profile._id, { role: 'admin' });
    return { success: true, message: `${targetEmail} promoted to admin.` };
  },
});

/**
 * One-time migration: strip 'convex:' prefix from bunny_video_id fields.
 * Run: npx convex run seed:fixConvexPrefix
 */
export const fixConvexPrefix = mutation({
  args: {},
  handler: async (ctx) => {
    const movies = await ctx.db.query('movies').collect();
    let fixed = 0;
    for (const m of movies) {
      if (m.bunny_video_id?.startsWith('convex:')) {
        await ctx.db.patch(m._id, {
          bunny_video_id: m.bunny_video_id.slice(7),
          bunny_library_id: 'convex',
        });
        fixed++;
      }
    }
    const episodes = await ctx.db.query('episodes').collect();
    for (const ep of episodes) {
      if (ep.bunny_video_id?.startsWith('convex:')) {
        await ctx.db.patch(ep._id, {
          bunny_video_id: ep.bunny_video_id.slice(7),
          bunny_library_id: 'convex',
        });
        fixed++;
      }
    }
    return { fixed };
  },
});
