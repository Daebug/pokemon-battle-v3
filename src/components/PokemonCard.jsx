import React from 'react'
import { Link } from 'react-router-dom'
import { usePokemon } from '../context/PokemonContext'

const PokemonCard = ({ pokemon, showAddButton = true }) => {
  const { loadPokemonDetails, pokemonDetails, addPokemonToTeam, team, error, clearError } = usePokemon()
  const [isLoading, setIsLoading] = React.useState(false)
  const [message, setMessage] = React.useState('')

  // Extract Pokemon ID from URL
  const getPokemonId = () => {
    const urlParts = pokemon.url.split('/')
    return urlParts[urlParts.length - 2]
  }

  const id = pokemon.id || getPokemonId()
  const details = pokemonDetails[id]

  // Load Pokemon details if not already loaded
  React.useEffect(() => {
    if (!details) {
      loadPokemonDetails(id)
    }
  }, [id, details, loadPokemonDetails])

  // Handle adding Pokemon to team
  const handleAddToTeam = async () => {
    if (!details) return
    
    setIsLoading(true)
    try {
      const success = await addPokemonToTeam(details)
      if (success) {
        setMessage('Added to team!')
        setTimeout(() => setMessage(''), 3000)
      }
    } catch (error) {
      setMessage(error.message)
      setTimeout(() => setMessage(''), 3000)
    } finally {
      setIsLoading(false)
    }
  }

  // Clear any error messages when component unmounts
  React.useEffect(() => {
    return () => {
      if (error) clearError()
    }
  }, [error, clearError])

  // If details haven't loaded yet
  if (!details) {
    return (
      <div className="bg-white rounded-lg shadow-md p-4 h-60 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500"></div>
      </div>
    )
  }

  // Format Pokemon ID with leading zeros
  const formattedId = `#${String(id).padStart(3, '0')}`
  
  // Get Pokemon types
  const types = details.types.map(typeInfo => typeInfo.type.name)
  
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden transition transform hover:scale-105 hover:shadow-lg">
      <Link to={`/pokemon/${id}`} className="block">
        <div className="relative">
          <img 
            src={details.sprites.other['official-artwork'].front_default || details.sprites.front_default} 
            alt={details.name}
            className="w-full h-40 object-contain bg-gray-100 p-2"
          />
          <span className="absolute top-2 right-2 bg-gray-800 text-white text-xs px-2 py-1 rounded">
            {formattedId}
          </span>
        </div>
        
        <div className="p-4">
          <h3 className="text-lg font-semibold capitalize">{details.name}</h3>
          
          <div className="flex mt-2 gap-2">
            {types.map(type => (
              <span 
                key={type} 
                className={`pokemon-type-${type} text-white text-xs px-3 py-1 rounded-full capitalize`}
              >
                {type}
              </span>
            ))}
          </div>
        </div>
      </Link>
      
      {showAddButton && (
        <div className="px-4 pb-4">
          <button
            onClick={handleAddToTeam}
            disabled={isLoading || team.some(p => p.id === details.id) || team.length >= 6}
            className={`w-full py-2 px-4 rounded ${
              team.some(p => p.id === details.id)
                ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                : team.length >= 6
                ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                : 'bg-red-600 text-white hover:bg-red-700'
            }`}
          >
            {isLoading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Loading...
              </span>
            ) : team.some(p => p.id === details.id) ? (
              'Already in team'
            ) : team.length >= 6 ? (
              'Team is full'
            ) : (
              'Add to team'
            )}
          </button>
          
          {message && (
            <div className={`mt-2 text-center text-sm ${message.includes('Error') ? 'text-red-600' : 'text-green-600'}`}>
              {message}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default PokemonCard