import React from 'react'
import PokemonDetail from '../components/PokemonDetail'
import { usePokemon } from '../context/PokemonContext'

const DetailPage = () => {
  const { error, clearError } = usePokemon()

  // Clear any errors when the component unmounts
  React.useEffect(() => {
    return () => {
      if (error) clearError()
    }
  }, [error, clearError])

  return (
    <div>
      <PokemonDetail />
    </div>
  )
}

export default DetailPage