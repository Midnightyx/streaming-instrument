'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import { 
  Play, 
  Info, 
  Plus, 
  Search, 
  X, 
  Volume2,
  VolumeX,
  Star,
  Calendar
} from 'lucide-react';
import { 
  getTrendingMovies, 
  getMovieVideos, 
  searchMovies, 
  getImageUrl,
  TMDBMovie,
  TMDBVideo 
} from '@/lib/tmdb';

// Add this temporarily at top of file
fetch(`https://api.themoviedb.org/3/trending/movie/week?api_key=${process.env.NEXT_PUBLIC_TMDB_API_KEY}`)
  .then(r => r.json())
  .then(data => console.log('API TEST:', data.results?.[0]?.title || 'ERROR:', data))
  .catch(e => console.error('API ERROR:', e));

// Register GSAP plugin
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

// --- Genre Map ---
const GENRE_MAP: Record<number, string> = {
  28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime',
  99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy', 36: 'History',
  27: 'Horror', 10402: 'Music', 9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi',
  10770: 'TV Movie', 53: 'Thriller', 10752: 'War', 37: 'Western'
};

// --- UI Components ---
const Button = ({ children, variant = 'primary', className = '', ...props }: any) => {
  const baseStyle = "px-6 py-3 font-mono text-sm tracking-widest uppercase transition-all duration-300 flex items-center gap-2";
  const variants = {
    primary: "bg-white text-black hover:bg-neutral-200 hover:scale-105",
    glass: "bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20",
  };
  return <button className={`${baseStyle} ${variants[variant as keyof typeof variants]} ${className}`} {...props}>{children}</button>;
};

const Badge = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => (
  <span className={`px-2 py-1 text-[10px] font-mono border border-white/30 text-white/80 uppercase tracking-wider ${className}`}>
    {children}
  </span>
);

const Skeleton = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse bg-neutral-800 ${className}`} />
);

// --- Hero Component ---
const Hero = ({ movie, trailerKey, isLoading }: { movie: TMDBMovie | null, trailerKey: string | null, isLoading: boolean }) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  // Text scramble effect
  useEffect(() => {
    if (!movie || !titleRef.current || isLoading) return;
    
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const originalText = movie.title.toUpperCase();
    let iterations = 0;
    
    const interval = setInterval(() => {
      if (!titleRef.current) return;
      titleRef.current.innerText = originalText
        .split("")
        .map((letter, index) => {
          if (index < iterations) return originalText[index];
          return chars[Math.floor(Math.random() * 36)];
        })
        .join("");
      
      if (iterations >= originalText.length) clearInterval(interval);
      iterations += 1/3;
    }, 30);

    return () => clearInterval(interval);
  }, [movie, isLoading]);

  // Video load delay
  useEffect(() => {
    if (!trailerKey) return;
    const timer = setTimeout(() => setIsVideoLoaded(true), 2500);
    return () => clearTimeout(timer);
  }, [trailerKey]);

  if (isLoading || !movie) {
    return (
      <div className="relative w-full h-[85vh] overflow-hidden bg-black">
        <Skeleton className="w-full h-full" />
        <div className="absolute bottom-0 left-0 w-full p-12 pb-24 space-y-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-20 w-96" />
          <Skeleton className="h-4 w-64" />
        </div>
      </div>
    );
  }

  const backdropUrl = getImageUrl(movie.backdrop_path, 'original');
  const videoUrl = trailerKey 
    ? `https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=${isMuted ? 1 : 0}&controls=0&loop=1&playlist=${trailerKey}&start=10`
    : '';

  return (
    <div className="relative w-full h-[85vh] overflow-hidden bg-black">
      {/* Background */}
      <div className="absolute inset-0 w-full h-full">
        <AnimatePresence mode="wait">
          {!isVideoLoaded || !trailerKey ? (
            <motion.div
              key="image"
              initial={{ opacity: 0, scale: 1.1 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2 }}
              className="w-full h-full"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent z-10" />
              {backdropUrl ? (
                <img 
                  src={backdropUrl} 
                  alt={movie.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-neutral-900" />
              )}
            </motion.div>
          ) : (
            <motion.div
              key="video"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 2 }}
              className="w-full h-full"
            >
              <div className="absolute inset-0 bg-black/30 z-10" />
              <iframe
                className="w-full h-full scale-110"
                src={videoUrl}
                allow="autoplay; encrypted-media"
                allowFullScreen
                title="Trailer"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Content */}
      <div className="absolute bottom-0 left-0 w-full z-20 p-12 pb-24 bg-gradient-to-t from-black via-black/80 to-transparent">
        <div className="max-w-4xl space-y-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 mb-4"
          >
            <Badge className="text-yellow-500 border-yellow-500">TOP 10</Badge>
            <span className="text-neutral-400 font-mono text-xs tracking-widest">#1 IN MOVIES TODAY</span>
          </motion.div>

          <h1 ref={titleRef} className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter text-white uppercase leading-[0.9] min-h-[1.2em]">
            {movie.title}
          </h1>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex items-center gap-4 text-sm font-mono text-neutral-300 flex-wrap"
          >
            <span className="text-green-400 font-bold text-lg">{Math.round(movie.vote_average * 10)}% Match</span>
            <span>{movie.release_date?.substring(0, 4)}</span>
            <Badge>4K HDR</Badge>
            <Badge>ATMOS</Badge>
            {movie.genre_ids.slice(0, 2).map(id => (
              <Badge key={id} className="border-neutral-600">{GENRE_MAP[id]}</Badge>
            ))}
          </motion.div>

          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="text-lg text-neutral-300 max-w-xl line-clamp-3 leading-relaxed"
          >
            {movie.overview || "No overview available."}
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
            className="flex items-center gap-4 pt-4"
          >
            <Button>
              <Play fill="black" size={20} /> Play
            </Button>
            <Button variant="glass">
              <Info size={20} /> More Info
            </Button>
            {trailerKey && (
              <button 
                onClick={() => setIsMuted(!isMuted)}
                className="p-3 rounded-full border border-white/20 hover:bg-white/10 transition-colors text-white"
              >
                {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

// --- Film Strip Component ---
const FilmStrip = ({ title, movies, onSelect, isLoading }: { 
  title: string, 
  movies: TMDBMovie[], 
  onSelect: (m: TMDBMovie) => void,
  isLoading?: boolean 
}) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (rowRef.current) {
      e.preventDefault();
      rowRef.current.scrollLeft += e.deltaY;
    }
  }, []);

  if (isLoading) {
    return (
      <div className="py-8 pl-12 space-y-4">
        <Skeleton className="h-6 w-48" />
        <div className="flex gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="w-[200px] h-[300px] flex-shrink-0 rounded-sm" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="py-8 pl-12 space-y-4 group">
      <h3 className="text-xl font-bold text-neutral-400 uppercase tracking-widest font-mono group-hover:text-white transition-colors">
        {title}
      </h3>
      
      <div 
        ref={rowRef}
        onWheel={handleWheel}
        className="flex gap-4 overflow-x-auto pb-12 pt-4 scrollbar-hide scroll-smooth"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {movies.map((movie, idx) => (
          <motion.div
            key={movie.id}
            layoutId={`movie-${movie.id}`}
            onClick={() => onSelect(movie)}
            onHoverStart={() => setHoveredId(movie.id)}
            onHoverEnd={() => setHoveredId(null)}
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ delay: idx * 0.05, duration: 0.5 }}
            className="relative flex-shrink-0 w-[200px] aspect-[2/3] cursor-pointer rounded-sm overflow-hidden bg-neutral-800"
          >
            {/* Poster */}
            <motion.div
              className="w-full h-full"
              animate={{ scale: hoveredId === movie.id ? 1.1 : 1 }}
              transition={{ duration: 0.4 }}
            >
              {movie.poster_path ? (
                <img 
                  src={getImageUrl(movie.poster_path, 'w500')} 
                  alt={movie.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              ) : (
                <div className="w-full h-full bg-neutral-800 flex items-center justify-center">
                  <span className="text-neutral-600 text-xs font-mono">NO IMAGE</span>
                </div>
              )}
            </motion.div>

            {/* Hover Overlay */}
            <AnimatePresence>
              {hoveredId === movie.id && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex flex-col justify-end p-4 z-20 bg-gradient-to-t from-black via-black/80 to-transparent"
                >
                  <div className="space-y-2">
                    <div className="flex gap-2 mb-2">
                      <button 
                        onClick={(e) => { e.stopPropagation(); }}
                        className="p-2 bg-white rounded-full text-black hover:scale-110 transition-transform"
                      >
                        <Play size={16} fill="black" />
                      </button>
                      <button 
                        onClick={(e) => { e.stopPropagation(); }}
                        className="p-2 bg-white/20 backdrop-blur-md border border-white/30 rounded-full text-white hover:bg-white/30"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                    <h4 className="text-white font-bold text-sm leading-tight line-clamp-2">{movie.title}</h4>
                    <div className="flex items-center gap-2 text-xs text-neutral-300 font-mono">
                      <Star size={12} className="text-yellow-500" />
                      <span>{movie.vote_average.toFixed(1)}</span>
                      <span className="text-neutral-500">•</span>
                      <span>{movie.release_date?.substring(0, 4)}</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// --- Movie Modal ---
const MovieModal = ({ movie, onClose }: { movie: TMDBMovie, onClose: () => void }) => {
  const [trailer, setTrailer] = useState<TMDBVideo | null>(null);

  useEffect(() => {
    getMovieVideos(movie.id).then(setTrailer);
  }, [movie.id]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 bg-black/90 backdrop-blur-md overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        layoutId={`movie-${movie.id}`}
        className="relative w-full max-w-5xl bg-[#141414] rounded-lg overflow-hidden shadow-2xl border border-white/10 my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Hero */}
        <div className="relative h-[40vh] md:h-[50vh] w-full bg-neutral-800">
          {trailer ? (
            <iframe
              className="w-full h-full"
              src={`https://www.youtube.com/embed/${trailer.key}?autoplay=0&controls=1`}
              allow="encrypted-media"
              allowFullScreen
              title="Trailer"
            />
          ) : movie.backdrop_path ? (
            <img 
              src={getImageUrl(movie.backdrop_path, 'original')} 
              className="w-full h-full object-cover"
              alt={movie.title}
            />
          ) : null}
          
          <div className="absolute inset-0 bg-gradient-to-t from-[#141414] to-transparent" />
          
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-black/50 rounded-full text-white hover:bg-white hover:text-black transition-colors z-10"
          >
            <X size={24} />
          </button>
          
          <div className="absolute bottom-0 left-0 p-8 md:p-12 w-full">
            <h2 className="text-3xl md:text-5xl font-black text-white mb-4">{movie.title}</h2>
            <div className="flex gap-3">
              <Button className="bg-white text-black text-xs py-2 px-4">
                <Play fill="black" size={16} /> Play
              </Button>
              <Button variant="glass" className="text-xs py-2 px-4">
                <Plus size={16} /> My List
              </Button>
            </div>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-8 md:p-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-4 text-sm font-mono flex-wrap">
              <span className="text-green-400 font-bold text-lg">{Math.round(movie.vote_average * 10)}% Match</span>
              <span className="text-neutral-400">{movie.release_date}</span>
              <Badge>HD</Badge>
              <Badge>5.1</Badge>
            </div>
            <p className="text-base text-neutral-300 leading-relaxed">{movie.overview || "No overview available."}</p>
          </div>
          
          <div className="space-y-3 text-sm text-neutral-400 font-mono">
            <div>
              <span className="text-neutral-600 block text-xs mb-1">Genres</span>
              <span className="text-white">
                {movie.genre_ids.map(id => GENRE_MAP[id]).filter(Boolean).join(", ")}
              </span>
            </div>
            <div>
              <span className="text-neutral-600 block text-xs mb-1">Release Date</span>
              <span className="text-white flex items-center gap-2">
                <Calendar size={12} /> {movie.release_date}
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

// --- Search Overlay ---
const SearchOverlay = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<TMDBMovie[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen && inputRef.current) inputRef.current.focus();
  }, [isOpen]);

  useEffect(() => {
    const timeout = setTimeout(async () => {
      if (query.trim()) {
        setIsSearching(true);
        const data = await searchMovies(query);
        setResults(data);
        setIsSearching(false);
      } else {
        setResults([]);
      }
    }, 300);

    return () => clearTimeout(timeout);
  }, [query]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[90] bg-black/95 flex flex-col items-center pt-24 md:pt-32 px-4"
        >
          <div className="w-full max-w-5xl relative">
            <motion.div
              initial={{ width: "60%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="relative"
            >
              <Search className="absolute left-0 top-1/2 -translate-y-1/2 text-neutral-500" size={32} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search titles, genres, people..."
                className="w-full bg-transparent border-b-2 border-neutral-700 text-3xl md:text-5xl font-black text-white py-4 pl-12 focus:outline-none focus:border-white placeholder-neutral-700 font-mono"
              />
              <button 
                onClick={onClose} 
                className="absolute right-0 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white transition-colors"
              >
                <X size={32} />
              </button>
            </motion.div>
          </div>

          {/* Search Results */}
          <div className="w-full max-w-5xl mt-12 overflow-y-auto max-h-[60vh]">
            {isSearching ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => (
                  <Skeleton key={i} className="aspect-[2/3] rounded" />
                ))}
              </div>
            ) : results.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {results.map((movie, i) => (
                  <motion.div
                    key={movie.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="aspect-[2/3] bg-neutral-800 rounded cursor-pointer hover:scale-105 transition-transform overflow-hidden relative group"
                  >
                    {movie.poster_path ? (
                      <img 
                        src={getImageUrl(movie.poster_path, 'w300')} 
                        alt={movie.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-neutral-600 text-xs text-center p-2">
                        {movie.title}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Play className="text-white" size={40} fill="white" />
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : query.trim() ? (
              <p className="text-neutral-500 font-mono text-center mt-12">No results found for "{query}"</p>
            ) : (
              <div className="text-neutral-600 font-mono mt-12 space-y-2">
                <p className="text-sm uppercase tracking-widest">Popular Searches</p>
                <div className="flex gap-2 flex-wrap">
                  {['Dune', 'Inception', 'Interstellar', 'The Matrix', 'Blade Runner'].map(term => (
                    <button 
                      key={term}
                      onClick={() => setQuery(term)}
                      className="px-4 py-2 border border-neutral-700 hover:border-white hover:text-white transition-colors text-sm"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// --- Main App ---
export default function StreamingApp() {
  const [movies, setMovies] = useState<TMDBMovie[]>([]);
  const [heroMovie, setHeroMovie] = useState<TMDBMovie | null>(null);
  const [trailerKey, setTrailerKey] = useState<string | null>(null);
  const [selectedMovie, setSelectedMovie] = useState<TMDBMovie | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [scrolled, setScrolled] = useState(false);

  // Fetch trending movies
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      const trending = await getTrendingMovies();
      
      if (trending.length > 0) {
        setMovies(trending);
        setHeroMovie(trending[0]);
        
        // Get trailer for hero
        const video = await getMovieVideos(trending[0].id);
        if (video) setTrailerKey(video.key);
      }
      setIsLoading(false);
    };
    
    loadData();
  }, []);

  // Scroll handler
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Split movies into rows
  const row1 = movies.slice(0, 10);
  const row2 = movies.slice(10, 20);

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-yellow-500 selection:text-black font-sans overflow-x-hidden">
      {/* Navigation */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-500 px-6 md:px-12 py-4 md:py-6 flex items-center justify-between ${scrolled ? 'bg-black/90 backdrop-blur-md py-3 md:py-4' : 'bg-gradient-to-b from-black/80 to-transparent'}`}>
        <div className="flex items-center gap-6 md:gap-12">
          <h1 className="text-xl md:text-2xl font-black tracking-tighter font-mono text-red-600">BRUTALIST</h1>
          <div className="hidden md:flex gap-8 text-sm font-medium text-neutral-300">
            <a href="#" className="hover:text-white transition-colors">Home</a>
            <a href="#" className="hover:text-white transition-colors">Series</a>
            <a href="#" className="hover:text-white transition-colors">Films</a>
            <a href="#" className="hover:text-white transition-colors">New & Popular</a>
          </div>
        </div>
        <div className="flex items-center gap-4 md:gap-6">
          <button 
            onClick={() => setIsSearchOpen(true)} 
            className="text-neutral-300 hover:text-white transition-colors"
          >
            <Search size={20} />
          </button>
          <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-600 rounded-sm" />
        </div>
      </nav>

      <LayoutGroup>
        <main>
          <Hero movie={heroMovie} trailerKey={trailerKey} isLoading={isLoading} />
          
          <div className="-mt-24 relative z-10 space-y-2 pb-24">
            <FilmStrip 
              title="Trending Now" 
              movies={row1} 
              onSelect={setSelectedMovie}
              isLoading={isLoading}
            />
            <FilmStrip 
              title="Top Rated" 
              movies={row2} 
              onSelect={setSelectedMovie}
              isLoading={isLoading}
            />
          </div>
        </main>

        <AnimatePresence>
          {selectedMovie && (
            <MovieModal movie={selectedMovie} onClose={() => setSelectedMovie(null)} />
          )}
        </AnimatePresence>
      </LayoutGroup>

      <SearchOverlay isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    
     console.log('Movies loaded:', movies.length);
     console.log('Hero movie:', heroMovie?.title);
     console.log('API Key:', process.env.NEXT_PUBLIC_TMDB_API_KEY?.slice(0, 5) + '...');

      

      {/* Footer */}
      <footer className="py-16 px-6 md:px-12 border-t border-white/5 bg-black text-neutral-600 text-xs md:text-sm font-mono">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1 space-y-4">
            <h4 className="text-white font-bold text-sm">THE INSTRUMENT</h4>
            <p className="max-w-xs">Designed with precision. Engineered for immersion.</p>
          </div>
          <div>
            <ul className="space-y-2">
              <li className="hover:text-white cursor-pointer">Audio Description</li>
              <li className="hover:text-white cursor-pointer">Investor Relations</li>
              <li className="hover:text-white cursor-pointer">Legal Notices</li>
            </ul>
          </div>
          <div>
            <ul className="space-y-2">
              <li className="hover:text-white cursor-pointer">Help Center</li>
              <li className="hover:text-white cursor-pointer">Jobs</li>
              <li className="hover:text-white cursor-pointer">Cookie Preferences</li>
            </ul>
          </div>
          <div>
            <ul className="space-y-2">
              <li className="hover:text-white cursor-pointer">Gift Cards</li>
              <li className="hover:text-white cursor-pointer">Terms of Use</li>
              <li className="hover:text-white cursor-pointer">Privacy</li>
            </ul>
          </div>
        </div>
        <div className="mt-12 text-center text-neutral-700">
          &copy; 2024 Brutalist Streaming Systems. All rights reserved.
        </div>
      </footer>
    </div>
  );
}