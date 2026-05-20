export interface Movie {
  imdbID: string;
  Title: string;
  Year: string;
  Type: "movie" | "series" | "episode";
  Poster: string; // direct URL or "N/A"
  // Populated on detail fetch
  Plot?: string;
  Genre?: string;
  imdbRating?: string;
  Runtime?: string;
  Director?: string;
  Actors?: string;
  Rated?: string;
  Language?: string;
  Country?: string;
  Awards?: string;
  Ratings?: Array<{ Source: string; Value: string }>;
  Response?: string;
}

export interface Board {
  id: string;
  name: string;
  description: string;
  movies: Movie[];
  createdAt: string;
}
