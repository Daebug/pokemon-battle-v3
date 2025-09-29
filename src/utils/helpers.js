// Helper functions for the Pokemon application

// Capitalize the first letter of a string
export const capitalize = (string) => {
    if (!string) return ''
    return string.charAt(0).toUpperCase() + string.slice(1)
  }
  
  // Format Pokemon ID with leading zeros
  export const formatPokemonId = (id) => {
    return `#${String(id).padStart(3, '0')}`
  }
  
  // Format height from decimeters to meters
  export const formatHeight = (height) => {
    return `${(height / 10).toFixed(1)} m`
  }
  
  // Format weight from hectograms to kilograms
  export const formatWeight = (weight) => {
    return `${(weight / 10).toFixed(1)} kg`
  }
  
  // Get a random integer between min and max (inclusive)
  export const getRandomInt = (min, max) => {
    min = Math.ceil(min)
    max = Math.floor(max)
    return Math.floor(Math.random() * (max - min + 1)) + min
  }
  
  // Format date for display
  export const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString()
  }
  
  // Debounce function to limit how often a function can be called
  export const debounce = (func, wait) => {
    let timeout
    
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout)
        func(...args)
      }
      
      clearTimeout(timeout)
      timeout = setTimeout(later, wait)
    }
  }
  
  // Get color based on Pokemon type
  export const getTypeColor = (type) => {
    const colors = {
      normal: '#A8A878',
      fire: '#F08030',
      water: '#6890F0',
      grass: '#78C850',
      electric: '#F8D030',
      ice: '#98D8D8',
      fighting: '#C03028',
      poison: '#A040A0',
      ground: '#E0C068',
      flying: '#A890F0',
      psychic: '#F85888',
      bug: '#A8B820',
      rock: '#B8A038',
      ghost: '#705898',
      dark: '#705848',
      dragon: '#7038F8',
      steel: '#B8B8D0',
      fairy: '#F0B6BC',
    }
    
    return colors[type] || '#777777'
  }
  
  // Get stat color based on value (0-255)
  export const getStatColor = (value) => {
    if (value < 50) return 'bg-red-500'
    if (value < 80) return 'bg-orange-500'
    if (value < 100) return 'bg-yellow-500'
    if (value < 120) return 'bg-green-500'
    if (value < 150) return 'bg-blue-500'
    return 'bg-purple-500'
  }
  
  // Calculate stat percentage (for width of stat bars)
  export const calculateStatPercentage = (value) => {
    // Max stat value is 255
    return Math.min(100, (value / 255) * 100)
  }