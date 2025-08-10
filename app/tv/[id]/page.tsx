"use client"

import { useState, useEffect } from "react"
import { ArrowLeft, Star, Calendar, Tv, Play, Heart, Bookmark, Share, Users, Award } from "lucide-react"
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

interface TVShowDetails {
  id: number
  name: string
  poster_path: string | null
  backdrop_path: string | null
  overview: string
  first_air_date: string
  last_air_date: string
  vote_average: number
  vote_count: number
  genres: Array<{ id: number; name: string }>
  number_of_episodes: number
  number_of_seasons: number
  episode_run_time: number[]
  tagline: string
  status: string
  type: string
  networks: Array<{ id: number; name: string; logo_path: string | null }>
  production_companies: Array<{ id: number; name: string; logo_path: string | null }>
  created_by: Array<{ id: number; name: string }>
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
  }
  similar: {
    results: Array<{
      id: number
      name: string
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

export default function TVShowDetailPage() {
  const params = useParams()
  const tvId = Number.parseInt(params.id as string)
  const [tvShow, setTVShow] = useState<TVShowDetails | null>(null)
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
    const fetchTVShowDetails = async () => {
      try {
        const response = await fetch(
          `${TMDB_BASE_URL}/tv/${tvId}?api_key=${TMDB_API_KEY}&append_to_response=videos,credits,similar`,
        )

        if (!response.ok) {
          throw new Error("Failed to fetch TV show details")
        }

        const data = await response.json()
        setTVShow(data)
      } catch (error) {
        console.error("Error fetching TV show details:", error)
        toast({
          title: "Error",
          description: "Failed to load TV show details. Please try again.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    if (tvId) {
      fetchTVShowDetails()
    }
  }, [tvId, toast])

  const handleWishlistToggle = () => {
    if (!tvShow) return

    const isInWishlist = wishlist.includes(tvShow.id)
    if (isInWishlist) {
      removeFromStorage("movieWishlist", tvShow.id)
      setWishlist((prev) => prev.filter((id) => id !== tvShow.id))
      toast({
        title: "Removed from Wishlist",
        description: `${tvShow.name} has been removed from your wishlist.`,
      })
    } else {
      addToStorage("movieWishlist", tvShow.id)
      setWishlist((prev) => [...prev, tvShow.id])
      toast({
        title: "Added to Wishlist",
        description: `${tvShow.name} has been added to your wishlist.`,
      })
    }
  }

  const handleWatchLaterToggle = () => {
    if (!tvShow) return

    const isInWatchLater = watchLater.includes(tvShow.id)
    if (isInWatchLater) {
      removeFromStorage("movieWatchLater", tvShow.id)
      setWatchLater((prev) => prev.filter((id) => id !== tvShow.id))
      toast({
        title: "Removed from Watch Later",
        description: `${tvShow.name} has been removed from your watch later list.`,
      })
    } else {
      addToStorage("movieWatchLater", tvShow.id)
      setWatchLater((prev) => [...prev, tvShow.id])
      toast({
        title: "Added to Watch Later",
        description: `${tvShow.name} has been added to your watch later list.`,
      })
    }
  }

  const trailer = tvShow?.videos.results.find((video) => video.type === "Trailer" && video.site === "YouTube")

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-lg">Loading TV show details...</p>
        </div>
      </div>
    )
  }

  if (!tvShow) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">TV Show not found</h2>
          <Link href="/">
            <Button>Back to Home</Button>
          </Link>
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
            tvShow.backdrop_path
              ? `${TMDB_BACKDROP_BASE_URL}${tvShow.backdrop_path}`
              : "/placeholder.svg?height=600&width=1200&text=TV+Show+Backdrop"
          }
          alt={tvShow.name}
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
            <h1 className="text-4xl md:text-6xl font-bold mb-2">{tvShow.name}</h1>
            {tvShow.tagline && <p className="text-xl text-white/90 mb-4 italic">"{tvShow.tagline}"</p>}
            <div className="flex items-center gap-4 mb-4">
              <div className="flex items-center gap-1">
                <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                <span className="text-lg font-semibold">{tvShow.vote_average.toFixed(1)}</span>
                <span className="text-white/80">({tvShow.vote_count.toLocaleString()} votes)</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                <span>{new Date(tvShow.first_air_date).getFullYear()}</span>
              </div>
              <div className="flex items-center gap-1">
                <Tv className="h-4 w-4" />
                <span>{tvShow.number_of_seasons} seasons</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 mb-6">
              {tvShow.genres.map((genre) => (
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
                variant={wishlist.includes(tvShow.id) ? "default" : "outline"}
                onClick={handleWishlistToggle}
                className="border-white text-white hover:bg-white hover:text-black bg-transparent"
              >
                <Heart className={`h-5 w-5 mr-2 ${wishlist.includes(tvShow.id) ? "fill-current" : ""}`} />
                {wishlist.includes(tvShow.id) ? "In Wishlist" : "Add to Wishlist"}
              </Button>
              <Button
                size="lg"
                variant={watchLater.includes(tvShow.id) ? "default" : "outline"}
                onClick={handleWatchLaterToggle}
                className="border-white text-white hover:bg-white hover:text-black bg-transparent"
              >
                <Bookmark className={`h-5 w-5 mr-2 ${watchLater.includes(tvShow.id) ? "fill-current" : ""}`} />
                {watchLater.includes(tvShow.id) ? "Added to Watch Later" : "Watch Later"}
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
                    tvShow.poster_path
                      ? `${TMDB_IMAGE_BASE_URL}${tvShow.poster_path}`
                      : "/placeholder.svg?height=600&width=400&text=No+Poster"
                  }
                  alt={tvShow.name}
                  fill
                  className="object-cover"
                />
              </div>

              {/* TV Show Stats */}
              <Card>
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-yellow-500" />
                    <div>
                      <p className="text-sm font-medium">IMDb Rating</p>
                      <p className="text-lg font-bold">{tvShow.vote_average.toFixed(1)}/10</p>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-blue-500" />
                    <div>
                      <p className="text-sm font-medium">Votes</p>
                      <p className="text-lg font-bold">{tvShow.vote_count.toLocaleString()}</p>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex items-center gap-2">
                    <Tv className="h-4 w-4 text-purple-500" />
                    <div>
                      <p className="text-sm font-medium">Episodes</p>
                      <p className="text-lg font-bold">{tvShow.number_of_episodes}</p>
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
              <p className="text-muted-foreground leading-relaxed text-lg">{tvShow.overview}</p>
            </section>

            <Separator />

            {/* TV Show Info */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Show Information</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  {tvShow.created_by.length > 0 && (
                    <div>
                      <span className="font-semibold">Created by:</span>
                      <span className="ml-2 text-muted-foreground">
                        {tvShow.created_by.map((creator) => creator.name).join(", ")}
                      </span>
                    </div>
                  )}
                  <div>
                    <span className="font-semibold">First Air Date:</span>
                    <span className="ml-2 text-muted-foreground">
                      {new Date(tvShow.first_air_date).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold">Last Air Date:</span>
                    <span className="ml-2 text-muted-foreground">
                      {new Date(tvShow.last_air_date).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold">Status:</span>
                    <span className="ml-2 text-muted-foreground">{tvShow.status}</span>
                  </div>
                  <div>
                    <span className="font-semibold">Type:</span>
                    <span className="ml-2 text-muted-foreground">{tvShow.type}</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div>
                    <span className="font-semibold">Seasons:</span>
                    <span className="ml-2 text-muted-foreground">{tvShow.number_of_seasons}</span>
                  </div>
                  <div>
                    <span className="font-semibold">Episodes:</span>
                    <span className="ml-2 text-muted-foreground">{tvShow.number_of_episodes}</span>
                  </div>
                  {tvShow.episode_run_time.length > 0 && (
                    <div>
                      <span className="font-semibold">Episode Runtime:</span>
                      <span className="ml-2 text-muted-foreground">{tvShow.episode_run_time[0]} minutes</span>
                    </div>
                  )}
                  <div>
                    <span className="font-semibold">Genres:</span>
                    <span className="ml-2 text-muted-foreground">
                      {tvShow.genres.map((genre) => genre.name).join(", ")}
                    </span>
                  </div>
                  {tvShow.networks.length > 0 && (
                    <div>
                      <span className="font-semibold">Networks:</span>
                      <span className="ml-2 text-muted-foreground">
                        {tvShow.networks.map((network) => network.name).join(", ")}
                      </span>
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
                {tvShow.credits.cast.slice(0, 12).map((actor) => (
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

            {/* Similar TV Shows */}
            {tvShow.similar.results.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold mb-4">Similar TV Shows</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                  {tvShow.similar.results.slice(0, 6).map((similarShow) => (
                    <Card
                      key={similarShow.id}
                      className="group cursor-pointer hover:shadow-lg transition-all duration-300"
                    >
                      <CardContent className="p-0">
                        <Link href={`/tv/${similarShow.id}`}>
                          <div className="relative aspect-[2/3] overflow-hidden rounded-lg">
                            <Image
                              src={
                                similarShow.poster_path
                                  ? `${TMDB_IMAGE_BASE_URL}${similarShow.poster_path}`
                                  : "/placeholder.svg?height=300&width=200&text=No+Poster"
                              }
                              alt={similarShow.name}
                              fill
                              className="object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute bottom-2 left-2 right-2">
                              <div className="flex items-center gap-1 text-white text-sm">
                                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                <span>{similarShow.vote_average.toFixed(1)}</span>
                              </div>
                            </div>
                          </div>
                          <div className="p-3">
                            <h4 className="font-semibold text-sm line-clamp-2">{similarShow.name}</h4>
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
              title={`${tvShow.name} Trailer`}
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
