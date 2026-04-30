
import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';

interface LevelProgressBarProps {
  currentXp: number;
  coins: number;
  level: number;
  theme: { text: string; button: string };
}

const LevelProgressBar: React.FC<LevelProgressBarProps> = ({ currentXp, coins, level, theme }) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const prevLevelRef = useRef(level);

  useEffect(() => {
    if (prevLevelRef.current !== level) {
      setIsAnimating(true);
      prevLevelRef.current = level;
      setTimeout(() => setIsAnimating(false), 800);
    }
  }, [level]);

  // Logic: Each level requires level * 20 XP to reach the next level
  const xpNeededForCurrentLevel = (level - 1) * level * 10;
  const xpNeededForNextLevel = level * (level + 1) * 10;
  const xpInCurrentLevel = currentXp - xpNeededForCurrentLevel;
  const xpToProgress = xpNeededForNextLevel - xpNeededForCurrentLevel;
  
  const progressPercent = Math.min(100, Math.max(0, (xpInCurrentLevel / xpToProgress) * 100));

  return (
    <motion.div
      animate={isAnimating ? { scale: [1, 1.05, 1] } : { scale: 1 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-md bg-white/30 backdrop-blur-md rounded-2xl p-3 border border-white/50 shadow-sm"
    >
      <div className="flex justify-between items-center px-2 mb-2">
        <motion.span 
          animate={isAnimating ? { color: ['#000', '#f59e0b', '#000'] } : {}}
          transition={{ duration: 0.5 }}
          className={`text-xs font-bold ${theme.text} uppercase tracking-wider`}
        >
            Nivel {level}
        </motion.span>
        <div className="flex gap-2">
            <span className={`text-xs font-medium ${theme.text} opacity-80 whitespace-nowrap`}>
                {Math.floor(xpInCurrentLevel)} / {xpToProgress} XP
            </span>
            <span className={`text-xs font-bold ${theme.text} whitespace-nowrap bg-white/50 px-2 rounded-full`}>
                🪙 {coins}
            </span>
        </div>
      </div>
      <div className="h-3 w-full bg-slate-200/50 rounded-full overflow-hidden relative">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className={`h-full ${theme.button} rounded-full flex items-center justify-end pr-1`}
        >
          {progressPercent > 10 && (
            <div className="w-1 h-1 bg-white rounded-full opacity-50 animate-pulse" />
          )}
        </motion.div>
      </div>
    </motion.div>
  );
};

export default LevelProgressBar;
