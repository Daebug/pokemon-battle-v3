import React from 'react'
import TeamManager from '../components/TeamManager'
import BattleHistory from '../components/BattleHistory'
import { usePokemon } from '../context/PokemonContext'

const TeamPage = () => {
  const { error, clearError } = usePokemon()

  // Clear any errors when the component unmounts
  React.useEffect(() => {
    return () => {
      if (error) clearError()
    }
  }, [error, clearError])

  return (
    <div>
      <div className="bg-blue-600 text-white p-8 rounded-lg shadow-lg mb-8">
        <h1 className="text-3xl font-bold mb-2">Your Pokémon Team</h1>
        <p className="text-lg">Manage your team and view battle history</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <TeamManager />
        </div>
        <div>
          <BattleHistory />
        </div>
      </div>
    </div>
  )
}

export default TeamPage