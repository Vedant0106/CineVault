"use client"

import { useState, useEffect } from "react"
import { TrendingUp, Star, Calendar, Play } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Link from "next/link"
import Image from "next/image"

// Mock trending data
const mockTrendingData = {
  today: [
    {
      id: 1,
      title: "The Dark Knight",
      type: "movie",
      poster_path: "/placeholder.svg?height=600&width=400&text=The+Dark+Knight",
      backdrop_path: "/placeholder.svg?height=400&width=800&text=The+Dark+Knight+Backdrop",
      overview: "When the menace known as the Joker wreaks havoc and chaos on the people of Gotham...",
      release_date: "2008-07-18",
      vote_average: 9.0,
      genres: ["Action", "Crime", "Drama"],
      trending_rank: 1,
    },
    {
      id: 2,
      title: "Stranger Things",
      type: "tv",
      poster_path: "/placeholder.svg?height=600&width=400&text=Stranger+Things",
      backdrop_path: "/placeholder.svg?height=400&width=800&text=Stranger+Things+Backdrop",
      overview: "When a young boy vanishes, a small town uncovers a mystery involving secret experiments...",
      first_air_date: "2016-07-15",
      vote_average: 8.7,
      genres: ["Drama", "Fantasy", "Horror"],
      trending_rank: 2,
    },
    {
      id: 5,
      title: "Avengers: Endgame",
      type: "movie",
      poster_path: "/placeholder.svg?height=600&width=400&text=Avengers+Endgame",
      backdrop_path: "/placeholder.svg?height=400&width=800&text=Avengers+Endgame+Backdrop",
      overview: "After the devastating events of Avengers: Infinity War, the universe is in ruins...",
      release_date: "2019-04-26",
      vote_average: 8.4,
      genres: ["Action", "Adventure", "Sci-Fi"],
      trending_rank: 3,
    },
  ],
  week: [
    {
      id: 4,
      title: "Breaking Bad",
      type: "tv",
      poster_path: "/placeholder.svg?height=600&width=400&text=Breaking+Bad",
      backdrop_path: "/placeholder.svg?height=400&width=800&text=Breaking+Bad+Backdrop",
      overview: "A high school chemistry teacher diagnosed with inoperable lung cancer...",
      first_air_date: "2008-01-20",
      vote_average: 9.5,
      genres: ["Crime", "Drama"],
      trending_rank: 1,
    },
    {
      id: 3,
      title: "Inception",
      type: "movie",
      poster_path: "/placeholder.svg?height=600&width=400&text=Inception",
      backdrop_path: "/placeholder.svg?height=400&width=800&text=Inception+Backdrop",
      overview: "A thief who steals corporate secrets through the use of dream-sharing technology...",
      release_date: "2010-07-16",
      vote_average: 8.8,
      genres: ["Action", "Sci-Fi", "Thriller"],
      trending_rank: 2,
    },
    {
      id: 6,
      title: "The Witcher",
      type: "tv",
      poster_path: "/placeholder.svg?height=600&width=400&text=The+Witcher",
      backdrop_path: "/placeholder.svg?height=400&width=800&text=The+Witcher+Backdrop",
      overview: "Geralt of Rivia, a solitary monster hunter, struggles to find his place...",
      first_air_date: "2019-12-20",
      vote_average: 8.2,
      genres: ["Action & Adventure", "Drama", "Fantasy"],
      trending_rank: 3,
    },
  ],
}

export default function TrendingPage() {
  const [activeTab, setActiveTab] = useState("today")
  const [featuredItem, setFeaturedItem] = useState(mockTrendingData.today[0])

  useEffect(() => {
    const currentData = activeTab === "today" ? mockTrendingData.today : mockTrendingData.week
    setFeaturedItem(currentData[0])
  }, [activeTab])

  const currentTrendingData = activeTab === "today" ? mockTrendingData.today : mockTrendingData.week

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
                <Link href="/tv-shows" className="text-sm font-medium hover:text-primary">
                  TV Shows
                </Link>
                <Link href="/trending" className="text-sm font-medium text-primary">
                  Trending
                </Link>
              </nav>
            </div>
          </div>
        </div>
      </header>

      {/* Featured Trending Item */}
      <section className="relative h-[70vh] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent z-10" />
        <Image
          src={featuredItem.backdrop_path || "/placeholder.svg"}
          alt={featuredItem.title}
          fill
          className="object-cover"
          priority
        />
        <div className="relative z-20 container mx-auto px-4 h-full flex items-center">
          <div className="max-w-2xl text-white">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="h-6 w-6 text-red-500" />
              <Badge variant="destructive" className="bg-red-600">
                #{featuredItem.trending_rank} Trending {activeTab === "today" ? "Today" : "This Week"}
              </Badge>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-4">{featuredItem.title}</h1>
            <div className="flex items-center gap-4 mb-4">
              <div className="flex items-center gap-1">
                <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                <span className="text-lg font-semibold">{featuredItem.vote_average.toFixed(1)}</span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                <span>{new Date(featuredItem.release_date || featuredItem.first_air_date).getFullYear()}</span>
              </div>
              <Badge variant="secondary" className="bg-white/20 text-white">
                {featuredItem.type === "movie" ? "Movie" : "TV Show"}
              </Badge>
            </div>
            <div className="flex flex-wrap gap-2 mb-6">
              {featuredItem.genres.map((genre: string) => (
                <Badge key={genre} variant="outline" className="border-white/30 text-white hover:bg-white/20">
                  {genre}
                </Badge>
              ))}
            </div>
            <p className="text-lg text-white/90 mb-6 line-clamp-3">{featuredItem.overview}</p>
            <div className="flex items-center gap-4">
              <Link href={`/${featuredItem.type}/${featuredItem.id}`}>
                <Button size="lg" className="bg-red-600 hover:bg-red-700">
                  <Play className="h-5 w-5 mr-2 fill-white" />
                  View Details
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trending Lists */}
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="h-8 w-8 text-red-500" />
          <h2 className="text-3xl font-bold">Trending Now</h2>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="today">Today</TabsTrigger>
            <TabsTrigger value="week">This Week</TabsTrigger>
          </TabsList>

          <TabsContent value="today" className="mt-6">
            <div className="grid gap-6">
              {mockTrendingData.today.map((item, index) => (
                <Card key={item.id} className="group cursor-pointer hover:shadow-lg transition-all duration-300">
                  <CardContent className="p-0">
                    <Link href={`/${item.type}/${item.id}`} className="flex gap-4 p-4">
                      <div className="flex items-center justify-center w-12 h-12 bg-red-600 text-white font-bold text-lg rounded-full flex-shrink-0">
                        #{index + 1}
                      </div>
                      <div className="relative w-24 h-36 flex-shrink-0 overflow-hidden rounded">
                        <Image
                          src={item.poster_path || "/placeholder.svg"}
                          alt={item.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-lg">{item.title}</h3>
                          <Badge variant="secondary">{item.type === "movie" ? "Movie" : "TV Show"}</Badge>
                        </div>
                        <div className="flex items-center gap-4 mb-2 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                            <span>{item.vote_average.toFixed(1)}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            <span>{new Date(item.release_date || item.first_air_date).getFullYear()}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <TrendingUp className="h-3 w-3 text-red-500" />
                            <span className="text-red-500 font-medium">Trending #{item.trending_rank}</span>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{item.overview}</p>
                        <div className="flex flex-wrap gap-1">
                          {item.genres.map((genre) => (
                            <Badge key={genre} variant="outline" className="text-xs">
                              {genre}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="week" className="mt-6">
            <div className="grid gap-6">
              {mockTrendingData.week.map((item, index) => (
                <Card key={item.id} className="group cursor-pointer hover:shadow-lg transition-all duration-300">
                  <CardContent className="p-0">
                    <Link href={`/${item.type}/${item.id}`} className="flex gap-4 p-4">
                      <div className="flex items-center justify-center w-12 h-12 bg-red-600 text-white font-bold text-lg rounded-full flex-shrink-0">
                        #{index + 1}
                      </div>
                      <div className="relative w-24 h-36 flex-shrink-0 overflow-hidden rounded">
                        <Image
                          src={item.poster_path || "/placeholder.svg"}
                          alt={item.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-lg">{item.title}</h3>
                          <Badge variant="secondary">{item.type === "movie" ? "Movie" : "TV Show"}</Badge>
                        </div>
                        <div className="flex items-center gap-4 mb-2 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                            <span>{item.vote_average.toFixed(1)}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            <span>{new Date(item.release_date || item.first_air_date).getFullYear()}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <TrendingUp className="h-3 w-3 text-red-500" />
                            <span className="text-red-500 font-medium">Trending #{item.trending_rank}</span>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{item.overview}</p>
                        <div className="flex flex-wrap gap-1">
                          {item.genres.map((genre) => (
                            <Badge key={genre} variant="outline" className="text-xs">
                              {genre}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
