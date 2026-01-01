import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getPokemonDetail } from '../api';

const PokemonGame = () => {
    const { name } = useParams();
    const navigate = useNavigate();
    const canvasRef = useRef(null);
    const [score, setScore] = useState(0);
    const [gameOver, setGameOver] = useState(false);
    const [gameStarted, setGameStarted] = useState(false);

    // Fetch Pokemon for sprite
    const { data: detail } = useQuery({
        queryKey: ['pokemon', name],
        queryFn: () => getPokemonDetail(name),
    });

    const spriteUrl = detail?.sprites?.other?.['official-artwork']?.front_default;

    useEffect(() => {
        if (!gameStarted || !spriteUrl || gameOver) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let animationFrameId;

        // Game State
        const player = { x: canvas.width / 2, y: canvas.height - 80, width: 80, height: 80, speed: 7 };
        const items = []; // { x, y, type: 'berry' | 'rock', speed }
        let frameCount = 0;
        let currentScore = 0;

        // Assets
        const playerImg = new Image();
        playerImg.src = spriteUrl;

        // Input Handling
        const keys = { ArrowLeft: false, ArrowRight: false };
        const handleKeyDown = (e) => keys[e.code] = true;
        const handleKeyUp = (e) => keys[e.code] = false;

        // Mobile Touch
        let touchX = null;
        const handleTouchStart = (e) => touchX = e.touches[0].clientX;
        const handleTouchMove = (e) => {
            const rect = canvas.getBoundingClientRect();
            const x = e.touches[0].clientX - rect.left;
            player.x = x - player.width / 2;
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
        canvas.addEventListener('touchmove', handleTouchMove, { passive: false });

        const spawnItem = () => {
            const isGood = Math.random() > 0.3; // 70% berries
            items.push({
                x: Math.random() * (canvas.width - 40),
                y: -40,
                type: isGood ? 'berry' : 'rock',
                speed: Math.random() * 3 + 2 + (currentScore / 10), // Speed up slightly over time
                width: 40,
                height: 40
            });
        };

        const render = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Draw Player
            if (playerImg.complete) {
                ctx.drawImage(playerImg, player.x, player.y, player.width, player.height);
            } else {
                ctx.fillStyle = 'blue';
                ctx.fillRect(player.x, player.y, player.width, player.height);
            }

            // Move Player (Keyboard)
            if (keys.ArrowLeft && player.x > 0) player.x -= player.speed;
            if (keys.ArrowRight && player.x < canvas.width - player.width) player.x += player.speed;

            // Constrain Player
            if (player.x < 0) player.x = 0;
            if (player.x > canvas.width - player.width) player.x = canvas.width - player.width;

            // Spawn Items
            if (frameCount % 60 === 0) spawnItem();

            // Update & Draw Items
            for (let i = items.length - 1; i >= 0; i--) {
                const item = items[i];
                item.y += item.speed;

                // Draw Item
                ctx.font = '30px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                const emoji = item.type === 'berry' ? '🍓' : '🪨';
                ctx.fillText(emoji, item.x + item.width / 2, item.y + item.height / 2);

                // Collision Detection
                if (
                    player.x < item.x + item.width &&
                    player.x + player.width > item.x &&
                    player.y < item.y + item.height &&
                    player.y + player.height > item.y
                ) {
                    // Collision!
                    if (item.type === 'berry') {
                        currentScore++;
                        setScore(currentScore);
                        items.splice(i, 1);
                    } else {
                        setGameOver(true);
                        setGameStarted(false);
                        return; // Stop loop
                    }
                } else if (item.y > canvas.height) {
                    items.splice(i, 1);
                }
            }

            frameCount++;
            animationFrameId = window.requestAnimationFrame(render);
        };

        render();

        return () => {
            window.cancelAnimationFrame(animationFrameId);
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
            canvas.removeEventListener('touchstart', handleTouchStart);
            canvas.removeEventListener('touchmove', handleTouchMove);
        };
    }, [gameStarted, spriteUrl, gameOver]);

    return (
        <div className="min-h-screen bg-gradient-to-b from-sky-300 to-green-300 flex items-center justify-center p-4">
            <div className="bg-white/90 p-6 rounded-3xl shadow-2xl text-center max-w-lg w-full">
                <h1 className="text-4xl font-dohyeon text-pink-500 mb-4 animate-bounce">🍓 베리 잡기 게임 🍓</h1>

                {!gameStarted && !gameOver && (
                    <div className="py-10">
                        <p className="text-xl font-jua text-gray-600 mb-8">
                            좌우로 움직이며 맛있는 베리를 모으세요!<br />
                            돌멩이(🪨)에 맞으면 게임 오버!
                        </p>
                        <button
                            onClick={() => setGameStarted(true)}
                            className="bg-green-500 hover:bg-green-600 text-white text-2xl font-bold py-4 px-12 rounded-full shadow-lg transform transition hover:scale-110"
                        >
                            게임 시작! ▶
                        </button>
                        <button
                            onClick={() => navigate(-1)}
                            className="block mt-4 mx-auto text-gray-400 hover:text-gray-600 font-bold"
                        >
                            나가기
                        </button>
                    </div>
                )}

                {(gameStarted || gameOver) && (
                    <div className="relative inline-block border-4 border-white rounded-xl overflow-hidden shadow-inner bg-sky-100">
                        <canvas
                            ref={canvasRef}
                            width={350}
                            height={500}
                            className="touch-none"
                        />
                        <div className="absolute top-4 right-4 bg-white/80 px-4 py-2 rounded-full font-bold text-xl text-pink-600">
                            SCORE: {score}
                        </div>
                    </div>
                )}

                {gameOver && (
                    <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center rounded-3xl z-10">
                        <div className="bg-white p-8 rounded-3xl animate-[zoom-in_0.3s_ease-out]">
                            <h2 className="text-5xl font-dohyeon text-gray-800 mb-2">GAME OVER</h2>
                            <p className="text-2xl font-jua text-gray-600 mb-6">점수: <span className="text-pink-500 font-bold">{score}</span>점</p>

                            <div className="flex gap-4 justify-center">
                                <button
                                    onClick={() => {
                                        setGameOver(false);
                                        setScore(0);
                                        setGameStarted(true);
                                    }}
                                    className="bg-blue-500 text-white font-bold py-3 px-8 rounded-full hover:bg-blue-600 shadow-md transform transition hover:scale-105"
                                >
                                    다시 하기 🔄
                                </button>
                                <button
                                    onClick={() => navigate(-1)}
                                    className="bg-gray-400 text-white font-bold py-3 px-8 rounded-full hover:bg-gray-500 shadow-md transform transition hover:scale-105"
                                >
                                    그만 하기 🏠
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PokemonGame;
