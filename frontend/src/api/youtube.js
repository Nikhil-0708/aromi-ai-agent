const YOUTUBE_API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY || '';

// Mock fallback images for fitness
const MOCK_VIDEOS = [
  {
    id: "kJyK_2y",
    title: "15 MIN FULL BODY HIIT WORKOUT - No Equipment at home",
    thumbnail: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&q=80&w=600&h=338",
    duration: "15:20"
  },
  {
    id: "aXG_2z",
    title: "How to Squat Properly - Perfect Form Tutorial",
    thumbnail: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&q=80&w=600&h=338",
    duration: "08:45"
  },
  {
    id: "pKw4_9b",
    title: "Dumbbell Only Muscle Building Workout Routine",
    thumbnail: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&q=80&w=600&h=338",
    duration: "25:30"
  },
  {
    id: "gTt_6r",
    title: "10 MIN PERFECT ABS WORKOUT (No Equipment)",
    thumbnail: "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&q=80&w=600&h=338",
    duration: "10:55"
  }
];

export async function fetchYoutubeVideos(query = "fitness workout tutorial", limit = 4) {
  if (!YOUTUBE_API_KEY) {
    console.warn("No YouTube API Key found. Using mock functional video cards.");
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Shuffle and pick
    const shuffled = [...MOCK_VIDEOS].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, limit).map(v => ({
      url: `https://www.youtube.com/watch?v=mock_${v.id}`,
      title: v.title,
      thumbnail: v.thumbnail,
      duration: v.duration
    }));
  }

  try {
    const res = await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=${limit}&q=${encodeURIComponent(query)}&type=video&key=${YOUTUBE_API_KEY}`);
    const data = await res.json();

    if (!data.items) return [];

    return data.items.map(item => ({
      url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
      title: item.snippet.title,
      thumbnail: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.medium?.url || item.snippet.thumbnails.default?.url,
      // The search API doesn't return duration, so we mock it or we would need another API call.
      duration: "10:00+"
    }));
  } catch (err) {
    console.error("YouTube API Error:", err);
    return [];
  }
}
