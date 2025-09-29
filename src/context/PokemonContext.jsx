import React, { createContext, useReducer, useContext, useEffect } from 'react'
import { fetchPokemonList, fetchPokemonDetails } from '../services/pokemonApi'
import { getTeam, addToTeam, removeFromTeam, getBattles, saveBattle } from '../services/jsonServer'

// Initial state
const initialState = {
  pokemonList: [],
  pokemonDetails: {},
  team: [],
  battles: [],
  selectedPokemon: null,
  opponent: null,
  loading: false,
  error: null,
  offset: 0,
  limit: 20,
  total: 0,
}

// Actions
const ACTIONS = {
  SET_POKEMON_LIST: 'SET_POKEMON_LIST',
  SET_POKEMON_DETAILS: 'SET_POKEMON_DETAILS',
  SET_TEAM: 'SET_TEAM',
  SET_BATTLES: 'SET_BATTLES',
  SET_SELECTED_POKEMON: 'SET_SELECTED_POKEMON',
  SET_OPPONENT: 'SET_OPPONENT',
  SET_LOADING: 'SET_LOADING',
  SET_ERROR: 'SET_ERROR',
  SET_PAGINATION: 'SET_PAGINATION',
}

// Reducer
const pokemonReducer = (state, action) => {
  switch (action.type) {
    case ACTIONS.SET_POKEMON_LIST:
      return { ...state, pokemonList: action.payload }
    case ACTIONS.SET_POKEMON_DETAILS:
      return { 
        ...state, 
        pokemonDetails: { 
          ...state.pokemonDetails, 
          [action.payload.id]: action.payload 
        } 
      }
    case ACTIONS.SET_TEAM:
      return { ...state, team: action.payload }
    case ACTIONS.SET_BATTLES:
      return { ...state, battles: action.payload }
    case ACTIONS.SET_SELECTED_POKEMON:
      return { ...state, selectedPokemon: action.payload }
    case ACTIONS.SET_OPPONENT:
      return { ...state, opponent: action.payload }
    case ACTIONS.SET_LOADING:
      return { ...state, loading: action.payload }
    case ACTIONS.SET_ERROR:
      return { ...state, error: action.payload }
    case ACTIONS.SET_PAGINATION:
      return { 
        ...state, 
        offset: action.payload.offset, 
        limit: action.payload.limit,
        total: action.payload.total,
      }
    default:
      return state
  }
}

// Create context
const PokemonContext = createContext()

// Provider component
export const PokemonProvider = ({ children }) => {
  const [state, dispatch] = useReducer(pokemonReducer, initialState)

  // Load Pokemon list
  const loadPokemonList = async (offset = 0, limit = 20) => {
    try {
      dispatch({ type: ACTIONS.SET_LOADING, payload: true })
      const data = await fetchPokemonList(offset, limit)
      dispatch({ type: ACTIONS.SET_POKEMON_LIST, payload: data.results })
      dispatch({ 
        type: ACTIONS.SET_PAGINATION, 
        payload: { 
          offset, 
          limit, 
          total: data.count 
        } 
      })
    } catch (error) {
      dispatch({ type: ACTIONS.SET_ERROR, payload: error.message })
    } finally {
      dispatch({ type: ACTIONS.SET_LOADING, payload: false })
    }
  }

  // Load Pokemon details
  const loadPokemonDetails = async (id) => {
    // Check if we already have the details
    if (state.pokemonDetails[id]) return

    try {
      dispatch({ type: ACTIONS.SET_LOADING, payload: true })
      const data = await fetchPokemonDetails(id)
      dispatch({ type: ACTIONS.SET_POKEMON_DETAILS, payload: data })
    } catch (error) {
      dispatch({ type: ACTIONS.SET_ERROR, payload: error.message })
    } finally {
      dispatch({ type: ACTIONS.SET_LOADING, payload: false })
    }
  }

  // Load team
  const loadTeam = async () => {
    try {
      dispatch({ type: ACTIONS.SET_LOADING, payload: true })
      const team = await getTeam()
      dispatch({ type: ACTIONS.SET_TEAM, payload: team })
    } catch (error) {
      dispatch({ type: ACTIONS.SET_ERROR, payload: error.message })
    } finally {
      dispatch({ type: ACTIONS.SET_LOADING, payload: false })
    }
  }

  // Add Pokemon to team
  const addPokemonToTeam = async (pokemon) => {
    try {
      dispatch({ type: ACTIONS.SET_LOADING, payload: true })
      
      // Check if team is already full
      if (state.team.length >= 6) {
        throw new Error('Team is already full (max 6 Pokemon)')
      }
      
      // Check if Pokemon is already in team
      if (state.team.some(p => p.id === pokemon.id)) {
        throw new Error('This Pokemon is already in your team')
      }
      
      const updatedTeam = await addToTeam(pokemon)
      dispatch({ type: ACTIONS.SET_TEAM, payload: updatedTeam })
      return true
    } catch (error) {
      dispatch({ type: ACTIONS.SET_ERROR, payload: error.message })
      return false
    } finally {
      dispatch({ type: ACTIONS.SET_LOADING, payload: false })
    }
  }

  // Remove Pokemon from team
  const removePokemonFromTeam = async (pokemonId) => {
    try {
      dispatch({ type: ACTIONS.SET_LOADING, payload: true })
      const updatedTeam = await removeFromTeam(pokemonId)
      dispatch({ type: ACTIONS.SET_TEAM, payload: updatedTeam })
    } catch (error) {
      dispatch({ type: ACTIONS.SET_ERROR, payload: error.message })
    } finally {
      dispatch({ type: ACTIONS.SET_LOADING, payload: false })
    }
  }

  // Load battles
  const loadBattles = async () => {
    try {
      dispatch({ type: ACTIONS.SET_LOADING, payload: true })
      const battles = await getBattles()
      dispatch({ type: ACTIONS.SET_BATTLES, payload: battles })
    } catch (error) {
      dispatch({ type: ACTIONS.SET_ERROR, payload: error.message })
    } finally {
      dispatch({ type: ACTIONS.SET_LOADING, payload: false })
    }
  }

  // Save battle result
  const saveBattleResult = async (pokemon1, pokemon2, winner, details) => {
    try {
      dispatch({ type: ACTIONS.SET_LOADING, payload: true })
      const battleData = {
        pokemon1: {
          id: pokemon1.id,
          name: pokemon1.name,
          sprite: pokemon1.sprites.front_default,
        },
        pokemon2: {
          id: pokemon2.id,
          name: pokemon2.name,
          sprite: pokemon2.sprites.front_default,
        },
        winner: {
          id: winner.id,
          name: winner.name,
        },
        details,
        date: new Date().toISOString(),
      }
      
      const updatedBattles = await saveBattle(battleData)
      dispatch({ type: ACTIONS.SET_BATTLES, payload: updatedBattles })
    } catch (error) {
      dispatch({ type: ACTIONS.SET_ERROR, payload: error.message })
    } finally {
      dispatch({ type: ACTIONS.SET_LOADING, payload: false })
    }
  }

  // Set selected Pokemon for battle
  const setSelectedPokemon = (pokemon) => {
    dispatch({ type: ACTIONS.SET_SELECTED_POKEMON, payload: pokemon })
  }

  // Set opponent Pokemon for battle
  const setOpponent = (pokemon) => {
    dispatch({ type: ACTIONS.SET_OPPONENT, payload: pokemon })
  }

  // Clear error
  const clearError = () => {
    dispatch({ type: ACTIONS.SET_ERROR, payload: null })
  }

  // Load initial data
  useEffect(() => {
    loadPokemonList()
    loadTeam()
    loadBattles()
  }, [])

  const value = {
    ...state,
    loadPokemonList,
    loadPokemonDetails,
    loadTeam,
    addPokemonToTeam,
    removePokemonFromTeam,
    loadBattles,
    saveBattleResult,
    setSelectedPokemon,
    setOpponent,
    clearError,
  }

  return (
    <PokemonContext.Provider value={value}>
      {children}
    </PokemonContext.Provider>
  )
}

// Custom hook to use Pokemon context
export const usePokemon = () => {
  const context = useContext(PokemonContext)
  if (context === undefined) {
    throw new Error('usePokemon must be used within a PokemonProvider')
  }
  return context
}