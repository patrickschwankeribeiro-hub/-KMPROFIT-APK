import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Fuel, Leaf, Info, HelpCircle, RotateCcw } from 'lucide-react';

export default function CalculatorView() {
  const [gasPrice, setGasPrice] = useState<string>('');
  const [ethanolPrice, setEthanolPrice] = useState<string>('');
  const [ratio, setRatio] = useState<number | null>(null);
  const [efficiency, setEfficiency] = useState<number>(0.70); // Default engine efficiency limit (70%)

  // Compute ratio in real-time
  useEffect(() => {
    const gp = parseFloat(gasPrice.replace(',', '.'));
    const ep = parseFloat(ethanolPrice.replace(',', '.'));
    if (gp > 0 && ep > 0) {
      setRatio(ep / gp);
    } else {
      setRatio(null);
    }
  }, [gasPrice, ethanolPrice]);

  const getProgressPercentage = () => {
    if (!ratio) return 50; // default centered indicator
    // Normalize ratio over a reasonable range (0.45 to 0.95)
    const min = 0.45;
    const max = 0.95;
    const clamped = Math.min(max, Math.max(min, ratio));
    return ((clamped - min) / (max - min)) * 100;
  };

  const progressPct = getProgressPercentage();
  const ratioPctText = ratio ? (ratio * 100).toFixed(1) : '';

  // Get current efficiency percentage width for the green track fill
  const fillPct = ((efficiency * 100 - 30) / (95 - 30)) * 100;

  return (
    <div className="space-y-5 pb-20 animate-in fade-in duration-200">
      {/* Intro descriptor */}
      <div className="bg-slate-100/55 dark:bg-[#111114] p-3 rounded-xl border border-slate-200/50 dark:border-zinc-800/60">
        <p className="text-xs font-semibold text-slate-500 dark:text-zinc-400">
          Descubra qual combustível é mais vantajoso para o seu bolso agora mesmo.
        </p>
      </div>

      {/* Input Cards Grid (More Compact Fields as Requested) */}
      <div className="grid grid-cols-12 gap-3" id="calculator-input-grid">
        {/* Gasoline Price Input Card */}
        <div className="col-span-6 bg-white dark:bg-[#111114] p-3.5 rounded-xl shadow-sm border border-slate-200 dark:border-[#24242b] flex flex-col gap-2">
          <label className="text-[10px] font-black text-slate-400 dark:text-zinc-500 flex items-center gap-1.5 uppercase tracking-wider">
            <Fuel className="text-blue-600 dark:text-[#38BDF8] w-4 h-4 shrink-0" />
            Gasolina (L)
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500 text-xs font-bold font-mono">
              R$
            </span>
            <input
              value={gasPrice}
              onChange={(e) => setGasPrice(e.target.value)}
              id="gas-price-input"
              className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-[#151518] rounded-full border border-transparent focus:border-indigo-500 dark:focus:border-indigo-500 focus:outline-none text-base font-bold dark:text-white transition-all font-mono shadow-inner"
              placeholder="0,00"
              type="text"
            />
          </div>
        </div>

        {/* Ethanol Price Input Card */}
        <div className="col-span-6 bg-white dark:bg-[#111114] p-3.5 rounded-xl shadow-sm border border-slate-200 dark:border-[#24242b] flex flex-col gap-2">
          <label className="text-[10px] font-black text-slate-400 dark:text-zinc-500 flex items-center gap-1.5 uppercase tracking-wider">
            <Leaf className="text-emerald-600 dark:text-[#8AF34D] w-4 h-4 shrink-0" />
            Etanol (L)
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500 text-xs font-bold font-mono">
              R$
            </span>
            <input
              value={ethanolPrice}
              onChange={(e) => setEthanolPrice(e.target.value)}
              id="ethanol-price-input"
              className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-[#151518] rounded-full border border-transparent focus:border-emerald-600 dark:focus:border-[#8AF34D] focus:outline-none text-base font-bold dark:text-white transition-all font-mono shadow-inner"
              placeholder="0,00"
              type="text"
            />
          </div>
        </div>
      </div>

      {/* Main calculation indicator card */}
      <div className="col-span-12">
        <AnimatePresence mode="wait">
          {ratio === null ? (
            <motion.div
              key="waiting"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 0.6, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="bg-slate-100 dark:bg-slate-900/60 p-5 rounded-2xl border border-slate-200/50 dark:border-zinc-800/40 flex flex-col items-center justify-center text-center py-6"
            >
              <div className="mb-2 w-10 h-10 bg-slate-200/80 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-500">
                <HelpCircle className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-black text-slate-600 dark:text-slate-400 leading-tight">
                Aguardando preços...
              </h3>
              <p className="text-[11px] font-semibold text-slate-400 dark:text-zinc-500 mt-0.5">
                Insira os valores acima para comparar
              </p>
            </motion.div>
          ) : ratio <= efficiency ? (
            <motion.div
              key="etanol"
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              className="bg-gradient-to-br from-amber-600 to-yellow-600 p-5 rounded-2xl shadow-md flex flex-col items-center justify-center text-center text-white py-6"
            >
              <div className="mb-2.5 w-11 h-11 bg-white/25 rounded-full flex items-center justify-center text-white">
                <Leaf className="w-6 h-6 animate-pulse" />
              </div>
              <h3 className="text-lg font-black leading-tight">
                Abasteça com Etanol!
              </h3>
              <p className="text-xs font-bold text-amber-50 mt-1 max-w-sm">
                O etanol custa {ratioPctText}% do valor da gasolina, o que o torna a melhor opção para a eficiência definida de {Math.round(efficiency * 100)}%.
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="gasolina"
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              className="bg-gradient-to-br from-blue-600 to-indigo-700 p-5 rounded-2xl shadow-md flex flex-col items-center justify-center text-center text-white py-6"
            >
              <div className="mb-2.5 w-11 h-11 bg-white/25 rounded-full flex items-center justify-center text-white">
                <Fuel className="w-6 h-6 animate-pulse" />
              </div>
              <h3 className="text-lg font-black leading-tight">
                Abasteça com Gasolina!
              </h3>
              <p className="text-xs font-bold text-blue-50 mt-1 max-w-sm">
                O etanol custa {ratioPctText}% do valor da gasolina. O rendimento da gasolina compensa mais (limite definido de {Math.round(efficiency * 100)}%).
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Dynamic Selector for Custom Vehicle Efficiency (Range 30% - 95% with 70% reference) */}
      <div className="bg-white dark:bg-[#111114] p-4 rounded-xl border border-slate-200 dark:border-[#24242b] shadow-sm">
        <div className="flex justify-between items-start gap-2 mb-4">
          <div className="flex flex-col text-left">
            <span className="text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest block">
              Ajuste de Eficiência do Etanol
            </span>
            <span className="text-[11px] font-bold text-slate-500 dark:text-zinc-400 mt-0.5 leading-tight">
              Personalize o limite com base na real economia do seu motor.
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {efficiency !== 0.70 && (
              <button
                onClick={() => setEfficiency(0.70)}
                className="text-[9px] font-black px-2 py-1 bg-slate-100 hover:bg-slate-205 dark:bg-slate-800 dark:hover:bg-slate-700 text-indigo-600 dark:text-indigo-400 rounded-md transition-colors uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                title="Restaurar padrão legal (70%)"
              >
                <RotateCcw className="w-3 h-3" />
                Restaurar
              </button>
            )}
            <span className="text-xs font-extrabold text-slate-800 dark:text-white font-mono bg-slate-100 dark:bg-[#151518] border border-slate-200/50 dark:border-slate-800 px-2 py-0.5 rounded-md">
              {Math.round(efficiency * 100)}%
            </span>
          </div>
        </div>

        {/* Volume-like Range Slider Control with Markers */}
        <div className="relative pt-8 pb-7 px-1">
          {/* Slider Container with absolute alignment */}
          <div className="relative h-6 flex items-center">
            {/* Background Track Lines */}
            <div className="absolute left-0 right-0 h-1.5 bg-slate-100 dark:bg-neutral-800/80 rounded-full overflow-hidden pointer-events-none">
              <div 
                className="h-full bg-emerald-500 rounded-full transition-all duration-75"
                style={{ width: `${fillPct}%` }}
              />
            </div>
            
            {/* 70% threshold indicator bar block projection (projected into track) */}
            <div 
              className="absolute h-[18px] border-l-2 border-indigo-500 z-10 pointer-events-none"
              style={{ left: `${((0.70 - 0.30) / (0.95 - 0.30)) * 100}%` }}
            >
              {/* Limit label always floating showing original 70% threshold marker */}
              <span className="absolute -top-7 left-0 -translate-x-1/2 text-[10px] font-black text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded max-w-fit whitespace-nowrap">
                PADRÃO 70%
              </span>
            </div>

            {/* Range input slider with custom rounded thumb styling */}
            <input
              type="range"
              min="30"
              max="95"
              value={Math.round(efficiency * 100)}
              onChange={(e) => setEfficiency(parseFloat(e.target.value) / 100)}
              className="w-full absolute inset-0 z-20 h-full appearance-none bg-transparent cursor-pointer focus:outline-none 
                [&::-webkit-slider-thumb]:appearance-none 
                [&::-webkit-slider-thumb]:w-5 
                [&::-webkit-slider-thumb]:h-5 
                [&::-webkit-slider-thumb]:rounded-full 
                [&::-webkit-slider-thumb]:bg-emerald-500 
                [&::-webkit-slider-thumb]:border-2 
                [&::-webkit-slider-thumb]:border-white 
                [&::-webkit-slider-thumb]:dark:border-slate-800 
                [&::-webkit-slider-thumb]:shadow-md 
                [&::-webkit-slider-thumb]:transition-all
                [&::-webkit-slider-thumb]:hover:scale-110
                [&::-moz-range-thumb]:w-5 
                [&::-moz-range-thumb]:h-5 
                [&::-moz-range-thumb]:rounded-full 
                [&::-moz-range-thumb]:bg-emerald-500 
                [&::-moz-range-thumb]:border-2 
                [&::-moz-range-thumb]:border-white 
                [&::-moz-range-thumb]:dark:border-slate-800 
                [&::-moz-range-thumb]:shadow-md
                [&::-moz-range-thumb]:border-none"
              id="efficiency-volume-range"
              style={{ WebkitAppearance: 'none' }}
            />
          </div>

          {/* Min Mark (30%) - Positioned safely below the slider bar container */}
          <span className="absolute left-1 bottom-0.5 text-xs sm:text-[13px] font-black text-slate-500 dark:text-zinc-400 bg-slate-100 dark:bg-[#18181c] px-1.5 py-0.5 rounded">
            30%
          </span>

          {/* Max Mark (95%) - Positioned safely below the slider bar container */}
          <span className="absolute right-1 bottom-0.5 text-xs sm:text-[13px] font-black text-slate-500 dark:text-zinc-400 bg-slate-100 dark:bg-[#18181c] px-1.5 py-0.5 rounded">
            95%
          </span>
        </div>
      </div>

      {/* Detailed explanation of how this works */}
      <div className="bg-slate-100/35 dark:bg-[#111114] p-4 rounded-xl border border-slate-200/40 dark:border-[#24242b] flex items-start gap-3">
        <div className="bg-indigo-100 dark:bg-indigo-950/30 p-1.5 rounded-lg text-indigo-600 dark:text-indigo-400 shrink-0 shadow-sm mt-0.5">
          <Info className="w-4 h-4" />
        </div>
        <div className="space-y-1 text-left">
          <h4 className="text-xs font-black text-slate-800 dark:text-zinc-150 uppercase tracking-wide">
            Como funciona a regra dinâmica?
          </h4>
          <p className="text-xs text-slate-500 dark:text-zinc-400 leading-normal">
            A regra padrão é que o etanol é vantajoso se custar até 70% do preço da gasolina.
          </p>
          <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-bold italic mt-1.5">
            Cálculo atual: Preço Etanol ÷ Preço Gasolina. Se o resultado for menor que {efficiency}, escolha Etanol!
          </p>
        </div>
      </div>
    </div>
  );
}
