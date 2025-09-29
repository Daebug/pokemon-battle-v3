import axios from 'axios'

const API_URL = 'https://pokeapi.co/api/v2'

// Fetch Pokemon list with pagination
export const fetchPokemonList = async (offset = 0, limit = 20) => {
  try {
    const response = await axios.get(`${API_URL}/pokemon`, {
      params: { offset, limit }
    })
    return response.data
  } catch (error) {
    console.error('Error fetching Pokemon list:', error)
    throw new Error('Failed to fetch Pokemon list. Please try again later.')
  }
}

// Fetch Pokemon details by ID or name
export const fetchPokemonDetails = async (idOrName) => {
  try {
    const response = await axios.get(`${API_URL}/pokemon/${idOrName}`)
    return response.data
  } catch (error) {
    console.error(`Error fetching details for Pokemon ${idOrName}:`, error)
    throw new Error(`Failed to fetch details for Pokemon ${idOrName}. Please try again later.`)
  }
}

// Search Pokemon by name
export const searchPokemon = async (query) => {
  try {
    // PokeAPI doesn't have a dedicated search endpoint, so we fetch a larger list
    // and filter on the client side
    const response = await axios.get(`${API_URL}/pokemon`, {
      params: { limit: 100 }  // Fetch more to have a better chance of finding matches
    })
    
    const results = response.data.results.filter(pokemon => 
      pokemon.name.toLowerCase().includes(query.toLowerCase())
    )
    
    return {
      ...response.data,
      results
    }
  } catch (error) {
    console.error('Error searching Pokemon:', error)
    throw new Error('Failed to search Pokemon. Please try again later.')
  }
}

// Fetch Pokemon by type
export const fetchPokemonByType = async (type) => {
  try {
    const response = await axios.get(`${API_URL}/type/${type}`)
    return response.data.pokemon.map(p => p.pokemon)
  } catch (error) {
    console.error(`Error fetching Pokemon by type ${type}:`, error)
    throw new Error(`Failed to fetch Pokemon of type ${type}. Please try again later.`)
  }
}

// Fetch Pokemon types (for filtering)
export const fetchPokemonTypes = async () => {
  try {
    const response = await axios.get(`${API_URL}/type`)
    return response.data.results
  } catch (error) {
    console.error('Error fetching Pokemon types:', error)
    throw new Error('Failed to fetch Pokemon types. Please try again later.')
  }
}

// Fetch Pokemon evolutions
export const fetchPokemonEvolutions = async (pokemonId) => {
  try {
    // First get the species URL
    const speciesResponse = await axios.get(`${API_URL}/pokemon-species/${pokemonId}`)
    
    // Then get the evolution chain
    const evolutionResponse = await axios.get(speciesResponse.data.evolution_chain.url)
    
    return evolutionResponse.data
  } catch (error) {
    console.error(`Error fetching evolutions for Pokemon ${pokemonId}:`, error)
    throw new Error(`Failed to fetch evolutions for Pokemon ${pokemonId}. Please try again later.`)
  }
}