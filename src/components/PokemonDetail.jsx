import React, { useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { usePokemon } from '../context/PokemonContext'

const PokemonDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const {
    loadPokemonDetails,
    pokemonDetails,
    addPokemonToTeam,
    team,
    loading,
    error,
    setSelectedPokemon
  } = usePokemon()
  
  const [addingToTeam, setAddingToTeam] = React.useState(false)
  const [message, setMessage] = React.useState('')

  const pokemon = pokemonDetails[id]

  // Load Pokemon details
  useEffect(() => {
    if (!pokemon) {
      loadPokemonDetails(id)
    }
  }, [id, pokemon, loadPokemonDetails])

  // Handle adding Pokemon to team
  const handleAddToTeam = async () => {
    if (!pokemon) return
    
    setAddingToTeam(true)
    try {
      const success = await addPokemonToTeam(pokemon)
      if (success) {
        setMessage('Added to team!')
        setTimeout(() => setMessage(''), 3000)
      }
    } catch (error) {
      setMessage(error.message)
      setTimeout(() => setMessage(''), 3000)
    } finally {
      setAddingToTeam(false)
    }
  }

  // Handle selecting Pokemon for battle
  const handleSelectForBattle = () => {
    setSelectedPokemon(pokemon)
    navigate('/battle')
  }

  // If Pokemon is loading
  if (loading || !pokemon) {
    return (
      <div className="flex justify-center items-center min-h-screen -mt-16">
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
          onClick={() => loadPokemonDetails(id)}
        >
          Try Again
        </button>
      </div>
    )
  }

  // Format Pokemon ID with leading zeros
  const formattedId = `#${String(pokemon.id).padStart(3, '0')}`

  return (
    <div>
      <div className="flex items-center mb-6">
        <Link to="/" className="text-red-600 hover:text-red-800 mr-2">
          ← Back to Pokédex
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Header with Pokemon name and ID */}
        <div className="bg-red-600 text-white p-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold capitalize">{pokemon.name}</h1>
          <span className="text-xl">{formattedId}</span>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Pokemon Image */}
            <div className="flex flex-col items-center">
              <img
                src={pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default}
                alt={pokemon.name}
                className="w-64 h-64 object-contain bg-gray-100 rounded-lg"
              />
              
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {pokemon.types.map(typeInfo => (
                  <span
                    key={typeInfo.type.name}
                    className={`pokemon-type-${typeInfo.type.name} text-white text-sm px-4 py-1 rounded-full capitalize`}
                  >
                    {typeInfo.type.name}
                  </span>
                ))}
              </div>
              
              <div className="mt-6 w-full flex flex-col gap-3">
                <button
                  onClick={handleAddToTeam}
                  disabled={addingToTeam || team.some(p => p.id === pokemon.id) || team.length >= 6}
                  className={`w-full py-2 px-4 rounded ${
                    team.some(p => p.id === pokemon.id)
                      ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                      : team.length >= 6
                      ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                      : 'bg-red-600 text-white hover:bg-red-700'
                  }`}
                >
                  {addingToTeam ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Adding...
                    </span>
                  ) : team.some(p => p.id === pokemon.id) ? (
                    'Already in team'
                  ) : team.length >= 6 ? (
                    'Team is full'
                  ) : (
                    'Add to team'
                  )}
                </button>
                
                <button
                  onClick={handleSelectForBattle}
                  className="w-full py-2 px-4 rounded bg-blue-600 text-white hover:bg-blue-700"
                >
                  Select for Battle
                </button>
              </div>
              
              {message && (
                <div className={`mt-4 text-center text-sm ${message.includes('Error') ? 'text-red-600' : 'text-green-600'}`}>
                  {message}
                </div>
              )}
            </div>

            {/* Pokemon Stats and Info */}
            <div>
              <div className="mb-6">
                <h2 className="text-xl font-semibold mb-3">Base Stats</h2>
                <div className="space-y-3">
                  {pokemon.stats.map(stat => (
                    <div key={stat.stat.name} className="w-full">
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium capitalize">
                          {stat.stat.name.replace('-', ' ')}
                        </span>
                        <span className="text-sm font-medium">{stat.base_stat}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div
                          className="bg-red-600 h-2.5 rounded-full"
                          style={{ width: `${Math.min(100, (stat.base_stat / 255) * 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Physical</h3>
                  <ul className="space-y-2">
                    <li className="flex justify-between">
                      <span className="text-gray-600">Height:</span>
                      <span>{(pokemon.height / 10).toFixed(1)} m</span>
                    </li>
                    <li className="flex justify-between">
                      <span className="text-gray-600">Weight:</span>
                      <span>{(pokemon.weight / 10).toFixed(1)} kg</span>
                    </li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Training</h3>
                  <ul className="space-y-2">
                    <li className="flex justify-between">
                      <span className="text-gray-600">Base Exp:</span>
                      <span>{pokemon.base_experience}</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="mb-6">
                <h2 className="text-xl font-semibold mb-3">Abilities</h2>
                <ul className="space-y-2">
                  {pokemon.abilities.map(ability => (
                    <li key={ability.ability.name} className="p-2 bg-gray-100 rounded capitalize">
                      {ability.ability.name.replace('-', ' ')}
                      {ability.is_hidden && (
                        <span className="ml-2 text-xs text-gray-500">(Hidden)</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PokemonDetail