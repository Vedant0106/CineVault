"use client"

import { useState, useEffect } from "react"
import { Search, Filter, Grid, List, Star, Calendar, Tv } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Link from "next/link"
import Image from "next/image"

// Mock TV show data
const mockTVShows = [
  {
    id: 2,
    title: "Stranger Things",
    poster_path: "/placeholder.svg?height=600&width=400&text=Stranger+Things",
    overview:
      "When a young boy vanishes, a small town uncovers a mystery involving secret experiments, terrifying supernatural forces, and one strange little girl.",
    first_air_date: "2016-07-15",
    vote_average: 8.7,
    genres: ["Drama", "Fantasy", "Horror"],
    number_of_seasons: 4,
  },
  {
    id: 4,
    title: "Breaking Bad",
    poster_path: "/placeholder.svg?height=600&width=400&text=Breaking+Bad",
    overview:
      "A high school chemistry teacher diagnosed with inoperable lung cancer turns to manufacturing and selling methamphetamine in order to secure his family's future.",
    first_air_date: "2008-01-20",
    vote_average: 9.5,
    genres: ["Crime", "Drama"],
    number_of_seasons: 5,
  },
  {
    id: 6,
    title: "The Witcher",
    poster_path: "/placeholder.svg?height=600&width=400&text=The+Witcher",
    overview:
      "Geralt of Rivia, a solitary monster hunter, struggles to find his place in a world where people often prove more wicked than beasts.",
    first_air_date: "2019-12-20",
    vote_average: 8.2,
    genres: ["Action & Adventure", "Drama", "Fantasy"],
    number_of_seasons: 3,
  },
]

export default function TVShowsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedGenre, setSelectedGenre] = useState("all")
  const [sortBy, setSortBy] = useState("popularity")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [filteredShows, setFilteredShows] = useState(mockTVShows)

  const genres = [
    "Action & Adventure",
    "Comedy",
    "Crime",
    "Drama",
    "Fantasy",
    "Horror",
    "Mystery",
    "Romance",
    "Sci-Fi",
    "Thriller",
  ]

  useEffect(() => {
    const filtered = mockTVShows.filter((show) => {
      const matchesSearch = show.title.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesGenre = selectedGenre === "all" || show.genres.includes(selectedGenre)
      return matchesSearch && matchesGenre
    })

    filtered.sort((a, b) => {
      switch (sortBy) {
        case "rating":
          return b.vote_average - a.vote_average
        case "year":
          return new Date(b.first_air_date).getFullYear() - new Date(a.first_air_date).getFullYear()
        case "title":
          return a.title.localeCompare(b.title)
        default:
          return 0
      }
    })

    setFilteredShows(filtered)
  }, [searchQuery, selectedGenre, sortBy])

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/" className="text-2xl font-bold">
                MovieExplorer
              </Link>
              <nav className="hidden md:flex space-x-6">
                <Link href="/" className="text-sm font-medium hover:text-primary">
                  Home
                </Link>
                <Link href="/movies" className="text-sm font-medium hover:text-primary">
                  Movies
                </Link>
                <Link href="/tv-shows" className="text-sm font-medium text-primary">
                  TV Shows
                </Link>
                <Link href="/trending" className="text-sm font-medium hover:text-primary">
                  Trending
                </Link>
              </nav>
            </div>
          </div>
        </div>
      </header>

      {/* Page Header */}
      <section className="bg-muted/30 border-b">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center gap-2 mb-4">
            <Tv className="h-8 w-8" />
            <h1 className="text-3xl font-bold">TV Shows</h1>
          </div>
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search TV shows..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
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

            <Select value={selectedGenre} onValueChange={setSelectedGenre}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Genre" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Genres</SelectItem>
                {genres.map((genre) => (
                  <SelectItem key={genre} value={genre}>
                    {genre}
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
                <SelectItem value="rating">Rating</SelectItem>
                <SelectItem value="year">First Air Date</SelectItem>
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

      {/* TV Shows Grid */}
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">
            {searchQuery ? `Search Results for "${searchQuery}"` : "Popular TV Shows"}
          </h2>
          <span className="text-muted-foreground">{filteredShows.length} shows</span>
        </div>

        <div
          className={
            viewMode === "grid" ? "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6" : "space-y-4"
          }
        >
          {filteredShows.map((show) => (
            <Card key={show.id} className="group cursor-pointer hover:shadow-lg transition-all duration-300">
              <CardContent className="p-0">
                {viewMode === "grid" ? (
                  <Link href={`/tv/${show.id}`}>
                    <div className="relative aspect-[2/3] overflow-hidden rounded-t-lg">
                      <Image
                        src={show.poster_path || "/placeholder.svg"}
                        alt={show.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
                      <div className="absolute bottom-2 left-2 right-2">
                        <div className="flex items-center gap-1 text-white text-sm">
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                          <span>{show.vote_average.toFixed(1)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold line-clamp-2 mb-2">{show.title}</h3>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                        <Calendar className="h-3 w-3" />
                        <span>{new Date(show.first_air_date).getFullYear()}</span>
                        <span>•</span>
                        <span>{show.number_of_seasons} seasons</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {show.genres.slice(0, 2).map((genre) => (
                          <Badge key={genre} variant="outline" className="text-xs">
                            {genre}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </Link>
                ) : (
                  <Link href={`/tv/${show.id}`} className="flex gap-4 p-4">
                    <div className="relative w-24 h-36 flex-shrink-0 overflow-hidden rounded">
                      <Image
                        src={show.poster_path || "/placeholder.svg"}
                        alt={show.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-2">{show.title}</h3>
                      <div className="flex items-center gap-4 mb-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                          <span>{show.vote_average.toFixed(1)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          <span>{new Date(show.first_air_date).getFullYear()}</span>
                        </div>
                        <span>{show.number_of_seasons} seasons</span>
                      </div>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{show.overview}</p>
                      <div className="flex flex-wrap gap-1">
                        {show.genres.map((genre) => (
                          <Badge key={genre} variant="outline" className="text-xs">
                            {genre}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </Link>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  )
}
