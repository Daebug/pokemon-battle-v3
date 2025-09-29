import React, { useState, useEffect } from 'react'
import { usePokemon } from '../context/PokemonContext'
import PokemonCard from './PokemonCard'
import { fetchPokemonTypes, searchPokemon } from '../services/pokemonApi'

const PokemonList = () => {
  const { pokemonList, loadPokemonList, loading, error, offset, limit, total } = usePokemon()
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [selectedType, setSelectedType] = useState('')
  const [types, setTypes] = useState([])
  const [typesLoading, setTypesLoading] = useState(false)

  // Load Pokemon types for filtering
  useEffect(() => {
    const loadTypes = async () => {
      setTypesLoading(true)
      try {
        const typesData = await fetchPokemonTypes()
        setTypes(typesData)
      } catch (error) {
        console.error('Error loading Pokemon types:', error)
      } finally {
        setTypesLoading(false)
      }
    }

    loadTypes()
  }, [])

  // Handle search input change
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value)
  }

  // Handle type filter change
  const handleTypeChange = (e) => {
    setSelectedType(e.target.value)
  }

  // Perform search when search button is clicked
  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setIsSearching(false)
      return
    }
    
    setIsSearching(true)
    try {
      const results = await searchPokemon(searchQuery)
      setSearchResults(results.results)
    } catch (error) {
      console.error('Error searching Pokemon:', error)
    }
  }

  // Clear search results and reset to normal list view
  const handleClearSearch = () => {
    setSearchQuery('')
    setIsSearching(false)
    setSearchResults([])
  }

  // Handle pagination
  const handlePreviousPage = () => {
    if (offset - limit >= 0) {
      loadPokemonList(offset - limit, limit)
      window.scrollTo(0, 0)
    }
  }

  const handleNextPage = () => {
    if (offset + limit < total) {
      loadPokemonList(offset + limit, limit)
      window.scrollTo(0, 0)
    }
  }

  // Display loading spinner while fetching data
  if (loading && !isSearching && pokemonList.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-red-500"></div>
      </div>
    )
  }

  // Display error message if there's an error
  if (error && !isSearching) {
    return (
      <div className="text-center text-red-600 p-8">
        <p className="text-xl font-semibold">Error</p>
        <p>{error}</p>
        <button 
          className="mt-4 bg-red-600 text-white py-2 px-4 rounded hover:bg-red-700"
          onClick={() => loadPokemonList()}
        >
          Try Again
        </button>
      </div>
    )
  }

  // Determine which Pokemon list to display
  const displayedPokemon = isSearching ? searchResults : pokemonList

  return (
    <div>
      {/* Search and Filter Section */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-grow">
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
              Search Pokémon
            </label>
            <div className="flex">
              <input
                type="text"
                id="search"
                placeholder="Enter Pokemon name..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="flex-grow rounded-l border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
              />
              <button
                onClick={handleSearch}
                className="bg-red-600 text-white px-4 py-2 rounded-r hover:bg-red-700"
              >
                Search
              </button>
            </div>
          </div>
          
          <div className="md:w-1/4">
            <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">
              Filter by Type
            </label>
            <select
              id="type"
              value={selectedType}
              onChange={handleTypeChange}
              className="w-full rounded border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
              disabled={typesLoading}
            >
              <option value="">All Types</option>
              {types.map(type => (
                <option key={type.name} value={type.name} className="capitalize">
                  {type.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        
        {isSearching && (
          <div className="mt-4 flex justify-between items-center">
            <p className="text-sm text-gray-600">
              {searchResults.length === 0 
                ? 'No Pokemon found' 
                : `Found ${searchResults.length} Pokemon`}
            </p>
            <button
              onClick={handleClearSearch}
              className="text-red-600 hover:text-red-800 text-sm font-medium"
            >
              Clear Search
            </button>
          </div>
        )}
      </div>

      {/* Pokemon Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {displayedPokemon.map(pokemon => (
          <PokemonCard key={pokemon.name} pokemon={pokemon} />
        ))}
      </div>

      {/* Pagination - Only show if not searching */}
      {!isSearching && (
        <div className="mt-8 flex justify-center">
          <div className="flex items-center space-x-4">
            <button
              onClick={handlePreviousPage}
              disabled={offset === 0}
              className={`px-4 py-2 rounded ${
                offset === 0
                  ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                  : 'bg-red-600 text-white hover:bg-red-700'
              }`}
            >
              Previous
            </button>
            
            <span className="text-gray-700">
              {offset + 1}-{Math.min(offset + limit, total)} of {total}
            </span>
            
            <button
              onClick={handleNextPage}
              disabled={offset + limit >= total}
              className={`px-4 py-2 rounded ${
                offset + limit >= total
                  ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                  : 'bg-red-600 text-white hover:bg-red-700'
              }`}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default PokemonList