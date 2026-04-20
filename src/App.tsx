import React, { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import { Howl } from 'howler';
import { Play, RotateCcw, Volume2, VolumeX, Pizza, Info } from 'lucide-react';
import { config } from './game/main';
import { MainScene } from './game/scenes/MainScene';

// Sound Manager
const SOUNDS = {
  music: new Howl({
    src: ['https://cdn.pixabay.com/audio/2022/03/15/audio_7838615b6d.mp3'], // Italian style accordion
    loop: true,
    volume: 0.4,
    html5: true,
  }),
  pop: new Howl({
    src: ['https://cdn.pixabay.com/audio/2021/08/04/audio_0625c151aa.mp3'],
    volume: 0.6
  }),
  click: new Howl({
    src: ['https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3'],
    volume: 0.5
  })
};

const App: React.FC = () => {
  const gameRef = useRef<Phaser.Game | null>(null);
  const [isMuted, setIsMuted] = useState(() => localStorage.getItem('muted') === 'true');
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [showTutorial, setShowTutorial] = useState(true);

  useEffect(() => {
    if (isPlaying && !gameRef.current) {
      const game = new Phaser.Game(config);
      gameRef.current = game;

      game.events.on('sfx', (key: keyof typeof SOUNDS) => {
        if (!isMuted) {
          (SOUNDS as any)[key]?.play();
        }
      });

      return () => {
        game.destroy(true);
        gameRef.current = null;
      };
    }
  }, [isPlaying]);

  useEffect(() => {
    Howler.mute(isMuted);
    localStorage.setItem('muted', isMuted.toString());
  }, [isMuted]);

  useEffect(() => {
    if (isPlaying && !isMuted) {
      SOUNDS.music.play();
    } else {
      SOUNDS.music.stop();
    }
    return () => { SOUNDS.music.stop(); };
  }, [isPlaying, isMuted]);

  const toggleMute = () => {
    setIsMuted(!isMuted);
    SOUNDS.click.play();
  };

  const startGame = () => {
    setIsPlaying(true);
    setShowTutorial(false);
    SOUNDS.click.play();
  };

  const restartGame = () => {
    if (gameRef.current) {
      const scene = gameRef.current.scene.getScene('MainScene') as MainScene;
      scene.resetGame();
    }
    SOUNDS.click.play();
  };

  return (
    <div className="min-h-screen bg-orange-950 text-white font-sans selection:bg-orange-500 overflow-hidden flex flex-col items-center justify-center p-4">
      
      {/* HUD Header */}
      <div className="fixed top-0 left-0 right-0 p-4 flex justify-between items-center z-10 bg-black/30 backdrop-blur-md border-b border-white/10">
        <div className="flex items-center gap-2">
          <Pizza className="text-orange-500 animate-bounce" size={32} />
          <h1 className="text-2xl font-black tracking-tighter uppercase italic">Pullza!</h1>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={toggleMute}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            {isMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
          </button>
          
          {isPlaying && (
            <button 
              onClick={restartGame}
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg font-bold transition-all"
            >
              <RotateCcw size={18} />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Main Game Container */}
      <div className="relative w-full max-w-[800px] aspect-[4/3] bg-black rounded-2xl overflow-hidden shadow-2xl border-4 border-orange-800/50">
        {!isPlaying ? (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-gradient-to-br from-orange-900/90 to-black p-8 text-center">
            <Pizza size={80} className="text-orange-500 mb-6 drop-shadow-[0_0_15px_rgba(249,115,22,0.5)]" />
            <h2 className="text-5xl font-black mb-2 italic">READY TO PULL?</h2>
            <p className="text-orange-200 mb-8 max-w-md">
              Ingredients are floating away! Click and hold to <span className="text-white font-bold">PULL</span> them towards your pizza. Build the ultimate Pullza!
            </p>
            
            <button 
              onClick={startGame}
              className="group relative px-12 py-6 bg-orange-500 hover:bg-orange-400 text-white rounded-full font-black text-2xl transition-all hover:scale-105 active:scale-95 shadow-[0_8px_0_rgb(154,52,18)]"
            >
              <span className="flex items-center gap-2">
                <Play fill="currentColor" /> START COOKING
              </span>
            </button>
          </div>
        ) : (
          <div id="game-container" className="w-full h-full" />
        )}

        {/* Tutorial Overlay */}
        {isPlaying && showTutorial && (
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-md px-6 py-3 rounded-full flex items-center gap-3 border border-white/20 animate-pulse pointer-events-none">
            <Info size={20} className="text-orange-400" />
            <p className="text-sm font-medium">Click & Hold to Pull Ingredients</p>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-center max-w-4xl w-full">
        <div className="p-4 bg-white/5 rounded-xl border border-white/10">
          <h3 className="text-orange-400 font-bold mb-1 uppercase text-xs">The Goal</h3>
          <p className="text-sm text-gray-300">Stick as many ingredients as possible to the spinning dough.</p>
        </div>
        <div className="p-4 bg-white/5 rounded-xl border border-white/10">
          <h3 className="text-orange-400 font-bold mb-1 uppercase text-xs">The Pull</h3>
          <p className="text-sm text-gray-300">Holding your mouse/finger creates a magnetic field. Use it to guide ingredients.</p>
        </div>
        <div className="p-4 bg-white/5 rounded-xl border border-white/10">
          <h3 className="text-orange-400 font-bold mb-1 uppercase text-xs">The Score</h3>
          <p className="text-sm text-gray-300">Each landed ingredient is 10 points. How many can you stack?</p>
        </div>
      </div>

    </div>
  );
};

export default App;