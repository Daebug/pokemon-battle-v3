# PokeBattle - Pokemon Battle Simulator

A React-based Pokemon battle simulator application that allows users to browse Pokemon, create teams, and simulate battles with comprehensive battle mechanics.

## Features

### Pokemon Browsing
- Browse through Pokemon with pagination support (20 Pokemon per page)
- View detailed Pokemon information including:
  - Stats (HP, Attack, Defense, Special Attack, Special Defense, Speed)
  - Types and type effectiveness
  - Abilities
  - Height and weight
  - Evolution chains

### Team Management
- Build your team with up to 6 Pokemon
- Add Pokemon from the browsing interface
- Remove Pokemon from your team
- View team composition on dedicated team page
- Team data persists in local JSON server

### Battle Simulation
- Simulate battles between any two Pokemon
- Advanced battle mechanics including:
  - Turn-based combat system
  - Physical and special attacks
  - Type effectiveness (all 18 Pokemon types supported)
  - Critical hit system (1/16 chance)
  - Speed-based turn order
  - Detailed battle log with damage calculations
- View battle history
- Save battle results to database

### Battle System Details
- Damage calculation considers:
  - Attack vs Defense for physical moves
  - Special Attack vs Special Defense for special moves
  - Type advantages/disadvantages
  - Critical hits (1.5x damage multiplier)
  - Random variation (85-100% of base damage)
- Complete type effectiveness chart (Normal, Fire, Water, Electric, Grass, Ice, Fighting, Poison, Ground, Flying, Psychic, Bug, Rock, Ghost, Dragon, Dark, Steel, Fairy)

## Tech Stack

### Frontend
- **React 19.0.0** - UI library
- **React Router DOM 7.5.1** - Client-side routing
- **Vite 6.3.1** - Build tool and dev server
- **Tailwind CSS 4.1.4** - Utility-first CSS framework
- **React Icons 5.5.0** - Icon library

### Backend/Data
- **JSON Server 1.0.0-beta.3** - Mock REST API
- **Axios 1.8.4** - HTTP client
- **PokeAPI** - External Pokemon data API

### Development Tools
- **ESLint 9.22.0** - Code linting
- **Concurrently 8.2.2** - Run multiple npm scripts simultaneously

## Project Structure

```
src/
├── components/         # Reusable React components
│   ├── Navbar.jsx     # Navigation bar
│   ├── PokemonCard.jsx       # Pokemon display card
│   ├── PokemonList.jsx       # Pokemon grid/list view
│   ├── PokemonDetail.jsx     # Detailed Pokemon view
│   ├── TeamManager.jsx       # Team management interface
│   ├── BattleSimulator.jsx   # Battle simulation interface
│   ├── BattleHistory.jsx     # Battle history display
│   └── Loading.jsx           # Loading indicator
├── pages/             # Page components
│   ├── HomePage.jsx          # Main Pokemon browsing page
│   ├── DetailPage.jsx        # Individual Pokemon details
│   ├── TeamPage.jsx          # Team management page
│   └── BattlePage.jsx        # Battle simulation page
├── context/           # React Context for state management
│   └── PokemonContext.jsx    # Global Pokemon state
├── services/          # API integration
│   ├── pokemonApi.js         # PokeAPI integration
│   └── jsonServer.js         # JSON Server integration
├── utils/             # Utility functions
│   ├── battleLogic.js        # Battle calculation engine
│   └── helpers.js            # Helper functions
├── App.jsx            # Main application component
└── main.jsx           # Application entry point
```

## Installation

```bash
npm install
```

## Available Scripts

### Development
```bash
npm run dev
```
Starts the Vite development server.

### JSON Server
```bash
npm run server
```
Starts the JSON Server on port 3003.

### Start Both Servers
```bash
npm start
```
Runs both the Vite dev server and JSON Server concurrently.

### Build
```bash
npm run build
```
Creates a production build.

### Lint
```bash
npm run lint
```
Runs ESLint to check code quality.

### Preview
```bash
npm run preview
```
Preview the production build locally.

## Database Structure

The application uses `db.json` for local data persistence:

```json
{
  "team": [],      // User's Pokemon team (max 6)
  "battles": []    // Battle history records
}
```

### Team Entry Schema
```json
{
  "id": number,
  "name": string,
  "sprite": string,
  "types": array,
  "stats": array,
  "abilities": array,
  "height": number,
  "weight": number,
  "addedAt": string (ISO date)
}
```

### Battle Entry Schema
```json
{
  "pokemon1": {
    "id": number,
    "name": string,
    "sprite": string
  },
  "pokemon2": {
    "id": number,
    "name": string,
    "sprite": string
  },
  "winner": {
    "id": number,
    "name": string
  },
  "details": object,
  "date": string (ISO date)
}
```

## API Integration

### External API
- **PokeAPI** (`https://pokeapi.co/api/v2`)
  - Pokemon data
  - Stats and abilities
  - Type information
  - Evolution chains

### Local API
- **JSON Server** (`http://localhost:3003`)
  - `/team` - Team management
  - `/battles` - Battle history

## State Management

The application uses React Context API (`PokemonContext`) to manage global state:
- Pokemon list and pagination
- Pokemon details cache
- User team
- Battle history
- Selected Pokemon for battles
- Loading and error states

## Battle Logic

The battle system implements Pokemon-style combat mechanics:

1. **Turn Order**: Determined by Speed stat (higher Speed attacks first)
2. **Damage Calculation**: Based on Attack/Defense or Special Attack/Special Defense
3. **Type Effectiveness**: Full 18-type effectiveness chart implemented
4. **Critical Hits**: 1/16 chance for 1.5x damage
5. **Random Factor**: 85-100% damage variation
6. **Win Condition**: Battle continues until one Pokemon's HP reaches 0

## Browser Support

Modern browsers with ES6+ support:
- Chrome (recommended)
- Firefox
- Safari
- Edge

## License

© 2025 PokeBattle

## Credits

- Pokemon data provided by [PokeAPI](https://pokeapi.co/)
- Built with React, Vite, and Tailwind CSS