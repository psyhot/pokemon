import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getPokemonDetail, getPokemonSpecies } from '../api';
import { getBackgroundStyle } from '../utils';
import { useToast } from './Toast';

const PokemonCard = ({ name, onClick }) => {
    const { data: detail } = useQuery({
        queryKey: ['pokemon', name],
        queryFn: () => getPokemonDetail(name),
    });

    const { data: species } = useQuery({
        queryKey: ['species', name],
        queryFn: () => getPokemonSpecies(name),
    });

    if (!detail || !species) {
        return (
            <div className="h-48 rounded-xl bg-gray-200 animate-pulse"></div>
        );
    }

    const koreanName = species.names.find(n => n.language.name === 'ko')?.name || name;
    const backgroundStyle = getBackgroundStyle(detail.types);
    const { showToast } = useToast();

    const handleClick = () => {
        showToast(`무주야 안녕? 난 ${koreanName} 야~!!`);
        setTimeout(() => {
            onClick();
        }, 1500); // Wait for toast to be seen
    };

    return (
        <div
            onClick={handleClick}
            className="relative p-4 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.15)] cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-[0_20px_40px_rgba(0,0,0,0.25)] overflow-hidden transform perspective-1000 hover:rotate-y-12 border-4 border-white/30 backdrop-blur-sm"
            style={backgroundStyle}
        >
            <div className="flex justify-between items-start text-white relative z-10">
                <h2 className="text-2xl font-jua drop-shadow-md tracking-wide">{koreanName}</h2>
                <span className="text-sm font-semibold opacity-80">#{String(detail.id).padStart(3, '0')}</span>
            </div>

            <div className="flex flex-col gap-1 mt-2 relative z-10">
                {detail.types.map((t) => (
                    <span key={t.type.name} className="bg-white/20 text-white text-xs px-2 py-1 rounded-full w-fit backdrop-blur-sm shadow-sm">
                        {t.type.name}
                    </span>
                ))}
            </div>

            <div className="absolute right-2 bottom-2 w-24 h-24 z-0">
                <img
                    src={detail.sprites.other['official-artwork'].front_default || detail.sprites.front_default}
                    alt={name}
                    className="w-full h-full object-contain drop-shadow-2xl animate-[float_3s_ease-in-out_infinite]"
                />
            </div>
        </div>
    );
};

export default PokemonCard;
