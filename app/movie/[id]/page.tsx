"use client"

import { useState, useEffect } from "react"
import { ArrowLeft, Star, Calendar, Clock, Play, Heart, Bookmark, Share, Users, Award, DollarSign } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"
import Image from "next/image"
import { useParams } from "next/navigation"

const TMDB_API_KEY = "d63d88eecb3657d520750938fe985502"
const TMDB_BASE_URL = "https://api.themoviedb.org/3"
const TMDB_IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500"
const TMDB_BACKDROP_BASE_URL = "https://image.tmdb.org/t/p/w1280"

interface MovieDetails {
  id: number
  title: string
  poster_path: string | null
  backdrop_path: string | null
  overview: string
  release_date: string
  vote_average: number
  vote_count: number
  genres: Array<{ id: number; name: string }>
  runtime: number
  budget: number
  revenue: number
  tagline: string
  imdb_id: string
  status: string
  production_companies: Array<{ id: number; name: string; logo_path: string | null }>
  production_countries: Array<{ iso_3166_1: string; name: string }>
  spoken_languages: Array<{ iso_639_1: string; name: string }>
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
      order: number
    }>
    crew: Array<{
      id: number
      name: string
      job: string
      department: string
    }>
  }
  similar: {
    results: Array<{
      id: number
      title: string
      poster_path: string | null
      vote_average: number
    }>
  }
}

// Local storage utilities
const getStorageData = (key: string): number[] => {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(key)
  return data ? JSON.parse(data) : []
}

const addToStorage = (key: string, id: number) => {
  const current = getStorageData(key)
  if (!current.includes(id)) {
    localStorage.setItem(key, JSON.stringify([...current, id]))
  }
}

const removeFromStorage = (key: string, id: number) => {
  const current = getStorageData(key)
  localStorage.setItem(key, JSON.stringify(current.filter((item) => item !== id)))
}

export default function MovieDetailPage() {
  const params = useParams()
  const movieId = Number.parseInt(params.id as string)
  const [movie, setMovie] = useState<MovieDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [showTrailer, setShowTrailer] = useState(false)
  const [wishlist, setWishlist] = useState<number[]>([])
  const [watchLater, setWatchLater] = useState<number[]>([])
  const { toast } = useToast()

  useEffect(() => {
    setWishlist(getStorageData("movieWishlist"))
    setWatchLater(getStorageData("movieWatchLater"))
  }, [])

  useEffect(() => {
    const fetchMovieDetails = async () => {
      try {
        const response = await fetch(
          `${TMDB_BASE_URL}/movie/${movieId}?api_key=${TMDB_API_KEY}&append_to_response=videos,credits,similar`,
        )

        if (!response.ok) {
          throw new Error("Failed to fetch movie details")
        }

        const data = await response.json()
        setMovie(data)
      } catch (error) {
        console.error("Error fetching movie details:", error)
        toast({
          title: "Error",
          description: "Failed to load movie details. Please try again.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    if (movieId) {
      fetchMovieDetails()
    }
  }, [movieId, toast])

  const handleWishlistToggle = () => {
    if (!movie) return

    const isInWishlist = wishlist.includes(movie.id)
    if (isInWishlist) {
      removeFromStorage("movieWishlist", movie.id)
      setWishlist((prev) => prev.filter((id) => id !== movie.id))
      toast({
        title: "Removed from Wishlist",
        description: `${movie.title} has been removed from your wishlist.`,
      })
    } else {
      addToStorage("movieWishlist", movie.id)
      setWishlist((prev) => [...prev, movie.id])
      toast({
        title: "Added to Wishlist",
        description: `${movie.title} has been added to your wishlist.`,
      })
    }
  }

  const handleWatchLaterToggle = () => {
    if (!movie) return

    const isInWatchLater = watchLater.includes(movie.id)
    if (isInWatchLater) {
      removeFromStorage("movieWatchLater", movie.id)
      setWatchLater((prev) => prev.filter((id) => id !== movie.id))
      toast({
        title: "Removed from Watch Later",
        description: `${movie.title} has been removed from your watch later list.`,
      })
    } else {
      addToStorage("movieWatchLater", movie.id)
      setWatchLater((prev) => [...prev, movie.id])
      toast({
        title: "Added to Watch Later",
        description: `${movie.title} has been added to your watch later list.`,
      })
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatRuntime = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
  }

  const trailer = movie?.videos.results.find((video) => video.type === "Trailer" && video.site === "YouTube")

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-lg">Loading movie details...</p>
        </div>
      </div>
    )
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Movie not found</h2>
          <Link href="/">
            <Button>Back to Home</Button>
          </Link>
        </div>
      </div>
    )
  }

  const director = movie.credits.crew.find((person) => person.job === "Director")
  const writers = movie.credits.crew.filter((person) => person.job === "Writer" || person.job === "Screenplay")

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/" className="flex items-center space-x-2">
                <div className="relative">
                  <div className="h-8 w-8 bg-gradient-to-br from-red-600 to-purple-600 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-sm">CV</span>
                  </div>
                </div>
                <span className="text-2xl font-bold bg-gradient-to-r from-red-600 to-purple-600 bg-clip-text text-transparent">
                  CineVault
                </span>
              </Link>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/wishlist">
                <Button variant="outline" size="sm">
                  <Heart className="h-4 w-4 mr-2" />
                  Wishlist
                </Button>
              </Link>
              <Link href="/watch-later">
                <Button variant="outline" size="sm">
                  <Bookmark className="h-4 w-4 mr-2" />
                  Watch Later
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative h-[70vh] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent z-10" />
        <Image
          src={
            movie.backdrop_path
              ? `${TMDB_BACKDROP_BASE_URL}${movie.backdrop_path}`
              : "/placeholder.svg?height=600&width=1200&text=Movie+Backdrop"
          }
          alt={movie.title}
          fill
          className="object-cover"
          priority
        />
        <div className="relative z-20 container mx-auto px-4 h-full flex items-center">
          <div className="max-w-2xl text-white">
            <Link href="/" className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-4">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
            <h1 className="text-4xl md:text-6xl font-bold mb-2">{movie.title}</h1>
            {movie.tagline && <p className="text-xl text-white/90 mb-4 italic">"{movie.tagline}"</p>}
            <div className="flex items-center gap-4 mb-4">
              <div className="flex items-center gap-1">
                <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                <span className="text-lg font-semibold">{movie.vote_average.toFixed(1)}</span>
                <span className="text-white/80">({movie.vote_count.toLocaleString()} votes)</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                <span>{new Date(movie.release_date).getFullYear()}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>{formatRuntime(movie.runtime)}</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 mb-6">
              {movie.genres.map((genre) => (
                <Badge key={genre.id} variant="secondary" className="bg-white/20 text-white hover:bg-white/30">
                  {genre.name}
                </Badge>
              ))}
            </div>
            <div className="flex items-center gap-4">
              {trailer && (
                <Button size="lg" onClick={() => setShowTrailer(true)} className="bg-red-600 hover:bg-red-700">
                  <Play className="h-5 w-5 mr-2 fill-white" />
                  Watch Trailer
                </Button>
              )}
              <Button
                size="lg"
                variant={wishlist.includes(movie.id) ? "default" : "outline"}
                onClick={handleWishlistToggle}
                className="border-white text-white hover:bg-white hover:text-black bg-transparent"
              >
                <Heart className={`h-5 w-5 mr-2 ${wishlist.includes(movie.id) ? "fill-current" : ""}`} />
                {wishlist.includes(movie.id) ? "In Wishlist" : "Add to Wishlist"}
              </Button>
              <Button
                size="lg"
                variant={watchLater.includes(movie.id) ? "default" : "outline"}
                onClick={handleWatchLaterToggle}
                className="border-white text-white hover:bg-white hover:text-black bg-transparent"
              >
                <Bookmark className={`h-5 w-5 mr-2 ${watchLater.includes(movie.id) ? "fill-current" : ""}`} />
                {watchLater.includes(movie.id) ? "Added to Watch Later" : "Watch Later"}
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white hover:text-black bg-transparent"
              >
                <Share className="h-5 w-5 mr-2" />
                Share
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Poster */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <div className="relative aspect-[2/3] overflow-hidden rounded-lg shadow-lg mb-6">
                <Image
                  src={
                    movie.poster_path
                      ? `${TMDB_IMAGE_BASE_URL}${movie.poster_path}`
                      : "/placeholder.svg?height=600&width=400&text=No+Poster"
                  }
                  alt={movie.title}
                  fill
                  className="object-cover"
                />
              </div>

              {/* Movie Stats */}
              <Card>
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-yellow-500" />
                    <div>
                      <p className="text-sm font-medium">IMDb Rating</p>
                      <p className="text-lg font-bold">{movie.vote_average.toFixed(1)}/10</p>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-blue-500" />
                    <div>
                      <p className="text-sm font-medium">Votes</p>
                      <p className="text-lg font-bold">{movie.vote_count.toLocaleString()}</p>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-green-500" />
                    <div>
                      <p className="text-sm font-medium">Box Office</p>
                      <p className="text-lg font-bold">{formatCurrency(movie.revenue)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Details */}
          <div className="lg:col-span-3 space-y-8">
            {/* Overview */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Overview</h2>
              <p className="text-muted-foreground leading-relaxed text-lg">{movie.overview}</p>
            </section>

            <Separator />

            {/* Movie Info */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Movie Information</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  {director && (
                    <div>
                      <span className="font-semibold">Director:</span>
                      <span className="ml-2 text-muted-foreground">{director.name}</span>
                    </div>
                  )}
                  {writers.length > 0 && (
                    <div>
                      <span className="font-semibold">Writers:</span>
                      <span className="ml-2 text-muted-foreground">{writers.map((w) => w.name).join(", ")}</span>
                    </div>
                  )}
                  <div>
                    <span className="font-semibold">Release Date:</span>
                    <span className="ml-2 text-muted-foreground">
                      {new Date(movie.release_date).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold">Runtime:</span>
                    <span className="ml-2 text-muted-foreground">{formatRuntime(movie.runtime)}</span>
                  </div>
                  <div>
                    <span className="font-semibold">Status:</span>
                    <span className="ml-2 text-muted-foreground">{movie.status}</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <span className="font-semibold">Budget:</span>
                    <span className="ml-2 text-muted-foreground">
                      {movie.budget > 0 ? formatCurrency(movie.budget) : "Not disclosed"}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold">Revenue:</span>
                    <span className="ml-2 text-muted-foreground">
                      {movie.revenue > 0 ? formatCurrency(movie.revenue) : "Not available"}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold">Languages:</span>
                    <span className="ml-2 text-muted-foreground">
                      {movie.spoken_languages.map((lang) => lang.name).join(", ")}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold">Countries:</span>
                    <span className="ml-2 text-muted-foreground">
                      {movie.production_countries.map((country) => country.name).join(", ")}
                    </span>
                  </div>
                  {movie.imdb_id && (
                    <div>
                      <span className="font-semibold">IMDb:</span>
                      <a
                        href={`https://www.imdb.com/title/${movie.imdb_id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-2 text-blue-600 hover:underline"
                      >
                        View on IMDb
                      </a>
                    </div>
                  )}
                </div>
              </div>
            </section>

            <Separator />

            {/* Cast */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Cast</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {movie.credits.cast.slice(0, 12).map((actor) => (
                  <Card key={actor.id} className="overflow-hidden">
                    <CardContent className="p-0">
                      <div className="relative aspect-[2/3] overflow-hidden">
                        <Image
                          src={
                            actor.profile_path
                              ? `${TMDB_IMAGE_BASE_URL}${actor.profile_path}`
                              : "/placeholder.svg?height=300&width=200&text=No+Photo"
                          }
                          alt={actor.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="p-3">
                        <h4 className="font-semibold text-sm line-clamp-1">{actor.name}</h4>
                        <p className="text-xs text-muted-foreground line-clamp-2">{actor.character}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            <Separator />

            {/* Production Companies */}
            {movie.production_companies.length > 0 && (
              <>
                <section>
                  <h2 className="text-2xl font-bold mb-4">Production Companies</h2>
                  <div className="flex flex-wrap gap-4">
                    {movie.production_companies.map((company) => (
                      <div key={company.id} className="flex items-center gap-2 p-3 border rounded-lg">
                        {company.logo_path && (
                          <div className="relative w-12 h-12">
                            <Image
                              src={`${TMDB_IMAGE_BASE_URL}${company.logo_path}`}
                              alt={company.name}
                              fill
                              className="object-contain"
                            />
                          </div>
                        )}
                        <span className="font-medium">{company.name}</span>
                      </div>
                    ))}
                  </div>
                </section>
                <Separator />
              </>
            )}

            {/* Similar Movies */}
            {movie.similar.results.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold mb-4">Similar Movies</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                  {movie.similar.results.slice(0, 6).map((similarMovie) => (
                    <Card
                      key={similarMovie.id}
                      className="group cursor-pointer hover:shadow-lg transition-all duration-300"
                    >
                      <CardContent className="p-0">
                        <Link href={`/movie/${similarMovie.id}`}>
                          <div className="relative aspect-[2/3] overflow-hidden rounded-lg">
                            <Image
                              src={
                                similarMovie.poster_path
                                  ? `${TMDB_IMAGE_BASE_URL}${similarMovie.poster_path}`
                                  : "/placeholder.svg?height=300&width=200&text=No+Poster"
                              }
                              alt={similarMovie.title}
                              fill
                              className="object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute bottom-2 left-2 right-2">
                              <div className="flex items-center gap-1 text-white text-sm">
                                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                <span>{similarMovie.vote_average.toFixed(1)}</span>
                              </div>
                            </div>
                          </div>
                          <div className="p-3">
                            <h4 className="font-semibold text-sm line-clamp-2">{similarMovie.title}</h4>
                          </div>
                        </Link>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </main>

      {/* Trailer Modal */}
      {showTrailer && trailer && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="relative w-full max-w-4xl aspect-video bg-black rounded-lg overflow-hidden">
            <button
              onClick={() => setShowTrailer(false)}
              className="absolute top-4 right-4 z-10 text-white hover:text-gray-300 text-2xl"
            >
              ×
            </button>
            <iframe
              src={`https://www.youtube.com/embed/${trailer.key}?autoplay=1`}
              title={`${movie.title} Trailer`}
              className="w-full h-full"
              allowFullScreen
              allow="autoplay"
            />
          </div>
        </div>
      )}
    </div>
  )
}
