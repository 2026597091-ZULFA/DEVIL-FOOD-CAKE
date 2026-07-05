import React, { useState } from 'react';
import { ALL_INGREDIENTS, CORRECT_INGREDIENTS, INCORRECT_INGREDIENTS } from '../data/ingredients';
import { Search, BookOpen, CheckCircle, XCircle, Sparkles, X } from 'lucide-react';
import { motion } from 'motion/react';

interface RecipeBookProps {
  onClose: () => void;
}

export default function RecipeBook({ onClose }: RecipeBookProps) {
  const [filter, setFilter] = useState<'all' | 'correct' | 'incorrect'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const ingredientsToDisplay = (
    filter === 'all' 
      ? ALL_INGREDIENTS 
      : filter === 'correct' 
        ? CORRECT_INGREDIENTS 
        : INCORRECT_INGREDIENTS
  ).filter(ing => ing.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="bg-[#FFF9F0] w-full max-w-4xl h-[85vh] rounded-[36px] border-8 border-[#8B4513] shadow-2xl flex flex-col overflow-hidden text-[#4A2C2A] font-sans relative"
      >
        {/* Bakery background dots underlay */}
        <div className="absolute inset-0 opacity-5 pointer-events-none bakery-dots-pattern z-0"></div>

        {/* Header */}
        <div className="bg-gradient-to-r from-[#8B4513] to-[#5D2E0D] p-6 text-white flex items-center justify-between border-b-8 border-[#5D2E0D] relative z-10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/20 rounded-xl border border-amber-400/30">
              <BookOpen className="w-8 h-8 text-amber-200" />
            </div>
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight flex items-center gap-2">
                Baker's Science Handbook <Sparkles className="w-5 h-5 text-amber-300 fill-amber-300 animate-pulse" />
              </h2>
              <p className="text-amber-200 text-sm font-medium font-sans mt-0.5">The Chemistry & Mystery behind Devil's Food Cake!</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-amber-950 rounded-full transition-colors border border-transparent hover:border-amber-600/50"
            aria-label="Close Handbook"
          >
            <X className="w-6 h-6 text-amber-200" />
          </button>
        </div>

        {/* Controls Panel */}
        <div className="bg-amber-100/80 p-4 border-b-4 border-amber-200 flex flex-col md:flex-row gap-4 justify-between items-center shrink-0 relative z-10">
          {/* Tabs */}
          <div className="flex bg-amber-200/50 p-1.5 rounded-2xl gap-1 border-2 border-amber-300/40 w-full md:w-auto">
            <button
              onClick={() => setFilter('all')}
              className={`flex-1 md:flex-initial px-4 py-2 rounded-xl text-sm font-display tracking-wide font-bold transition-all ${
                filter === 'all' 
                  ? 'bg-[#8B4513] text-white shadow-md' 
                  : 'hover:bg-amber-800/10 text-amber-900'
              }`}
            >
              All Items ({ALL_INGREDIENTS.length})
            </button>
            <button
              onClick={() => setFilter('correct')}
              className={`flex-1 md:flex-initial px-4 py-2 rounded-xl text-sm font-display tracking-wide flex items-center justify-center gap-1.5 font-bold transition-all ${
                filter === 'correct' 
                  ? 'bg-emerald-700 text-white shadow-md' 
                  : 'hover:bg-emerald-700/10 text-emerald-950'
              }`}
            >
              <CheckCircle className="w-4 h-4" /> Correct ({CORRECT_INGREDIENTS.length})
            </button>
            <button
              onClick={() => setFilter('incorrect')}
              className={`flex-1 md:flex-initial px-4 py-2 rounded-xl text-sm font-display tracking-wide flex items-center justify-center gap-1.5 font-bold transition-all ${
                filter === 'incorrect' 
                  ? 'bg-rose-700 text-white shadow-md' 
                  : 'hover:bg-rose-700/10 text-rose-950'
              }`}
            >
              <XCircle className="w-4 h-4" /> Distractors ({INCORRECT_INGREDIENTS.length})
            </button>
          </div>

          {/* Search */}
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-amber-800 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search ingredient..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border-2 border-amber-300 focus:border-[#8B4513] focus:outline-none text-sm text-[#4A2C2A] placeholder-amber-700/50 font-bold shadow-inner transition-colors"
            />
          </div>
        </div>

        {/* Ingredients Grid */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#FFF9F0]/60 custom-scrollbar relative z-10">
          {ingredientsToDisplay.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center space-y-3">
              <span className="text-5xl">🥣</span>
              <p className="font-display text-xl text-[#8B4513] font-bold">No ingredients found matching your search.</p>
              <p className="text-amber-800/70 text-sm max-w-sm">Try using different keywords or resetting your category filter above!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ingredientsToDisplay.map((ing, i) => (
                <motion.div
                  key={ing.name}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.02, duration: 0.2 }}
                  className={`p-4 rounded-2xl border-4 flex gap-4 shadow-md items-start bg-white transition-all hover:shadow-lg ${
                    ing.type === 'correct' 
                      ? 'border-emerald-200 hover:border-emerald-400 bg-gradient-to-br from-white to-emerald-50/20' 
                      : 'border-rose-200 hover:border-rose-400 bg-gradient-to-br from-white to-rose-50/20'
                  }`}
                >
                  <div 
                    className="w-14 h-14 shrink-0 rounded-2xl flex items-center justify-center text-3xl shadow-sm border-2"
                    style={{ backgroundColor: ing.color + '22', borderColor: ing.color + '55' }}
                  >
                    {ing.emoji}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-display text-lg font-black text-amber-950">{ing.name}</h3>
                      {ing.type === 'correct' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border-2 border-emerald-200">
                          <CheckCircle className="w-3 h-3 text-emerald-600 fill-emerald-100" /> Baking Essential
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-100 text-rose-800 border-2 border-rose-200">
                          <XCircle className="w-3 h-3 text-rose-600 fill-rose-100" /> Distractor
                        </span>
                      )}
                    </div>
                    <p className="text-[#4A2C2A] opacity-90 text-xs sm:text-sm leading-relaxed font-sans font-medium">{ing.fact}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-amber-100/90 p-4 border-t-4 border-amber-200 flex justify-end shrink-0 relative z-10">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-[#8B4513] hover:bg-amber-950 text-white font-display text-sm font-bold uppercase tracking-wider shadow-md hover:shadow transition-all border-b-4 border-amber-950 cursor-pointer"
          >
            Got it, Let's Bake!
          </button>
        </div>
      </motion.div>
    </div>
  );
}

