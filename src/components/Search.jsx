function Search({searchTerm, setSearchTerm}) {
    return(
        <div className="search">
            <div>
                <img src="/images/search.svg" alt="search"/>
                <input type="text"
                       placeholder="Search..."
                       className="search-input"
                       value={searchTerm}
                       onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
        </div>
    )
}

export default Search;