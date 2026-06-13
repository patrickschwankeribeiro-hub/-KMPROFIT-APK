import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Timer, Play, Pause, Square, Power, CheckCircle, Clock, AlertTriangle, Plus } from 'lucide-react';
import { Vehicle, JourneyRecord } from '../types';

interface JourneyTimerProps {
  activeVehicle: Vehicle;
  onOpenWizard: () => void;
  onSaveJourney: (journey: JourneyRecord) => void;
  onUpdateVehicle: (vehicle: Vehicle) => void;
}

export default function JourneyTimer({ activeVehicle, onOpenWizard, onSaveJourney, onUpdateVehicle }: JourneyTimerProps) {
  const [isOpen, setIsOpen] = useState(false);
  
  // Persistent state for Journey
  const [status, setStatus] = useState<'idle' | 'running' | 'paused'>(() => {
    return (localStorage.getItem('df_jornada_status') as 'idle' | 'running' | 'paused') || 'idle';
  });
  
  const [startTime, setStartTime] = useState<number | null>(() => {
    const saved = localStorage.getItem('df_jornada_start_time');
    return saved ? parseInt(saved) : null;
  });
  
  const [accumulated, setAccumulated] = useState<number>(() => {
    const saved = localStorage.getItem('df_jornada_accumulated');
    return saved ? parseInt(saved) : 0;
  });

  const [initialKm, setInitialKm] = useState<string>(() => {
    return localStorage.getItem('df_jornada_km_inicial') || '';
  });

  const [elapsed, setElapsed] = useState<number>(0);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [lastSessionTime, setLastSessionTime] = useState<number>(0);
  const [summaryKms, setSummaryKms] = useState<number>(0);

  // Popover internal step
  const [popoverStep, setPopoverStep] = useState<'main' | 'start_km' | 'end_km'>('main');
  const [startKmInput, setStartKmInput] = useState<string>('');
  const [endKmInput, setEndKmInput] = useState<string>('');
  const [kmError, setKmError] = useState<string>('');

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('df_jornada_status', status);
    if (startTime !== null) {
      localStorage.setItem('df_jornada_start_time', startTime.toString());
    } else {
      localStorage.removeItem('df_jornada_start_time');
    }
    localStorage.setItem('df_jornada_accumulated', accumulated.toString());
  }, [status, startTime, accumulated]);

  // Keep elapsed milliseconds updating when running
  useEffect(() => {
    if (status !== 'running') {
      if (status === 'paused') {
        setElapsed(accumulated);
      } else {
        setElapsed(0);
      }
      return;
    }

    const update = () => {
      const current = startTime ? Date.now() - startTime : 0;
      setElapsed(accumulated + current);
    };
    
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [status, startTime, accumulated]);

  // Format milliseconds to HH:MM:SS
  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const pad = (num: number) => String(num).padStart(2, '0');
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  };

  // Human descriptive text for summary
  const formatSummaryText = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const parts = [];
    if (hours > 0) parts.push(`${hours} ${hours === 1 ? 'hora' : 'horas'}`);
    if (minutes > 0) parts.push(`${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`);
    if (seconds > 0 || parts.length === 0) parts.push(`${seconds} ${seconds === 1 ? 'segundo' : 'segundos'}`);

    return parts.join(' e ');
  };

  // Actions
  const handleOpenStartKm = () => {
    setStartKmInput(activeVehicle.mileage.toString());
    setKmError('');
    setPopoverStep('start_km');
  };

  const handleConfirmStart = () => {
    const kmNum = parseInt(startKmInput);
    if (isNaN(kmNum) || kmNum < 0) {
      setKmError('Insira uma quilometragem de início válida.');
      return;
    }
    
    localStorage.setItem('df_jornada_km_inicial', startKmInput);
    setInitialKm(startKmInput);
    
    const now = Date.now();
    setStartTime(now);
    setAccumulated(0);
    setStatus('running');
    setPopoverStep('main');
  };

  const handlePause = () => {
    if (status === 'running') {
      const current = startTime ? Date.now() - startTime : 0;
      const newAccumulated = accumulated + current;
      setAccumulated(newAccumulated);
      setStartTime(null);
      setStatus('paused');
    }
  };

  const handleResume = () => {
    if (status === 'paused') {
      setStartTime(Date.now());
      setStatus('running');
    }
  };

  const handleOpenEndKm = () => {
    setEndKmInput(activeVehicle.mileage.toString());
    setKmError('');
    setPopoverStep('end_km');
  };

  const handleConfirmEnd = () => {
    const startKmVal = parseInt(initialKm) || activeVehicle.mileage;
    const endKmVal = parseInt(endKmInput);
    
    if (isNaN(endKmVal) || endKmVal < 0) {
      setKmError('Insira uma quilometragem de encerramento válida.');
      return;
    }

    if (endKmVal < startKmVal) {
      setKmError(`A quilometragem final não pode ser menor que a inicial (${startKmVal} KM).`);
      return;
    }

    // End Journey
    let finalElapsed = accumulated;
    const nowTimestamp = Date.now();
    if (status === 'running' && startTime) {
      finalElapsed += (nowTimestamp - startTime);
    }
    
    const kmDiff = endKmVal - startKmVal;
    setLastSessionTime(finalElapsed);
    setSummaryKms(kmDiff);

    // Create a completed journey record
    const newJourney: JourneyRecord = {
      id: `journey-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      startTime: startTime || (nowTimestamp - finalElapsed),
      endTime: nowTimestamp,
      elapsedMs: finalElapsed,
      startKm: startKmVal,
      endKm: endKmVal,
      kmTraveled: kmDiff
    };

    onSaveJourney(newJourney);

    // Update vehicle mileage
    onUpdateVehicle({
      ...activeVehicle,
      mileage: endKmVal
    });

    // Setup the prefilled data for Wizard
    const totalHoursDec = (finalElapsed / 3600000).toFixed(2);
    
    localStorage.setItem('df_jornada_prefill_pending', 'true');
    localStorage.setItem('df_jornada_prefill_hours', totalHoursDec);
    localStorage.setItem('df_jornada_prefill_start_mileage', startKmVal.toString());
    localStorage.setItem('df_jornada_prefill_mileage', endKmInput);

    // Reset Core States
    setStatus('idle');
    setStartTime(null);
    setAccumulated(0);
    setElapsed(0);
    setInitialKm('');
    localStorage.removeItem('df_jornada_km_inicial');
    
    setPopoverStep('main');
    setIsOpen(false);
    setShowSummaryModal(true);
  };

  // Compact indicator for the floating bubble
  const getBubbleLabel = () => {
    if (status === 'idle') return null;
    const totalSeconds = Math.floor(elapsed / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    return `${hours}h${String(minutes).padStart(2, '0')}`;
  };

  return (
    <>
      {/* Floating Action Button */}
      <div className="fixed bottom-[152px] right-6 md:right-[calc(50%-13rem)] z-40 flex flex-col items-end">
        <AnimatePresence>
          {status !== 'idle' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, x: 20 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.8, x: 20 }}
              className="absolute right-14 top-1/2 -translate-y-1/2 bg-slate-900/90 dark:bg-slate-950/95 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-100/10 shadow-lg text-[10px] font-black font-mono text-emerald-400 dark:text-emerald-300 pointer-events-none flex items-center gap-1.5 whitespace-nowrap active-pulse"
            >
              <span className={`w-2 h-2 rounded-full ${status === 'running' ? 'bg-emerald-500 animate-ping' : 'bg-amber-500'}`}></span>
              {getBubbleLabel()}
            </motion.div>
          )}
        </AnimatePresence>

        <button
          onClick={() => {
            setIsOpen(!isOpen);
            setPopoverStep('main');
          }}
          id="floating-journey-timer-btn"
          className={`w-12 h-12 rounded-full flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition-all border cursor-pointer ${
            status === 'running'
              ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-400/20 active-pulse'
              : status === 'paused'
                ? 'bg-amber-600 hover:bg-amber-550 text-white border-amber-400/20'
                : 'bg-slate-800 hover:bg-slate-700 text-white border-slate-700/50'
          }`}
          title="Controle de Jornada"
        >
          <Timer className={`w-5.5 h-5.5 stroke-[2] ${status === 'running' ? 'animate-spin-slow' : ''}`} />
        </button>

        {/* Popover Card */}
        <AnimatePresence>
          {isOpen && (
            <>
              {/* Back-shield click catcher to auto-close */}
              <div
                className="fixed inset-0 z-30"
                onClick={() => setIsOpen(false)}
              />
              
              <motion.div
                initial={{ opacity: 0, y: 15, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 15, scale: 0.95 }}
                className="absolute bottom-15 right-0 w-80 bg-slate-900/95 dark:bg-[#0E0E12]/95 backdrop-blur-lg rounded-3xl p-5 border border-slate-800/80 shadow-2xl z-45 text-left text-white animate-in"
              >
                {popoverStep === 'main' && (
                  <>
                    {/* Header */}
                    <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-4">
                      <div className="flex items-center gap-2.5">
                        <div className={`p-2 rounded-xl ${
                          status === 'running'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : status === 'paused'
                              ? 'bg-amber-500/10 text-amber-400'
                              : 'bg-slate-800 text-slate-400'
                        }`}>
                          <Clock className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="text-xs font-black uppercase tracking-wider">Controle de Jornada</h4>
                          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">
                            {status === 'running' ? 'Trabalhando' : status === 'paused' ? 'A pausa' : 'Offline'}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => setIsOpen(false)}
                        className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-all"
                      >
                        <Power className="w-3.5 h-3.5 text-slate-500 hover:text-rose-400" />
                      </button>
                    </div>

                    {/* Digital Display */}
                    <div className="bg-slate-950/60 rounded-2xl py-6 px-4 text-center border border-slate-800/50 mb-4">
                      <span className="text-[32px] font-black font-mono tracking-tight text-white select-none block leading-none">
                        {formatTime(elapsed)}
                      </span>
                      <span className="text-[9px] text-slate-500 uppercase tracking-widest font-black mt-2.5 block leading-none">
                        Horas Trabalhadas
                      </span>
                      {status !== 'idle' && initialKm && (
                        <div className="text-[10px] text-emerald-400/90 font-mono mt-3 uppercase tracking-wider font-bold">
                          Km Inicial: {initialKm} KM
                        </div>
                      )}
                    </div>

                    {/* Action Controls */}
                    <div className="space-y-2.5">
                      {status === 'idle' ? (
                        <button
                          onClick={handleOpenStartKm}
                          className="w-full bg-indigo-600 hover:bg-indigo-500 py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-indigo-500/10 text-white"
                        >
                          <Play className="w-4 h-4 fill-white shrink-0" />
                          Iniciar Jornada
                        </button>
                      ) : (
                        <>
                          <div className="grid grid-cols-2 gap-2">
                            {status === 'running' ? (
                              <button
                                onClick={handlePause}
                                className="bg-amber-600 hover:bg-amber-500 py-3 px-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer text-white"
                              >
                                <Pause className="w-3.5 h-3.5 fill-white shrink-0" />
                                Parar
                              </button>
                            ) : (
                              <button
                                onClick={handleResume}
                                className="bg-emerald-600 hover:bg-emerald-500 py-3 px-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer text-white animate-pulse"
                              >
                                <Play className="w-3.5 h-3.5 fill-white shrink-0" />
                                Retomar
                              </button>
                            )}

                            <button
                              onClick={handleOpenEndKm}
                              className="bg-rose-600 hover:bg-rose-550 py-3 px-3 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer text-white"
                            >
                              <Square className="w-3 h-3 fill-white shrink-0" />
                              Encerrar
                            </button>
                          </div>
                        </>
                      )}
                    </div>

                    <span className="text-[9px] text-slate-500 font-semibold block text-center mt-3 leading-relaxed">
                      A duração do serviço é monitorada em segundo plano.
                    </span>
                  </>
                )}

                {popoverStep === 'start_km' && (
                  <div className="space-y-4 animate-in fade-in duration-200">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-indigo-400" />
                      <h4 className="text-xs font-black uppercase tracking-wider">Km Inicial de Partida</h4>
                    </div>
                    
                    <p className="text-[10px] text-slate-400 font-semibold leading-relaxed">
                      Informe o odômetro atual do veículo para iniciarmos o acompanhamento de quilometragem percorrida.
                    </p>

                    <div>
                      <label className="text-[8px] font-black text-slate-500 block uppercase tracking-wider mb-1.5">
                        Quilometragem Inicial (KM)
                      </label>
                      <input
                        type="number"
                        value={startKmInput}
                        onChange={(e) => {
                          setStartKmInput(e.target.value);
                          setKmError('');
                        }}
                        className="w-full bg-slate-950/80 border-2 border-slate-800 rounded-xl px-3 py-2 text-xs font-mono font-bold text-white focus:outline-none focus:border-indigo-500"
                        placeholder="Ex: 54120"
                      />
                    </div>

                    {kmError && (
                      <div className="flex items-start gap-1.5 p-2 bg-rose-500/10 border border-rose-500/20 rounded-xl text-[9px] font-bold text-rose-305">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 animate-bounce" />
                        <span>{kmError}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <button
                        onClick={() => setPopoverStep('main')}
                        className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-[10px] font-black uppercase tracking-wider text-slate-300 cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        onClick={handleConfirmStart}
                        className="py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-[10px] font-black uppercase tracking-wider text-white cursor-pointer"
                      >
                        Confirmar
                      </button>
                    </div>
                  </div>
                )}

                {popoverStep === 'end_km' && (
                  <div className="space-y-4 animate-in fade-in duration-200">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-emerald-400" />
                      <h4 className="text-xs font-black uppercase tracking-wider">Finalizar Jornada</h4>
                    </div>

                    <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-800/40 text-[10px] font-semibold space-y-1">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Km Inicial:</span>
                        <span className="font-mono text-white font-bold">{initialKm || activeVehicle.mileage} KM</span>
                      </div>
                      <div className="flex justify-between pt-1 border-t border-slate-800/40">
                        <span className="text-slate-400">Horas Totais:</span>
                        <span className="font-mono text-emerald-400 font-black">{formatTime(elapsed)}</span>
                      </div>
                    </div>

                    <div>
                      <label className="text-[8px] font-black text-slate-500 block uppercase tracking-wider mb-1.5">
                        Quilometragem Final (KM)
                      </label>
                      <input
                        type="number"
                        value={endKmInput}
                        onChange={(e) => {
                          setEndKmInput(e.target.value);
                          setKmError('');
                        }}
                        className="w-full bg-slate-950/80 border-2 border-slate-800 rounded-xl px-3 py-2 text-xs font-mono font-bold text-white focus:outline-none focus:border-emerald-550"
                        placeholder="Ex: 54190"
                      />
                    </div>

                    {/* Show live distance difference */}
                    {(() => {
                      const startNum = parseInt(initialKm) || activeVehicle.mileage;
                      const endNum = parseInt(endKmInput);
                      if (!isNaN(endNum) && endNum >= startNum) {
                        return (
                          <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-center">
                            <span className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider block">
                              Distância Percorrida Estimada:
                            </span>
                            <span className="text-emerald-300 font-black font-mono text-xs">
                              {endNum - startNum} KM Rodados
                            </span>
                          </div>
                        );
                      }
                      return null;
                    })()}

                    {kmError && (
                      <div className="flex items-start gap-1.5 p-2 bg-rose-500/10 border border-rose-500/20 rounded-xl text-[9px] font-bold text-rose-300">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0 animate-bounce" />
                        <span>{kmError}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <button
                        onClick={() => setPopoverStep('main')}
                        className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-[10px] font-black uppercase tracking-wider text-slate-300 cursor-pointer"
                      >
                        Voltar
                      </button>
                      <button
                        onClick={handleConfirmEnd}
                        className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-550 text-[10px] font-black uppercase tracking-wider text-white cursor-pointer"
                      >
                        Finalizar
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      {/* Jornada Encerrada Dialog / Summary Modal */}
      <AnimatePresence>
        {showSummaryModal && (
          <div className="fixed inset-0 z-55 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSummaryModal(false)}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-3xl p-6 shadow-2xl relative z-60 border border-slate-100 dark:border-zinc-805 text-left"
            >
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl">
                  <CheckCircle className="w-8 h-8" />
                </div>
                
                <div>
                  <h3 className="text-sm font-black text-slate-800 dark:text-zinc-100 uppercase tracking-widest">
                    Jornada Finalizada!
                  </h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">
                    Bom descanso, parceiro.
                  </p>
                </div>

                <div className="w-full bg-slate-50 dark:bg-slate-850 p-4 rounded-2xl border border-slate-100 dark:border-zinc-800 text-center space-y-2">
                  <div>
                    <span className="text-[26px] font-black font-mono tracking-tight text-slate-800 dark:text-zinc-150 block leading-none">
                      {formatTime(lastSessionTime)}
                    </span>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">
                      Tempo de Condução
                    </p>
                  </div>
                  
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                    <span className="text-xl font-bold font-mono text-indigo-600 dark:text-indigo-400">
                      {summaryKms} KM
                    </span>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                      Distância Percorrida
                    </p>
                  </div>

                  <p className="text-[11px] text-slate-500 font-medium leading-relaxed pt-1 max-w-xs mx-auto">
                    Você rodou <strong className="text-slate-700 dark:text-zinc-300 font-extrabold">{summaryKms} km</strong> em <strong className="text-slate-700 dark:text-zinc-300 font-extrabold">{formatSummaryText(lastSessionTime)}</strong>.
                  </p>
                </div>

                <div className="w-full space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowSummaryModal(false);
                      onOpenWizard();
                    }}
                    className="w-full px-5 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-black uppercase text-white shadow-md shadow-emerald-500/10 transition-all tracking-wider cursor-pointer font-mono flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4 text-white" />
                    Registrar Faturamento
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => setShowSummaryModal(false)}
                    className="w-full px-5 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-755 text-xs font-black uppercase text-slate-600 dark:text-slate-300 transition-all tracking-wider cursor-pointer font-mono"
                  >
                    Registrar Mais Tarde
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
