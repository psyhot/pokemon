import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import PokemonList from './pages/PokemonList';
import PokemonDetail from './pages/PokemonDetail';
import Dashboard from './pages/Dashboard';
import PokemonGame from './pages/PokemonGame';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="list" element={<PokemonList />} />
        <Route path="pokemon/:name" element={<PokemonDetail />} />
        <Route path="pokemon/:name/game" element={<PokemonGame />} />
      </Route>
    </Routes>
  );
}

export default App;
