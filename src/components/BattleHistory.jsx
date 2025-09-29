import React, { useEffect } from 'react'
import { usePokemon } from '../context/PokemonContext'

const BattleHistory = () => {
  const { battles, loadBattles, loading, error } = usePokemon()

  // Load battle history when component mounts
  useEffect(() => {
    loadBattles()
  }, [loadBattles])

  // Loading state
  if (loading && battles.length === 0) {
    return (
      <div className="flex justify-center items-center h-32">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="text-center text-red-600 p-4">
        <p>Error loading battle history: {error}</p>
        <button 
          className="mt-2 text-sm text-blue-600 hover:underline"
          onClick={() => loadBattles()}
        >
          Try again
        </button>
      </div>
    )
  }

  // Empty state
  if (battles.length === 0) {
    return (
      <div className="bg-white bg-opacity-50 rounded-lg border border-dashed border-gray-300 p-4 text-center">
        <p className="text-gray-500">No battles yet</p>
        <p className="text-sm text-gray-400 mt-1">Your battle history will appear here</p>
      </div>
    )
  }

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleString()
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <h2 className="text-xl font-semibold mb-4">Battle History</h2>
      
      <div className="overflow-auto max-h-96">
        {battles.map((battle, index) => (
          <div 
            key={index} 
            className="border-b border-gray-200 last:border-b-0 py-3"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center">
                <span className={`w-3 h-3 rounded-full mr-2 ${
                  battle.winner.id === battle.pokemon1.id 
                    ? 'bg-blue-500' 
                    : 'bg-red-500'
                }`}></span>
                <span className="text-sm text-gray-500">
                  {formatDate(battle.date)}
                </span>
              </div>
              
              <span className="text-xs px-2 py-1 bg-gray-100 rounded">
                {battle.details.turns} turns
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <img 
                  src={battle.pokemon1.sprite} 
                  alt={battle.pokemon1.name} 
                  className="w-12 h-12 object-contain bg-gray-100 rounded"
                />
                <div className="ml-2">
                  <p className="font-medium capitalize">{battle.pokemon1.name}</p>
                  <p className="text-xs text-gray-500">
                    HP: {battle.details.finalHp[battle.pokemon1.name]}
                  </p>
                </div>
              </div>
              
              <div className="px-4 text-center">
                <p className="text-xl font-bold">VS</p>
                <div className="flex items-center mt-1">
                  <div className={`h-1 w-5 ${
                    battle.winner.id === battle.pokemon1.id 
                      ? 'bg-blue-500' 
                      : 'bg-gray-300'
                  }`}></div>
                  <div className={`h-1 w-5 ${
                    battle.winner.id === battle.pokemon2.id 
                      ? 'bg-red-500' 
                      : 'bg-gray-300'
                  }`}></div>
                </div>
              </div>
              
              <div className="flex items-center">
                <div className="mr-2 text-right">
                  <p className="font-medium capitalize">{battle.pokemon2.name}</p>
                  <p className="text-xs text-gray-500">
                    HP: {battle.details.finalHp[battle.pokemon2.name]}
                  </p>
                </div>
                <img 
                  src={battle.pokemon2.sprite} 
                  alt={battle.pokemon2.name} 
                  className="w-12 h-12 object-contain bg-gray-100 rounded"
                />
              </div>
            </div>
            
            <div className="mt-2 text-center">
              <span className={`text-sm font-medium ${
                battle.winner.id === battle.pokemon1.id 
                  ? 'text-blue-600' 
                  : 'text-red-600'
              }`}>
                Winner: {battle.winner.name}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default BattleHistory