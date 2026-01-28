import React, {useCallback, useEffect, useRef, useState} from 'react';
import {useDebounce} from "react-use";

import Search from "./components/Search.jsx";
import Spinner from "./components/Spinner.jsx";
import Card from "./components/Card.jsx";
import {getTrendingMovies, updateSearchCount} from "./appwrite.js";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const API_BASE_URL = 'https://api.themoviedb.org/3';
const API_OPTIONS = {
    method: 'GET',
    headers: {
        accept: 'application/json',
        Authorization: `Bearer ${API_KEY}`
    }
}

function getEndpoint(query= '', page = 1) {
    if (query) {
        return `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}&page=${page}`;
    } else {
        return `${API_BASE_URL}/discover/movie?sort_by=popularity.desc&page=${page}`;
    }
}

const App = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [movieList, setMovieList] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [page, setPage] = useState(1);
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
    const [trendingMovies, setTrendingMovies] = useState([]);
    const [hasMore, setHasMore] = useState(false);

    useDebounce(() => setDebouncedSearchTerm(searchTerm), 1000, [searchTerm]);

    const fetchData = async (query = '') => {
        setIsLoading(true);
        setHasMore(true);
        setPage(1);

        try {
            const endpoint = getEndpoint(query, 1);
            const response = await fetch(endpoint, API_OPTIONS);

            if (!response.ok) {
                throw new Error('Failed to fetch movies');
            }

            const data = await response.json();

            if (data.Response === 'False') {
                setMovieList([]);
                setHasMore(false);
                return;
            }

            setMovieList(data.results);
            setPage(2);

            //trending logic
            if (query && data.results.length > 0) {
                await updateSearchCount(query, data.results[0]);
            }
        } catch (e) {
            console.log(`Error ${e}`);
        } finally {
            setIsLoading(false);
        }
    }

    const fetchMoreData = async () => {
        if (isLoading || !hasMore) return;
        setIsLoading(true);

        try {
            const endpoint = getEndpoint(debouncedSearchTerm, page);
            const response = await fetch(endpoint, API_OPTIONS);

            if (!response.ok) {
                throw new Error('Failed to fetch movies');
            }

            const data = await response.json();
            setMovieList(prev => [...prev, ...(data.results || [])]);
            setPage(prev => prev + 1);

            if (!data.results || data.results.length === 0) {
                setHasMore(false);
            }
        } catch (e) {
            console.log(`Error ${e}`);
        } finally {
            setIsLoading(false);
        }
    }

    const observer = useRef(null);

    const lastMovieCardRef = useCallback(node => {
        if (isLoading) return;
        if (observer.current) observer.current.disconnect();

        observer.current = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && hasMore) {
                fetchMoreData();
            }
        });

        if (node) observer.current.observe(node);

    }, [isLoading, hasMore])

    const loadTendingMovies = async () => {
        try {
            const movies = await getTrendingMovies();
            setTrendingMovies(movies);
        } catch (e) {
            console.log(`Error fetching trending movies ${e}`);
        }
    }

    useEffect(() => {
        fetchData(debouncedSearchTerm);
    }, [debouncedSearchTerm]);

    useEffect(() => {
        loadTendingMovies();
    }, []);

    return (
        <main>
            <div className="pattern">

            </div>
            <div className="wrapper">
                <header>
                    <img src="/images/hero.png" alt="Banner"/>
                    <h1>Find <span className="text-gradient">Movies</span> You'd Like</h1>
                    <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
                </header>

                {trendingMovies.length > 0 && (
                    <section className='trending'>
                        <h2>
                            Trending Movies
                        </h2>
                        <ul>
                            {trendingMovies.map((movie, index) => (
                                <li key={movie.$id}>
                                    <p>{index + 1}</p>
                                    <img src={movie.poster_url} alt="Movie poster"/>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
                <section className="all-movies">
                    <ul>
                        {movieList.map((movie, index) => (
                            <Card key={`${movie.id}-${index}`} movie={movie} ref={movieList.length === index + 1 ? lastMovieCardRef : null}></Card>
                        ))}
                    </ul>
                    {isLoading && (
                        <Spinner/>
                    )}
                </section>
            </div>
        </main>
    )
}

export default App