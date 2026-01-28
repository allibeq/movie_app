import React, {forwardRef} from 'react';

const Card = forwardRef(
({movie: { title, poster_path, original_title, vote_average, release_date }}, ref) =>{
    return (
        <div className='movie-card' ref={ref}>
            <img src={poster_path ? `https://image.tmdb.org/t/p/w500/${poster_path}` : './images/no-movie.png'} alt=""/>
            <div className="mt-4">
                <h3>{title}</h3>
                <h4>{original_title}</h4>

                <div className="content">
                    <div className="rating">
                        <img src="/images/star.svg" alt=""/>
                        <p>{vote_average ? vote_average.toFixed(1) : 'N/A'}</p>
                    </div>
                    <span>•</span>
                    <p className="year">{release_date ? release_date.split("-")[0] : 'N/A'}</p>
                </div>
            </div>
        </div>
    );
});

export default Card;