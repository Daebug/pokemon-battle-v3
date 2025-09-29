import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { usePokemon } from '../context/PokemonContext'

const TeamManager = () => {
  const { 
    team, 
    loadTeam, 
    removePokemonFromTeam, 
    loading, 
    error,
    setSelectedPokemon 
  } = usePokemon()
  
  const [removingId, setRemovingId] = React.useState(null)

  // Load team data when component mounts
  useEffect(() => {
    loadTeam()
  }, [loadTeam])

  // Handle remove Pokemon from team
  const handleRemove = async (pokemonId) => {
    setRemovingId(pokemonId)
    await removePokemonFromTeam(pokemonId)
    setRemovingId(null)
  }

  // If team is loading
  if (loading && team.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-red-500"></div>
      </div>
    )
  }

  // If there was an error
  if (error) {
    return (
      <div className="text-center text-red-600 p-8">
        <p className="text-xl font-semibold">Error</p>
        <p>{error}</p>
        <button 
          className="mt-4 bg-red-600 text-white py-2 px-4 rounded hover:bg-red-700"
          onClick={() => loadTeam()}
        >
          Try Again
        </button>
      </div>
    )
  }

  // Empty team state
  if (team.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <h2 className="text-2xl font-bold mb-4">Your Team is Empty</h2>
        <p className="text-gray-600 mb-6">
          You can add up to 6 Pokémon to your team from the Pokédex.
        </p>
        <Link
          to="/"
          className="inline-block px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
        >
          Browse Pokédex
        </Link>
      </div>
    )
  }

  // Calculate how many empty slots are left
  const emptySlots = 6 - team.length
  const emptySlotArray = Array(emptySlots).fill(null)

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Your Pokémon Team ({team.length}/6)</h1>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {/* Team Pokemon */}
        {team.map(pokemon => (
          <div key={pokemon.id} className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="relative">
              <Link to={`/pokemon/${pokemon.id}`}>
                <img 
                  src={pokemon.sprite} 
                  alt={pokemon.name}
                  className="w-full h-48 object-contain bg-gray-100 p-4"
                />
              </Link>
            </div>
            
            <div className="p-4">
              <Link to={`/pokemon/${pokemon.id}`}>
                <h3 className="text-lg font-semibold capitalize mb-2">{pokemon.name}</h3>
              </Link>
              
              <div className="flex mb-4 gap-2">
                {pokemon.types.map(typeInfo => (
                  <span 
                    key={typeInfo.type.name} 
                    className={`pokemon-type-${typeInfo.type.name} text-white text-xs px-3 py-1 rounded-full capitalize`}
                  >
                    {typeInfo.type.name}
                  </span>
                ))}
              </div>
              
              <div className="flex justify-between items-center">
                <button
                  onClick={() => handleRemove(pokemon.id)}
                  disabled={removingId === pokemon.id}
                  className="text-sm px-3 py-1 bg-red-100 text-red-600 rounded hover:bg-red-200"
                >
                  {removingId === pokemon.id ? (
                    <span className="flex items-center">
                      <svg className="animate-spin -ml-1 mr-1 h-4 w-4 text-red-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Removing...
                    </span>
                  ) : (
                    'Remove'
                  )}
                </button>
                
                <Link 
                  to="/battle"
                  onClick={() => setSelectedPokemon(pokemon)}
                  className="text-sm px-3 py-1 bg-blue-100 text-blue-600 rounded hover:bg-blue-200"
                >
                  Battle
                </Link>
              </div>
            </div>
          </div>
        ))}
        
        {/* Empty slots */}
        {emptySlotArray.map((_, index) => (
          <div key={`empty-${index}`} className="bg-white bg-opacity-50 rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center p-8">
            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <p className="text-gray-500 text-center">Empty Slot</p>
            <Link
              to="/"
              className="mt-4 text-sm text-red-600 hover:text-red-800"
            >
              Add Pokémon
            </Link>
          </div>
        ))}
      </div>
      
      {team.length > 0 && (
        <div className="mt-8 text-center">
          <Link
            to="/battle"
            className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Go to Battle Arena
          </Link>
        </div>
      )}
    </div>
  )
}

export default TeamManager