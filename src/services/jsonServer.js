import axios from 'axios'

const API_URL = 'http://localhost:3003'

// Team management

// Get user's team
export const getTeam = async () => {
  try {
    const response = await axios.get(`${API_URL}/team`)
    return response.data
  } catch (error) {
    console.error('Error fetching team:', error)
    throw new Error('Failed to fetch team. Please try again later.')
  }
}

// Add Pokemon to team
export const addToTeam = async (pokemon) => {
  try {
    // First, get current team
    const team = await getTeam()
    
    // Check if team already has 6 Pokemon
    if (team.length >= 6) {
      throw new Error('Team is already full (max 6 Pokemon)')
    }
    
    // Check if Pokemon is already in team
    if (team.some(p => p.id === pokemon.id)) {
      throw new Error('This Pokemon is already in your team')
    }
    
    // Add the Pokemon to the team
    const response = await axios.post(`${API_URL}/team`, {
      id: pokemon.id,
      name: pokemon.name,
      sprite: pokemon.sprites.front_default,
      types: pokemon.types,
      stats: pokemon.stats,
      abilities: pokemon.abilities,
      height: pokemon.height,
      weight: pokemon.weight,
      addedAt: new Date().toISOString(),
    })
    
    // Return the updated team
    return [...team, response.data]
  } catch (error) {
    console.error('Error adding Pokemon to team:', error)
    throw error
  }
}

// Remove Pokemon from team
export const removeFromTeam = async (pokemonId) => {
  try {
    // Delete the Pokemon from the team
    await axios.delete(`${API_URL}/team/${pokemonId}`)
    
    // Get updated team
    const updatedTeam = await getTeam()
    return updatedTeam
  } catch (error) {
    console.error(`Error removing Pokemon ${pokemonId} from team:`, error)
    throw new Error(`Failed to remove Pokemon from team. Please try again later.`)
  }
}

// Battle management

// Get battle history
export const getBattles = async () => {
  try {
    const response = await axios.get(`${API_URL}/battles`)
    return response.data
  } catch (error) {
    console.error('Error fetching battle history:', error)
    throw new Error('Failed to fetch battle history. Please try again later.')
  }
}

// Save battle result
export const saveBattle = async (battleData) => {
  try {
    const response = await axios.post(`${API_URL}/battles`, battleData)
    
    // Get updated battle history
    const updatedBattles = await getBattles()
    return updatedBattles
  } catch (error) {
    console.error('Error saving battle result:', error)
    throw new Error('Failed to save battle result. Please try again later.')
  }
}

// Get specific battle by ID
export const getBattleById = async (battleId) => {
  try {
    const response = await axios.get(`${API_URL}/battles/${battleId}`)
    return response.data
  } catch (error) {
    console.error(`Error fetching battle ${battleId}:`, error)
    throw new Error(`Failed to fetch battle details. Please try again later.`)
  }
}