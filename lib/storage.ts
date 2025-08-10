// Local storage utilities for wishlist and watch later functionality

export type StorageKey = "movieWishlist" | "movieWatchLater" | "tvWishlist" | "tvWatchLater"

// Check if we're in the browser
const isBrowser = typeof window !== "undefined"

// Get data from localStorage
export const getStorageData = (key: StorageKey): number[] => {
  if (!isBrowser) return []

  try {
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : []
  } catch (error) {
    console.error(`Error reading from localStorage for key ${key}:`, error)
    return []
  }
}

// Set data to localStorage
export const setStorageData = (key: StorageKey, data: number[]): void => {
  if (!isBrowser) return

  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch (error) {
    console.error(`Error writing to localStorage for key ${key}:`, error)
  }
}

// Add item to storage
export const addToStorage = (key: StorageKey, id: number): boolean => {
  const current = getStorageData(key)
  if (!current.includes(id)) {
    setStorageData(key, [...current, id])
    return true
  }
  return false
}

// Remove item from storage
export const removeFromStorage = (key: StorageKey, id: number): boolean => {
  const current = getStorageData(key)
  const filtered = current.filter((item) => item !== id)
  if (filtered.length !== current.length) {
    setStorageData(key, filtered)
    return true
  }
  return false
}

// Check if item exists in storage
export const isInStorage = (key: StorageKey, id: number): boolean => {
  const current = getStorageData(key)
  return current.includes(id)
}

// Clear all data for a specific key
export const clearStorage = (key: StorageKey): void => {
  if (!isBrowser) return

  try {
    localStorage.removeItem(key)
  } catch (error) {
    console.error(`Error clearing localStorage for key ${key}:`, error)
  }
}

// Get all storage data (for export/backup)
export const getAllStorageData = () => {
  return {
    movieWishlist: getStorageData("movieWishlist"),
    movieWatchLater: getStorageData("movieWatchLater"),
    tvWishlist: getStorageData("tvWishlist"),
    tvWatchLater: getStorageData("tvWatchLater"),
  }
}

// Storage event listener for cross-tab synchronization
export const useStorageSync = (callback: () => void) => {
  if (!isBrowser) return

  const handleStorageChange = (e: StorageEvent) => {
    if (e.key?.startsWith("movie") || e.key?.startsWith("tv")) {
      callback()
    }
  }

  window.addEventListener("storage", handleStorageChange)
  return () => window.removeEventListener("storage", handleStorageChange)
}

// Export/Import functionality
export const exportUserData = () => {
  const data = getAllStorageData()
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
  const url = URL.createObjectURL(blob)

  const a = document.createElement("a")
  a.href = url
  a.download = `movie-explorer-data-${new Date().toISOString().split("T")[0]}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export const importUserData = (file: File): Promise<boolean> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string)

        // Validate data structure
        if (data.movieWishlist && Array.isArray(data.movieWishlist)) {
          setStorageData("movieWishlist", data.movieWishlist)
        }
        if (data.movieWatchLater && Array.isArray(data.movieWatchLater)) {
          setStorageData("movieWatchLater", data.movieWatchLater)
        }
        if (data.tvWishlist && Array.isArray(data.tvWishlist)) {
          setStorageData("tvWishlist", data.tvWishlist)
        }
        if (data.tvWatchLater && Array.isArray(data.tvWatchLater)) {
          setStorageData("tvWatchLater", data.tvWatchLater)
        }

        resolve(true)
      } catch (error) {
        console.error("Error importing user data:", error)
        reject(false)
      }
    }

    reader.onerror = () => reject(false)
    reader.readAsText(file)
  })
}
