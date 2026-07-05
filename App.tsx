import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CORRECT_INGREDIENTS, ALL_INGREDIENTS } from './data/ingredients';
import { GameScreen } from './types';
import GameBoard from './components/GameBoard';
import RecipeBook from './components/RecipeBook';
import { sound } from './utils/soundHelper';
import { 
  Sparkles, 
  BookOpen, 
  Play, 
  RotateCcw, 
  Check, 
  X, 
  HelpCircle, 
  Award, 
  AlertTriangle, 
  ChefHat, 
  ListTodo,
  Info
} from 'lucide-react';

export default function App() {
  const [screen, setScreen] = useState<GameScreen>('welcome');
  const [score, setScore] = useState(0);
  const [showHandbook, setShowHandbook] = useState(false);
  const [gameResults, setGameResults] = useState<{
    finalScore: number;
    correctCaught: number;
    incorrectCaught: number;
  } | null>(null);

  // Track the history of ingredients caught or missed in the current round
  const [history, setHistory] = useState<{
    name: string;
    type: 'correct' | 'incorrect';
    emoji: string;
    status: 'caught' | 'missed';
    timestamp: number;
  }[]>([]);

  // Track which correct ingredients have been caught at least once in this run
  const [caughtEssentials, setCaughtEssentials] = useState<Set<string>>(new Set());

  const startGame = () => {
    sound.resume();
    setScore(0);
    setHistory([]);
    setCaughtEssentials(new Set());
    setGameResults(null);
    setScreen('playing');
  };

  const handleScoreChange = (newScore: number) => {
    setScore(newScore);
  };

  const handleItemProcessed = (name: string, type: 'correct' | 'incorrect', status: 'caught' | 'missed') => {
    const matchedIng = ALL_INGREDIENTS.find(ing => ing.name === name);
    const emoji = matchedIng?.emoji || '❓';
    
    setHistory(prev => [
      {
        name,
        type,
        emoji,
        status,
        timestamp: Date.now()
      },
      ...prev
    ]);

    if (status === 'caught' && type === 'correct') {
      setCaughtEssentials(prev => {
        const next = new Set(prev);
        next.add(name);
        return next;
      });
    }
  };

  const handleGameComplete = (results: {
    finalScore: number;
    correctCaught: number;
    incorrectCaught: number;
  }) => {
    setGameResults(results);
    setScreen('summary');
  };

  const getPassStatus = () => {
    if (!gameResults) return false;
    return gameResults.finalScore >= 70;
  };

  return (
    <div className="min-h-screen bg-[#FFF9F0] text-[#4A2C2A] font-sans flex flex-col antialiased selection:bg-amber-200 relative overflow-x-hidden">
      
      {/* Bakery Background Pattern Overlay */}
      <div className="absolute inset-0 opacity-10 pointer-events-none bakery-dots-pattern z-0"></div>

      {/* Decorative top header bar in Vibrant Palette design */}
      <header className="bg-gradient-to-r from-[#8B4513] to-[#5D2E0D] border-b-8 border-[#5D2E0D] text-white py-4 px-6 shadow-xl flex items-center justify-between shrink-0 relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-amber-500/20 rounded-xl border-2 border-amber-400/40">
            <ChefHat className="w-6 h-6 text-amber-200" />
          </div>
          <span className="font-display text-xl sm:text-2xl tracking-wide font-bold">
            Devil's Food Cake Academy
          </span>
        </div>

        <button
          onClick={() => {
            sound.resume();
            setShowHandbook(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-amber-100 hover:bg-amber-200 text-[#4A2C2A] rounded-full text-sm font-display tracking-wider transition-all border-2 border-[#8B4513] shadow-md hover:scale-105 active:scale-95"
        >
          <BookOpen className="w-4 h-4 text-[#8B4513]" />
          <span className="font-bold">Science Handbook</span>
        </button>
      </header>

      {/* Main content body with smooth layout transitions */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col justify-center min-h-[0px] relative z-10">
        <AnimatePresence mode="wait">
          
          {/* SCREEN 1: WELCOME SCREEN (Thick borders, gorgeous header, bento style) */}
          {screen === 'welcome' && (
            <motion.div
              key="welcome"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="w-full max-w-4xl mx-auto space-y-8 text-center"
            >
              {/* Badge Overlay */}
              <div className="inline-flex items-center gap-2 px-5 py-2 bg-amber-100 text-[#8B4513] border-4 border-[#8B4513] rounded-full text-xs font-black uppercase tracking-widest shadow-md">
                <Sparkles className="w-4 h-4 text-amber-600 fill-amber-200 animate-pulse" />
                Baking Chemistry Lab Game
              </div>

              {/* Huge Retro/Vibrant Title */}
              <h1 className="font-display text-4xl sm:text-5xl md:text-6xl text-[#4A2C2A] font-black uppercase tracking-tight leading-none drop-shadow-sm">
                Bake the Perfect <span className="text-[#8B4513] underline decoration-[#D4A373] decoration-wavy">Devil's Food Cake!</span>
              </h1>

              <p className="max-w-2xl mx-auto text-[#4A2C2A] opacity-90 text-base sm:text-xl leading-relaxed font-sans font-medium">
                Catch the <strong className="text-[#8B4513] font-bold">right ingredients</strong> to score points. Avoid savory distractors like garlic or ketchup which ruin our deep rich recipe!
              </p>

              {/* Instructions Bento Grid */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-2 text-left">
                
                {/* Essential Recipe Targets */}
                <div className="md:col-span-7 bg-white rounded-[32px] p-6 border-[6px] border-[#8B4513] shadow-2xl flex flex-col space-y-4">
                  <h3 className="font-display text-xl text-[#8B4513] font-black uppercase tracking-tight flex items-center gap-2 border-b-2 border-amber-100 pb-2">
                    <ListTodo className="w-6 h-6 text-emerald-600" />
                    Wanted: Essential Ingredients (+10 PTS)
                  </h3>
                  <p className="text-xs text-[#4A2C2A] opacity-80 leading-relaxed font-sans">
                    Devil's Food Cake is famously chocolatey and airy. It uses <strong className="text-emerald-700">baking soda</strong> to react with natural cocoa for that classic, soft reddish tint! Learn these 11 essentials:
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {CORRECT_INGREDIENTS.map(ing => (
                      <div 
                        key={ing.name}
                        className="flex items-center gap-2 p-2 rounded-xl border-2 border-emerald-200 bg-emerald-50/40 text-xs font-bold text-emerald-950"
                      >
                        <span className="text-xl shrink-0">{ing.emoji}</span>
                        <span className="truncate">{ing.name}</span>
                      </div>
                    ))}
                  </div>

                  <div className="text-[11px] text-[#4A2C2A]/70 bg-amber-50/50 p-3 rounded-xl flex items-start gap-2 border-2 border-amber-200/50">
                    <Info className="w-4 h-4 text-[#8B4513] shrink-0 mt-0.5" />
                    <span>Always pass up savory distractors to secure your high-score!</span>
                  </div>
                </div>

                {/* Distractor Warnings & Rules */}
                <div className="md:col-span-5 bg-white rounded-[32px] p-6 border-[6px] border-[#8B4513] shadow-2xl flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <h3 className="font-display text-xl text-[#8B4513] font-black uppercase tracking-tight flex items-center gap-2 border-b-2 border-amber-100 pb-2">
                      ⚠️ Distractors (-5 PTS)
                    </h3>
                    
                    <ul className="space-y-3 text-sm text-[#4A2C2A] font-sans font-medium">
                      <li className="flex items-start gap-2.5">
                        <span className="bg-red-100 text-red-700 border-2 border-red-300 rounded-full w-6 h-6 flex items-center justify-center text-xs shrink-0 font-bold mt-0.5">X</span>
                        <span>Avoid cheese, garlic, onions, soy sauce, tuna, lettuce, chicken, and other savory items!</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="bg-amber-100 text-[#8B4513] border-2 border-[#8B4513] rounded-full w-6 h-6 flex items-center justify-center text-xs shrink-0 font-bold mt-0.5">1</span>
                        <span>Use Keyboard <kbd className="bg-amber-200 px-1 border border-amber-400 rounded text-xs">◀</kbd> <kbd className="bg-amber-200 px-1 border border-amber-400 rounded text-xs">▶</kbd> or touch the screen to move the baker.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="bg-amber-100 text-[#8B4513] border-2 border-[#8B4513] rounded-full w-6 h-6 flex items-center justify-center text-xs shrink-0 font-bold mt-0.5">2</span>
                        <span>Bake before the <strong>60-second limit</strong> expires, or all 20 ingredients fall!</span>
                      </li>
                    </ul>
                  </div>

                  <div className="p-4 bg-amber-100/50 border-2 border-amber-200 rounded-2xl flex items-center gap-3">
                    <span className="text-3xl animate-bounce">🏆</span>
                    <div>
                      <h4 className="font-display text-sm font-bold text-amber-950 uppercase tracking-wider">Pass Score: 70+</h4>
                      <p className="text-xs text-amber-800 font-sans">Earn a certificate for your mixing accuracy!</p>
                    </div>
                  </div>
                </div>

              </div>

              {/* Start Buttons with Deep 3D Shadow styled after design overlay */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                <button
                  onClick={startGame}
                  className="bg-[#8B4513] text-white text-xl font-black py-4 px-12 rounded-full hover:scale-105 active:scale-95 transition-all shadow-[0_8px_0_#5D2E0D] hover:shadow-[0_4px_0_#5D2E0D] flex items-center justify-center gap-2 cursor-pointer border-b-2 border-[#5D2E0D]"
                >
                  <Play className="w-5 h-5 fill-white" />
                  START BAKING!
                </button>

                <button
                  onClick={() => {
                    sound.resume();
                    setShowHandbook(true);
                  }}
                  className="bg-white hover:bg-amber-50 text-[#8B4513] text-lg font-bold py-4 px-8 rounded-full border-4 border-[#8B4513] transition-all active:scale-95 flex items-center justify-center gap-2 shadow-lg"
                >
                  <BookOpen className="w-5 h-5 text-[#8B4513]" />
                  STUDY INGREDIENTS
                </button>
              </div>
            </motion.div>
          )}

          {/* SCREEN 2: ACTIVE GAMEPLAY SCREEN */}
          {screen === 'playing' && (
            <motion.div
              key="playing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full h-full max-w-6xl mx-auto"
            >
              {/* Left column: Canvas */}
              <div className="lg:col-span-8 flex flex-col justify-between space-y-4">
                <GameBoard
                  onScoreChange={handleScoreChange}
                  onItemProcessed={handleItemProcessed}
                  onGameComplete={handleGameComplete}
                  isPaused={showHandbook}
                />
              </div>

              {/* Right column: Checklist with Vibrant Palette theme */}
              <div className="lg:col-span-4 flex flex-col gap-4 bg-white rounded-[32px] border-4 border-[#8B4513] p-5 shadow-2xl max-h-[54vh] lg:max-h-[62vh] overflow-hidden">
                <div className="shrink-0">
                  <h3 className="font-display text-xl text-[#8B4513] font-black uppercase tracking-tight flex items-center gap-2 border-b-2 border-amber-100 pb-2">
                    <ChefHat className="w-5 h-5 text-[#8B4513]" />
                    Recipe Checklist
                  </h3>
                  <p className="text-xs text-[#4A2C2A] opacity-80 font-sans mt-1 leading-relaxed">
                    Make sure to catch at least one of each to perfect the chocolate batter chemistry!
                  </p>
                </div>

                {/* Checklist Content */}
                <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 custom-scrollbar">
                  {CORRECT_INGREDIENTS.map(ing => {
                    const isCaught = caughtEssentials.has(ing.name);
                    return (
                      <div
                        key={ing.name}
                        className={`flex items-center justify-between p-2.5 rounded-xl border-2 text-xs transition-colors ${
                          isCaught
                            ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-bold shadow-sm'
                            : 'bg-amber-50/20 border-amber-200 text-amber-900/60'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-base">{ing.emoji}</span>
                          <span className="truncate max-w-[170px]">{ing.name}</span>
                        </div>
                        {isCaught ? (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black flex items-center gap-0.5">
                            <Check className="w-3 h-3" /> SECURED
                          </span>
                        ) : (
                          <span className="text-[10px] uppercase font-bold text-amber-950/30">MISSING</span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Action logs */}
                <div className="border-t-2 border-amber-100 pt-3 shrink-0">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#8B4513]/60 block mb-1">Live Baker Log</span>
                  <div className="h-14 overflow-hidden relative">
                    <div className="absolute inset-x-0 bottom-0 top-0 flex flex-col justify-end overflow-hidden">
                      {history.slice(0, 2).reverse().map((item, index) => (
                        <div 
                          key={item.timestamp}
                          className={`flex items-center gap-2 text-xs py-1 animate-slide-up font-bold ${
                            item.status === 'caught'
                              ? item.type === 'correct'
                                ? 'text-emerald-700'
                                : 'text-rose-700'
                              : 'text-amber-800/40'
                          }`}
                        >
                          <span>{item.status === 'caught' ? '📥 Caught' : '💨 Missed'}</span>
                          <span>{item.emoji} {item.name}</span>
                          {item.status === 'caught' && (
                            <span>({item.type === 'correct' ? '+10' : '-5'})</span>
                          )}
                        </div>
                      ))}
                      {history.length === 0 && (
                        <p className="text-xs text-amber-800/40 italic">Move bowl to catch sweet chocolate ingredients!</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

            </motion.div>
          )}

          {/* SCREEN 3: SUMMARY / RESULTS SCREEN (With beautiful high contrast feedback boxes) */}
          {screen === 'summary' && gameResults && (
            <motion.div
              key="summary"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="w-full max-w-4xl mx-auto space-y-6"
            >
              {/* Pass / Fail Banner in Vibrant style */}
              <div className={`p-8 rounded-[40px] border-[8px] shadow-2xl text-center space-y-4 ${
                getPassStatus()
                  ? 'bg-gradient-to-br from-emerald-50 via-emerald-100 to-white border-emerald-800 text-emerald-950'
                  : 'bg-gradient-to-br from-rose-50 via-rose-100 to-white border-rose-800 text-rose-950'
              }`}>
                {/* Badge Icon */}
                <div className="inline-flex justify-center p-4 bg-white rounded-3xl shadow-lg mx-auto border-4 border-[#8B4513]">
                  {getPassStatus() ? (
                    <Award className="w-12 h-12 text-emerald-700 fill-emerald-100 animate-bounce" />
                  ) : (
                    <AlertTriangle className="w-12 h-12 text-rose-700 fill-rose-100" />
                  )}
                </div>

                <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight">
                  {getPassStatus() ? "Baker Certified! 🎓🏆" : "Bake Attempt Failed 🥣"}
                </h2>

                <p className="max-w-xl mx-auto text-base sm:text-lg leading-relaxed font-sans font-bold text-[#4A2C2A]/90">
                  {getPassStatus() 
                    ? "Excellent! You successfully identified the ingredients needed for a Devil's Food Cake."
                    : "Try again! Review the ingredients required for a Devil's Food Cake and improve your score."
                  }
                </p>

                {/* Score & Caught metrics block styled as requested */}
                <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto pt-3">
                  <div className="bg-white p-4 rounded-2xl border-4 border-[#8B4513] shadow-md text-center">
                    <span className="text-[10px] font-black text-[#8B4513] uppercase tracking-widest block">Final Score</span>
                    <span className="font-display text-3xl sm:text-4xl text-[#4A2C2A] font-black block">{gameResults.finalScore}</span>
                    <span className="text-[10px] font-bold text-[#8B4513]/70">70+ Required</span>
                  </div>

                  <div className="bg-white p-4 rounded-2xl border-4 border-emerald-700 shadow-md text-center">
                    <span className="text-[10px] font-black text-emerald-700 uppercase tracking-widest block">Correct Ingredients</span>
                    <span className="font-display text-3xl sm:text-4xl text-emerald-700 font-black block">{gameResults.correctCaught}</span>
                    <span className="text-[10px] font-bold text-emerald-700/70">+10 points each</span>
                  </div>

                  <div className="bg-white p-4 rounded-2xl border-4 border-rose-700 shadow-md text-center">
                    <span className="text-[10px] font-black text-rose-700 uppercase tracking-widest block">Distractors</span>
                    <span className="font-display text-3xl sm:text-4xl text-rose-700 font-black block">{gameResults.incorrectCaught}</span>
                    <span className="text-[10px] font-bold text-rose-700/70">-5 points each</span>
                  </div>
                </div>
              </div>

              {/* Review block */}
              <div className="bg-white rounded-[32px] border-4 border-[#8B4513] p-6 shadow-xl">
                <h3 className="font-display text-2xl text-[#8B4513] font-black uppercase tracking-tight mb-3 flex items-center gap-2">
                  📖 Food Chemistry Review
                </h3>
                <p className="text-xs text-[#4A2C2A]/80 mb-4 font-sans font-medium">
                  Review the purpose of everything caught in this session. Understanding the science makes you a better baker!
                </p>

                {history.filter(h => h.status === 'caught').length === 0 ? (
                  <div className="text-center py-8 border-4 border-dashed border-amber-200 rounded-2xl text-amber-800/50 text-sm font-bold bg-amber-50/20">
                    Your mixing bowl remained empty! Let's hit retry and catch some ingredients.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-56 overflow-y-auto pr-1 custom-scrollbar">
                    {history
                      .filter(h => h.status === 'caught')
                      .map((item, idx) => {
                        const matchedIng = ALL_INGREDIENTS.find(i => i.name === item.name);
                        return (
                          <div
                            key={idx}
                            className={`p-3.5 rounded-2xl border-2 flex gap-3 items-start text-left bg-amber-50/10 hover:bg-amber-50/30 transition-colors ${
                              item.type === 'correct' ? 'border-emerald-200' : 'border-rose-200'
                            }`}
                          >
                            <span className="text-3xl shrink-0">{item.emoji}</span>
                            <div className="space-y-0.5">
                              <h4 className="font-display text-sm font-bold text-amber-950 flex items-center gap-1.5">
                                {item.name}
                                {item.type === 'correct' ? (
                                  <span className="text-[9px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-black">ESSENTIAL</span>
                                ) : (
                                  <span className="text-[9px] bg-rose-100 text-rose-800 px-2 py-0.5 rounded-full font-black">DISTRACTOR</span>
                                )}
                              </h4>
                              <p className="text-xs text-[#4A2C2A] opacity-90 leading-relaxed font-sans font-medium">
                                {matchedIng?.fact}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>

              {/* Action Buttons styled like Vibrant Palette banner */}
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
                <button
                  onClick={startGame}
                  className="bg-[#8B4513] text-white text-xl font-black py-4 px-12 rounded-full hover:scale-105 active:scale-95 transition-all shadow-[0_8px_0_#5D2E0D] hover:shadow-[0_4px_0_#5D2E0D] flex items-center justify-center gap-2 cursor-pointer border-b-2 border-[#5D2E0D]"
                >
                  <RotateCcw className="w-5 h-5" />
                  RETRY BAKING
                </button>

                <button
                  onClick={() => {
                    sound.resume();
                    setShowHandbook(true);
                  }}
                  className="bg-white hover:bg-amber-50 text-[#8B4513] text-lg font-bold py-4 px-8 rounded-full border-4 border-[#8B4513] transition-all active:scale-95 flex items-center justify-center gap-2 shadow-lg"
                >
                  <BookOpen className="w-5 h-5 text-[#8B4513]" />
                  STUDY HANDBOOK
                </button>

                <button
                  onClick={() => setScreen('welcome')}
                  className="bg-amber-100 hover:bg-amber-200 text-[#4A2C2A] text-lg font-bold py-4 px-8 rounded-full border-4 border-[#8B4513] transition-all active:scale-95 flex items-center justify-center gap-2 shadow-md"
                >
                  HOME
                </button>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Decorative footer */}
      <footer className="py-5 text-center text-xs text-[#4A2C2A]/60 shrink-0 border-t-2 border-amber-200 bg-amber-100/40 relative z-10 font-bold">
        <p className="font-sans">Devil's Food Cake Chemistry Lab Game — Empowering Scientific Culinary Learning. © 2026</p>
      </footer>

      {/* Recipe Book Overlay handbook modal */}
      <AnimatePresence>
        {showHandbook && (
          <RecipeBook onClose={() => setShowHandbook(false)} />
        )}
      </AnimatePresence>

    </div>
  );
}

