import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { getPokemonByGeneration, getPokemonByType } from '../api';
import PokemonList from './PokemonList';

const GENERATIONS = [
    { id: 1, name: 'Gen 1', range: 'Kanto' },
    { id: 2, name: 'Gen 2', range: 'Johto' },
    { id: 3, name: 'Gen 3', range: 'Hoenn' },
    { id: 4, name: 'Gen 4', range: 'Sinnoh' },
    { id: 5, name: 'Gen 5', range: 'Unova' },
    { id: 6, name: 'Gen 6', range: 'Kalos' },
    { id: 7, name: 'Gen 7', range: 'Alola' },
    { id: 8, name: 'Gen 8', range: 'Galar' },
    { id: 9, name: 'Gen 9', range: 'Paldea' },
];

const TYPES = [
    'normal', 'fire', 'water', 'grass', 'electric', 'ice', 'fighting', 'poison', 'ground',
    'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'steel', 'dark', 'fairy'
];

const Dashboard = () => {
    const [view, setView] = useState('dashboard'); // dashboard, list, generation, type
    const [selectedFilter, setSelectedFilter] = useState(null);
    const navigate = useNavigate();

    const handleGenClick = (id) => {
        // For simplicity, we might just navigate to a filtered list page or handle it here.
        // Let's handle it here for now by passing props to PokemonList or a new component.
        // But PokemonList is designed for infinite scroll.
        // Let's create a simple filtered view.
        setView('generation');
        setSelectedFilter(id);
    };

    const handleTypeClick = (type) => {
        setView('type');
        setSelectedFilter(type);
    };

    if (view === 'list') {
        return (
            <div>
                <button onClick={() => setView('dashboard')} className="m-4 px-4 py-2 bg-gray-200 rounded-lg">← Home</button>
                <PokemonList />
            </div>
        );
    }

    if (view === 'generation' || view === 'type') {
        return (
            <FilteredList
                view={view}
                filter={selectedFilter}
                onBack={() => setView('dashboard')}
            />
        );
    }

    return (
        <div className="container mx-auto p-4 min-h-screen">
            <div className="text-center mb-12 pt-8">
                <h1 className="text-6xl font-dohyeon text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 drop-shadow-sm mb-2 animate-[bounce-slight_2s_infinite]">
                    사랑하는 무주를 위한 포켓몬 도감^^♡
                </h1>
                <p className="text-xl text-gray-600 font-jua">탐험할 방법을 선택하세요!</p>
            </div>

            <div className="max-w-4xl mx-auto space-y-12">
                {/* Main Action */}
                <div
                    onClick={() => setView('list')}
                    className="bg-gradient-to-r from-blue-500 to-cyan-400 p-8 rounded-3xl shadow-xl cursor-pointer transform transition-all hover:scale-105 hover:shadow-2xl text-white text-center group"
                >
                    <h2 className="text-4xl font-jua mb-2">모든 포켓몬 보기</h2>
                    <p className="opacity-90">1번부터 순서대로 모든 포켓몬을 만나보세요!</p>
                </div>

                {/* Generations */}
                <div>
                    <h3 className="text-2xl font-dohyeon mb-6 text-gray-700 border-l-4 border-blue-500 pl-4">세대별로 보기 (Generations)</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {GENERATIONS.map((gen) => (
                            <div
                                key={gen.id}
                                onClick={() => handleGenClick(gen.id)}
                                className="bg-white p-6 rounded-2xl shadow-md hover:shadow-xl cursor-pointer transition-all hover:-translate-y-1 border border-gray-100"
                            >
                                <span className="text-blue-500 font-bold text-sm block mb-1">{gen.name}</span>
                                <h4 className="text-xl font-bold text-gray-800">{gen.range}</h4>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Types */}
                <div>
                    <h3 className="text-2xl font-dohyeon mb-6 text-gray-700 border-l-4 border-orange-500 pl-4">타입별로 보기 (Types)</h3>
                    <div className="flex flex-wrap gap-3">
                        {TYPES.map((type) => (
                            <span
                                key={type}
                                onClick={() => handleTypeClick(type)}
                                className="px-4 py-2 rounded-full text-white font-bold cursor-pointer transition-transform hover:scale-110 shadow-sm capitalize"
                                style={{ backgroundColor: getTypeColorHex(type) }}
                            >
                                {type}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

const FilteredList = ({ view, filter, onBack }) => {
    const navigate = useNavigate();
    const { data, isLoading } = useQuery({
        queryKey: [view, filter],
        queryFn: () => view === 'generation' ? getPokemonByGeneration(filter) : getPokemonByType(filter),
    });

    if (isLoading) return <div className="text-center p-10">Loading...</div>;

    // Normalize data structure
    // Gen API returns pokemon_species [{name, url}]
    // Type API returns pokemon [{pokemon: {name, url}}] -> mapped to [{name, url}] in api.js
    const list = data || [];

    return (
        <div className="container mx-auto p-4">
            <button onClick={onBack} className="mb-6 px-6 py-2 bg-gray-100 hover:bg-gray-200 rounded-full font-bold text-gray-700 transition-colors">
                ← 뒤로가기
            </button>
            <h2 className="text-3xl font-dohyeon mb-8 text-center capitalize">
                {view === 'generation' ? `Generation ${filter}` : `${filter} Type`}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {list.map((p) => {
                    // Handle slight difference in API response structure if any
                    const name = p.name;
                    // Note: We don't have ID here easily for image without parsing URL or fetching detail.
                    // PokemonCard fetches detail by name, so it's fine.
                    return (
                        <div key={name} onClick={() => navigate(`/pokemon/${name}`)}>
                            {/* We reuse PokemonCard but it fetches its own data. 
                                Ideally we pass basic data if available, but name is enough. */}
                            <SimplePokemonCard name={name} />
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

// A simpler card wrapper that uses the existing PokemonCard
import PokemonCard from '../components/PokemonCard';

const SimplePokemonCard = ({ name }) => {
    const navigate = useNavigate();
    return (
        <PokemonCard
            name={name}
            onClick={() => navigate(`/pokemon/${name}`)}
        />
    );
};

// Helper for type colors (simplified version of utils)
const getTypeColorHex = (type) => {
    const colors = {
        normal: '#A8A77A', fire: '#EE8130', water: '#6390F0', electric: '#F7D02C',
        grass: '#7AC74C', ice: '#96D9D6', fighting: '#C22E28', poison: '#A33EA1',
        ground: '#E2BF65', flying: '#A98FF3', psychic: '#F95587', bug: '#A6B91A',
        rock: '#B6A136', ghost: '#735797', dragon: '#6F35FC', steel: '#B7B7CE',
        fairy: '#D685AD', dark: '#705746'
    };
    return colors[type] || '#777';
};

export default Dashboard;
