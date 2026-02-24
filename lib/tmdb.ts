const API_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY;
const BASE_URL = 'https://api.themoviedb.org/3';

export interface TMDBMovie {
  id: number;
  title: string;
  backdrop_path: string | null;
  poster_path: string | null;
  overview: string;
  vote_average: number;
  release_date: string;
  genre_ids: number[];
}

export interface TMDBVideo {
  key: string;
  site: string;
  type: string;
  name: string;
}

export async function getTrendingMovies(): Promise<TMDBMovie[]> {
  try {
    const res = await fetch(`${BASE_URL}/trending/movie/week?api_key=${API_KEY}`);
    if (!res.ok) throw new Error('Failed to fetch');
    const data = await res.json();
    return data.results || [];
  } catch (error) {
    console.error('Error fetching trending:', error);
    return [];
  }
}

export async function getMovieVideos(movieId: number): Promise<TMDBVideo | null> {
  try {
    const res = await fetch(`${BASE_URL}/movie/${movieId}/videos?api_key=${API_KEY}`);
    if (!res.ok) throw new Error('Failed to fetch videos');
    const data = await res.json();
    // Find official trailer, fallback to any trailer, fallback to any video
    const video = data.results?.find((v: TMDBVideo) => 
      v.type === 'Trailer' && v.site === 'YouTube'
    ) || data.results?.find((v: TMDBVideo) => 
      v.site === 'YouTube'
    );
    return video || null;
  } catch (error) {
    console.error('Error fetching videos:', error);
    return null;
  }
}

export async function searchMovies(query: string): Promise<TMDBMovie[]> {
  if (!query.trim()) return [];
  try {
    const res = await fetch(
      `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}&page=1`
    );
    if (!res.ok) throw new Error('Failed to search');
    const data = await res.json();
    return data.results || [];
  } catch (error) {
    console.error('Error searching:', error);
    return [];
  }
}

export function getImageUrl(path: string | null, size: 'original' | 'w500' | 'w300' = 'original'): string {
  if (!path) return '';
  return `https://image.tmdb.org/t/p/${size}${path}`;
}