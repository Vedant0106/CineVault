"use client"

import { useState, useEffect } from "react"
import { Bookmark, Trash2, Film, Calendar, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import Link from "next/link"
import Image from "next/image"

const TMDB_API_KEY = "d63d88eecb3657d520750938fe985502"
const TMDB_BASE_URL = "https://api.themoviedb.org/3"
const TMDB_IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500"

interface WatchLaterItem {
  id: number
  title?: string
  name?: string
  poster_path: string | null
  overview: string
  release_date?: string
  first_air_date?: string
  vote_average: number
  media_type: string
}

const getStorageData = (key: string): number[] => {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem(key)
  return data ? JSON.parse(data) : []
}

const removeFromStorage = (key: string, id: number) => {
  const current = getStorageData(key)
  localStorage.setItem(key, JSON.stringify(current.filter((item) => item !== id)))
}

export default function WatchLaterPage() {
  const [watchLaterItems, setWatchLaterItems] = useState<WatchLaterItem[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    const fetchWatchLaterItems = async () => {
      const watchLaterIds = getStorageData("movieWatchLater")

      if (watchLaterIds.length === 0) {
        setLoading(false)
        return
      }

      try {
        const items = await Promise.all(
          watchLaterIds.map(async (id) => {
            // Try to fetch as movie first, then as TV show if it fails
            try {
              const movieResponse = await fetch(`${TMDB_BASE_URL}/movie/${id}?api_key=${TMDB_API_KEY}`)
              if (movieResponse.ok) {
                const movieData = await movieResponse.json()
                return { ...movieData, media_type: "movie" }
              }
            } catch (error) {
              console.error(`Error fetching movie ${id}:`, error)
            }

            try {
              const tvResponse = await fetch(`${TMDB_BASE_URL}/tv/${id}?api_key=${TMDB_API_KEY}`)
              if (tvResponse.ok) {
                const tvData = await tvResponse.json()
                return { ...tvData, title: tvData.name, release_date: tvData.first_air_date, media_type: "tv" }
              }
            } catch (error) {
              console.error(`Error fetching TV show ${id}:`, error)
            }

            return null
          }),
        )

        const validItems = items.filter((item): item is WatchLaterItem => item !== null)
        setWatchLaterItems(validItems)
      } catch (error) {
        console.error("Error fetching watch later items:", error)
        toast({
          title: "Error",
          description: "Failed to load watch later items.",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchWatchLaterItems()
  }, [toast])

  const handleRemoveFromWatchLater = (id: number, title: string) => {
    removeFromStorage("movieWatchLater", id)
    setWatchLaterItems((prev) => prev.filter((item) => item.id !== id))
    toast({
      title: "Removed from Watch Later",
      description: `${title} has been removed from your watch later list.`,
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <Link href="/" className="flex items-center space-x-2">
                <div className="relative">
                  <Film className="h-8 w-8 text-red-600" />
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full"></div>
                </div>
                <span className="text-2xl font-bold bg-gradient-to-r from-red-600 to-purple-600 bg-clip-text text-transparent">
                  CineVault
                </span>
              </Link>
            </div>
          </div>
        </header>
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-lg">Loading your watch later list...</p>
          </div>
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
            <Link href="/" className="flex items-center space-x-2">
              <div className="relative">
                <Film className="h-8 w-8 text-red-600" />
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full"></div>
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-red-600 to-purple-600 bg-clip-text text-transparent">
                CineVault
              </span>
            </Link>
            <div className="flex items-center gap-2">
              <Link href="/wishlist">
                <Button variant="outline" size="sm">
                  Wishlist
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <Bookmark className="h-8 w-8 text-blue-500 fill-current" />
          <h1 className="text-3xl font-bold">Watch Later</h1>
          <Badge variant="secondary" className="text-lg px-3 py-1">
            {watchLaterItems.length} items
          </Badge>
        </div>

        {watchLaterItems.length === 0 ? (
          <div className="text-center py-16">
            <Bookmark className="h-24 w-24 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-semibold mb-2">Your watch later list is empty</h2>
            <p className="text-muted-foreground mb-6">Add movies and TV shows you want to watch later!</p>
            <Link href="/">
              <Button>Browse Content</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {watchLaterItems.map((item) => (
              <Card key={item.id} className="group hover:shadow-lg transition-all duration-300">
                <CardContent className="p-0">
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
                      <h3 className="font-semibold line-clamp-2 mb-2 hover:text-primary">{item.title}</h3>
                    </Link>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                      <Calendar className="h-3 w-3" />
                      <span>{new Date(item.release_date || item.first_air_date || "").getFullYear()}</span>
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{item.overview}</p>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleRemoveFromWatchLater(item.id, item.title || "")}
                      className="w-full"
                    >
                      <Trash2 className="h-3 w-3 mr-2" />
                      Remove from Watch Later
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
