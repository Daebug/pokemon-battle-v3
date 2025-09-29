import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import HomePage from './pages/HomePage'
import DetailPage from './pages/DetailPage'
import TeamPage from './pages/TeamPage'
import BattlePage from './pages/BattlePage'

function App() {
  return (
    <div className="flex flex-col min-h-screen bg-gray-100">
      <Navbar />
      <main className="container mx-auto px-4 py-6 flex-grow">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/pokemon/:id" element={<DetailPage />} />
          <Route path="/team" element={<TeamPage />} />
          <Route path="/battle" element={<BattlePage />} />
        </Routes>
      </main>
      <footer className="py-4 bg-gray-800 text-white text-center">
        <p>© 2025 PokeBattle - Created with React, Vite, and Tailwind CSS</p>
      </footer>
    </div>
  )
}

export default App