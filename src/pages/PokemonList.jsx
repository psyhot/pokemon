import React from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { getPokemonList } from '../api';
import PokemonCard from '../components/PokemonCard';

const PokemonList = () => {
    const navigate = useNavigate();
    const {
        data,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        status,
    } = useInfiniteQuery({
        queryKey: ['pokemonList'],
        queryFn: getPokemonList,
        initialPageParam: 0,
        getNextPageParam: (lastPage) => lastPage.nextOffset,
    });

    if (status === 'pending') return <div className="text-center p-10">Loading...</div>;
    if (status === 'error') return <div className="text-center p-10 text-red-500">Error loading data</div>;

    return (
        <div className="container mx-auto p-4 min-h-screen">
            <div className="text-center mb-12 pt-8">
                <h1 className="text-6xl font-dohyeon text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 drop-shadow-sm mb-2 animate-[bounce-slight_2s_infinite]">
                    포켓몬 도감
                </h1>
                <p className="text-xl text-gray-600 font-jua">나만의 포켓몬 친구들을 만나보세요!</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 px-4">
                {data.pages.map((page) =>
                    page.results.map((pokemon) => (
                        <PokemonCard
                            key={pokemon.name}
                            name={pokemon.name}
                            onClick={() => navigate(`/pokemon/${pokemon.name}`)}
                        />
                    ))
                )}
            </div>
            <div className="text-center mt-8">
                {hasNextPage && (
                    <button
                        onClick={() => fetchNextPage()}
                        disabled={isFetchingNextPage}
                        className="px-6 py-3 bg-blue-600 text-white rounded-full font-semibold shadow-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
                    >
                        {isFetchingNextPage ? 'Loading more...' : 'Load More'}
                    </button>
                )}
            </div>
        </div>
    );
};

export default PokemonList;
