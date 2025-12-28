import React, { useState, useEffect } from 'react';
import { Film, Star, TrendingUp, Users, Search, Heart, X } from 'lucide-react';

const MovieRecommendationSystem = () => {
  const [movies, setMovies] = useState([]);
  const [userRatings, setUserRatings] = useState({});
  const [recommendations, setRecommendations] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('browse');
  const [likedMovies, setLikedMovies] = useState(new Set());

  const movieDatabase = [
    { id: 1, title: "The Shawshank Redemption", genre: "Drama", year: 1994, rating: 9.3, description: "Two imprisoned men bond over years, finding redemption.", tags: ["prison", "friendship", "hope"] },
    { id: 2, title: "The Dark Knight", genre: "Action", year: 2008, rating: 9.0, description: "Batman faces the Joker in Gotham's darkest hour.", tags: ["superhero", "crime", "thriller"] },
    { id: 3, title: "Inception", genre: "Sci-Fi", year: 2010, rating: 8.8, description: "A thief enters dreams to plant ideas.", tags: ["dreams", "heist", "mind-bending"] },
    { id: 4, title: "Pulp Fiction", genre: "Crime", year: 1994, rating: 8.9, description: "Interconnected stories of LA criminals.", tags: ["nonlinear", "violence", "dialogue"] },
    { id: 5, title: "Forrest Gump", genre: "Drama", year: 1994, rating: 8.8, description: "A simple man witnesses key historical events.", tags: ["life", "history", "heartwarming"] },
    { id: 6, title: "The Matrix", genre: "Sci-Fi", year: 1999, rating: 8.7, description: "A hacker discovers reality is a simulation.", tags: ["cyberpunk", "action", "philosophy"] },
    { id: 7, title: "Goodfellas", genre: "Crime", year: 1990, rating: 8.7, description: "Rise and fall of a mob associate.", tags: ["mafia", "biography", "violence"] },
    { id: 8, title: "Interstellar", genre: "Sci-Fi", year: 2014, rating: 8.6, description: "Astronauts search for humanity's new home.", tags: ["space", "time", "family"] },
    { id: 9, title: "The Silence of the Lambs", genre: "Thriller", year: 1991, rating: 8.6, description: "FBI trainee seeks help from cannibal.", tags: ["serial-killer", "psychological", "suspense"] },
    { id: 10, title: "Saving Private Ryan", genre: "War", year: 1998, rating: 8.6, description: "Soldiers search for paratrooper behind enemy lines.", tags: ["wwii", "sacrifice", "combat"] },
    { id: 11, title: "The Green Mile", genre: "Drama", year: 1999, rating: 8.6, description: "Death row guard meets man with special gift.", tags: ["prison", "supernatural", "emotional"] },
    { id: 12, title: "Parasite", genre: "Thriller", year: 2019, rating: 8.5, description: "Poor family schemes to work for wealthy household.", tags: ["class", "dark-comedy", "twist"] },
    { id: 13, title: "The Lion King", genre: "Animation", year: 1994, rating: 8.5, description: "Lion cub flees after father's death, returns as king.", tags: ["disney", "coming-of-age", "musical"] },
    { id: 14, title: "Gladiator", genre: "Action", year: 2000, rating: 8.5, description: "Roman general becomes gladiator for revenge.", tags: ["rome", "revenge", "epic"] },
    { id: 15, title: "The Departed", genre: "Crime", year: 2006, rating: 8.5, description: "Cop and mole try to identify each other.", tags: ["undercover", "boston", "betrayal"] }
  ];

  useEffect(() => {
    setMovies(movieDatabase);
  }, []);

  const getContentBasedRecommendations = () => {
    if (likedMovies.size === 0) return [];
    
    const likedMovieObjects = movies.filter(m => likedMovies.has(m.id));
    const likedGenres = likedMovieObjects.map(m => m.genre);
    const likedTags = likedMovieObjects.flatMap(m => m.tags);
    
    return movies
      .filter(m => !likedMovies.has(m.id))
      .map(movie => {
        let score = 0;
        if (likedGenres.includes(movie.genre)) score += 3;
        movie.tags.forEach(tag => {
          if (likedTags.includes(tag)) score += 1;
        });
        return { ...movie, score };
      })
      .filter(m => m.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);
  };

  const getCollaborativeRecommendations = () => {
    const ratedMovies = Object.keys(userRatings);
    if (ratedMovies.length === 0) return [];

    const avgUserRating = Object.values(userRatings).reduce((a, b) => a + b, 0) / ratedMovies.length;
    
    return movies
      .filter(m => !userRatings[m.id])
      .map(movie => {
        const similarityScore = movie.rating - Math.abs(movie.rating - avgUserRating);
        return { ...movie, score: similarityScore };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);
  };

  const getHybridRecommendations = () => {
    const contentBased = getContentBasedRecommendations();
    const collaborative = getCollaborativeRecommendations();
    
    const combined = [...contentBased, ...collaborative];
    const uniqueMovies = Array.from(new Map(combined.map(m => [m.id, m])).values());
    
    return uniqueMovies.sort((a, b) => (b.score || 0) - (a.score || 0)).slice(0, 6);
  };

  useEffect(() => {
    if (activeTab === 'recommendations') {
      setRecommendations(getHybridRecommendations());
    }
  }, [userRatings, likedMovies, activeTab]);

  const handleRating = (movieId, rating) => {
    setUserRatings(prev => ({ ...prev, [movieId]: rating }));
  };

  const toggleLike = (movieId) => {
    setLikedMovies(prev => {
      const newSet = new Set(prev);
      if (newSet.has(movieId)) {
        newSet.delete(movieId);
      } else {
        newSet.add(movieId);
      }
      return newSet;
    });
  };

  const filteredMovies = movies.filter(movie => {
    const matchesGenre = selectedGenre === 'All' || movie.genre === selectedGenre;
    const matchesSearch = movie.title.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesGenre && matchesSearch;
  });

  const genres = ['All', ...new Set(movies.map(m => m.genre))];

  const MovieCard = ({ movie, showScore }) => (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow">
      <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-32 flex items-center justify-center">
        <Film className="w-16 h-16 text-white opacity-50" />
      </div>
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold text-lg">{movie.title}</h3>
          <button
            onClick={() => toggleLike(movie.id)}
            className="text-red-500 hover:scale-110 transition-transform"
          >
            <Heart className={likedMovies.has(movie.id) ? "fill-current" : ""} size={20} />
          </button>
        </div>
        <p className="text-gray-600 text-sm mb-2">{movie.description}</p>
        <div className="flex items-center justify-between mb-3">
          <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">{movie.genre}</span>
          <span className="text-gray-500 text-sm">{movie.year}</span>
        </div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center">
            <Star className="w-4 h-4 text-yellow-500 fill-current" />
            <span className="ml-1 text-sm font-semibold">{movie.rating}</span>
          </div>
          {showScore && movie.score && (
            <span className="text-xs text-green-600 font-semibold">Match: {movie.score.toFixed(1)}</span>
          )}
        </div>
        <div className="flex gap-1 mb-3">
          {[1, 2, 3, 4, 5].map(star => (
            <button
              key={star}
              onClick={() => handleRating(movie.id, star)}
              className="focus:outline-none"
            >
              <Star
                className={`w-5 h-5 ${
                  userRatings[movie.id] >= star
                    ? 'text-yellow-500 fill-current'
                    : 'text-gray-300'
                }`}
              />
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1">
          {movie.tags.map(tag => (
            <span key={tag} className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-6">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Film className="w-12 h-12 text-purple-600 mr-3" />
            <h1 className="text-4xl font-bold text-gray-800">Movie Recommendation System</h1>
          </div>
          <p className="text-gray-600">Discover your next favorite movie with AI-powered recommendations</p>
        </header>

        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <div className="flex gap-4 mb-6 border-b">
            <button
              onClick={() => setActiveTab('browse')}
              className={`pb-3 px-4 font-semibold flex items-center gap-2 ${
                activeTab === 'browse'
                  ? 'border-b-2 border-purple-600 text-purple-600'
                  : 'text-gray-500'
              }`}
            >
              <Search size={20} />
              Browse Movies
            </button>
            <button
              onClick={() => setActiveTab('recommendations')}
              className={`pb-3 px-4 font-semibold flex items-center gap-2 ${
                activeTab === 'recommendations'
                  ? 'border-b-2 border-purple-600 text-purple-600'
                  : 'text-gray-500'
              }`}
            >
              <TrendingUp size={20} />
              Recommendations
            </button>
            <button
              onClick={() => setActiveTab('liked')}
              className={`pb-3 px-4 font-semibold flex items-center gap-2 ${
                activeTab === 'liked'
                  ? 'border-b-2 border-purple-600 text-purple-600'
                  : 'text-gray-500'
              }`}
            >
              <Heart size={20} />
              Liked ({likedMovies.size})
            </button>
          </div>

          {activeTab === 'browse' && (
            <>
              <div className="mb-6">
                <div className="relative mb-4">
                  <Search className="absolute left-3 top-3 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Search movies..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  {genres.map(genre => (
                    <button
                      key={genre}
                      onClick={() => setSelectedGenre(genre)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                        selectedGenre === genre
                          ? 'bg-purple-600 text-white'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      {genre}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredMovies.map(movie => (
                  <MovieCard key={movie.id} movie={movie} showScore={false} />
                ))}
              </div>
            </>
          )}

          {activeTab === 'recommendations' && (
            <div>
              {recommendations.length > 0 ? (
                <>
                  <div className="mb-6 p-4 bg-purple-50 rounded-lg">
                    <h2 className="text-xl font-bold text-purple-800 mb-2">Your Personalized Recommendations</h2>
                    <p className="text-gray-700">Based on your ratings and liked movies, we think you will enjoy these:</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {recommendations.map(movie => (
                      <MovieCard key={movie.id} movie={movie} showScore={true} />
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-700 mb-2">No Recommendations Yet</h3>
                  <p className="text-gray-500">Start rating movies or liking them to get personalized recommendations!</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'liked' && (
            <div>
              {likedMovies.size > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {movies.filter(m => likedMovies.has(m.id)).map(movie => (
                    <MovieCard key={movie.id} movie={movie} showScore={false} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Heart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-700 mb-2">No Liked Movies</h3>
                  <p className="text-gray-500">Click the heart icon on movies you like to save them here!</p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="bg-purple-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
                <Star className="text-purple-600" size={32} />
              </div>
              <h3 className="font-semibold mb-2">Rate Movies</h3>
              <p className="text-gray-600 text-sm">Rate movies you have watched to help us understand your preferences</p>
            </div>
            <div className="text-center">
              <div className="bg-pink-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
                <Heart className="text-pink-600" size={32} />
              </div>
              <h3 className="font-semibold mb-2">Like Content</h3>
              <p className="text-gray-600 text-sm">Like movies to build your collection and improve recommendations</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-3">
                <TrendingUp className="text-blue-600" size={32} />
              </div>
              <h3 className="font-semibold mb-2">Get Recommendations</h3>
              <p className="text-gray-600 text-sm">Receive personalized suggestions using hybrid recommendation algorithms</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MovieRecommendationSystem;