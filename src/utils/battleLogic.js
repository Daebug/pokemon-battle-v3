// Enhanced Battle Logic System

// Type effectiveness chart (multipliers for attack effectiveness)
const TYPE_EFFECTIVENESS = {
    normal: {
      rock: 0.5,
      ghost: 0,
      steel: 0.5,
    },
    fire: {
      fire: 0.5,
      water: 0.5,
      grass: 2,
      ice: 2,
      bug: 2,
      rock: 0.5,
      dragon: 0.5,
      steel: 2,
    },
    water: {
      fire: 2,
      water: 0.5,
      grass: 0.5,
      ground: 2,
      rock: 2,
      dragon: 0.5,
    },
    electric: {
      water: 2,
      electric: 0.5,
      grass: 0.5,
      ground: 0,
      flying: 2,
      dragon: 0.5,
    },
    grass: {
      fire: 0.5,
      water: 2,
      grass: 0.5,
      poison: 0.5,
      ground: 2,
      flying: 0.5,
      bug: 0.5,
      rock: 2,
      dragon: 0.5,
      steel: 0.5,
    },
    ice: {
      fire: 0.5,
      water: 0.5,
      grass: 2,
      ice: 0.5,
      ground: 2,
      flying: 2,
      dragon: 2,
      steel: 0.5,
    },
    fighting: {
      normal: 2,
      ice: 2,
      poison: 0.5,
      flying: 0.5,
      psychic: 0.5,
      bug: 0.5,
      rock: 2,
      ghost: 0,
      dark: 2,
      steel: 2,
      fairy: 0.5,
    },
    poison: {
      grass: 2,
      poison: 0.5,
      ground: 0.5,
      rock: 0.5,
      ghost: 0.5,
      steel: 0,
      fairy: 2,
    },
    ground: {
      fire: 2,
      electric: 2,
      grass: 0.5,
      poison: 2,
      flying: 0,
      bug: 0.5,
      rock: 2,
      steel: 2,
    },
    flying: {
      electric: 0.5,
      grass: 2,
      fighting: 2,
      bug: 2,
      rock: 0.5,
      steel: 0.5,
    },
    psychic: {
      fighting: 2,
      poison: 2,
      psychic: 0.5,
      dark: 0,
      steel: 0.5,
    },
    bug: {
      fire: 0.5,
      grass: 2,
      fighting: 0.5,
      poison: 0.5,
      flying: 0.5,
      psychic: 2,
      ghost: 0.5,
      dark: 2,
      steel: 0.5,
      fairy: 0.5,
    },
    rock: {
      fire: 2,
      ice: 2,
      fighting: 0.5,
      ground: 0.5,
      flying: 2,
      bug: 2,
      steel: 0.5,
    },
    ghost: {
      normal: 0,
      psychic: 2,
      ghost: 2,
      dark: 0.5,
    },
    dragon: {
      dragon: 2,
      steel: 0.5,
      fairy: 0,
    },
    dark: {
      fighting: 0.5,
      psychic: 2,
      ghost: 2,
      dark: 0.5,
      fairy: 0.5,
    },
    steel: {
      fire: 0.5,
      water: 0.5,
      electric: 0.5,
      ice: 2,
      rock: 2,
      steel: 0.5,
      fairy: 2,
    },
    fairy: {
      fighting: 2,
      poison: 0.5,
      bug: 2,
      dragon: 2,
      dark: 2,
      steel: 0.5,
    },
  };
  
  // Get stat value from Pokemon data
  const getStat = (pokemon, statName) => {
    const stat = pokemon.stats.find(s => s.stat.name === statName);
    return stat ? stat.base_stat : 0;
  };
  
  // Get type effectiveness multiplier
  const getTypeEffectiveness = (attackerType, defenderTypes) => {
    // If no type effectiveness data exists for this type
    if (!TYPE_EFFECTIVENESS[attackerType]) {
      return 1;
    }
  
    // Calculate effectiveness against all defender types
    let effectiveness = 1;
    defenderTypes.forEach(defenderType => {
      const typeEffect = TYPE_EFFECTIVENESS[attackerType][defenderType];
      if (typeEffect !== undefined) {
        effectiveness *= typeEffect;
      }
    });
  
    return effectiveness;
  };
  
  // Calculate damage formula (improved)
  const calculateDamage = (attacker, defender, isCritical = false) => {
    // Get attacker's attack stat and defender's defense stat
    const attackStat = getStat(attacker, 'attack');
    const defenseStat = getStat(defender, 'defense');
    const specialAttack = getStat(attacker, 'special-attack');
    const specialDefense = getStat(defender, 'special-defense');
    
    // Randomly choose between physical and special attack
    // For simplicity, we'll determine this randomly
    // In a real Pokemon game, this would depend on the move used
    const isSpecialAttack = Math.random() > 0.5;
    
    // Base damage formula
    let damage;
    if (isSpecialAttack) {
      damage = (2 * 40 * (specialAttack / specialDefense) / 5) + 2;
    } else {
      damage = (2 * 40 * (attackStat / defenseStat) / 5) + 2;
    }
    
    // Critical hit (1.5x damage)
    if (isCritical) {
      damage *= 1.5;
    }
    
    // Type effectiveness
    const attackerTypes = attacker.types.map(type => type.type.name);
    const defenderTypes = defender.types.map(type => type.type.name);
    
    // Choose one random attacker type for the attack
    const attackerType = attackerTypes[Math.floor(Math.random() * attackerTypes.length)];
    
    // Calculate type effectiveness
    const typeEffectiveness = getTypeEffectiveness(attackerType, defenderTypes);
    damage *= typeEffectiveness;
    
    // Small random factor (0.85 to 1.0)
    const randomFactor = 0.85 + (Math.random() * 0.15);
    damage *= randomFactor;
    
    // Round damage to an integer
    damage = Math.floor(damage);
    
    // Return damage and meta information
    return {
      damage,
      attackType: isSpecialAttack ? 'special' : 'physical',
      attackerType,
      effectiveness: typeEffectiveness,
      critical: isCritical,
    };
  };
  
  // Determine if attack is a critical hit (1/16 chance)
  const isCriticalHit = () => {
    return Math.random() < 0.0625; // 1/16 chance
  };
  
  // Simulate a full battle between two Pokemon
  export const simulateBattle = (pokemon1, pokemon2) => {
    // Get stats
    const hp1 = getStat(pokemon1, 'hp');
    const hp2 = getStat(pokemon2, 'hp');
    const speed1 = getStat(pokemon1, 'speed');
    const speed2 = getStat(pokemon2, 'speed');
    
    // Initialize battle state
    let currentHp1 = hp1;
    let currentHp2 = hp2;
    
    // Battle log
    const battleLog = [];
    
    // Determine which Pokemon goes first (based on Speed stat)
    let firstPokemon, secondPokemon;
    if (speed1 > speed2) {
      firstPokemon = pokemon1;
      secondPokemon = pokemon2;
    } else if (speed2 > speed1) {
      firstPokemon = pokemon2;
      secondPokemon = pokemon1;
    } else {
      // If Speed is tied, randomly decide who goes first
      if (Math.random() > 0.5) {
        firstPokemon = pokemon1;
        secondPokemon = pokemon2;
      } else {
        firstPokemon = pokemon2;
        secondPokemon = pokemon1;
      }
    }
    
    // Simulate turns until one Pokemon faints
    let turn = 1;
    let winner = null;
    
    while (currentHp1 > 0 && currentHp2 > 0) {
      battleLog.push(`Turn ${turn}:`);
      
      // First Pokemon attacks
      const isCritical1 = isCriticalHit();
      const attack1 = calculateDamage(
        firstPokemon === pokemon1 ? pokemon1 : pokemon2,
        firstPokemon === pokemon1 ? pokemon2 : pokemon1,
        isCritical1
      );
      
      // Apply damage to second Pokemon
      if (firstPokemon === pokemon1) {
        currentHp2 -= attack1.damage;
        battleLog.push({
          attacker: pokemon1.name,
          defender: pokemon2.name,
          damage: attack1.damage,
          attackType: attack1.attackType,
          attackerType: attack1.attackerType,
          effectiveness: attack1.effectiveness,
          critical: attack1.critical,
          remainingHp: Math.max(0, currentHp2),
          maxHp: hp2,
        });
      } else {
        currentHp1 -= attack1.damage;
        battleLog.push({
          attacker: pokemon2.name,
          defender: pokemon1.name,
          damage: attack1.damage,
          attackType: attack1.attackType,
          attackerType: attack1.attackerType,
          effectiveness: attack1.effectiveness,
          critical: attack1.critical,
          remainingHp: Math.max(0, currentHp1),
          maxHp: hp1,
        });
      }
      
      // Check if battle is over after first attack
      if (currentHp1 <= 0) {
        winner = pokemon2;
        break;
      }
      if (currentHp2 <= 0) {
        winner = pokemon1;
        break;
      }
      
      // Second Pokemon attacks
      const isCritical2 = isCriticalHit();
      const attack2 = calculateDamage(
        secondPokemon === pokemon1 ? pokemon1 : pokemon2,
        secondPokemon === pokemon1 ? pokemon2 : pokemon1,
        isCritical2
      );
      
      // Apply damage to first Pokemon
      if (secondPokemon === pokemon1) {
        currentHp2 -= attack2.damage;
        battleLog.push({
          attacker: pokemon1.name,
          defender: pokemon2.name,
          damage: attack2.damage,
          attackType: attack2.attackType,
          attackerType: attack2.attackerType,
          effectiveness: attack2.effectiveness,
          critical: attack2.critical,
          remainingHp: Math.max(0, currentHp2),
          maxHp: hp2,
        });
      } else {
        currentHp1 -= attack2.damage;
        battleLog.push({
          attacker: pokemon2.name,
          defender: pokemon1.name,
          damage: attack2.damage,
          attackType: attack2.attackType,
          attackerType: attack2.attackerType,
          effectiveness: attack2.effectiveness,
          critical: attack2.critical,
          remainingHp: Math.max(0, currentHp1),
          maxHp: hp1,
        });
      }
      
      // Check if battle is over after second attack
      if (currentHp1 <= 0) {
        winner = pokemon2;
        break;
      }
      if (currentHp2 <= 0) {
        winner = pokemon1;
        break;
      }
      
      turn++;
    }
    
    // Determine the outcome
    return {
      winner,
      log: battleLog,
      totalTurns: turn,
      finalHp: {
        [pokemon1.name]: Math.max(0, currentHp1),
        [pokemon2.name]: Math.max(0, currentHp2),
      },
    };
  };
  
  // Helper to get effectiveness description
  export const getEffectivenessText = (multiplier) => {
    if (multiplier >= 2) {
      return "It's super effective!";
    } else if (multiplier === 0) {
      return "It has no effect...";
    } else if (multiplier < 1) {
      return "It's not very effective...";
    }
    return ""; // Normal effectiveness
  };
  
  // Helper to generate a battle summary
  export const generateBattleSummary = (battleResult) => {
    const { winner, log, totalTurns } = battleResult;
    
    return {
      winner: winner?.name || "Draw",
      turnCount: totalTurns,
      highlights: log.filter(entry => 
        typeof entry === 'object' && (
          entry.critical || 
          entry.effectiveness >= 2 || 
          entry.effectiveness === 0 ||
          entry.damage >= 50  // High damage attack
        )
      ),
    };
  };