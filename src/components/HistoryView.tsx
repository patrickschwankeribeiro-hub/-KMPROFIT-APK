import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Search,
  Trash2,
  ListFilter,
  Car,
  Star,
  Fuel,
  Wrench,
  Sparkles,
  Award,
  Scale,
  Receipt,
  Shield,
  Milestone,
  HelpCircle,
  Plus,
  TrendingUp,
  Utensils,
  Truck,
  MapPin,
  Ship,
  FileText,
  MoreHorizontal,
  Paperclip,
  Clock,
} from 'lucide-react';
import { Transaction, CategoryId, JourneyRecord } from '../types';
import { formatCurrency, CATEGORIES_LOOKUP, formatDatePortuguese } from '../mockData';

interface HistoryViewProps {
  transactions: Transaction[];
  onDeleteTransaction: (id: string) => void;
  onNavigateToTab: (index: number) => void;
  journeys: JourneyRecord[];
  onDeleteJourney: (id: string) => void;
}

export default function HistoryView({
  transactions,
  onDeleteTransaction,
  onNavigateToTab,
  journeys = [],
  onDeleteJourney,
}: HistoryViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'faturamento' | 'despesa' | 'jornada'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSubFilter, setSelectedSubFilter] = useState<string>('all');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [selectedMonth, setSelectedMonth] = useState<string>('all');

  const matchesSubcategory = (t: Transaction, filterVal: string) => {
    if (filterVal === 'all') return true;
    if (!t.subcategory) return false;
    const subLow = t.subcategory.toLowerCase();
    const filterLow = filterVal.toLowerCase();
    
    // special handling for Bônus / Bonus
    if (filterLow === 'bônus' || filterLow === 'bonus') {
      return subLow.includes('bônus') || subLow.includes('bonus');
    }
    
    // special handling for Ifood / iFood
    if (filterLow === 'ifood') {
      return subLow.includes('ifood');
    }
    
    return subLow.includes(filterLow);
  };

  // Filter list
  const filtered = transactions.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.description && t.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (t.subcategory && t.subcategory.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesType = filterType === 'all' || t.type === filterType;
    
    let matchesSecondary = true;
    if (filterType === 'faturamento') {
      matchesSecondary = matchesSubcategory(t, selectedSubFilter);
    } else if (filterType === 'despesa') {
      matchesSecondary = selectedSubFilter === 'all' || t.category === selectedSubFilter;
    } else {
      matchesSecondary = selectedCategory === 'all' || t.category === selectedCategory;
    }

    // Date filtering (Year and Month)
    let matchesDate = true;
    if (t.date) {
      const parts = t.date.split('-');
      const year = parts[0];
      const month = parts[1];
      const matchesYear = selectedYear === 'all' || year === selectedYear;
      const matchesMonth = selectedMonth === 'all' || month === selectedMonth;
      matchesDate = matchesYear && matchesMonth;
    }

    return matchesSearch && matchesType && matchesSecondary && matchesDate;
  });

  const filteredJourneys = journeys.filter((j) => {
    // Format the date in Portuguese to allow search by month text (e.g. "Junho") or day of week etc.
    const formattedDateStr = formatDatePortuguese(j.date).toLowerCase();
    const matchesSearch = searchTerm === '' || 
      formattedDateStr.includes(searchTerm.toLowerCase()) || 
      j.date.includes(searchTerm) || 
      `jornada`.includes(searchTerm.toLowerCase()) || 
      `trabalho`.includes(searchTerm.toLowerCase());
      
    let matchesDate = true;
    if (j.date) {
      const parts = j.date.split('-');
      const year = parts[0];
      const month = parts[1];
      const matchesYear = selectedYear === 'all' || year === selectedYear;
      const matchesMonth = selectedMonth === 'all' || month === selectedMonth;
      matchesDate = matchesYear && matchesMonth;
    }
    return matchesSearch && matchesDate;
  });

  const uniqueCategories = Array.from(new Set(transactions.map((t) => t.category)));

  const years = Array.from(new Set([
    ...transactions.map((t) => t.date?.split('-')[0]),
    ...journeys.map((j) => j.date?.split('-')[0])
  ])).filter(Boolean).sort((a, b) => b.localeCompare(a));
  const monthsList = [
    { val: '01', label: 'Janeiro' },
    { val: '02', label: 'Fevereiro' },
    { val: '03', label: 'Março' },
    { val: '04', label: 'Abril' },
    { val: '05', label: 'Maio' },
    { val: '06', label: 'Junho' },
    { val: '07', label: 'Julho' },
    { val: '08', label: 'Agosto' },
    { val: '09', label: 'Setembro' },
    { val: '10', label: 'Outubro' },
    { val: '11', label: 'Novembro' },
    { val: '12', label: 'Dezembro' }
  ];

  const handleClearFilters = () => {
    setSearchTerm('');
    setFilterType('all');
    setSelectedCategory('all');
    setSelectedSubFilter('all');
    setSelectedYear('all');
    setSelectedMonth('all');
  };

  const handleSetFilterType = (type: 'all' | 'faturamento' | 'despesa' | 'jornada') => {
    setFilterType(type);
    setSelectedCategory('all');
    setSelectedSubFilter('all');
  };

  // Helper to render relevant Lucide icons safely
  const renderCategoryIcon = (catId: CategoryId) => {
    const config = CATEGORIES_LOOKUP[catId] || { icon: 'help_circle', color: 'text-slate-500', bg: 'bg-slate-100' };

    switch (config.icon) {
      case 'directions_car':
        return <Car className="w-5 h-5" />;
      case 'star':
        return <Star className="w-5 h-5" />;
      case 'local_gas_station':
        return <Fuel className="w-5 h-5" />;
      case 'build':
        return <Wrench className="w-5 h-5" />;
      case 'local_car_wash':
        return <Sparkles className="w-5 h-5" />;
      case 'stars':
        return <Award className="w-5 h-5" />;
      case 'gavel':
        return <Scale className="w-5 h-5" />;
      case 'receipt_long':
        return <Receipt className="w-5 h-5" />;
      case 'security':
        return <Shield className="w-5 h-5" />;
      case 'add_road':
        return <Milestone className="w-5 h-5" />;
      case 'utensils':
        return <Utensils className="w-5 h-5" />;
      case 'truck':
        return <Truck className="w-5 h-5" />;
      case 'parking_circle':
        return <MapPin className="w-5 h-5" />;
      case 'ship':
        return <Ship className="w-5 h-5" />;
      case 'file_text':
        return <FileText className="w-5 h-5" />;
      case 'payments':
        return <TrendingUp className="w-5 h-5" />;
      case 'more_horizontal':
        return <MoreHorizontal className="w-5 h-5" />;
      default:
        return <HelpCircle className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-200">
      {/* Search Header and Navigation link */}
      <div className="flex flex-col gap-1.5 text-left">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">
          Histórico
        </h2>
        <p className="text-xs text-slate-400">
          Gerencie e filtre todos os faturamentos e despesas registrados.
        </p>
      </div>

      {/* Search and Period Filter Grids */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="relative sm:col-span-6">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
            <Search className="w-5 h-5" />
          </span>
          <input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800/80 rounded-2xl pl-11 pr-4 py-3 text-xs font-semibold focus:outline-none focus:border-blue-500 text-slate-700 dark:text-white transition-colors shadow-sm"
            placeholder="Buscar por descrição..."
            type="text"
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:col-span-6">
          <div className="relative">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-full bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800/80 rounded-2xl pl-3 pr-8 py-3 text-xs font-extrabold focus:outline-none focus:border-blue-500 text-slate-700 dark:text-white transition-colors shadow-sm appearance-none cursor-pointer"
            >
              <option value="all">Mês: Todos</option>
              {monthsList.map((m) => (
                <option key={m.val} value={m.val}>{m.label}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400 dark:text-zinc-500">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
              </svg>
            </div>
          </div>
          <div className="relative">
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800/80 rounded-2xl pl-3 pr-8 py-3 text-xs font-extrabold focus:outline-none focus:border-blue-500 text-slate-700 dark:text-white transition-colors shadow-sm appearance-none cursor-pointer"
            >
              <option value="all">Ano: Todos</option>
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400 dark:text-zinc-500">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Chips row */}
      <div className="flex flex-col gap-3">
        {/* Type selector (All, Faturamentos, Despesas) matching progress indicator line style */}
        <div className="relative w-full overflow-hidden mb-1" id="history-filter-tabs-wrapper">
          <div className="relative border-b border-slate-200 dark:border-zinc-800/80 flex gap-4 sm:gap-6 overflow-x-auto scrollbar-none pb-0">
            {[
              { id: 'all', label: 'Todos', activeColor: 'text-blue-600 dark:text-blue-400', lineColor: 'bg-blue-600 dark:bg-blue-500' },
              { id: 'faturamento', label: 'Faturamentos', activeColor: 'text-emerald-600 dark:text-emerald-400', lineColor: 'bg-emerald-500 dark:bg-emerald-400' },
              { id: 'despesa', label: 'Despesas', activeColor: 'text-rose-600 dark:text-rose-450', lineColor: 'bg-rose-500 dark:bg-rose-450' },
              { id: 'jornada', label: 'Jornada de Trabalho', activeColor: 'text-[#4f46e5] dark:text-[#818cf8]', lineColor: 'bg-[#4f46e5] dark:bg-[#818cf8]' }
            ].map((tab) => {
              const isActive = filterType === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleSetFilterType(tab.id as any)}
                  className={`relative pb-3 text-xs sm:text-[13px] tracking-wider uppercase font-black whitespace-nowrap transition-all duration-200 cursor-pointer ${
                    isActive 
                      ? `${tab.activeColor} opacity-100` 
                      : 'text-slate-400 dark:text-zinc-550 opacity-55 hover:opacity-85'
                  }`}
                >
                  <span className="px-1">{tab.label}</span>
                  {isActive && (
                    <motion.div
                      layoutId="activeHistoryFilterTabLine"
                      className={`absolute bottom-0 left-0 right-0 h-[3px] rounded-full ${tab.lineColor}`}
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {filterType === 'faturamento' && (
          <div className="flex gap-1.5 overflow-x-auto scrollbar-none py-1">
            {[
              { label: 'Todas as origens', val: 'all' },
              { label: 'Uber', val: 'Uber' },
              { label: '99', val: '99' },
              { label: 'Bônus', val: 'Bônus' },
              { label: 'Gorjeta', val: 'Gorjeta' },
              { label: 'Ifood', val: 'Ifood' },
              { label: 'Indrive', val: 'Indrive' },
              { label: 'Particular', val: 'Particular' }
            ].map((sub) => (
              <button
                key={sub.val}
                onClick={() => setSelectedSubFilter(sub.val)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-[12.5px] font-bold whitespace-nowrap border transition-all ${
                  selectedSubFilter === sub.val
                    ? 'border-blue-600/50 bg-blue-50 dark:bg-blue-950/25 text-blue-600 dark:text-blue-400 shadow-sm'
                    : 'border-slate-200/50 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-500'
                }`}
              >
                {sub.label}
              </button>
            ))}
          </div>
        )}

        {filterType === 'despesa' && (
          <div className="flex gap-1.5 overflow-x-auto scrollbar-none py-1">
            {[
              { label: 'Todas', val: 'all' },
              { label: 'Manutenção', val: 'maintenance' },
              { label: 'Abastecimento', val: 'fuel' },
              { label: 'Alimentação', val: 'food' },
              { label: 'Lavagem', val: 'wash' },
              { label: 'Multa', val: 'fine' },
              { label: 'Pedágio', val: 'toll' },
              { label: 'Balsa', val: 'ferry' },
              { label: 'Acessórios', val: 'acc' },
              { label: 'Emplacamento', val: 'registration' }
            ].map((sub) => (
              <button
                key={sub.val}
                onClick={() => setSelectedSubFilter(sub.val)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-[12.5px] font-bold whitespace-nowrap border transition-all ${
                  selectedSubFilter === sub.val
                    ? 'border-blue-600/50 bg-blue-50 dark:bg-blue-950/25 text-blue-600 dark:text-blue-400 shadow-sm'
                    : 'border-slate-200/50 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-500'
                }`}
              >
                {sub.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* List content area */}
      <div className="space-y-3">
        {filterType === 'jornada' ? (
          filteredJourneys.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl text-center border border-slate-100 dark:border-slate-800/80 py-12 flex flex-col items-center">
              <ListFilter className="w-12 h-12 text-slate-300 dark:text-slate-600 mb-3" />
              <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                Nenhuma jornada localizada
              </h3>
              <p className="text-xs text-slate-400 mt-1 max-w-xs">
                Não encontramos jornadas de trabalho com as configurações de filtros selecionadas.
              </p>
              <button
                onClick={handleClearFilters}
                className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline mt-4"
              >
                Limpar Filtros
              </button>
            </div>
          ) : (
            filteredJourneys.map((j) => {
              // Convert ms to HH:MM:SS format
              const totalSeconds = Math.floor(j.elapsedMs / 1000);
              const hrs = Math.floor(totalSeconds / 3600);
              const mins = Math.floor((totalSeconds % 3600) / 60);
              const secs = totalSeconds % 60;
              const formattedDuration = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

              return (
                <div
                  key={j.id}
                  className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800/80 flex flex-col gap-2 hover:bg-slate-50/30 transition-all group animate-in fade-in duration-200"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-[#eff6ff] text-[#2563eb] dark:bg-indigo-950/40 dark:text-indigo-400 shadow-sm">
                        <Clock className="w-5 h-5 stroke-[2.2]" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm sm:text-[14.5px] font-extrabold text-[#111827] dark:text-[#f3f4f6]">
                          Jornada de Trabalho
                        </h4>
                        <div className="text-[11px] sm:text-xs text-slate-400 font-bold flex items-center gap-1.5 flex-wrap mt-0.5">
                          <span className="text-xs sm:text-[12.5px] font-black border border-slate-200/40 dark:border-slate-700/60 bg-slate-100/50 dark:bg-slate-900/50 px-1.5 py-0.5 rounded-lg text-slate-600 dark:text-zinc-200">
                            {formatDatePortuguese(j.date)}
                          </span>
                          <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-650"></span>
                          <span>KM Inicial: <strong className="text-slate-600 dark:text-zinc-300 font-extrabold">{j.startKm?.toLocaleString('pt-BR')}</strong></span>
                          <span className="w-1 h-1 rounded-full bg-slate-350 dark:bg-slate-650"></span>
                          <span>KM Final: <strong className="text-slate-600 dark:text-zinc-300 font-extrabold">{j.endKm?.toLocaleString('pt-BR')}</strong></span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex flex-col items-end shrink-0 select-none">
                        <span className="text-[15px] sm:text-[16px] font-black text-emerald-600 dark:text-emerald-450 tracking-tight">
                          {j.kmTraveled} km rodados
                        </span>
                        <span className="text-[11px] font-bold text-slate-400 dark:text-zinc-400 flex items-center gap-1">
                          Duração: <strong className="text-slate-700 dark:text-zinc-300 font-extrabold font-mono">{formattedDuration}</strong>
                        </span>
                      </div>

                      {/* Delete Button */}
                      <button
                        onClick={() => onDeleteJourney(j.id)}
                        className="p-1.5 rounded-lg text-slate-300 hover:text-red-500 dark:text-slate-600 dark:hover:text-red-400 hover:bg-red-50/10 dark:hover:bg-red-950/20 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        title="Excluir Registro de Jornada"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )
        ) : filtered.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl text-center border border-slate-100 dark:border-slate-800/80 py-12 flex flex-col items-center">
            <ListFilter className="w-12 h-12 text-slate-300 dark:text-slate-600 mb-3" />
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
              Nenhum item localizado
            </h3>
            <p className="text-xs text-slate-400 mt-1 max-w-xs">
              Não encontramos registros com as configurações de filtros selecionadas.
            </p>
            <button
              onClick={handleClearFilters}
              className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline mt-4"
            >
              Limpar Filtros
            </button>
          </div>
        ) : (
          filtered.map((t) => {
            const config = CATEGORIES_LOOKUP[t.category] || {
              label: t.category,
              bg: 'bg-slate-100',
              color: 'text-slate-500',
            };
            const isFaturamento = t.type === 'faturamento';

            let displayTitle = t.title;
            if (t.type === 'faturamento' && t.subcategory) {
              displayTitle = t.subcategory;
            } else if (t.category === 'fuel') {
              displayTitle = t.fuelType || 'Abastecimento';
            }

            return (
              <div
                key={t.id}
                className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800/80 flex flex-col gap-2 hover:bg-slate-50/30 transition-all group"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${config.bg} ${config.color}`}>
                      {renderCategoryIcon(t.category)}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm sm:text-[14.5px] font-extrabold text-slate-850 dark:text-white truncate">
                        {displayTitle}
                      </h4>
                      <p className="text-[11px] sm:text-xs text-slate-400 font-bold flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs sm:text-[12.5px] font-black border border-slate-250/30 dark:border-slate-700 bg-slate-100/55 dark:bg-slate-900/55 px-1.5 py-0.5 rounded-lg text-slate-650 dark:text-zinc-200">{formatDatePortuguese(t.date)}</span>
                        {t.mileageAtFuelling && (
                          <>
                            <span className="w-1 h-1 rounded-full bg-slate-350 dark:bg-slate-650"></span>
                            <span>{t.mileageAtFuelling.toLocaleString('pt-BR')} km</span>
                          </>
                        )}
                        {t.type === 'faturamento' && t.tripsCount !== undefined && t.tripsCount > 0 && (
                          <>
                            <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600"></span>
                            <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                              {t.tripsCount} {t.tripsCount > 1 ? 'viagens' : 'viagem'}
                            </span>
                          </>
                        )}
                        {t.litersFilled && (
                          <>
                            <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600"></span>
                            <span>{t.litersFilled}L</span>
                          </>
                        )}
                        {t.pricePerLiter && (
                          <>
                            <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600"></span>
                            <span className="text-[12.5px] sm:text-xs font-black text-amber-600 dark:text-amber-500">{formatCurrency(t.pricePerLiter)}/L</span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[15.5px] sm:text-[16.5px] font-black whitespace-nowrap tracking-tight ${
                        isFaturamento ? 'text-blue-600 dark:text-blue-400' : 'text-amber-600 dark:text-amber-500'
                      }`}
                    >
                      {isFaturamento ? '+' : '-'} {formatCurrency(t.amount)}
                    </span>

                    {/* Delete Button */}
                    <button
                      onClick={() => onDeleteTransaction(t.id)}
                      className="p-1.5 rounded-lg text-slate-300 hover:text-red-500 dark:text-slate-600 dark:hover:text-red-400 hover:bg-red-55/10 dark:hover:bg-red-950/20 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Excluir Transação"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Subcategory, description or attachment drawer */}
                {(() => {
                  const dispDesc = t.category === 'faturamento' && t.description
                    ? (t.description.includes(' | Obs: ') ? t.description.split(' | Obs: ')[1] : '')
                    : t.description;

                  const hasSubcategoryOrTrips = (t.subcategory && t.type !== 'faturamento') || (t.tripsCount !== undefined && t.tripsCount > 0 && t.type !== 'faturamento');
                  const hasDrawerContent = dispDesc || hasSubcategoryOrTrips || t.attachmentName;

                  if (!hasDrawerContent) return null;

                  return (
                    <div className="pt-2 border-t border-slate-50 dark:border-slate-700/50 flex flex-col gap-1.5 pl-13 pr-4">
                      {t.subcategory && t.type !== 'faturamento' && (
                        <span className="text-[10px] font-bold text-indigo-550 dark:text-indigo-400 block pb-0.5">
                          Subcategoria: {t.subcategory}
                        </span>
                      )}
                      {t.tripsCount !== undefined && t.tripsCount > 0 && t.type !== 'faturamento' && (
                        <span className="text-[10px] font-bold text-emerald-650 dark:text-emerald-400 block pb-0.5">
                          Quantidade de Viagens: {t.tripsCount}
                        </span>
                      )}
                      {dispDesc && (
                        <p className="text-[10px] text-slate-500 dark:text-slate-300 italic font-medium leading-relaxed">
                          &ldquo;{dispDesc}&rdquo;
                        </p>
                      )}
                      {t.attachmentName && (
                        <div className="flex items-center gap-1 text-[9px] font-bold text-blue-600 dark:text-blue-400 mt-0.5">
                          <Paperclip className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate max-w-[200px]">{t.attachmentName}</span>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
