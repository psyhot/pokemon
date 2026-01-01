import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getPokemonDetail, getPokemonSpecies, getEvolutionChain } from '../api';
import { getBackgroundStyle } from '../utils';

const getAttackAnimation = (type) => {
    switch (type) {
        case 'electric':
        case 'psychic':
            return 'animate-attack-flash';
        case 'fire':
        case 'ground':
        case 'rock':
            return 'animate-attack-shake';
        case 'water':
        case 'grass':
        case 'bug':
            return 'animate-attack-bounce';
        case 'ghost':
        case 'flying':
        case 'dragon':
            return 'animate-attack-float';
        default:
            return 'animate-attack-tackle';
    }
};

const PokemonDetail = () => {
    const { name } = useParams();
    const navigate = useNavigate();
    const [isAttacking, setIsAttacking] = useState(false);
    const [showEvolution, setShowEvolution] = useState(false);
    const [evolutionStep, setEvolutionStep] = useState('initial'); // initial, evolving, evolved

    // Fetch list to find current index
    const { data: listData } = useQuery({
        queryKey: ['pokemonListAll'],
        queryFn: () => getPokemonList({ pageParam: 0 }),
    });

    const { data: detail, isLoading: detailLoading } = useQuery({
        queryKey: ['pokemon', name],
        queryFn: () => getPokemonDetail(name),
    });

    const { data: species, isLoading: speciesLoading } = useQuery({
        queryKey: ['species', name],
        queryFn: () => getPokemonSpecies(name),
    });

    const { data: evolutionChain } = useQuery({
        queryKey: ['evolution', species?.evolution_chain?.url],
        queryFn: () => getEvolutionChain(species.evolution_chain.url),
        enabled: !!species?.evolution_chain?.url,
    });

    const { data: evolvedDetail } = useQuery({
        queryKey: ['evolvedDetail', evolutionChain],
        queryFn: async () => {
            if (!evolutionChain || !detail) return null;

            // Find current pokemon in chain
            let current = evolutionChain.chain;

            // Helper to recursively find the next evolution
            const findNext = (node) => {
                if (node.species.name === detail.name) {
                    return node.evolves_to.length > 0 ? node.evolves_to[0].species.name : null;
                }
                for (let child of node.evolves_to) {
                    const res = findNext(child);
                    if (res) return res;
                }
                return null;
            };

            const nextName = findNext(current);

            if (nextName) {
                const [d, s] = await Promise.all([
                    getPokemonDetail(nextName),
                    getPokemonSpecies(nextName)
                ]);
                return { detail: d, species: s };
            }
            return null;
        },
        enabled: !!evolutionChain && !!detail,
    });


    if (detailLoading || speciesLoading) return <div className="text-center p-10">Loading...</div>;
    if (!detail || !species) return <div className="text-center p-10">Pokemon not found</div>;

    const koreanName = species.names.find(n => n.language.name === 'ko')?.name || name;
    const flavorText = species.flavor_text_entries.find(entry => entry.language.name === 'ko')?.flavor_text ||
        species.flavor_text_entries.find(entry => entry.language.name === 'en')?.flavor_text;

    const backgroundStyle = getBackgroundStyle(detail.types);
    const attackAnimation = getAttackAnimation(detail.types[0].type.name);

    const handleAttack = () => {
        setIsAttacking(true);
        setTimeout(() => setIsAttacking(false), 1000);
    };

    const handleSpecialMove = () => {
        if (evolvedDetail) {
            setShowEvolution(true);
            setEvolutionStep('initial');
            setTimeout(() => setEvolutionStep('evolving'), 1000);
            setTimeout(() => setEvolutionStep('evolved'), 4000);
        } else {
            handleAttack();
            alert('이 포켓몬은 더 이상 진화하지 않습니다! 강력한 필살기 발동!');
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const closeEvolution = () => {
        setShowEvolution(false);
        setEvolutionStep('initial');
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 py-12">
            <div className="bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.2)] overflow-hidden max-w-4xl w-full border border-white/50 relative">
                {/* Evolution Overlay */}
                {showEvolution && evolvedDetail && (
                    <div className="absolute inset-0 z-50 bg-black/90 flex flex-col items-center justify-center text-white overflow-hidden" onClick={evolutionStep === 'evolved' ? closeEvolution : null}>
                        <div className="absolute inset-0 bg-gradient-to-tr from-purple-900 via-black to-blue-900 animate-pulse"></div>
                        <div className="z-10 text-center relative w-full h-full flex flex-col items-center justify-center">
                            {evolutionStep === 'initial' && (
                                <h2 className="text-4xl font-dohyeon mb-8 animate-bounce">오잉?! {koreanName}의 상태가...!</h2>
                            )}
                            {evolutionStep === 'evolving' && (
                                <div className="relative w-80 h-80">
                                    <img
                                        src={detail.sprites.other['official-artwork'].front_default}
                                        className="absolute inset-0 w-full h-full object-contain animate-[spin_0.5s_linear_infinite,fade-out_3s_forwards]"
                                    />
                                    <img
                                        src={evolvedDetail.detail.sprites.other['official-artwork'].front_default}
                                        className="absolute inset-0 w-full h-full object-contain opacity-0 animate-[fade-in_2s_delay-1s_forwards,pulse_0.2s_infinite]"
                                    />
                                    <div className="absolute inset-0 bg-white rounded-full mix-blend-overlay animate-[ping_1s_infinite]"></div>
                                </div>
                            )}
                            {evolutionStep === 'evolved' && (
                                <div className="animate-[zoom-in_0.5s_ease-out]">
                                    <div className="relative w-64 h-64 mx-auto mb-6">
                                        <div className="absolute inset-0 bg-yellow-400 blur-[100px] opacity-50 animate-pulse"></div>
                                        <img
                                            src={evolvedDetail.detail.sprites.other['official-artwork'].front_default}
                                            alt={evolvedDetail.species.names.find(n => n.language.name === 'ko')?.name}
                                            className="w-full h-full object-contain relative z-10 drop-shadow-[0_0_50px_rgba(255,255,255,0.8)]"
                                        />
                                    </div>
                                    <h2 className="text-5xl font-dohyeon mb-4 text-yellow-300 drop-shadow-lg">
                                        축하합니다! <br />
                                        <span className="text-6xl text-white">{evolvedDetail.species.names.find(n => n.language.name === 'ko')?.name}</span>(으)로 진화했습니다!
                                    </h2>
                                    <p className="max-w-xl text-xl font-jua text-gray-200 bg-white/20 p-6 rounded-2xl backdrop-blur-md mx-auto leading-relaxed border border-white/30">
                                        {evolvedDetail.species.flavor_text_entries.find(entry => entry.language.name === 'ko')?.flavor_text?.replace(/\n/g, ' ')}
                                    </p>
                                    <button className="mt-8 bg-white/20 hover:bg-white/40 text-white px-8 py-3 rounded-full font-bold transition-all border border-white/50 animate-pulse">
                                        멋지다! (클릭해서 닫기)
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <div className="grid md:grid-cols-2">
                    {/* Left Side - Visual */}
                    <div className="relative h-96 md:h-auto p-8 flex flex-col justify-between" style={backgroundStyle}>
                        <div className="flex gap-2 z-20">
                            <button onClick={() => navigate(-1)} className="text-white text-xl font-bold hover:bg-white/20 p-2 rounded-full transition-colors w-fit">← Back</button>
                            <button onClick={() => navigate('/')} className="text-white text-xl font-bold hover:bg-white/20 p-2 rounded-full transition-colors w-fit">🏠 Home</button>
                        </div>

                        <div className="absolute top-1/2 w-full flex justify-between px-4 z-20 -translate-y-1/2">
                            <button onClick={() => navigate(`/pokemon/${detail.id - 1}`)} disabled={detail.id <= 1} className="bg-white/30 hover:bg-white/50 text-white p-3 rounded-full backdrop-blur-md transition-all disabled:opacity-0">◀</button>
                            <button onClick={() => navigate(`/pokemon/${detail.id + 1}`)} className="bg-white/30 hover:bg-white/50 text-white p-3 rounded-full backdrop-blur-md transition-all">▶</button>
                        </div>

                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 md:w-80 md:h-80 z-10 transition-transform duration-300">
                            <img src={detail.sprites.other['official-artwork'].front_default} alt={name} className={`w-full h-full object-contain drop-shadow-[0_15px_30px_rgba(0,0,0,0.4)] ${isAttacking ? attackAnimation : 'animate-[float_4s_ease-in-out_infinite]'}`} />
                        </div>

                        <div className="relative z-10">
                            <h1 className="text-5xl font-dohyeon text-white drop-shadow-lg mb-2">{koreanName}</h1>
                            <div className="flex gap-2 mb-4">
                                {detail.types.map((t) => (
                                    <span key={t.type.name} className="bg-white/30 px-4 py-1.5 rounded-full text-white font-bold backdrop-blur-md shadow-sm border border-white/20">{t.type.name}</span>
                                ))}
                            </div>
                            <button onClick={handleSpecialMove} disabled={isAttacking} className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-jua text-xl px-8 py-3 rounded-full shadow-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed animate-pulse border-2 border-yellow-200">⚡ 필살기!</button>
                            <button onClick={handlePrint} className="bg-white text-gray-800 font-jua text-xl px-8 py-3 rounded-full shadow-lg hover:scale-105 active:scale-95 transition-all border-2 border-gray-200">🖨️ 색칠공부</button>
                            <button onClick={() => window.open(`https://www.youtube.com/results?search_query=포켓몬+${koreanName}`, '_blank')} className="ml-4 bg-[#FF0000] text-white font-jua text-xl px-8 py-3 rounded-full shadow-lg hover:scale-105 active:scale-95 transition-all hidden md:inline-block">▶️ 영상보기</button>
                            <button onClick={() => navigate(`/pokemon/${name}/game`)} className="mt-4 w-full md:w-auto md:ml-4 bg-gradient-to-r from-green-400 to-teal-500 text-white font-jua text-xl px-8 py-3 rounded-full shadow-lg hover:scale-105 active:scale-95 transition-all border-2 border-green-200 animate-bounce">🎮 게임하기</button>
                        </div>
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-white/10 rounded-full blur-3xl -z-0"></div>
                    </div>

                    {/* Right Side - Info */}
                    <div className="p-8 md:p-12 bg-white/50">
                        <div className="flex justify-between items-center mb-8">
                            <span className="text-3xl font-bold text-gray-400 font-mono">#{String(detail.id).padStart(3, '0')}</span>
                            <div className="flex gap-4 text-sm font-bold text-gray-600">
                                <div className="bg-gray-100 px-4 py-2 rounded-2xl"><span className="block text-xs text-gray-400 mb-1">Height</span>{detail.height / 10} m</div>
                                <div className="bg-gray-100 px-4 py-2 rounded-2xl"><span className="block text-xs text-gray-400 mb-1">Weight</span>{detail.weight / 10} kg</div>
                            </div>
                        </div>

                        <div className="bg-blue-50 p-6 rounded-3xl mb-8 border border-blue-100">
                            <p className="text-gray-700 text-lg leading-relaxed font-jua text-center">"{flavorText?.replace(/\n/g, ' ')}"</p>
                        </div>

                        <h3 className="text-2xl font-dohyeon mb-6 text-gray-800 flex items-center gap-2">
                            <span className="w-2 h-8 bg-blue-500 rounded-full"></span>능력치 (Stats)
                        </h3>

                        <div className="space-y-4">
                            {detail.stats.map((stat) => (
                                <div key={stat.stat.name} className="group">
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="font-bold text-gray-500 capitalize group-hover:text-blue-600 transition-colors">{stat.stat.name.replace('-', ' ')}</span>
                                        <span className="font-bold text-gray-800">{stat.base_stat}</span>
                                    </div>
                                    <div className="h-3 bg-gray-100 rounded-full overflow-hidden shadow-inner">
                                        <div className="h-full rounded-full transition-all duration-1000 ease-out group-hover:brightness-110" style={{ width: `${Math.min(stat.base_stat, 100)}%`, backgroundColor: stat.base_stat > 50 ? '#4ade80' : '#f87171' }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Printable Area */}
            <div className="printable-area hidden relative">
                <div className="absolute top-8 right-8 w-32 h-32 p-2 bg-white">
                    <img src={detail.sprites.other['official-artwork'].front_default} alt="Reference" className="w-full h-full object-contain" />
                </div>
                <div className="flex flex-col items-center justify-center h-full p-8">
                    <h1 className="text-8xl font-dohyeon text-outline mb-12 tracking-widest">{koreanName}</h1>
                    <div className="w-[500px] h-[500px] mb-8">
                        <img src={detail.sprites.other['official-artwork'].front_default} alt={name} className="w-full h-full object-contain sketch-filter" />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PokemonDetail;
