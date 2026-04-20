import React, { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { MainScene } from '../game/scenes/MainScene';
import { BootScene } from '../game/scenes/BootScene';

interface GameContainerProps {
  level: number;
  isMuted: boolean;
  onLevelComplete: (nextLevel: number) => void;
  onScoreUpdate: (points: number) => void;
}

const GameContainer: React.FC<GameContainerProps> = ({ level, isMuted, onLevelComplete, onScoreUpdate }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: containerRef.current,
      width: containerRef.current.clientWidth,
      height: containerRef.current.clientHeight,
      physics: {
        default: 'matter',
        matter: {
          gravity: { x: 0, y: 0.8 },
          debug: false,
          enableSleeping: true
        }
      },
      scene: [BootScene, MainScene],
      backgroundColor: '#0f172a',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH
      }
    };

    const game = new Phaser.Game(config);
    gameRef.current = game;

    // Registry for react-phaser communication
    game.registry.set('onLevelComplete', onLevelComplete);
    game.registry.set('onScoreUpdate', onScoreUpdate);
    game.registry.set('currentLevel', level);
    game.registry.set('isMuted', isMuted);

    return () => {
      game.destroy(true);
    };
  }, []);

  useEffect(() => {
    if (gameRef.current) {
      gameRef.current.registry.set('currentLevel', level);
      const mainScene = gameRef.current.scene.getScene('MainScene') as MainScene;
      if (mainScene && mainScene.scene.isActive()) {
        mainScene.startLevel(level);
      }
    }
  }, [level]);

  useEffect(() => {
    if (gameRef.current) {
      gameRef.current.registry.set('isMuted', isMuted);
    }
  }, [isMuted]);

  useEffect(() => {
    const handleRestart = () => {
      if (gameRef.current) {
        const mainScene = gameRef.current.scene.getScene('MainScene') as MainScene;
        if (mainScene) mainScene.resetLevel();
      }
    };
    window.addEventListener('restart-level', handleRestart);
    return () => window.removeEventListener('restart-level', handleRestart);
  }, []);

  return <div ref={containerRef} className="w-full h-full" />;
};

export default GameContainer;