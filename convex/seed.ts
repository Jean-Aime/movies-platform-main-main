import { mutation, action } from './_generated/server';
import { v } from 'convex/values';
import { api } from './_generated/api';
import { createAccount } from '@convex-dev/auth/server';
import { Scrypt } from 'lucia';

/**
 * Create the default admin account.
 * Uses the same Scrypt hashing as the Password provider.
 * Run: npx convex run seed:createAdmin
 */
export const createAdmin = mutation({
  args: {},
  handler: async (ctx) => {
    const ADMIN_EMAIL = 'admin@streamvault.com';
    const ADMIN_PASSWORD = 'Admin@1234';

    // ── Clean up any duplicate authAccounts for admin ────────────────────
    const allAccounts = await ctx.db
      .query('authAccounts')
      .withIndex('providerAndAccountId', (q) =>
        q.eq('provider', 'password').eq('providerAccountId', ADMIN_EMAIL)
      )
      .collect();

    // Delete all duplicates, keep none — we'll recreate cleanly
    for (const acc of allAccounts) {
      await ctx.db.delete(acc._id);
    }

    // ── Clean up any existing users with this email ───────────────────────
    const allUsers = await ctx.db.query('users').collect();
    const existingUsers = allUsers.filter((u: any) => u.email === ADMIN_EMAIL);
    for (const u of existingUsers) {
      // Also delete their profiles
      const profile = await ctx.db
        .query('profiles')
        .withIndex('by_userId', (q) => q.eq('userId', u._id))
        .unique();
      if (profile) await ctx.db.delete(profile._id);
      await ctx.db.delete(u._id);
    }

    // ── Create fresh admin user ───────────────────────────────────────────
    const hashedPassword = await new Scrypt().hash(ADMIN_PASSWORD);

    const userId = await ctx.db.insert('users', {
      email: ADMIN_EMAIL,
    });

    await ctx.db.insert('authAccounts', {
      userId,
      provider: 'password',
      providerAccountId: ADMIN_EMAIL,
      secret: hashedPassword,
    });

    await ctx.db.insert('profiles', {
      userId,
      email: ADMIN_EMAIL,
      full_name: 'Stream Admin',
      role: 'admin',
      preferred_language: 'en',
    });

    return {
      success: true,
      message: `Admin created: ${ADMIN_EMAIL} / Admin@1234`,
    };
  },
});

/**
 * Seed the database with movies, series, episodes, and ads.
 *
 * Deploy schema first:  npx convex dev   (keep running in a separate terminal)
 * Then run this once:   npx convex run seed:run
 */
export const run = mutation({
  args: {},
  handler: async (ctx) => {
    // ── Wipe existing data ───────────────────────────────────────────────
    const episodes = await ctx.db.query('episodes').collect();
    for (const e of episodes) await ctx.db.delete(e._id);

    const movies = await ctx.db.query('movies').collect();
    for (const m of movies) await ctx.db.delete(m._id);

    const ads = await ctx.db.query('advertisements').collect();
    for (const a of ads) await ctx.db.delete(a._id);

    // ── Movies ───────────────────────────────────────────────────────────
    const movieRecords = [
      {
        title: 'Inception',
        title_fr: 'Inception',
        title_rw: 'Inception',
        title_sw: 'Inception',
        description: 'A thief who steals corporate secrets through dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.',
        description_fr: "Un voleur spécialisé dans l'extraction de secrets via les rêves reçoit la mission inverse de planter une idée dans l'esprit d'un PDG.",
        type: 'movie' as const,
        poster_url: 'https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/s3TBrRGB1iav7gFOCNx3H31MoES.jpg',
        trailer_url: 'https://www.youtube.com/watch?v=YoHD9XEInc0',
        release_year: 2010,
        duration_minutes: 148,
        language: 'en',
        genre: ['Action', 'Sci-Fi', 'Thriller'],
        rating: 8.8,
        views_count: 15420,
        is_published: true,
        is_featured: true,
        is_trending: true,
      },
      {
        title: 'The Dark Knight',
        title_fr: 'Le Chevalier Noir',
        title_rw: "Intwari y'Ijoro",
        title_sw: 'Shujaa wa Giza',
        description: 'When the Joker wreaks havoc on Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
        description_fr: 'Quand le Joker sème le chaos à Gotham, Batman doit affronter ses plus grands défis psychologiques et physiques.',
        type: 'movie' as const,
        poster_url: 'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/hqkIcbrOHL86UncnHIsHVcVmzue.jpg',
        trailer_url: 'https://www.youtube.com/watch?v=EXeTwQWrcwY',
        release_year: 2008,
        duration_minutes: 152,
        language: 'en',
        genre: ['Action', 'Crime', 'Drama'],
        rating: 9.0,
        views_count: 22300,
        is_published: true,
        is_featured: false,
        is_trending: true,
      },
      {
        title: 'Interstellar',
        title_fr: 'Interstellaire',
        title_rw: 'Interstellar',
        title_sw: 'Interstellar',
        description: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
        description_fr: "Une équipe d'explorateurs voyage à travers un trou de ver pour assurer la survie de l'humanité.",
        type: 'movie' as const,
        poster_url: 'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/rAiYTfKGqDCRIIqo664sY9XZIvQ.jpg',
        trailer_url: 'https://www.youtube.com/watch?v=zSWdZVtXT7E',
        release_year: 2014,
        duration_minutes: 169,
        language: 'en',
        genre: ['Adventure', 'Drama', 'Sci-Fi'],
        rating: 8.6,
        views_count: 18900,
        is_published: true,
        is_featured: false,
        is_trending: true,
      },
      {
        title: 'The Matrix',
        title_fr: 'Matrix',
        title_rw: 'Matrix',
        title_sw: 'Matrix',
        description: 'A computer hacker learns from mysterious rebels about the true nature of his reality and his role in the war against its controllers.',
        type: 'movie' as const,
        poster_url: 'https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/fNG7i7RqMErkcqhohV2a6cV1Ehy.jpg',
        trailer_url: 'https://www.youtube.com/watch?v=vKQi3bBA1y8',
        release_year: 1999,
        duration_minutes: 136,
        language: 'en',
        genre: ['Action', 'Sci-Fi'],
        rating: 8.7,
        views_count: 14500,
        is_published: true,
        is_featured: false,
        is_trending: false,
      },
      {
        title: 'Parasite',
        title_fr: 'Parasite',
        title_rw: 'Parasite',
        title_sw: 'Parasite',
        description: 'Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.',
        description_fr: 'La cupidité et la discrimination de classe menacent la relation symbiotique entre la riche famille Park et le clan Kim.',
        type: 'movie' as const,
        poster_url: 'https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/ApiBzeaa95TNYLSKkEWbW4KCfVE.jpg',
        trailer_url: 'https://www.youtube.com/watch?v=5xH0HfJHsaY',
        release_year: 2019,
        duration_minutes: 132,
        language: 'en',
        genre: ['Comedy', 'Drama', 'Thriller'],
        rating: 8.5,
        views_count: 11200,
        is_published: true,
        is_featured: false,
        is_trending: true,
      },
      {
        title: 'Dune: Part One',
        title_fr: 'Dune : Première Partie',
        title_rw: 'Dune',
        title_sw: 'Dune',
        description: "A noble family becomes embroiled in a war for control over the galaxy's most valuable asset while its heir attempts to fulfill his destiny.",
        type: 'movie' as const,
        poster_url: 'https://image.tmdb.org/t/p/w500/d5NXSklpcvweUvqUKqgHFs5ljB.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/iopYFB1b6Bh7FWZh3onQhph1CZV.jpg',
        trailer_url: 'https://www.youtube.com/watch?v=8g18jFHCLXk',
        release_year: 2021,
        duration_minutes: 155,
        language: 'en',
        genre: ['Action', 'Adventure', 'Sci-Fi'],
        rating: 8.1,
        views_count: 9800,
        is_published: true,
        is_featured: false,
        is_trending: false,
      },
      {
        title: 'Avengers: Endgame',
        title_fr: 'Avengers : Fin de Partie',
        title_rw: 'Avengers: Endgame',
        title_sw: 'Avengers: Endgame',
        description: "After the devastating events of Infinity War, the Avengers assemble once more to undo Thanos' actions and restore the universe.",
        type: 'movie' as const,
        poster_url: 'https://image.tmdb.org/t/p/w500/or06FN3Dka5tukK1e9sl16pB3iy.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/7RyHsO4yDXtBv1zUU3mTpHeQ0d5.jpg',
        trailer_url: 'https://www.youtube.com/watch?v=TcMBFSGVi1c',
        release_year: 2019,
        duration_minutes: 181,
        language: 'en',
        genre: ['Action', 'Adventure', 'Fantasy'],
        rating: 8.4,
        views_count: 31000,
        is_published: true,
        is_featured: false,
        is_trending: true,
      },
      {
        title: 'The Godfather',
        title_fr: 'Le Parrain',
        title_rw: 'Se Data',
        title_sw: 'Baba wa Mungu',
        description: 'The aging patriarch of an organized crime dynasty transfers control of his empire to his reluctant youngest son.',
        type: 'movie' as const,
        poster_url: 'https://image.tmdb.org/t/p/w500/3bhkrj58Vtu7enYsLeBHOsiCnAt.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/tmU7GeKVybMWFButWEGl2M4GeiP.jpg',
        trailer_url: 'https://www.youtube.com/watch?v=sY1S34973zA',
        release_year: 1972,
        duration_minutes: 175,
        language: 'en',
        genre: ['Crime', 'Drama'],
        rating: 9.2,
        views_count: 8700,
        is_published: true,
        is_featured: false,
        is_trending: false,
      },
      {
        title: 'Joker',
        title_fr: 'Joker',
        title_rw: 'Joker',
        title_sw: 'Joker',
        description: 'In Gotham City, mentally troubled comedian Arthur Fleck is disregarded by society and embarks on a downward spiral of crime.',
        type: 'movie' as const,
        poster_url: 'https://image.tmdb.org/t/p/w500/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/n6bUvigpRFqSwmPp1ZIr5QbNgp8.jpg',
        trailer_url: 'https://www.youtube.com/watch?v=zAGVQLHvwOY',
        release_year: 2019,
        duration_minutes: 122,
        language: 'en',
        genre: ['Crime', 'Drama', 'Thriller'],
        rating: 8.4,
        views_count: 17600,
        is_published: true,
        is_featured: false,
        is_trending: false,
      },
      {
        title: 'Spider-Man: No Way Home',
        title_fr: 'Spider-Man: No Way Home',
        title_rw: 'Spider-Man: No Way Home',
        title_sw: 'Spider-Man: No Way Home',
        description: "With Spider-Man's identity revealed, Peter asks Doctor Strange for help. When a spell goes wrong, dangerous foes from other worlds appear.",
        type: 'movie' as const,
        poster_url: 'https://image.tmdb.org/t/p/w500/1g0dhYtq4irTY1GPXvft6k4YLjm.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/iQFcwSGbZXMkeyKrxbPnwnRo5fl.jpg',
        trailer_url: 'https://www.youtube.com/watch?v=JfVOs4VSpmA',
        release_year: 2021,
        duration_minutes: 148,
        language: 'en',
        genre: ['Action', 'Adventure', 'Fantasy'],
        rating: 8.3,
        views_count: 24100,
        is_published: true,
        is_featured: false,
        is_trending: true,
      },
    ];

    // ── Series ───────────────────────────────────────────────────────────
    const seriesRecords = [
      {
        title: 'Breaking Bad',
        title_fr: 'Breaking Bad',
        title_rw: 'Breaking Bad',
        title_sw: 'Breaking Bad',
        description: 'A high school chemistry teacher diagnosed with lung cancer turns to manufacturing and selling methamphetamine to secure his family\'s future.',
        description_fr: 'Un professeur de chimie atteint d\'un cancer se lance dans la fabrication de méthamphétamine pour assurer l\'avenir de sa famille.',
        type: 'series' as const,
        poster_url: 'https://image.tmdb.org/t/p/w500/ggFHVNu6YYI5L9pCfOacjizRGt.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg',
        trailer_url: 'https://www.youtube.com/watch?v=HhesaQXLuRY',
        release_year: 2008,
        language: 'en',
        genre: ['Crime', 'Drama', 'Thriller'],
        rating: 9.5,
        views_count: 28900,
        is_published: true,
        is_featured: false,
        is_trending: true,
      },
      {
        title: 'Game of Thrones',
        title_fr: 'Le Trône de Fer',
        title_rw: "Intebe y'Ubwami",
        title_sw: 'Mchezo wa Viti vya Enzi',
        description: 'Nine noble families fight for control over Westeros while an ancient enemy returns after being dormant for millennia.',
        description_fr: 'Neuf nobles familles se battent pour le contrôle de Westeros tandis qu\'un ennemi ancestral revient.',
        type: 'series' as const,
        poster_url: 'https://image.tmdb.org/t/p/w500/1XS1oqL89opfnbLl8WnZY1O1uJx.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/suopoADq0k8YZr4dQXcU6pToj6s.jpg',
        trailer_url: 'https://www.youtube.com/watch?v=KPLWWIOCOOQ',
        release_year: 2011,
        language: 'en',
        genre: ['Action', 'Adventure', 'Drama', 'Fantasy'],
        rating: 9.2,
        views_count: 35700,
        is_published: true,
        is_featured: false,
        is_trending: true,
      },
      {
        title: 'Stranger Things',
        title_fr: 'Stranger Things',
        title_rw: 'Stranger Things',
        title_sw: 'Mambo ya Ajabu',
        description: 'When a young boy disappears, his mother and friends must confront terrifying supernatural forces in order to get him back.',
        description_fr: 'Quand un jeune garçon disparaît, sa mère et ses amis doivent affronter des forces surnaturelles terrifiantes.',
        type: 'series' as const,
        poster_url: 'https://image.tmdb.org/t/p/w500/49WJfeN0moxb9IPfGn8AIqMGskD.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/56v2KjBlU4XaOv9rVYEQypROD7P.jpg',
        trailer_url: 'https://www.youtube.com/watch?v=b9EkMc79ZSU',
        release_year: 2016,
        language: 'en',
        genre: ['Drama', 'Fantasy', 'Horror'],
        rating: 8.7,
        views_count: 26400,
        is_published: true,
        is_featured: false,
        is_trending: true,
      },
      {
        title: 'Money Heist',
        title_fr: 'La Casa de Papel',
        title_rw: "Ubutero bw'Amafaranga",
        title_sw: 'Wizi wa Benki',
        description: 'An unusual group of robbers attempt the most perfect robbery in Spanish history — stealing 2.4 billion euros from the Royal Mint.',
        description_fr: 'Un groupe de braqueurs tente de réaliser le hold-up le plus parfait de l\'histoire espagnole.',
        type: 'series' as const,
        poster_url: 'https://image.tmdb.org/t/p/w500/reEMJA1uzscCbkpeRJeTT2bjqUp.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/gFk9pHzqGFtLJEMnKi5hFQKFWrx.jpg',
        trailer_url: 'https://www.youtube.com/watch?v=_4t7hQT3YcA',
        release_year: 2017,
        language: 'en',
        genre: ['Action', 'Crime', 'Drama'],
        rating: 8.3,
        views_count: 21800,
        is_published: true,
        is_featured: false,
        is_trending: true,
      },
      {
        title: 'The Crown',
        title_fr: 'The Crown',
        title_rw: "Ikamba ry'Ubwami",
        title_sw: 'Taji la Ufalme',
        description: "Follows the political rivalries and romance of Queen Elizabeth II's reign and the events that shaped the second half of the twentieth century.",
        type: 'series' as const,
        poster_url: 'https://image.tmdb.org/t/p/w500/1M876KPjulVwppEpldhdc8V4o68.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/wSoYn6E8RqBpnAoRNmaZlv3tnBs.jpg',
        trailer_url: 'https://www.youtube.com/watch?v=JWtnJjn6ng0',
        release_year: 2016,
        language: 'en',
        genre: ['Drama'],
        rating: 8.6,
        views_count: 12300,
        is_published: true,
        is_featured: true,
        is_trending: false,
      },
    ];

    // Insert movies
    for (const movie of movieRecords) {
      await ctx.db.insert('movies', movie);
    }

    // Insert series + collect IDs for episodes
    const seriesIdMap: Record<string, any> = {};
    for (const series of seriesRecords) {
      const id = await ctx.db.insert('movies', series);
      seriesIdMap[series.title] = id;
    }

    // ── Episodes — Breaking Bad S1 ────────────────────────────────────────
    const bbEpisodes = [
      { episode_number: 1, title: 'Pilot', description: 'Walter White, a struggling high school chemistry teacher, is diagnosed with terminal lung cancer. Desperate for money, he turns to making meth with former student Jesse Pinkman.', duration_minutes: 58 },
      { episode_number: 2, title: "Cat's in the Bag", description: 'Walter and Jesse attempt to dispose of the bodies of two drug dealers. Walter finally tells Skyler about his cancer diagnosis.', duration_minutes: 48 },
      { episode_number: 3, title: "And the Bag's in the River", description: 'Walter must decide what to do with the captive Krazy-8 while Jesse struggles to dissolve a body.', duration_minutes: 48 },
      { episode_number: 4, title: 'Cancer Man', description: 'Walter tells his family about his cancer. Jesse reconnects with his parents, who throw him out after finding his drugs.', duration_minutes: 48 },
      { episode_number: 5, title: 'Gray Matter', description: "Walter turns down a wealthy friend's offer to pay for treatment. Jesse tries to find a new place to cook.", duration_minutes: 48 },
    ];
    for (const ep of bbEpisodes) {
      await ctx.db.insert('episodes', {
        movie_id: seriesIdMap['Breaking Bad'],
        season_number: 1,
        episode_number: ep.episode_number,
        title: ep.title,
        description: ep.description,
        duration_minutes: ep.duration_minutes,
        thumbnail_url: 'https://image.tmdb.org/t/p/w500/ggFHVNu6YYI5L9pCfOacjizRGt.jpg',
      });
    }

    // ── Episodes — Game of Thrones S1 ─────────────────────────────────────
    const gotEpisodes = [
      { episode_number: 1, title: 'Winter Is Coming', description: "Lord Eddard Stark is troubled by reports from the Night's Watch and a mysterious discovery beyond the Wall.", duration_minutes: 62 },
      { episode_number: 2, title: 'The Kingsroad', description: "While Bran recovers from his fall, Ned heads to King's Landing. Jon Snow travels north to join the Night's Watch.", duration_minutes: 56 },
      { episode_number: 3, title: 'Lord Snow', description: "Jon begins training at Castle Black. Ned arrives at King's Landing and reunites with old friends.", duration_minutes: 58 },
      { episode_number: 4, title: 'Cripples, Bastards, and Broken Things', description: "Ned investigates Jon Arryn's murder. Daenerys begins to embrace her new role as a Dothraki khaleesi.", duration_minutes: 56 },
    ];
    for (const ep of gotEpisodes) {
      await ctx.db.insert('episodes', {
        movie_id: seriesIdMap['Game of Thrones'],
        season_number: 1,
        episode_number: ep.episode_number,
        title: ep.title,
        description: ep.description,
        duration_minutes: ep.duration_minutes,
        thumbnail_url: 'https://image.tmdb.org/t/p/w500/1XS1oqL89opfnbLl8WnZY1O1uJx.jpg',
      });
    }

    // ── Episodes — Stranger Things S1 ─────────────────────────────────────
    const stEpisodes = [
      { episode_number: 1, title: 'Chapter One: The Vanishing of Will Byers', description: 'On his way home from a friend\'s house, young Will sees something terrifying. Elsewhere, a young girl escapes from a government lab.', duration_minutes: 47 },
      { episode_number: 2, title: 'Chapter Two: The Weirdo on Maple Street', description: 'Eleven shows the boys something profound about Will. Joyce asks Chief Hopper to widen his investigation.', duration_minutes: 55 },
      { episode_number: 3, title: 'Chapter Three: Holly, Jolly', description: 'An increasingly concerned Joyce tries to make contact with Will. The boys\' search for Will takes an alarming turn.', duration_minutes: 51 },
    ];
    for (const ep of stEpisodes) {
      await ctx.db.insert('episodes', {
        movie_id: seriesIdMap['Stranger Things'],
        season_number: 1,
        episode_number: ep.episode_number,
        title: ep.title,
        description: ep.description,
        duration_minutes: ep.duration_minutes,
        thumbnail_url: 'https://image.tmdb.org/t/p/w500/49WJfeN0moxb9IPfGn8AIqMGskD.jpg',
      });
    }

    // ── Advertisements ────────────────────────────────────────────────────
    await ctx.db.insert('advertisements', {
      title: 'StreamVault Premium — Watch Unlimited',
      type: 'banner',
      image_url: 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=1200&h=200&fit=crop',
      click_url: 'https://example.com/premium',
      duration_seconds: 0,
      is_active: true,
      skip_after_seconds: 0,
      clicks_count: 0,
      position: 'top',
    });

    await ctx.db.insert('advertisements', {
      title: 'Get StreamVault Plus — 30 Days Free',
      type: 'preroll',
      media_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      click_url: 'https://example.com/plus',
      image_url: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&h=450&fit=crop',
      duration_seconds: 15,
      is_active: true,
      skip_after_seconds: 5,
      clicks_count: 0,
      position: 'pre-video',
    });

    return {
      inserted: {
        movies: movieRecords.length,
        series: seriesRecords.length,
        episodes: bbEpisodes.length + gotEpisodes.length + stEpisodes.length,
        advertisements: 2,
      },
    };
  },
});

/**
 * Promote an existing user to admin by email.
 * Run via: npx convex run seed:promoteAdmin
 */
export const promoteAdmin = mutation({
  args: { email: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const targetEmail = args.email ?? 'admin@streamvault.com';

    // Find profile by email
    const profiles = await ctx.db.query('profiles').collect();
    const profile = profiles.find((p) => p.email === targetEmail);

    if (!profile) {
      return { success: false, message: `No user found with email: ${targetEmail}. Register first then run this again.` };
    }

    await ctx.db.patch(profile._id, { role: 'admin' });
    return { success: true, message: `User ${targetEmail} promoted to admin.` };
  },
});
