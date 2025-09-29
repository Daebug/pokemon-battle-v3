import React from 'react'
import BattleSimulator from '../components/BattleSimulator'
import BattleHistory from '../components/BattleHistory'
import { usePokemon } from '../context/PokemonContext'

const BattlePage = () => {
  const { error, clearError } = usePokemon()

  // Clear any errors when the component unmounts
  React.useEffect(() => {
    return () => {
      if (error) clearError()
    }
  }, [error, clearError])

  return (
    <div>
      <div className="bg-purple-600 text-white p-8 rounded-lg shadow-lg mb-8">
        <h1 className="text-3xl font-bold mb-2">Pokémon Battle Arena</h1>
        <p className="text-lg">Select your Pokémon and an opponent to battle!</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <BattleSimulator />
        </div>
        <div>
          <BattleHistory />
        </div>
      </div>
    </div>
  )
}

export default BattlePage