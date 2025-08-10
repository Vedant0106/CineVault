// TMDB API configuration and utilities
export const TMDB_API_KEY = "d63d88eecb3657d520750938fe985502"
export const TMDB_BASE_URL = "https://api.themoviedb.org/3"
export const TMDB_IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500"
export const TMDB_BACKDROP_BASE_URL = "https://image.tmdb.org/t/p/w1280"
export const TMDB_ORIGINAL_IMAGE_BASE_URL = "https://image.tmdb.org/t/p/original"

export interface TMDBMovie {
  id: number
  title: string
  poster_path: string | null
  backdrop_path: string | null
  overview: string
  release_date: string
  vote_average: number
  vote_count: number
  genre_ids: number[]
  adult: boolean
  original_language: string
  original_title: string
  popularity: number
  video: boolean
}

export interface TMDBTVShow {
  id: number
  name: string
  poster_path: string | null
  backdrop_path: string | null
  overview: string
  first_air_date: string
  vote_average: number
  vote_count: number
  genre_ids: number[]
  adult: boolean
  origin_country: string[]
  original_language: string
  original_name: string
  popularity: number
}

export interface TMDBGenre {
  id: number
  name: string
}

export interface TMDBMovieDetails extends TMDBMovie {
  belongs_to_collection: any
  budget: number
  genres: TMDBGenre[]
  homepage: string
  imdb_id: string
  production_companies: any[]
  production_countries: any[]
  revenue: number
  runtime: number
  spoken_languages: any[]
  status: string
  tagline: string
  videos: {
    results: Array<{
      id: string
      key: string
      name: string
      site: string
      type: string
    }>
  }
  credits: {
    cast: Array<{
      id: number
      name: string
      character: string
      profile_path: string | null
    }>
    crew: Array<{
      id: number
      name: string
      job: string
      department: string
    }>
  }
}

// API functions
export const tmdbApi = {
  // Get popular movies
  getPopularMovies: async (page = 1) => {
    const response = await fetch(`${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}&page=${page}`)
    return response.json()
  },

  // Get popular TV shows
  getPopularTVShows: async (page = 1) => {
    const response = await fetch(`${TMDB_BASE_URL}/tv/popular?api_key=${TMDB_API_KEY}&page=${page}`)
    return response.json()
  },

  // Get trending content
  getTrending: async (mediaType = "all", timeWindow = "day") => {
    const response = await fetch(`${TMDB_BASE_URL}/trending/${mediaType}/${timeWindow}?api_key=${TMDB_API_KEY}`)
    return response.json()
  },

  // Search multi (movies and TV shows)
  searchMulti: async (query: string, page = 1) => {
    const response = await fetch(
      `${TMDB_BASE_URL}/search/multi?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}&page=${page}`,
    )
    return response.json()
  },

  // Get movie details
  getMovieDetails: async (movieId: number) => {
    const response = await fetch(
      `${TMDB_BASE_URL}/movie/${movieId}?api_key=${TMDB_API_KEY}&append_to_response=videos,credits,similar`,
    )
    return response.json()
  },

  // Get TV show details
  getTVShowDetails: async (tvId: number) => {
    const response = await fetch(
      `${TMDB_BASE_URL}/tv/${tvId}?api_key=${TMDB_API_KEY}&append_to_response=videos,credits,similar`,
    )
    return response.json()
  },

  // Get movie genres
  getMovieGenres: async () => {
    const response = await fetch(`${TMDB_BASE_URL}/genre/movie/list?api_key=${TMDB_API_KEY}`)
    return response.json()
  },

  // Get TV genres
  getTVGenres: async () => {
    const response = await fetch(`${TMDB_BASE_URL}/genre/tv/list?api_key=${TMDB_API_KEY}`)
    return response.json()
  },

  // Discover movies with filters
  discoverMovies: async (params: {
    page?: number
    genre?: string
    year?: number
    sortBy?: string
  }) => {
    const searchParams = new URLSearchParams({
      api_key: TMDB_API_KEY,
      page: params.page?.toString() || "1",
      ...(params.genre && { with_genres: params.genre }),
      ...(params.year && { year: params.year.toString() }),
      ...(params.sortBy && { sort_by: params.sortBy }),
    })

    const response = await fetch(`${TMDB_BASE_URL}/discover/movie?${searchParams}`)
    return response.json()
  },

  // Discover TV shows with filters
  discoverTVShows: async (params: {
    page?: number
    genre?: string
    year?: number
    sortBy?: string
  }) => {
    const searchParams = new URLSearchParams({
      api_key: TMDB_API_KEY,
      page: params.page?.toString() || "1",
      ...(params.genre && { with_genres: params.genre }),
      ...(params.year && { first_air_date_year: params.year.toString() }),
      ...(params.sortBy && { sort_by: params.sortBy }),
    })

    const response = await fetch(`${TMDB_BASE_URL}/discover/tv?${searchParams}`)
    return response.json()
  },
}

// Utility functions
export const getImageUrl = (path: string | null, size: "w500" | "w1280" | "original" = "w500") => {
  if (!path) return "/placeholder.svg?height=600&width=400&text=No+Image"

  const baseUrl =
    size === "original" ? TMDB_ORIGINAL_IMAGE_BASE_URL : size === "w1280" ? TMDB_BACKDROP_BASE_URL : TMDB_IMAGE_BASE_URL

  return `${baseUrl}${path}`
}

export const formatRuntime = (minutes: number) => {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
}

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}
