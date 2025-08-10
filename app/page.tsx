"use client"

import { useState, useEffect } from "react"
import { Search, Filter, Grid, List, Star, Calendar, Heart, Bookmark, Film } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"
import Image from "next/image"

// TMDB API configuration
const TMDB_API_KEY = "d63d88eecb3657d520750938fe985502"
const TMDB_BASE_URL = "https://api.themoviedb.org/3"
const TMDB_IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500"
const TMDB_BACKDROP_BASE_URL = "https://image.tmdb.org/t/p/w1280"

interface Movie {
  id: number
  title?: string
  name?: string
  poster_path: string | null
  backdrop_path: string | null
  overview: string
  release_date?: string
  first_air_date?: string
  vote_average: number
  vote_count: number
  genre_ids: number[]
  genres?: string[]
  media_type?: string
}

interface Genre {
  id: number
  name: string
}

// Local storage utilities
const getStorageData = (key: string): number[] => {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(key)
  return data ? JSON.parse(data) : []
}

const setStorageData = (key: string, data: number[]) => {
  if (typeof window === "undefined") return
  localStorage.setItem(key, JSON.stringify(data))
}

const addToStorage = (key: string, id: number) => {
  const current = getStorageData(key)
  if (!current.includes(id)) {
    setStorageData(key, [...current, id])
  }
}

const removeFromStorage = (key: string, id: number) => {
  const current = getStorageData(key)
  setStorageData(
    key,
    current.filter((item) => item !== id),
  )
}

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedGenre, setSelectedGenre] = useState("all")
  const [selectedType, setSelectedType] = useState("all")
  const [selectedYear, setSelectedYear] = useState("all")
  const [sortBy, setSortBy] = useState("popularity")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [content, setContent] = useState<Movie[]>([])
  const [filteredContent, setFilteredContent] = useState<Movie[]>([])
  const [genres, setGenres] = useState<Genre[]>([])
  const [selectedItem, setSelectedItem] = useState<Movie | null>(null)
  const [loading, setLoading] = useState(true)
  const [wishlist, setWishlist] = useState<number[]>([])
  const [watchLater, setWatchLater] = useState<number[]>([])
  const { toast } = useToast()

  // Load wishlist and watch later from localStorage
  useEffect(() => {
    setWishlist(getStorageData("movieWishlist"))
    setWatchLater(getStorageData("movieWatchLater"))
  }, [])

  // Fetch genres
  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const [movieGenresResponse, tvGenresResponse] = await Promise.all([
          fetch(`${TMDB_BASE_URL}/genre/movie/list?api_key=${TMDB_API_KEY}`),
          fetch(`${TMDB_BASE_URL}/genre/tv/list?api_key=${TMDB_API_KEY}`),
        ])

        if (!movieGenresResponse.ok || !tvGenresResponse.ok) {
          throw new Error("Failed to fetch genres from TMDB API")
        }

        const [movieGenres, tvGenres] = await Promise.all([movieGenresResponse.json(), tvGenresResponse.json()])

        if (!movieGenres.genres || !Array.isArray(movieGenres.genres)) {
          throw new Error("Invalid movie genres response from TMDB API")
        }

        if (!tvGenres.genres || !Array.isArray(tvGenres.genres)) {
          throw new Error("Invalid TV genres response from TMDB API")
        }

        const allGenres = [...movieGenres.genres, ...tvGenres.genres]
        const uniqueGenres = allGenres.filter(
          (genre, index, self) => index === self.findIndex((g) => g.id === genre.id),
        )
        setGenres(uniqueGenres)
      } catch (error) {
        console.error("Error fetching genres:", error)
        const fallbackGenres = [
          { id: 28, name: "Action" },
          { id: 12, name: "Adventure" },
          { id: 16, name: "Animation" },
          { id: 35, name: "Comedy" },
          { id: 80, name: "Crime" },
          { id: 99, name: "Documentary" },
          { id: 18, name: "Drama" },
          { id: 10751, name: "Family" },
          { id: 14, name: "Fantasy" },
          { id: 36, name: "History" },
          { id: 27, name: "Horror" },
          { id: 10402, name: "Music" },
          { id: 9648, name: "Mystery" },
          { id: 10749, name: "Romance" },
          { id: 878, name: "Science Fiction" },
          { id: 53, name: "Thriller" },
          { id: 10752, name: "War" },
          { id: 37, name: "Western" },
        ]
        setGenres(fallbackGenres)
      }
    }

    fetchGenres()
  }, [])

  // Fetch popular content
  useEffect(() => {
    const fetchContent = async () => {
      setLoading(true)
      try {
        const [moviesResponse, tvShowsResponse] = await Promise.all([
          fetch(`${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}&page=1`),
          fetch(`${TMDB_BASE_URL}/tv/popular?api_key=${TMDB_API_KEY}&page=1`),
        ])

        if (!moviesResponse.ok || !tvShowsResponse.ok) {
          throw new Error("Failed to fetch content from TMDB API")
        }

        const [movies, tvShows] = await Promise.all([moviesResponse.json(), tvShowsResponse.json()])

        if (!movies.results || !Array.isArray(movies.results)) {
          throw new Error("Invalid movies response from TMDB API")
        }

        if (!tvShows.results || !Array.isArray(tvShows.results)) {
          throw new Error("Invalid TV shows response from TMDB API")
        }

        const moviesWithType = movies.results.map((movie: any) => ({
          ...movie,
          media_type: "movie",
          genres:
            movie.genre_ids?.map((id: number) => genres.find((g) => g.id === id)?.name || "").filter(Boolean) || [],
        }))

        const tvShowsWithType = tvShows.results.map((show: any) => ({
          ...show,
          title: show.name,
          release_date: show.first_air_date,
          media_type: "tv",
          genres:
            show.genre_ids?.map((id: number) => genres.find((g) => g.id === id)?.name || "").filter(Boolean) || [],
        }))

        const allContent = [...moviesWithType, ...tvShowsWithType]
        setContent(allContent)
      } catch (error) {
        console.error("Error fetching content:", error)
        toast({
          title: "Error Loading Content",
          description: "Failed to fetch content from TMDB API. Please check your internet connection.",
          variant: "destructive",
        })
        setContent([])
      } finally {
        setLoading(false)
      }
    }

    if (genres.length > 0) {
      fetchContent()
    }
  }, [genres, toast])

  // Search functionality
  useEffect(() => {
    const searchContent = async () => {
      if (searchQuery.trim()) {
        try {
          const response = await fetch(
            `${TMDB_BASE_URL}/search/multi?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(searchQuery)}`,
          )

          if (!response.ok) {
            throw new Error("Search request failed")
          }

          const data = await response.json()

          if (!data.results || !Array.isArray(data.results)) {
            setFilteredContent([])
            return
          }

          const searchResults = data.results
            .filter((item: any) => item.media_type === "movie" || item.media_type === "tv")
            .map((item: any) => ({
              ...item,
              title: item.title || item.name,
              release_date: item.release_date || item.first_air_date,
              genres:
                item.genre_ids?.map((id: number) => genres.find((g) => g.id === id)?.name || "").filter(Boolean) || [],
            }))

          setFilteredContent(searchResults)
        } catch (error) {
          console.error("Error searching:", error)
          setFilteredContent([])
        }
      } else {
        setFilteredContent(content)
      }
    }

    const timeoutId = setTimeout(searchContent, 300)
    return () => clearTimeout(timeoutId)
  }, [searchQuery, content, genres])

  // Filter and sort content
  useEffect(() => {
    if (!searchQuery) {
      const filtered = content.filter((item) => {
        const matchesGenre =
          selectedGenre === "all" ||
          item.genre_ids.some((id) => genres.find((g) => g.id === id)?.name === selectedGenre)
        const matchesType = selectedType === "all" || item.media_type === selectedType
        const itemYear = new Date(item.release_date || item.first_air_date || "").getFullYear().toString()
        const matchesYear = selectedYear === "all" || itemYear === selectedYear

        return matchesGenre && matchesType && matchesYear
      })

      filtered.sort((a, b) => {
        switch (sortBy) {
          case "rating":
            return b.vote_average - a.vote_average
          case "year":
            const yearA = new Date(a.release_date || a.first_air_date || "").getFullYear()
            const yearB = new Date(b.release_date || b.first_air_date || "").getFullYear()
            return yearB - yearA
          case "title":
            return (a.title || "").localeCompare(b.title || "")
          default:
            return 0
        }
      })

      setFilteredContent(filtered)
    }
  }, [content, selectedGenre, selectedType, selectedYear, sortBy, searchQuery, genres])

  const years = Array.from(
    new Set(content.map((item) => new Date(item.release_date || item.first_air_date || "").getFullYear())),
  )
    .sort((a, b) => b - a)
    .filter((year) => !isNaN(year))

  const handleWishlistToggle = (item: Movie) => {
    const isInWishlist = wishlist.includes(item.id)
    if (isInWishlist) {
      removeFromStorage("movieWishlist", item.id)
      setWishlist((prev) => prev.filter((id) => id !== item.id))
      toast({
        title: "Removed from Wishlist",
        description: `${item.title} has been removed from your wishlist.`,
      })
    } else {
      addToStorage("movieWishlist", item.id)
      setWishlist((prev) => [...prev, item.id])
      toast({
        title: "Added to Wishlist",
        description: `${item.title} has been added to your wishlist.`,
      })
    }
  }

  const handleWatchLaterToggle = (item: Movie) => {
    const isInWatchLater = watchLater.includes(item.id)
    if (isInWatchLater) {
      removeFromStorage("movieWatchLater", item.id)
      setWatchLater((prev) => prev.filter((id) => id !== item.id))
      toast({
        title: "Removed from Watch Later",
        description: `${item.title} has been removed from your watch later list.`,
      })
    } else {
      addToStorage("movieWatchLater", item.id)
      setWatchLater((prev) => [...prev, item.id])
      toast({
        title: "Added to Watch Later",
        description: `${item.title} has been added to your watch later list.`,
      })
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-lg">Loading amazing content...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/" className="flex items-center space-x-2">
                <div className="relative">
                  <Film className="h-8 w-8 text-red-600" />
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full"></div>
                </div>
                <span className="text-2xl font-bold bg-gradient-to-r from-red-600 to-purple-600 bg-clip-text text-transparent">
                  CineVault
                </span>
              </Link>
              <nav className="hidden md:flex space-x-6">
                <Link href="/" className="text-sm font-medium hover:text-primary">
                  Home
                </Link>
                <Link href="/movies" className="text-sm font-medium hover:text-primary">
                  Movies
                </Link>
                <Link href="/tv-shows" className="text-sm font-medium hover:text-primary">
                  TV Shows
                </Link>
                <Link href="/trending" className="text-sm font-medium hover:text-primary">
                  Trending
                </Link>
              </nav>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/wishlist">
                <Button variant="outline" size="sm" className="flex items-center gap-2 bg-transparent">
                  <Heart className="h-4 w-4" />
                  <span className="hidden sm:inline">Wishlist</span>
                  <Badge variant="secondary">{wishlist.length}</Badge>
                </Button>
              </Link>
              <Link href="/watch-later">
                <Button variant="outline" size="sm" className="flex items-center gap-2 bg-transparent">
                  <Bookmark className="h-4 w-4" />
                  <span className="hidden sm:inline">Watch Later</span>
                  <Badge variant="secondary">{watchLater.length}</Badge>
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative h-[60vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/30 z-10" />
        <Image
          src={
            filteredContent[0]?.backdrop_path
              ? `${TMDB_BACKDROP_BASE_URL}${filteredContent[0].backdrop_path}`
              : "/placeholder.svg?height=600&width=1200&text=Hero+Background"
          }
          alt="Hero Background"
          fill
          className="object-cover"
          priority
        />
        <div className="relative z-20 text-center text-white max-w-4xl mx-auto px-4">
          <h2 className="text-4xl md:text-6xl font-bold mb-4">Your Personal Cinema Vault</h2>
          <p className="text-lg md:text-xl mb-8 opacity-90">
            Discover, collect, and organize your favorite movies and TV shows with real IMDb ratings.
          </p>
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search movies and TV shows..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-background/90 backdrop-blur"
            />
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="border-b bg-muted/30">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              <span className="text-sm font-medium">Filters:</span>
            </div>

            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="movie">Movies</SelectItem>
                <SelectItem value="tv">TV Shows</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedGenre} onValueChange={setSelectedGenre}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Genre" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Genres</SelectItem>
                {genres.map((genre) => (
                  <SelectItem key={genre.id} value={genre.name}>
                    {genre.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedYear} onValueChange={setSelectedYear}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Year" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Years</SelectItem>
                {years.map((year) => (
                  <SelectItem key={year} value={year.toString()}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="popularity">Popularity</SelectItem>
                <SelectItem value="rating">IMDb Rating</SelectItem>
                <SelectItem value="year">Release Year</SelectItem>
                <SelectItem value="title">Title</SelectItem>
              </SelectContent>
            </Select>

            <div className="ml-auto flex items-center gap-2">
              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("grid")}
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("list")}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Content Grid */}
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold">
            {searchQuery ? `Search Results for "${searchQuery}"` : "Popular Content"}
          </h3>
          <span className="text-muted-foreground">{filteredContent.length} results</span>
        </div>

        {filteredContent.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">No results found. Try adjusting your filters.</p>
          </div>
        ) : (
          <div
            className={
              viewMode === "grid" ? "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6" : "space-y-4"
            }
          >
            {filteredContent.map((item) => (
              <Card key={item.id} className="group cursor-pointer hover:shadow-lg transition-all duration-300">
                <CardContent className="p-0">
                  {viewMode === "grid" ? (
                    <div>
                      <Link href={`/${item.media_type}/${item.id}`}>
                        <div className="relative aspect-[2/3] overflow-hidden rounded-t-lg">
                          <Image
                            src={
                              item.poster_path
                                ? `${TMDB_IMAGE_BASE_URL}${item.poster_path}`
                                : "/placeholder.svg?height=600&width=400&text=No+Image"
                            }
                            alt={item.title || ""}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
                          <div className="absolute top-2 right-2">
                            <Badge variant="secondary" className="bg-black/70 text-white">
                              {item.media_type === "movie" ? "Movie" : "TV"}
                            </Badge>
                          </div>
                          <div className="absolute bottom-2 left-2 right-2">
                            <div className="flex items-center gap-1 text-white text-sm">
                              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                              <span>{item.vote_average.toFixed(1)}</span>
                            </div>
                          </div>
                        </div>
                      </Link>
                      <div className="p-4">
                        <Link href={`/${item.media_type}/${item.id}`}>
                          <h4 className="font-semibold line-clamp-2 mb-2 hover:text-primary">{item.title}</h4>
                        </Link>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                          <Calendar className="h-3 w-3" />
                          <span>{new Date(item.release_date || item.first_air_date || "").getFullYear()}</span>
                        </div>
                        <div className="flex flex-wrap gap-1 mb-3">
                          {item.genres?.slice(0, 2).map((genre) => (
                            <Badge key={genre} variant="outline" className="text-xs">
                              {genre}
                            </Badge>
                          ))}
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant={wishlist.includes(item.id) ? "default" : "outline"}
                            onClick={(e) => {
                              e.stopPropagation()
                              handleWishlistToggle(item)
                            }}
                            className="flex-1"
                          >
                            <Heart className={`h-3 w-3 mr-1 ${wishlist.includes(item.id) ? "fill-current" : ""}`} />
                            {wishlist.includes(item.id) ? "Wishlisted" : "Wishlist"}
                          </Button>
                          <Button
                            size="sm"
                            variant={watchLater.includes(item.id) ? "default" : "outline"}
                            onClick={(e) => {
                              e.stopPropagation()
                              handleWatchLaterToggle(item)
                            }}
                            className="flex-1"
                          >
                            <Bookmark
                              className={`h-3 w-3 mr-1 ${watchLater.includes(item.id) ? "fill-current" : ""}`}
                            />
                            {watchLater.includes(item.id) ? "Added" : "Later"}
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-4 p-4">
                      <Link href={`/${item.media_type}/${item.id}`}>
                        <div className="relative w-24 h-36 flex-shrink-0 overflow-hidden rounded">
                          <Image
                            src={
                              item.poster_path
                                ? `${TMDB_IMAGE_BASE_URL}${item.poster_path}`
                                : "/placeholder.svg?height=600&width=400&text=No+Image"
                            }
                            alt={item.title || ""}
                            fill
                            className="object-cover"
                          />
                        </div>
                      </Link>
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <Link href={`/${item.media_type}/${item.id}`}>
                            <h4 className="font-semibold text-lg hover:text-primary">{item.title}</h4>
                          </Link>
                          <Badge variant="secondary">{item.media_type === "movie" ? "Movie" : "TV"}</Badge>
                        </div>
                        <div className="flex items-center gap-4 mb-2 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                            <span>{item.vote_average.toFixed(1)}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            <span>{new Date(item.release_date || item.first_air_date || "").getFullYear()}</span>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{item.overview}</p>
                        <div className="flex flex-wrap gap-1 mb-3">
                          {item.genres?.map((genre) => (
                            <Badge key={genre} variant="outline" className="text-xs">
                              {genre}
                            </Badge>
                          ))}
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant={wishlist.includes(item.id) ? "default" : "outline"}
                            onClick={() => handleWishlistToggle(item)}
                          >
                            <Heart className={`h-3 w-3 mr-1 ${wishlist.includes(item.id) ? "fill-current" : ""}`} />
                            {wishlist.includes(item.id) ? "Wishlisted" : "Wishlist"}
                          </Button>
                          <Button
                            size="sm"
                            variant={watchLater.includes(item.id) ? "default" : "outline"}
                            onClick={() => handleWatchLaterToggle(item)}
                          >
                            <Bookmark
                              className={`h-3 w-3 mr-1 ${watchLater.includes(item.id) ? "fill-current" : ""}`}
                            />
                            {watchLater.includes(item.id) ? "Added" : "Later"}
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
