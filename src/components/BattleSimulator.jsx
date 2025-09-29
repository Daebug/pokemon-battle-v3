import React, { useState, useEffect, useRef } from 'react'
import { usePokemon } from '../context/PokemonContext'
import { simulateBattle, getEffectivenessText } from '../utils/battleLogic'
import PokemonCard from './PokemonCard'

const BattleSimulator = () => {
  const {
    team,
    selectedPokemon,
    setSelectedPokemon,
    opponent,
    setOpponent,
    loadPokemonDetails,
    pokemonDetails,
    saveBattleResult,
    loadTeam,
    loading
  } = usePokemon()

  const [battleState, setBattleState] = useState({
    isStarted: false,
    isFinished: false,
    currentTurn: 0,
    battleLog: [],
    winner: null,
    battleResult: null,
    battleAnimation: false,
    playerHp: 0,
    opponentHp: 0,
    playerMaxHp: 0,
    opponentMaxHp: 0,
  })

  const [battleSpeed, setBattleSpeed] = useState(1500) // in milliseconds
  const battleLogRef = useRef(null)
  const turnTimeoutRef = useRef(null)

  // Load team if not already loaded
  useEffect(() => {
    if (team.length === 0) {
      loadTeam()
    }
  }, [team, loadTeam])

  // Auto-scroll battle log to bottom when new entries are added
  useEffect(() => {
    if (battleLogRef.current && battleState.isStarted) {
      battleLogRef.current.scrollTop = battleLogRef.current.scrollHeight
    }
  }, [battleState.battleLog])

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (turnTimeoutRef.current) {
        clearTimeout(turnTimeoutRef.current)
      }
    }
  }, [])

  // Handle battle start
  const startBattle = () => {
    if (!selectedPokemon || !opponent) return
    
    // Get Pokemon details if not already loaded
    const player = pokemonDetails[selectedPokemon.id] || selectedPokemon
    const enemyPokemon = pokemonDetails[opponent.id] || opponent
    
    // Get max HP for both Pokemon
    const playerMaxHp = player.stats.find(s => s.stat.name === 'hp')?.base_stat || 100
    const opponentMaxHp = enemyPokemon.stats.find(s => s.stat.name === 'hp')?.base_stat || 100
    
    // Start battle
    setBattleState({
      isStarted: true,
      isFinished: false,
      currentTurn: 0,
      battleLog: ['Battle started!'],
      winner: null,
      battleResult: null,
      battleAnimation: false,
      playerHp: playerMaxHp,
      opponentHp: opponentMaxHp,
      playerMaxHp,
      opponentMaxHp,
    })
    
    // Simulate the entire battle at once but display it turn by turn
    const result = simulateBattle(player, enemyPokemon)
    
    // Save the result for step-by-step animation
    setBattleState(prev => ({
      ...prev,
      battleResult: result,
    }))
    
    // Start animations
    processNextTurn(result, 0, player, enemyPokemon, playerMaxHp, opponentMaxHp)
  }

  // Process battle turns one by one with animation delays
  const processNextTurn = (battleResult, turnIndex, player, enemyPokemon, playerMaxHp, opponentMaxHp) => {
    if (!battleResult || !battleResult.log) return
    
    // Get the current turn data
    const turnData = battleResult.log[turnIndex]
    
    // Skip non-attack data (like "Turn X:")
    if (typeof turnData === 'string') {
      setBattleState(prev => ({
        ...prev,
        battleLog: [...prev.battleLog, turnData],
        currentTurn: turnIndex,
      }))
      
      // Process next turn immediately for string messages
      turnTimeoutRef.current = setTimeout(() => {
        processNextTurn(battleResult, turnIndex + 1, player, enemyPokemon, playerMaxHp, opponentMaxHp)
      }, battleSpeed / 3)
      return
    }
    
    // For attack data, update HP and animate
    const { attacker, defender, damage, effectiveness, critical } = turnData
    const isPlayerAttacking = attacker === player.name
    
    // Create attack message
    let message = `${attacker} used a ${turnData.attackType} attack!`
    
    // Add critical hit message
    if (critical) {
      message += ' A critical hit!'
    }
    
    // Add effectiveness message
    const effectivenessText = getEffectivenessText(effectiveness)
    if (effectivenessText) {
      message += ` ${effectivenessText}`
    }
    
    // Add damage message
    message += ` Deals ${damage} damage!`
    
    // Update battle state with animation flag and new message
    setBattleState(prev => ({
      ...prev,
      battleAnimation: isPlayerAttacking ? 'player-attack' : 'opponent-attack',
      battleLog: [...prev.battleLog, message],
      currentTurn: turnIndex,
      playerHp: isPlayerAttacking 
        ? prev.playerHp 
        : Math.max(0, prev.playerHp - damage),
      opponentHp: isPlayerAttacking 
        ? Math.max(0, prev.opponentHp - damage) 
        : prev.opponentHp,
    }))
    
    // Clear animation state after a short delay
    setTimeout(() => {
      setBattleState(prev => ({
        ...prev,
        battleAnimation: false,
      }))
      
      // Check if battle is finished
      if (turnIndex === battleResult.log.length - 1 || 
          (isPlayerAttacking && prev.opponentHp - damage <= 0) || 
          (!isPlayerAttacking && prev.playerHp - damage <= 0)) {
        // Battle finished
        finishBattle(battleResult, player, enemyPokemon)
      } else {
        // Continue to next turn after delay
        turnTimeoutRef.current = setTimeout(() => {
          processNextTurn(battleResult, turnIndex + 1, player, enemyPokemon, playerMaxHp, opponentMaxHp)
        }, battleSpeed)
      }
    }, 500) // Animation duration
  }

  // Handle battle finish
  const finishBattle = async (battleResult, player, enemyPokemon) => {
    const winner = battleResult.winner
    
    setBattleState(prev => ({
      ...prev,
      isFinished: true,
      winner,
      battleLog: [
        ...prev.battleLog, 
        `Battle finished! ${winner?.name} wins!`,
      ],
    }))
    
    // Save battle result to json-server
    if (winner) {
      try {
        await saveBattleResult(player, enemyPokemon, winner, {
          turns: battleResult.totalTurns,
          finalHp: battleResult.finalHp,
        })
      } catch (error) {
        console.error('Error saving battle result:', error)
      }
    }
  }

  // Reset battle and prepare for a new one
  const resetBattle = () => {
    if (turnTimeoutRef.current) {
      clearTimeout(turnTimeoutRef.current)
    }
    
    setBattleState({
      isStarted: false,
      isFinished: false,
      currentTurn: 0,
      battleLog: [],
      winner: null,
      battleResult: null,
      battleAnimation: false,
      playerHp: 0,
      opponentHp: 0,
      playerMaxHp: 0,
      opponentMaxHp: 0,
    })
  }

  // Handle opponent select for randomly selecting an opponent
  const selectRandomOpponent = async () => {
    // Get a random Pokemon ID between 1 and 151 (1st gen)
    const randomId = Math.floor(Math.random() * 151) + 1
    
    try {
      // Load the Pokemon if not already loaded
      if (!pokemonDetails[randomId]) {
        await loadPokemonDetails(randomId)
      }
      
      // Set as opponent
      setOpponent(pokemonDetails[randomId])
    } catch (error) {
      console.error('Error loading random opponent:', error)
    }
  }

  // Change battle animation speed
  const handleSpeedChange = (e) => {
    setBattleSpeed(Number(e.target.value))
  }

  // Helper function to get HP percentage for progress bars
  const getHpPercentage = (current, max) => {
    const percentage = (current / max) * 100
    return Math.max(0, Math.min(100, percentage))
  }

  // Helper function to get color based on HP percentage
  const getHpColor = (percentage) => {
    if (percentage <= 20) return 'bg-red-500'
    if (percentage <= 50) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  // Get animation classes based on battle state
  const getAnimationClasses = (isPlayer) => {
    if (!battleState.battleAnimation) return ''
    
    if (isPlayer) {
      return battleState.battleAnimation === 'player-attack' 
        ? 'attack-animation' 
        : 'damage-animation'
    } else {
      return battleState.battleAnimation === 'opponent-attack' 
        ? 'attack-animation' 
        : 'damage-animation'
    }
  }

  // Show loader when team is loading
  if (loading && team.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-red-500"></div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h1 className="text-2xl font-bold mb-6">Pokémon Battle Simulator</h1>
      
      {!battleState.isStarted ? (
        /* Battle setup UI */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Player Pokemon Selection */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Choose Your Pokémon</h2>
            
            {team.length === 0 ? (
              <div className="bg-yellow-100 text-yellow-800 p-4 rounded-lg">
                <p>You don't have any Pokémon in your team yet.</p>
                <p className="mt-2">
                  <a href="/" className="text-blue-600 hover:underline">
                    Go to the Pokédex
                  </a>{' '}
                  to add Pokémon to your team first.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {team.map(pokemon => (
                  <div 
                    key={pokemon.id}
                    onClick={() => setSelectedPokemon(pokemon)}
                    className={`cursor-pointer rounded-lg overflow-hidden border-2 transition ${
                      selectedPokemon?.id === pokemon.id 
                        ? 'border-blue-500 transform scale-105 shadow-md' 
                        : 'border-transparent hover:border-gray-300'
                    }`}
                  >
                    <div className="bg-gray-100 p-2">
                      <img 
                        src={pokemon.sprite} 
                        alt={pokemon.name}
                        className="w-full h-24 object-contain"
                      />
                    </div>
                    <div className="p-2 text-center bg-white">
                      <p className="font-medium capitalize">{pokemon.name}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          {/* Opponent Pokemon Selection */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Choose Opponent</h2>
            
            <div className="mb-4">
              <button
                onClick={selectRandomOpponent}
                disabled={loading}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                {loading ? 'Loading...' : 'Random Opponent'}
              </button>
            </div>
            
            {opponent && (
              <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="bg-gray-100 p-4">
                  <img 
                    src={opponent.sprites?.front_default || opponent.sprite} 
                    alt={opponent.name}
                    className="w-48 h-48 object-contain mx-auto"
                  />
                </div>
                <div className="p-4">
                  <h3 className="text-lg font-semibold capitalize text-center">{opponent.name}</h3>
                  
                  <div className="flex justify-center mt-2 gap-2">
                    {opponent.types && opponent.types.map(typeInfo => (
                      <span 
                        key={typeInfo.type.name} 
                        className={`pokemon-type-${typeInfo.type.name} text-white text-xs px-3 py-1 rounded-full capitalize`}
                      >
                        {typeInfo.type.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Battle Controls */}
          <div className="md:col-span-2 mt-6 text-center">
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Battle Animation Speed
              </label>
              <input
                type="range"
                min="500"
                max="3000"
                step="500"
                value={battleSpeed}
                onChange={handleSpeedChange}
                className="w-64 mx-auto"
              />
              <div className="text-sm text-gray-500 mt-1">
                {battleSpeed === 500 ? 'Fast' : battleSpeed === 3000 ? 'Slow' : 'Normal'}
              </div>
            </div>
            
            <button
              onClick={startBattle}
              disabled={!selectedPokemon || !opponent}
              className={`px-8 py-3 rounded-lg text-white font-bold ${
                !selectedPokemon || !opponent
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              Start Battle
            </button>
          </div>
        </div>
      ) : (
        /* Battle in progress UI */
        <div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
            {/* Player Pokemon */}
            <div className="bg-blue-50 rounded-lg p-4 relative">
              <div className={getAnimationClasses(true)}>
                <img 
                  src={selectedPokemon.sprites?.back_default || selectedPokemon.sprite}
                  alt={selectedPokemon.name}
                  className="w-32 h-32 object-contain mx-auto"
                />
              </div>
              
              <div className="mt-4">
                <div className="flex justify-between items-center mb-1">
                  <h3 className="font-semibold capitalize">{selectedPokemon.name}</h3>
                  <span>
                    {Math.max(0, battleState.playerHp)} / {battleState.playerMaxHp}
                  </span>
                </div>
                
                <div className="w-full bg-gray-200 rounded-full h-4">
                  <div
                    className={`${getHpColor(getHpPercentage(battleState.playerHp, battleState.playerMaxHp))} h-4 rounded-full transition-all duration-500`}
                    style={{ 
                      width: `${getHpPercentage(battleState.playerHp, battleState.playerMaxHp)}%` 
                    }}
                  ></div>
                </div>
              </div>
            </div>
            
            {/* Opponent Pokemon */}
            <div className="bg-red-50 rounded-lg p-4 relative">
              <div className={getAnimationClasses(false)}>
                <img 
                  src={opponent.sprites?.front_default || opponent.sprite}
                  alt={opponent.name}
                  className="w-32 h-32 object-contain mx-auto"
                />
              </div>
              
              <div className="mt-4">
                <div className="flex justify-between items-center mb-1">
                  <h3 className="font-semibold capitalize">{opponent.name}</h3>
                  <span>
                    {Math.max(0, battleState.opponentHp)} / {battleState.opponentMaxHp}
                  </span>
                </div>
                
                <div className="w-full bg-gray-200 rounded-full h-4">
                  <div
                    className={`${getHpColor(getHpPercentage(battleState.opponentHp, battleState.opponentMaxHp))} h-4 rounded-full transition-all duration-500`}
                    style={{ 
                      width: `${getHpPercentage(battleState.opponentHp, battleState.opponentMaxHp)}%` 
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Battle Log */}
          <div 
            ref={battleLogRef}
            className="bg-gray-900 text-green-400 p-4 rounded-lg h-64 overflow-auto font-mono text-sm mb-6"
          >
            {battleState.battleLog.map((log, index) => (
              <div key={index} className="mb-1">
                {typeof log === 'string' ? log : JSON.stringify(log)}
              </div>
            ))}
          </div>
          
          {/* Battle Complete Message */}
          {battleState.isFinished && (
            <div className="text-center mb-6">
              <div className={`text-2xl font-bold ${
                battleState.winner?.name === selectedPokemon.name
                  ? 'text-blue-600'
                  : 'text-red-600'
              }`}>
                {battleState.winner?.name === selectedPokemon.name
                  ? 'Victory! 🎉'
                  : 'Defeat! 😢'}
              </div>
              <p className="mt-2">
                {battleState.winner?.name} won the battle!
              </p>
            </div>
          )}
          
          {/* Battle Controls */}
          <div className="text-center">
            <button
              onClick={resetBattle}
              className="px-6 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              {battleState.isFinished ? 'New Battle' : 'Cancel Battle'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default BattleSimulator