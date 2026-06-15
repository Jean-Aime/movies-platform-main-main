import { internalMutation } from './_generated/server';

/**
 * Seed the database with sample movies, series, episodes, and advertisements.
 * Run via: npx convex run seed:run
 */
export const run = internalMutation({
  args: {},
  handler: async (ctx) => {
    // ── Clear existing seed data ──────────────────────────────────────────
    const existingMovies = await ctx.db.query('movies').collect();
    const existingAds = await ctx.db.query('advertisements').collect();
    const existingEpisodes = await ctx.db.query('episodes').collect();

    for (const ep of existingEpisodes) await ctx.db.delete(ep._id);
    for (const m of existingMovies) await ctx.db.delete(m._id);
    for (const ad of existingAds) await ctx.db.delete(ad._id);

    // ── Movies ────────────────────────────────────────────────────────────
    const movies = [
      {
        title: 'Inception',
        title_fr: 'Inception',
        title_rw: 'Inception',
        title_sw: 'Inception',
        description:
          'A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a C.E.O.',
        description_fr:
          'Un voleur qui dérobe des secrets d\'entreprise via la technologie du partage de rêves reçoit la tâche inverse de planter une idée dans l\'esprit d\'un PDG.',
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
        title_rw: 'Intwari y\'Ijoro',
        title_sw: 'Shujaa wa Giza',
        description:
          'When the menace known as the Joker wreaks havoc and chaos on the people of Gotham, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.',
        description_fr:
          'Quand le Joker sème le chaos à Gotham, Batman doit accepter l\'un des plus grands défis psychologiques et physiques de sa vie.',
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
        description:
          "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
        description_fr:
          "Une équipe d'explorateurs voyage à travers un trou de ver dans l'espace pour assurer la survie de l'humanité.",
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
        description:
          'A computer hacker learns from mysterious rebels about the true nature of his reality and his role in the war against its controllers.',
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
        description:
          'Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.',
        description_fr:
          "La cupidité et la discrimination de classe menacent la relation symbiotique nouvellement formée entre la riche famille Park et le clan Kim.",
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
        title: 'Dune',
        title_fr: 'Dune : Première Partie',
        title_rw: 'Dune',
        title_sw: 'Dune',
        description:
          'A noble family becomes embroiled in a war for control over the galaxy\'s most valuable asset while its scion attempts to fulfill his destiny.',
        type: 'movie' as const,
        poster_url: 'https://image.tmdb.org/t/p/w500/d5NXSklpcvweUvqUKqgHFsprintf.jpg',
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
        description:
          'After the devastating events of Avengers: Infinity War, the universe is in ruins. With the help of remaining allies, the Avengers assemble once more to undo Thanos\' actions.',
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
        description:
          'The aging patriarch of an organized crime dynasty in postwar New York City transfers control of his clandestine empire to his reluctant youngest son.',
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
        description:
          'In Gotham City, mentally troubled comedian Arthur Fleck is disregarded and mistreated by society. He then embarks on a downward spiral of revolution and bloody crime.',
        type: 'movie' as const,
        poster_url: 'https://image.tmdb.org/t/p/w500/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg',
        backdrop_url: 'https://image.tmdb.org/t/p/original/n6bUvigpRFqSwmPp1ZIr5QbNg.jpg',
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
        description:
          'With Spider-Man\'s identity now revealed, Peter asks Doctor Strange for help. When a spell goes wrong, dangerous foes from other worlds start to appear.',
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

    // ── Series ────────────────────────────────────────────────────────────
    const seriesList = [
      {
        title: 'Breaking Bad',
        title_fr: 'Breaking Bad',
        title_rw: 'Breaking Bad',
        title_sw: 'Breaking Bad',
        description:
          'A high school chemistry teacher diagnosed with inoperable lung cancer turns to manufacturing and selling methamphetamine to secure his family\'s future.',
        description_fr:
          'Un professeur de chimie au lycée atteint d\'un cancer du poumon inopérable se lance dans la fabrication et la vente de méthamphétamine.',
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
        description:
          'Nine noble families fight for control over the lands of Westeros, while an ancient enemy returns after being dormant for millennia.',
        description_fr:
          'Neuf nobles familles se battent pour le contrôle des terres de Westeros, tandis qu\'un ennemi ancestral revient après des millénaires de sommeil.',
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
        is_featured: true,
        is_trending: true,
      },
      {
        title: 'Stranger Things',
        title_fr: 'Stranger Things',
        title_rw: 'Stranger Things',
        title_sw: 'Mambo ya Ajabu',
        description:
          'When a young boy disappears, his mother, a police chief and his friends must confront terrifying supernatural forces in order to get him back.',
        description_fr:
          'Quand un jeune garçon disparaît, sa mère, un chef de police et ses amis doivent affronter des forces surnaturelles terrifiantes.',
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
        title: 'The Crown',
        title_fr: 'The Crown',
        title_rw: 'Ikamba ry\'Ubwami',
        title_sw: 'Taji la Ufalme',
        description:
          'Follows the political rivalries and romance of Queen Elizabeth II\'s reign and the events that shaped the second half of the twentieth century.',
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
        is_featured: false,
        is_trending: false,
      },
      {
        title: 'Money Heist',
        title_fr: 'La Casa de Papel',
        title_rw: "Ubutero bw'Amafaranga",
        title_sw: 'Wizi wa Benki',
        description:
          'An unusual group of robbers attempt to carry out the most perfect robbery in Spanish history - stealing 2.4 billion euros from the Royal Mint of Spain.',
        description_fr:
          'Un groupe inhabituel de braqueurs tente de réaliser le hold-up le plus parfait de l\'histoire espagnole.',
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
    ];

    // Insert movies
    const movieIds: Record<string, string> = {};
    for (const movie of movies) {
      const id = await ctx.db.insert('movies', movie);
      movieIds[movie.title] = id;
    }

    // Insert series and collect IDs for episodes
    const seriesIds: Record<string, string> = {};
    for (const series of seriesList) {
      const id = await ctx.db.insert('movies', series);
      seriesIds[series.title] = id;
    }

    // ── Episodes ──────────────────────────────────────────────────────────
    // Breaking Bad — Season 1
    const bbId = seriesIds['Breaking Bad'] as any;
    const bbEpisodes = [
      { title: 'Pilot', description: 'Walter White, a struggling high school chemistry teacher, is diagnosed with terminal lung cancer. Desperate for money, he turns to making meth.', duration_minutes: 58, season_number: 1, episode_number: 1 },
      { title: 'Cat\'s in the Bag', description: 'Walter and Jesse try to get rid of the bodies of the two dealers. Walter tells his wife, Skyler, about his cancer diagnosis.', duration_minutes: 48, season_number: 1, episode_number: 2 },
      { title: 'And the Bag\'s in the River', description: 'Walter must decide what to do with the captive criminal in Jesse\'s basement as he and Jesse struggle to dissolve the first body.', duration_minutes: 48, season_number: 1, episode_number: 3 },
      { title: 'Cancer Man', description: 'Walter finally tells his family about his cancer. Jesse tries to re-connect with his family.', duration_minutes: 48, season_number: 1, episode_number: 4 },
      { title: 'Gray Matter', description: 'Walter turns down his former business partners\' offer of financial help for cancer treatment. Jesse tries to get a place to cook meth.', duration_minutes: 48, season_number: 1, episode_number: 5 },
    ];
    for (const ep of bbEpisodes) {
      await ctx.db.insert('episodes', {
        movie_id: bbId,
        season_number: ep.season_number,
        episode_number: ep.episode_number,
        title: ep.title,
        description: ep.description,
        duration_minutes: ep.duration_minutes,
        thumbnail_url: 'https://image.tmdb.org/t/p/w500/ggFHVNu6YYI5L9pCfOacjizRGt.jpg',
      });
    }

    // Game of Thrones — Season 1
    const gotId = seriesIds['Game of Thrones'] as any;
    const gotEpisodes = [
      { title: 'Winter Is Coming', description: 'Lord Stark is troubled by disturbing reports from the Night\'s Watch and a mysterious discovery beyond the Wall.', duration_minutes: 62, season_number: 1, episode_number: 1 },
      { title: 'The Kingsroad', description: 'While Bran recovers from his fall, Ned heads to King\'s Landing. Jon travels north to join the Night\'s Watch.', duration_minutes: 56, season_number: 1, episode_number: 2 },
      { title: 'Lord Snow', description: 'Jon and his fellow recruits begin their training at Castle Black. Ned arrives at King\'s Landing where he is reunited with old friends.', duration_minutes: 58, season_number: 1, episode_number: 3 },
      { title: 'Cripples, Bastards, and Broken Things', description: 'Ned investigates Jon Arryn\'s murder. Across the Narrow Sea, Daenerys begins to embrace her new role.', duration_minutes: 56, season_number: 1, episode_number: 4 },
    ];
    for (const ep of gotEpisodes) {
      await ctx.db.insert('episodes', {
        movie_id: gotId,
        season_number: ep.season_number,
        episode_number: ep.episode_number,
        title: ep.title,
        description: ep.description,
        duration_minutes: ep.duration_minutes,
        thumbnail_url: 'https://image.tmdb.org/t/p/w500/1XS1oqL89opfnbLl8WnZY1O1uJx.jpg',
      });
    }

    // Stranger Things — Season 1
    const stId = seriesIds['Stranger Things'] as any;
    const stEpisodes = [
      { title: 'Chapter One: The Vanishing of Will Byers', description: 'On his way home from a friend\'s house, young Will sees something terrifying. Elsewhere, a young girl escapes from a government lab.', duration_minutes: 47, season_number: 1, episode_number: 1 },
      { title: 'Chapter Two: The Weirdo on Maple Street', description: 'Eleven shows the boys something profound. Joyce asks Hopper to investigate Will\'s disappearance.', duration_minutes: 55, season_number: 1, episode_number: 2 },
      { title: 'Chapter Three: Holly, Jolly', description: 'An increasingly concerned Joyce tries to reach Will. The boys learn Eleven\'s truth. A traumatized Barbara is reported missing.', duration_minutes: 51, season_number: 1, episode_number: 3 },
    ];
    for (const ep of stEpisodes) {
      await ctx.db.insert('episodes', {
        movie_id: stId,
        season_number: ep.season_number,
        episode_number: ep.episode_number,
        title: ep.title,
        description: ep.description,
        duration_minutes: ep.duration_minutes,
        thumbnail_url: 'https://image.tmdb.org/t/p/w500/49WJfeN0moxb9IPfGn8AIqMGskD.jpg',
      });
    }

    // ── Advertisements ────────────────────────────────────────────────────
    const ads = [
      {
        title: 'StreamVault Premium — Watch Unlimited',
        type: 'banner' as const,
        image_url: 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=1200&h=200&fit=crop',
        click_url: 'https://example.com/premium',
        duration_seconds: 0,
        is_active: true,
        skip_after_seconds: 0,
        clicks_count: 0,
        position: 'top',
      },
      {
        title: 'Get StreamVault Plus — 30 Days Free',
        type: 'preroll' as const,
        media_url: 'https://www.w3schools.com/html/mov_bbb.mp4',
        click_url: 'https://example.com/plus',
        image_url: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&h=450&fit=crop',
        duration_seconds: 15,
        is_active: true,
        skip_after_seconds: 5,
        clicks_count: 0,
        position: 'pre-video',
      },
      {
        title: 'Sponsor: Fast Internet for Streaming',
        type: 'midroll' as const,
        media_url: 'https://www.w3schools.com/html/mov_bbb.mp4',
        click_url: 'https://example.com/isp',
        image_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=450&fit=crop',
        duration_seconds: 20,
        is_active: false,
        skip_after_seconds: 8,
        clicks_count: 0,
        position: 'mid-video',
      },
    ];

    for (const ad of ads) {
      await ctx.db.insert('advertisements', ad);
    }

    return {
      movies: movies.length,
      series: seriesList.length,
      episodes: bbEpisodes.length + gotEpisodes.length + stEpisodes.length,
      advertisements: ads.length,
    };
  },
});
