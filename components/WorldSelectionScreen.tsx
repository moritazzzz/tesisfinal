import React from 'react';
import { motion } from 'motion/react';
import { Difficulty, ThemeColor, UserProfile } from '../types';
import { Star, Zap, Trophy, Lock } from 'lucide-react';

interface WorldSelectionScreenProps {
  onSelectWorld: (world: Difficulty) => void;
  onGoBack: () => void;
  theme: { bg: string; text: string; button: string };
  userProfile: UserProfile | null;
}

const WorldSelectionScreen: React.FC<WorldSelectionScreenProps> = ({ onSelectWorld, onGoBack, theme, userProfile }) => {
  const unlockedLevels = userProfile?.unlockedLevels || [1];

  const worlds = [
    {
      id: Difficulty.EASY,
      levelIndex: 1,
      title: 'Mundo Fácil',
      objective: 'Reconocimiento visual y asociación',
      icon: <Star className="w-12 h-12 text-yellow-500" />,
      color: 'bg-green-100 border-green-300 hover:bg-green-200',
      textColor: 'text-green-700',
      games: ['Elige la palabra', 'Di el nombre', 'Encuentra la opción'],
      requirement: 'Abierto para todos'
    },
    {
      id: Difficulty.MEDIUM,
      levelIndex: 2,
      title: 'Mundo Medio',
      objective: 'Producción oral y repetición',
      icon: <Zap className="w-12 h-12 text-blue-500" />,
      color: 'bg-blue-100 border-blue-300 hover:bg-blue-200',
      textColor: 'text-blue-700',
      games: ['Repite la palabra', 'Escucha y di', 'Repite sílabas'],
      requirement: 'Llega al nivel 2'
    },
    {
      id: Difficulty.HARD,
      levelIndex: 3,
      title: 'Mundo Difícil',
      objective: 'Construcción lingüística',
      icon: <Trophy className="w-12 h-12 text-purple-500" />,
      color: 'bg-purple-100 border-purple-300 hover:bg-purple-200',
      textColor: 'text-purple-700',
      games: ['Completa la palabra', 'Letra faltante', 'Construye desde imagen'],
      requirement: 'Llega al nivel 5'
    },
    {
      id: Difficulty.EXPERT,
      levelIndex: 4,
      title: 'Mundo Experto',
      objective: 'Análisis y construcción compleja',
      icon: <Trophy className="w-12 h-12 text-amber-500" />,
      color: 'bg-amber-100 border-amber-300 hover:bg-amber-200',
      textColor: 'text-amber-700',
      games: ['Completa palabra', 'Construye desde imagen', 'Letra faltante'],
      requirement: 'Llega al nivel 8'
    },
    {
      id: Difficulty.MASTER,
      levelIndex: 5,
      title: 'Mundo Maestro',
      objective: 'Maestría lingüística total',
      icon: <Trophy className="w-12 h-12 text-yellow-600" />,
      color: 'bg-yellow-100 border-yellow-300 hover:bg-yellow-200',
      textColor: 'text-yellow-700',
      games: ['Construye desde imagen'],
      requirement: 'Llega al nivel 10'
    }
  ];

  return (
    <div className="w-full max-w-7xl mx-auto p-6 flex flex-col items-center gap-8">
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center"
      >
        <h2 className={`text-4xl md:text-5xl font-bold mb-2 ${theme.text}`}>Elige tu Mundo</h2>
        <p className="text-slate-500 font-medium italic">¡Sube de nivel para desbloquear nuevos desafíos!</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 w-full mt-4">
        {worlds.map((world, idx) => {
          const isLocked = false;
          
          return (
            <motion.button
              key={world.id}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: idx * 0.1 }}
              disabled={isLocked}
              onClick={() => onSelectWorld(world.id)}
              className={`flex flex-col items-center p-8 rounded-3xl border-4 shadow-xl transition-all transform ${isLocked ? 'grayscale opacity-70 bg-slate-100 border-slate-300 cursor-not-allowed' : `${world.color} hover:scale-105 group`}`}
            >
              <div className={`mb-4 transform ${!isLocked && 'group-hover:rotate-12'} transition-transform`}>
                {isLocked ? <Lock className="w-12 h-12 text-slate-400" /> : world.icon}
              </div>
              <h3 className={`text-2xl font-bold mb-1 ${isLocked ? 'text-slate-500' : world.textColor}`}>{world.title}</h3>
              
              {isLocked ? (
                  <span className="text-xs font-bold text-slate-400 bg-slate-200 px-3 py-1 rounded-full mb-4">BLOQUEADO</span>
              ) : (
                  <span className="text-xs font-bold text-green-600 bg-green-200/50 px-3 py-1 rounded-full mb-4">DESBLOQUEADO</span>
              )}

              <p className="text-sm font-medium text-slate-600 mb-4 h-10 flex items-center text-center">{world.objective}</p>
              
              <div className="flex flex-col gap-2 w-full">
                {isLocked ? (
                    <p className="text-xs text-slate-500 text-center font-bold px-2">{world.requirement}</p>
                ) : (
                    world.games.map((game, i) => (
                        <span key={i} className="text-xs bg-white/50 py-1 px-3 rounded-full text-slate-700">
                          {game}
                        </span>
                    ))
                )}
              </div>
            </motion.button>
          );
        })}
      </div>

      <button
        onClick={onGoBack}
        className="mt-8 text-slate-500 hover:text-slate-700 font-semibold underline"
      >
        Volver a perfiles
      </button>
    </div>
  );
};

export default WorldSelectionScreen;
