import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  LayoutDashboard,
  Receipt,
  BarChart2,
  Fuel,
  User,
  Plus,
  Menu,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';

import { Transaction, Vehicle, JourneyRecord } from './types';
import { INITIAL_TRANSACTIONS, INITIAL_VEHICLES } from './mockData';

// Modular Components
import Header from './components/Header';
import DashboardView from './components/DashboardView';
import HistoryView from './components/HistoryView';
import CalculatorView from './components/CalculatorView';
import ProfileView from './components/ProfileView';
import TransactionWizardView from './components/TransactionWizardView';
import JourneyTimer from './components/JourneyTimer';

export default function App() {
  // Database / LocalStorage state management
  const [vehicles, setVehicles] = useState<Vehicle[]>(() => {
    const saved = localStorage.getItem('df_vehicles');
    return saved ? JSON.parse(saved) : INITIAL_VEHICLES;
  });

  const [activeVehicle, setActiveVehicle] = useState<Vehicle>(() => {
    const saved = localStorage.getItem('df_active_vehicle');
    return saved ? JSON.parse(saved) : INITIAL_VEHICLES[1]; // default to Chevrolet Onix to match Image 1
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('df_transactions');
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [journeys, setJourneys] = useState<JourneyRecord[]>(() => {
    const saved = localStorage.getItem('df_jornada_historico');
    if (saved) return JSON.parse(saved);
    const nowTs = Date.now();
    return [
      {
        id: 'journey-mock-1',
        date: '2026-06-09',
        startTime: nowTs - 24 * 3600 * 1000 - 8 * 3600 * 1000,
        endTime: nowTs - 24 * 3600 * 1000,
        elapsedMs: 8 * 3600 * 1000 + 15 * 60 * 1000 + 40 * 1000,
        startKm: 44850,
        endKm: 44980,
        kmTraveled: 130
      },
      {
        id: 'journey-mock-2',
        date: '2026-06-08',
        startTime: nowTs - 2 * 24 * 3600 * 1000 - 6 * 3600 * 1000,
        endTime: nowTs - 2 * 24 * 3600 * 1000,
        elapsedMs: 6 * 3600 * 1000 + 32 * 60 * 1000 + 10 * 1000,
        startKm: 44700,
        endKm: 44850,
        kmTraveled: 150
      }
    ];
  });

  const [activeTab, setActiveTab] = useState<number>(0);
  const [subView, setSubView] = useState<'none' | 'wizard'>('none');

  // Shared Period States for unified header card
  const [period, setPeriod] = useState<'semanal' | 'mensal' | 'anual'>('semanal');
  const [selectedWeekIndex, setSelectedWeekIndex] = useState<number>(0);
  const [selectedMonthIndex, setSelectedMonthIndex] = useState<number>(0);
  const [selectedYearIndex, setSelectedYearIndex] = useState<number>(0);
  
  // Manual upper menu collapse state (controlled by the user's arrow toggle)
  const [isHeaderCollapsed, setIsHeaderCollapsed] = useState<boolean>(() => {
    const saved = localStorage.getItem('df_header_collapsed');
    return saved === 'true'; // false by default
  });

  useEffect(() => {
    localStorage.setItem('df_header_collapsed', String(isHeaderCollapsed));
  }, [isHeaderCollapsed]);

  // Save states to LocalStorage and initialize premium dark mode
  useEffect(() => {
    // Force active premium dark mode for standard professional dashboard vibe
    document.documentElement.classList.add('dark');
    localStorage.setItem('df_vehicles', JSON.stringify(vehicles));
  }, [vehicles]);

  useEffect(() => {
    localStorage.setItem('df_active_vehicle', JSON.stringify(activeVehicle));
  }, [activeVehicle]);

  useEffect(() => {
    localStorage.setItem('df_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('df_jornada_historico', JSON.stringify(journeys));
  }, [journeys]);

  // Actions
  const handleSelectVehicle = (vehicle: Vehicle) => {
    setActiveVehicle(vehicle);
  };

  const handleUpdateVehicle = (updatedVehicle: Vehicle) => {
    setVehicles(vehicles.map((v) => (v.id === updatedVehicle.id ? updatedVehicle : v)));
    setActiveVehicle(updatedVehicle);
  };

  const handleAddVehicle = (newVehicle: Vehicle) => {
    setVehicles([...vehicles, newVehicle]);
    setActiveVehicle(newVehicle); // auto-activate newly added vehicle for a better UX
  };

  const handleDeleteVehicle = (id: string) => {
    const remaining = vehicles.filter((v) => v.id !== id);
    setVehicles(remaining);
    if (activeVehicle.id === id && remaining.length > 0) {
      setActiveVehicle(remaining[0]);
    }
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions(transactions.filter((t) => t.id !== id));
  };

  const handleAddTransaction = (newTx: Transaction) => {
    setTransactions([newTx, ...transactions]);
  };

  const handleUpdateTransaction = (updatedTx: Transaction) => {
    setTransactions(transactions.map((t) => (t.id === updatedTx.id ? updatedTx : t)));
  };

  const handleSaveJourney = (newJourney: JourneyRecord) => {
    setJourneys([newJourney, ...journeys]);
  };

  const handleDeleteJourney = (id: string) => {
    setJourneys(journeys.filter((j) => j.id !== id));
  };

  const handleSaveTransaction = (newTxData: Omit<Transaction, 'id'> | Omit<Transaction, 'id'>[]) => {
    if (Array.isArray(newTxData)) {
      const newTxs: Transaction[] = newTxData.map((data, index) => ({
        ...data,
        id: `tx-${Date.now()}-${index}`,
      }));
      setTransactions([...newTxs, ...transactions]);

      const maxMileage = Math.max(...newTxs.map(tx => tx.mileageAtFuelling || 0), 0);
      if (maxMileage > activeVehicle.mileage) {
        handleUpdateVehicle({
          ...activeVehicle,
          mileage: maxMileage,
        });
      }
    } else {
      const newTx: Transaction = {
        ...newTxData,
        id: `tx-${Date.now()}`,
      };
      setTransactions([newTx, ...transactions]);

      if (newTxData.mileageAtFuelling && newTxData.mileageAtFuelling > activeVehicle.mileage) {
        handleUpdateVehicle({
          ...activeVehicle,
          mileage: newTxData.mileageAtFuelling,
        });
      }
    }

    setSubView('none');
    setActiveTab(0); // Take back to Dashboard
  };

  const handleResetDatabase = () => {
    setTransactions(INITIAL_TRANSACTIONS);
    setVehicles(INITIAL_VEHICLES);
    setActiveVehicle(INITIAL_VEHICLES[1]); // Onix
    setActiveTab(0);
    setSubView('none');
  };

  // Switch between tabs
  const renderActiveView = () => {
    switch (activeTab) {
      case 0:
        return (
          <DashboardView
            transactions={transactions}
            activeVehicle={activeVehicle}
            onNavigateToTab={(idx) => setActiveTab(idx)}
            onOpenWizard={() => setSubView('wizard')}
            onUpdateVehicle={handleUpdateVehicle}
            isHeaderCollapsed={isHeaderCollapsed}
            period={period}
            setPeriod={setPeriod}
            selectedWeekIndex={selectedWeekIndex}
            setSelectedWeekIndex={setSelectedWeekIndex}
            selectedMonthIndex={selectedMonthIndex}
            setSelectedMonthIndex={setSelectedMonthIndex}
            selectedYearIndex={selectedYearIndex}
            setSelectedYearIndex={setSelectedYearIndex}
          />
        );
      case 1:
        return (
          <HistoryView
            transactions={transactions}
            onDeleteTransaction={handleDeleteTransaction}
            onNavigateToTab={(idx) => setActiveTab(idx)}
            journeys={journeys}
            onDeleteJourney={handleDeleteJourney}
          />
        );
      case 2:
        return <CalculatorView />;
      case 3:
        return (
          <ProfileView
            vehicles={vehicles}
            activeVehicle={activeVehicle}
            onUpdateVehicle={handleUpdateVehicle}
            onAddVehicle={handleAddVehicle}
            onDeleteVehicle={handleDeleteVehicle}
            onResetDatabase={handleResetDatabase}
            onNavigateToTab={(idx) => setActiveTab(idx)}
            transactions={transactions}
            onAddTransaction={handleAddTransaction}
            onUpdateTransaction={handleUpdateTransaction}
            onDeleteTransaction={handleDeleteTransaction}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070709] text-slate-800 dark:text-zinc-100 font-sans flex flex-col transition-colors duration-200 selection:bg-indigo-500/30 selection:text-white">
      
      {/* Dynamic full-screen layouts transitions for registration sub-views */}
      <AnimatePresence mode="wait">
        {subView === 'wizard' ? (
          <div className="flex-1 max-w-lg mx-auto w-full px-5 py-6">
            <TransactionWizardView
              activeVehicle={activeVehicle}
              onSave={handleSaveTransaction}
              onCancel={() => setSubView('none')}
              onUpdateVehicle={handleUpdateVehicle}
              onSaveJourney={handleSaveJourney}
            />
          </div>
        ) : (
          <motion.div
            key="app-shell"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col hover:no-underline"
          >
            {/* Header top banner with manual toggle collapse state */}
            <div className="z-55 fixed top-0 left-0 right-0">
              <Header
                activeVehicle={activeVehicle}
                vehicles={vehicles}
                onSelectVehicle={handleSelectVehicle}
                isDashboard={activeTab === 0}
                period={period}
                setPeriod={setPeriod}
                selectedWeekIndex={selectedWeekIndex}
                setSelectedWeekIndex={setSelectedWeekIndex}
                selectedMonthIndex={selectedMonthIndex}
                setSelectedMonthIndex={setSelectedMonthIndex}
                selectedYearIndex={selectedYearIndex}
                setSelectedYearIndex={setSelectedYearIndex}
                isHeaderCollapsed={isHeaderCollapsed}
                setIsHeaderCollapsed={setIsHeaderCollapsed}
              />
            </div>

            {/* Main Application Container content */}
            <main className={`flex-1 max-w-xl mx-auto w-full px-5 pb-28 transition-all duration-300 ${
              isHeaderCollapsed 
                ? 'pt-4' 
                : activeTab === 0 
                  ? 'pt-[172px] sm:pt-[152px]' // taller space for unified header and filters on dashboard
                  : 'pt-20' // standard height for other tabs
            }`}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  className="h-full"
                >
                  {renderActiveView()}
                </motion.div>
              </AnimatePresence>
            </main>

            {/* Bottom Navigation Docked Translucent Navbar (reducing gaps) */}
            <div className="fixed bottom-0 left-0 right-0 max-w-xl mx-auto px-0 z-40 transition-all">
              <nav className="bg-white/95 dark:bg-[#0E0E12]/95 backdrop-blur-lg shadow-2xl border-t border-slate-100 dark:border-zinc-800/80 rounded-t-2xl rounded-b-none flex justify-around items-center px-2 py-2 h-[65px]">
                
                {/* Tab 0: Dashboard */}
                <button
                  onClick={() => setActiveTab(0)}
                  id="tab-btn-dashboard"
                  className={`flex flex-col items-center justify-center flex-1 h-full rounded-xl transition-all ${
                    activeTab === 0
                      ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-zinc-800/40 font-bold'
                      : 'text-slate-400 dark:text-zinc-500 hover:text-slate-600 dark:hover:text-zinc-300 font-medium'
                  }`}
                >
                  <LayoutDashboard className="w-5 h-5" />
                  <span className="text-[10px] mt-1 tracking-tight">
                    Início
                  </span>
                </button>

                {/* Tab 1: Histórico */}
                <button
                  onClick={() => setActiveTab(1)}
                  id="tab-btn-history"
                  className={`flex flex-col items-center justify-center flex-1 h-full rounded-xl transition-all ${
                    activeTab === 1
                      ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-zinc-800/40 font-bold'
                      : 'text-slate-400 dark:text-zinc-500 hover:text-slate-600 dark:hover:text-zinc-300 font-medium'
                  }`}
                >
                  <Receipt className="w-5 h-5" />
                  <span className="text-[10px] mt-1 tracking-tight">
                    Histórico
                  </span>
                </button>

                {/* Tab 2: Custo KM / Calculadora */}
                <button
                  onClick={() => setActiveTab(2)}
                  id="tab-btn-calculator"
                  className={`flex flex-col items-center justify-center flex-1 h-full rounded-xl transition-all ${
                    activeTab === 2
                      ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-zinc-800/40 font-bold'
                      : 'text-slate-400 dark:text-zinc-500 hover:text-slate-600 dark:hover:text-zinc-300 font-medium'
                  }`}
                >
                  <Fuel className="w-5 h-5" />
                  <span className="text-[10px] mt-1 tracking-tight">
                    Calculadora
                  </span>
                </button>

                {/* Tab 3: Menu */}
                <button
                  onClick={() => setActiveTab(3)}
                  id="tab-btn-profile"
                  className={`flex flex-col items-center justify-center flex-1 h-full rounded-xl transition-all ${
                    activeTab === 3
                      ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-zinc-800/40 font-bold'
                      : 'text-slate-400 dark:text-zinc-500 hover:text-slate-600 dark:hover:text-zinc-300 font-medium'
                  }`}
                >
                  <Menu className="w-5 h-5" />
                  <span className="text-[10px] mt-1 tracking-tight">
                    Menu
                  </span>
                </button>

              </nav>
            </div>

            {/* Global Floating Action Button for Adding Transactions */}
            {subView === 'none' && (
              <div className="transition-all duration-300 z-45">
                <JourneyTimer 
                  activeVehicle={activeVehicle} 
                  onOpenWizard={() => setSubView('wizard')}
                  onSaveJourney={handleSaveJourney}
                  onUpdateVehicle={handleUpdateVehicle}
                />
                <button
                  onClick={() => setSubView('wizard')}
                  id="global-floating-add-btn"
                  className="fixed bottom-[82px] right-6 md:right-[calc(50%-13rem)] w-12 h-12 bg-indigo-600 hover:bg-indigo-505 text-white rounded-full flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition-all z-40 border border-indigo-400/20 group cursor-pointer"
                  title="Registrar Novo"
                >
                  <Plus className="w-5.5 h-5.5 stroke-[2.5]" />
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
