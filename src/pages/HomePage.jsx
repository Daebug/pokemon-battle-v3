import React from 'react'
import PokemonList from '../components/PokemonList'
import { usePokemon } from '../context/PokemonContext'

const HomePage = () => {
  const { error, clearError } = usePokemon()

  // Clear any errors when the component unmounts
  React.useEffect(() => {
    return () => {
      if (error) clearError()
    }
  }, [error, clearError])

  return (
    <div>
      <div className="bg-red-600 text-white p-8 rounded-lg shadow-lg mb-8">
        <h1 className="text-3xl font-bold mb-2">Pokémon Pokédex</h1>
        <p className="text-lg">Browse through Pokémon, add them to your team, and battle!</p>
      </div>

      <PokemonList />
    </div>
  )
}

export default HomePage