import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Fuel,
  Wrench,
  Sparkles,
  Award,
  Scale,
  Milestone,
  Utensils,
  Truck,
  MapPin,
  Ship,
  FileText,
  MoreHorizontal,
  TrendingUp,
  Calendar,
  ChevronDown,
  Paperclip,
  Check,
  AlertCircle,
  FileSpreadsheet,
  Plus,
  Trash2,
  Gauge,
  Clock
} from 'lucide-react';
import { Transaction, CategoryId, Vehicle, JourneyRecord } from '../types';

interface TransactionWizardViewProps {
  activeVehicle: Vehicle;
  onSave: (transaction: Omit<Transaction, 'id'> | Omit<Transaction, 'id'>[]) => void;
  onCancel: () => void;
  onUpdateVehicle?: (updated: Vehicle) => void;
  onSaveJourney?: (journey: JourneyRecord) => void;
}

interface CategoryOption {
  id: CategoryId | 'odometer';
  label: string;
  type: 'faturamento' | 'despesa' | 'ajuste';
  bg: string;
  text: string;
  icon: React.ReactNode;
}

export default function TransactionWizardView({
  activeVehicle,
  onSave,
  onCancel,
  onUpdateVehicle,
  onSaveJourney,
}: TransactionWizardViewProps) {
  const [step, setStep] = useState<'categories' | 'form'>('categories');
  const [selectedCat, setSelectedCat] = useState<CategoryOption | null>(null);

  // Field values for Abastecimento
  const [totalValue, setTotalValue] = useState<string>('');
  const [liters, setLiters] = useState<string>('');
  const [pricePerLiter, setPricePerLiter] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [fuelType, setFuelType] = useState<string>('Gasolina Comum');
  const [fuelDropdownOpen, setFuelDropdownOpen] = useState<boolean>(false);
  const [mileage, setMileage] = useState<string>('');
  const [description, setDescription] = useState<string>('');

  // Field values for Manutenção
  const [maintenanceSubcat, setMaintenanceSubcat] = useState<string>('Troca de Óleo');
  const [maintDropdownOpen, setMaintDropdownOpen] = useState<boolean>(false);

  // Field values for Acessórios
  const [accSubcat, setAccSubcat] = useState<string>('Suporte de Celular');
  const [accDropdownOpen, setAccDropdownOpen] = useState<boolean>(false);
  const [attachment, setAttachment] = useState<File | null>(null);
  const [attachmentName, setAttachmentName] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // General field values for others
  const [generalValue, setGeneralValue] = useState<string>('');

  // Field values for Faturamento
  const [selectedFatPlatform, setSelectedFatPlatform] = useState<string>('');
  const [fatValue, setFatValue] = useState<string>('');
  const [fatTrips, setFatTrips] = useState<string>('');
  const [fatItems, setFatItems] = useState<{ platform: string; amount: string; trips: string }[]>([]);
  const [workingHoursTime, setWorkingHoursTime] = useState<string>('');
  const [startMileage, setStartMileage] = useState<string>(activeVehicle.mileage.toString());

  // Validation
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Auto-calculation of Fuel parameters
  // Total Value = Liters * Price/L
  // Let's perform non-looping updates
  const handlePriceOrLitersChange = (lit: string, prc: string) => {
    const l = parseFloat(lit.replace(',', '.'));
    const p = parseFloat(prc.replace(',', '.'));
    if (!isNaN(l) && !isNaN(p) && l > 0 && p > 0) {
      setTotalValue((l * p).toFixed(2).replace('.', ','));
    }
  };

  const categories: CategoryOption[] = [
    {
      id: 'odometer',
      label: 'Atualizar Quilometragem',
      type: 'ajuste',
      bg: 'bg-blue-50 dark:bg-blue-950/20',
      text: 'text-blue-600 dark:text-blue-400',
      icon: <Gauge className="w-6 h-6" />,
    },
    {
      id: 'faturamento',
      label: 'Faturamento',
      type: 'faturamento',
      bg: 'bg-emerald-50 dark:bg-emerald-950/20',
      text: 'text-emerald-600 dark:text-emerald-400',
      icon: <TrendingUp className="w-6 h-6" />,
    },
    {
      id: 'fuel',
      label: 'Abastecimento',
      type: 'despesa',
      bg: 'bg-amber-50 dark:bg-amber-950/20',
      text: 'text-amber-600 dark:text-amber-400',
      icon: <Fuel className="w-6 h-6" />,
    },
    {
      id: 'maintenance',
      label: 'Manutenção',
      type: 'despesa',
      bg: 'bg-indigo-50 dark:bg-indigo-950/20',
      text: 'text-indigo-600 dark:text-indigo-400',
      icon: <Wrench className="w-6 h-6" />,
    },
    {
      id: 'wash',
      label: 'Lavagem',
      type: 'despesa',
      bg: 'bg-teal-50 dark:bg-teal-950/20',
      text: 'text-teal-600 dark:text-teal-400',
      icon: <Sparkles className="w-6 h-6" />,
    },
    {
      id: 'acc',
      label: 'Acessórios',
      type: 'despesa',
      bg: 'bg-purple-50 dark:bg-purple-950/20',
      text: 'text-purple-600 dark:text-purple-400',
      icon: <Award className="w-6 h-6" />,
    },
    {
      id: 'fine',
      label: 'Multa',
      type: 'despesa',
      bg: 'bg-rose-50 dark:bg-rose-950/20',
      text: 'text-rose-600 dark:text-rose-400',
      icon: <Scale className="w-6 h-6" />,
    },
    {
      id: 'toll',
      label: 'Pedágio',
      type: 'despesa',
      bg: 'bg-orange-50 dark:bg-orange-950/20',
      text: 'text-orange-600 dark:text-orange-400',
      icon: <Milestone className="w-6 h-6" />,
    },
    {
      id: 'food',
      label: 'Alimentação',
      type: 'despesa',
      bg: 'bg-pink-50 dark:bg-pink-950/20',
      text: 'text-pink-600 dark:text-pink-400',
      icon: <Utensils className="w-6 h-6" />,
    },
    {
      id: 'tow',
      label: 'Guincho',
      type: 'despesa',
      bg: 'bg-red-50 dark:bg-red-950/20',
      text: 'text-red-600 dark:text-red-400',
      icon: <Truck className="w-6 h-6" />,
    },
    {
      id: 'parking',
      label: 'Estacionamento',
      type: 'despesa',
      bg: 'bg-sky-50 dark:bg-sky-950/20',
      text: 'text-sky-600 dark:text-sky-400',
      icon: <MapPin className="w-6 h-6" />,
    },
    {
      id: 'ferry',
      label: 'Balsa',
      type: 'despesa',
      bg: 'bg-lime-50 dark:bg-lime-950/20',
      text: 'text-lime-600 dark:text-lime-400',
      icon: <Ship className="w-6 h-6" />,
    },
    {
      id: 'registration',
      label: 'Emplacamento',
      type: 'despesa',
      bg: 'bg-violet-50 dark:bg-[#2e1065]/20',
      text: 'text-violet-600 dark:text-violet-400',
      icon: <FileText className="w-6 h-6" />,
    },
    {
      id: 'other',
      label: 'Outro',
      type: 'despesa',
      bg: 'bg-slate-100 dark:bg-slate-800/60',
      text: 'text-slate-600 dark:text-slate-300',
      icon: <MoreHorizontal className="w-6 h-6" />,
    },
  ];

  useEffect(() => {
    const prefillPending = localStorage.getItem('df_jornada_prefill_pending');
    if (prefillPending === 'true') {
      const prefillHours = localStorage.getItem('df_jornada_prefill_hours');
      const prefillMileage = localStorage.getItem('df_jornada_prefill_mileage');
      const prefillStartMileage = localStorage.getItem('df_jornada_prefill_start_mileage');
      
      const fatCat = categories.find(c => c.id === 'faturamento');
      if (fatCat) {
        setSelectedCat(fatCat);
        setStep('form');
        if (prefillHours) {
          const floatVal = parseFloat(prefillHours);
          if (!isNaN(floatVal)) {
            const h = Math.floor(floatVal);
            const m = Math.round((floatVal - h) * 60);
            const formattedTime = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
            setWorkingHoursTime(formattedTime);
          }
        }
        if (prefillMileage) {
          setMileage(prefillMileage);
        }
        if (prefillStartMileage) {
          setStartMileage(prefillStartMileage);
        }
      }
      
      localStorage.removeItem('df_jornada_prefill_pending');
      localStorage.removeItem('df_jornada_prefill_hours');
      localStorage.removeItem('df_jornada_prefill_start_mileage');
      localStorage.removeItem('df_jornada_prefill_mileage');
    }
  }, []);

  const fuelTypes = [
    'Gasolina Premium',
    'Gasolina Aditivada',
    'Gasolina Comum',
    'Etanol',
    'GNV'
  ];

  const maintenanceSubcategories = [
    'Troca de Óleo',
    'Balanceamento',
    'Alinhamento',
    'Pastilha de Freio',
    'Suspensão',
    'Pneus'
  ];

  const accessoriesSubcategories = [
    'Multimídia',
    'Suporte de Celular',
    'LED',
    'Tapete',
    'Bagageiro de Teto',
    'Adesivo',
    'Película',
    'Câmera',
    'Extintor de Incêndio',
    'Triângulo',
    'Chave Extra'
  ];

  const handleAddFatItem = () => {
    setErrorMsg('');
    if (!selectedFatPlatform) {
      setErrorMsg('Por favor, selecione uma Origem antes de adicionar.');
      return;
    }
    const parsedAmt = parseFloat(fatValue.replace(',', '.'));
    if (isNaN(parsedAmt) || parsedAmt <= 0) {
      setErrorMsg('Por favor, informe um valor de ganho válido para adicionar.');
      return;
    }

    const tripsCount = fatTrips.trim() === '' ? '0' : fatTrips;

    // Check if platform already exists in the list
    const existingIndex = fatItems.findIndex(item => item.platform === selectedFatPlatform);
    if (existingIndex > -1) {
      const updated = [...fatItems];
      updated[existingIndex] = {
        platform: selectedFatPlatform,
        amount: fatValue,
        trips: tripsCount
      };
      setFatItems(updated);
    } else {
      setFatItems([
        ...fatItems,
        {
          platform: selectedFatPlatform,
          amount: fatValue,
          trips: tripsCount
        }
      ]);
    }

    // Clear inputs for the next entry
    setFatValue('');
    setFatTrips('');
    setSelectedFatPlatform('');
  };

  const handleRemoveFatItem = (platform: string) => {
    setFatItems(fatItems.filter(item => item.platform !== platform));
  };

  const selectCategory = (cat: CategoryOption) => {
    setSelectedCat(cat);
    setErrorMsg('');
    setAttachment(null);
    setAttachmentName('');
    setGeneralValue('');
    setTotalValue('');
    setLiters('');
    setPricePerLiter('');
    setDescription('');
    setFatValue('');
    setFatTrips('');
    setFatItems([]);
    setSelectedFatPlatform('');
    setWorkingHoursTime('');
    setStartMileage(activeVehicle.mileage.toString());
    setMileage(cat.id === 'odometer' ? activeVehicle.mileage.toString() : '');
    setStep('form');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAttachment(file);
      setAttachmentName(file.name);
    }
  };

  const handleSave = () => {
    if (!selectedCat) return;

    if (selectedCat.id === 'odometer') {
      const parsedMileage = parseInt(mileage);
      if (isNaN(parsedMileage) || parsedMileage < 0) {
        setErrorMsg('Por favor, insira um valor válido de quilometragem para o odômetro.');
        return;
      }
      if (parsedMileage < activeVehicle.mileage) {
        setErrorMsg(`A quilometragem não pode ser menor do que a atualmente registrada (${activeVehicle.mileage.toLocaleString('pt-BR')} km). A atualização é apenas cumulativa.`);
        return;
      }
      if (onUpdateVehicle) {
        onUpdateVehicle({
          ...activeVehicle,
          mileage: parsedMileage,
        });
      }
      onCancel();
      return;
    }

    let finalAmount = 0;
    let finalTitle = '';
    const transactionDate = date || new Date().toISOString().split('T')[0];

    // Build values based on selected form type
    if (selectedCat.id === 'fuel') {
      const parsedAmt = parseFloat(totalValue.replace(',', '.'));
      if (isNaN(parsedAmt) || parsedAmt <= 0) {
        setErrorMsg('Por favor, informe um valor total válido para o abastecimento.');
        return;
      }
      finalAmount = parsedAmt;
      finalTitle = `Abastecimento (${fuelType})`;

      const parsedLiters = parseFloat(liters.replace(',', '.'));
      const parsedPriceL = parseFloat(pricePerLiter.replace(',', '.'));
      const parsedMileage = parseInt(mileage);

      onSave({
        title: finalTitle,
        amount: finalAmount,
        type: 'despesa',
        category: 'fuel',
        date: transactionDate,
        litersFilled: isNaN(parsedLiters) ? undefined : parsedLiters,
        pricePerLiter: isNaN(parsedPriceL) ? undefined : parsedPriceL,
        fuelType,
        mileageAtFuelling: isNaN(parsedMileage) ? undefined : parsedMileage,
        description: description.trim() || undefined,
        attachmentName: attachmentName || undefined,
      });

    } else if (selectedCat.id === 'maintenance') {
      const parsedAmt = parseFloat(generalValue.replace(',', '.'));
      if (isNaN(parsedAmt) || parsedAmt <= 0) {
        setErrorMsg('Por favor, informe o valor da manutenção.');
        return;
      }
      finalAmount = parsedAmt;
      finalTitle = `Manutenção: ${maintenanceSubcat}`;

      onSave({
        title: finalTitle,
        amount: finalAmount,
        type: 'despesa',
        category: 'maintenance',
        date: transactionDate,
        subcategory: maintenanceSubcat,
        description: description.trim() || undefined,
        attachmentName: attachmentName || undefined,
      });

    } else if (selectedCat.id === 'acc') {
      const parsedAmt = parseFloat(generalValue.replace(',', '.'));
      if (isNaN(parsedAmt) || parsedAmt <= 0) {
        setErrorMsg('Por favor, informe o valor do acessório.');
        return;
      }
      finalAmount = parsedAmt;
      finalTitle = `Acessório: ${accSubcat}`;

      onSave({
        title: finalTitle,
        amount: finalAmount,
        type: 'despesa',
        category: 'acc',
        date: transactionDate,
        subcategory: accSubcat,
        description: description.trim() || undefined,
        attachmentName: attachmentName || undefined,
      });

    } else if (selectedCat.id === 'faturamento') {
      const parsedEndMileage = parseInt(mileage);
      const parsedStartMileage = parseInt(startMileage);
      const userDesc = description.trim();

      if (!isNaN(parsedEndMileage) && parsedEndMileage < activeVehicle.mileage) {
        setErrorMsg(`A quilometragem final não pode ser menor do que a atualmente registrada (${activeVehicle.mileage.toLocaleString('pt-BR')} km). A atualização é apenas cumulativa.`);
        return;
      }
      if (!isNaN(parsedStartMileage) && !isNaN(parsedEndMileage) && parsedEndMileage < parsedStartMileage) {
        setErrorMsg('A quilometragem final (Fim) não pode ser menor do que a inicial (Início).');
        return;
      }
      
      let totalAmount = 0;
      let totalTrips = 0;
      const breakdownParts: string[] = [];
      const usedPlatforms: string[] = [];

      const savedSourcesRaw = localStorage.getItem('df_custom_faturamento_sources');
      const customSources = savedSourcesRaw ? JSON.parse(savedSourcesRaw) : [
        { id: 'Uber', label: 'Uber' },
        { id: '99', label: '99' },
        { id: 'Indrive', label: 'Indrive' },
        { id: 'Taxi', label: 'Taxi' },
        { id: 'Ifood', label: 'iFood' },
        { id: 'Particular', label: 'Particular' },
        { id: 'Frete', label: 'Frete' },
        { id: 'Bonus', label: 'Bônus' },
        { id: 'Gorjeta', label: 'Gorjeta' }
      ];

      for (const item of fatItems) {
        const parsedAmt = parseFloat(item.amount.replace(',', '.'));
        if (!isNaN(parsedAmt) && parsedAmt > 0) {
          totalAmount += parsedAmt;
          const trips = parseInt(item.trips) || 0;
          totalTrips += trips;
          
          const matchedSrc = customSources.find((s: any) => s.id === item.platform);
          const platformName = matchedSrc ? matchedSrc.label : item.platform;
          usedPlatforms.push(platformName);
          const tripsText = trips > 1 ? `${trips} viagens` : trips === 1 ? '1 viagem' : 'sem dados de viagens';
          breakdownParts.push(`${platformName}: R$ ${item.amount} (${tripsText})`);
        }
      }

      if (breakdownParts.length === 0) {
        setErrorMsg('Por favor, preencha o Valor e Viagens e clique em "Adicionar" para incluir pelo menos um ganho.');
        return;
      }

      let finalSubcategory = 'Faturamento';
      if (usedPlatforms.length === 1) {
        finalSubcategory = usedPlatforms[0];
      } else if (usedPlatforms.length > 1) {
        finalSubcategory = usedPlatforms.join(', ');
      }

      const breakdownStr = breakdownParts.join(', ');
      const finalDesc = userDesc ? `${breakdownStr} | Obs: ${userDesc}` : breakdownStr;
      
      let parsedHours = NaN;
      if (workingHoursTime) {
        const parts = workingHoursTime.split(':');
        if (parts.length === 2) {
          const hVal = parseInt(parts[0], 10);
          const mVal = parseInt(parts[1], 10);
          if (!isNaN(hVal) || !isNaN(mVal)) {
            parsedHours = (isNaN(hVal) ? 0 : hVal) + ((isNaN(mVal) ? 0 : mVal) / 60);
          }
        }
      }

      onSave({
        title: 'Faturamento',
        amount: totalAmount,
        type: 'faturamento',
        category: 'faturamento',
        subcategory: finalSubcategory,
        date: transactionDate,
        tripsCount: totalTrips > 0 ? totalTrips : undefined,
        mileageAtFuelling: isNaN(parsedEndMileage) ? undefined : parsedEndMileage,
        description: finalDesc,
        attachmentName: attachmentName || undefined,
        workingHours: isNaN(parsedHours) ? undefined : parsedHours,
      });

      // Update vehicle mileage
      if (!isNaN(parsedEndMileage) && onUpdateVehicle) {
        onUpdateVehicle({
          ...activeVehicle,
          mileage: parsedEndMileage,
        });
      }

      // Automatically create a JourneyRecord to display in "Jornada de Trabalho" historical record tab
      const kmTraveled = (!isNaN(parsedEndMileage) && !isNaN(parsedStartMileage)) ? (parsedEndMileage - parsedStartMileage) : 0;
      if (onSaveJourney && (kmTraveled > 0 || !isNaN(parsedHours))) {
        const hoursDecimal = isNaN(parsedHours) ? 0 : parsedHours;
        const elapsedMs = Math.round(hoursDecimal * 3600 * 1000);
        onSaveJourney({
          id: `journey-${Date.now()}`,
          date: transactionDate,
          startTime: Date.now() - elapsedMs,
          endTime: Date.now(),
          elapsedMs,
          startKm: isNaN(parsedStartMileage) ? activeVehicle.mileage : parsedStartMileage,
          endKm: isNaN(parsedEndMileage) ? activeVehicle.mileage : parsedEndMileage,
          kmTraveled
        });
      }

    } else {
      // General others form
      const parsedAmt = parseFloat(generalValue.replace(',', '.'));
      if (isNaN(parsedAmt) || parsedAmt <= 0) {
        setErrorMsg(`Por favor, informe o valor para o registro de ${selectedCat.label}.`);
        return;
      }
      finalAmount = parsedAmt;
      finalTitle = description.trim() || selectedCat.label;

      onSave({
        title: finalTitle,
        amount: finalAmount,
        type: selectedCat.type,
        category: selectedCat.id,
        date: transactionDate,
        description: description.trim() || undefined,
        attachmentName: attachmentName || undefined,
      });
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto py-4 px-1 min-h-[calc(100vh-140px)] flex flex-col justify-between">
      <div>
        {/* Navigation Section */}
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => {
              if (step === 'form') {
                setStep('categories');
                setErrorMsg('');
              } else {
                onCancel();
              }
            }}
            className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center shrink-0 transition-all active:scale-95 text-slate-700 dark:text-slate-300 shadow-sm border border-slate-200/50 dark:border-slate-700/50"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          <div className="flex-1 text-left">
            <h1 className="text-lg font-extrabold text-slate-800 dark:text-white truncate leading-tight">
              {step === 'categories' ? 'Nova Transação' : `Registrar ${selectedCat?.label}`}
            </h1>
            <p className="text-[11px] text-slate-400 font-medium">
              Veículo Ativo: <span className="font-bold text-blue-600 dark:text-blue-400">{activeVehicle.name}</span>
            </p>
          </div>
        </div>

        {/* Validation Warnings */}
        {errorMsg && (
          <div className="bg-rose-50 dark:bg-rose-950/20 text-rose-600 border border-rose-100 dark:border-rose-950 rounded-xl p-3.5 text-xs font-semibold mb-5 flex items-start gap-2 animate-in fade-in zoom-in-95 duration-150">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* STEP 1: Categories selector area */}
        {step === 'categories' && (
          <div className="space-y-3 animate-in fade-in duration-200 text-left">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-1">
              Selecione o tipo de registro:
            </p>

            <div className="space-y-1.5" id="category-selection-list">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => selectCategory(cat)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-2xl border border-slate-100 dark:border-slate-800/80 bg-white dark:bg-slate-800 hover:border-blue-500/35 dark:hover:border-blue-500/30 hover:bg-slate-50 dark:hover:bg-slate-750 transition-all text-left shadow-sm active:scale-[0.99] cursor-pointer ${
                    cat.id === 'faturamento' ? 'ring-1 ring-emerald-500/10' : ''
                  }`}
                  id={`btn-cat-${cat.id}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-inner shrink-0 ${cat.bg} ${cat.text}`}>
                      <div className="scale-75 flex items-center justify-center shrink-0">
                        {cat.icon}
                      </div>
                    </div>
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">
                      {cat.label}
                    </span>
                  </div>
                   <span className={`text-[8.5px] font-extrabold font-mono uppercase tracking-widest px-2.5 py-0.5 rounded-full ${
                    cat.type === 'faturamento'
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : cat.type === 'ajuste'
                        ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                        : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                  }`}>
                    {cat.type === 'faturamento' ? 'ganho' : cat.type === 'ajuste' ? 'Ajuste' : 'gasto'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: Render selected forms */}
        {step === 'form' && selectedCat && (
          <div className="space-y-5 animate-in slide-in-from-bottom-3 duration-250 text-left">

            {/* AJUSTE DE ODÔMETRO FORM */}
            {selectedCat.id === 'odometer' && (
              <div className="space-y-4">
                <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-100 dark:border-slate-800/80 shadow-sm space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 bg-blue-600/10 dark:bg-blue-400/10 rounded-xl text-blue-600 dark:text-blue-400 shrink-0">
                      <Gauge className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-zinc-100 uppercase tracking-wider">
                        Ajustar Odômetro Ativo
                      </h4>
                      <p className="text-[10px] text-slate-400 dark:text-zinc-400 font-semibold leading-relaxed mt-1">
                        Utilize esta função para sincronizar a quilometragem se você usou o carro para fins particulares.
                      </p>
                    </div>
                  </div>

                  <hr className="border-slate-100 dark:border-slate-850" />

                  <div className="space-y-2">
                    <label className="text-[9.5px] font-bold text-slate-450 dark:text-zinc-400 uppercase tracking-widest block pl-1">
                      Nova Quilometragem do Veículo (KM)
                    </label>
                    <div className="relative">
                      <input
                        value={mileage}
                        onChange={(e) => {
                          setMileage(e.target.value);
                          setErrorMsg('');
                        }}
                        className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 px-4 py-3 text-sm font-black text-slate-800 dark:text-white focus:outline-none focus:border-blue-500 transition-all shadow-sm rounded-2.5xl font-mono"
                        placeholder="Ex: 45000"
                        type="number"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-black text-slate-400 font-mono uppercase">
                        km
                      </span>
                    </div>
                    <span className="text-[9.5px] text-slate-400 font-bold block leading-normal italic pl-1 pt-1">
                      Quilometragem atualmente registrada: <span className="font-mono text-slate-600 dark:text-zinc-300 font-extrabold">{activeVehicle.mileage.toLocaleString('pt-BR')} km</span>
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* ABASTECIMENTO FORM */}
            {selectedCat.id === 'fuel' && (
              <div className="space-y-4">
                
                {/* Numeric fields bento grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Total amount */}
                  <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm text-center">
                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                      Valor Total
                    </label>
                    <div className="flex items-center justify-center">
                      <span className="text-slate-400 font-bold text-sm mr-1">R$</span>
                      <input
                        value={totalValue}
                        onChange={(e) => {
                          setTotalValue(e.target.value);
                          setErrorMsg('');
                        }}
                        className="bg-transparent border-none text-xl font-black text-center text-slate-800 dark:text-white focus:ring-0 outline-none w-24"
                        placeholder="0,00"
                        type="text"
                      />
                    </div>
                  </div>

                  {/* Liters filled */}
                  <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm text-center">
                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                      Litros abastecidos
                    </label>
                    <div className="flex items-center justify-center">
                      <input
                        value={liters}
                        onChange={(e) => {
                          const val = e.target.value;
                          setLiters(val);
                          setErrorMsg('');
                          handlePriceOrLitersChange(val, pricePerLiter);
                        }}
                        className="bg-transparent border-none text-xl font-black text-center text-slate-800 dark:text-white focus:ring-0 outline-none w-24"
                        placeholder="0,0"
                        type="text"
                      />
                      <span className="text-slate-400 font-bold text-xs ml-1">L</span>
                    </div>
                  </div>

                  {/* Price per Liter */}
                  <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-sm text-center">
                    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                      Preço por Litro
                    </label>
                    <div className="flex items-center justify-center">
                      <span className="text-slate-400 font-bold text-xs mr-1">R$</span>
                      <input
                        value={pricePerLiter}
                        onChange={(e) => {
                          const val = e.target.value;
                          setPricePerLiter(val);
                          setErrorMsg('');
                          handlePriceOrLitersChange(liters, val);
                        }}
                        className="bg-transparent border-none text-xl font-black text-center text-slate-800 dark:text-white focus:ring-0 outline-none w-24"
                        placeholder="0,00"
                        type="text"
                      />
                    </div>
                  </div>
                </div>

                {/* Fuel type drop selector */}
                <div className="relative">
                  <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2 pl-1">
                    Tipo de Combustível
                  </label>
                  <button
                    type="button"
                    onClick={() => setFuelDropdownOpen(!fuelDropdownOpen)}
                    className="w-full flex items-center justify-between bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800 p-3.5 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 transition-all shadow-sm"
                  >
                    <span className="flex items-center gap-2">
                      <Fuel className="w-4 h-4 text-amber-500" />
                      {fuelType}
                    </span>
                    <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${fuelDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {fuelDropdownOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setFuelDropdownOpen(false)}></div>
                      <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-705 rounded-2xl shadow-xl z-20 overflow-hidden py-1 animate-in fade-in slide-in-from-top-2 duration-150">
                        {fuelTypes.map((type) => (
                          <button
                            key={type}
                            type="button"
                            onClick={() => {
                              setFuelType(type);
                              setFuelDropdownOpen(false);
                            }}
                            className={`w-full text-left px-4 py-3 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-between ${fuelType === type ? 'text-blue-600 bg-blue-50/50 dark:bg-blue-900/10' : 'text-slate-600 dark:text-slate-300'}`}
                          >
                            <span>{type}</span>
                            {fuelType === type && <Check className="w-4 h-4 text-blue-600" />}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                {/* Mileage field and Date picker */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2 pl-1">
                      Quilometragem (KM)
                    </label>
                    <input
                      value={mileage}
                      onChange={(e) => setMileage(e.target.value)}
                      className="w-full bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800 p-3.5 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-500 transition-all shadow-sm"
                      placeholder="Ex: 45000"
                      type="number"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2 pl-1">
                      Data do Registro
                    </label>
                    <div className="relative">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <input
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800 pl-11 pr-4 py-3 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-500 transition-all shadow-sm"
                        type="date"
                      />
                    </div>
                  </div>
                </div>

                {/* Description textbox */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2 pl-1">
                    Descrição / Posto (Opcional)
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800 p-4 rounded-2xl text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-500 transition-all shadow-sm h-20"
                  />
                </div>
              </div>
            )}


            {/* MANUTENÇÃO FORM */}
            {selectedCat.id === 'maintenance' && (
              <div className="space-y-4">
                
                {/* Maintenance subcat selector */}
                <div className="relative">
                  <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2 pl-1">
                    Subcategoria de Manutenção
                  </label>
                  <button
                    type="button"
                    onClick={() => setMaintDropdownOpen(!maintDropdownOpen)}
                    className="w-full flex items-center justify-between bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800 p-3.5 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 transition-all shadow-sm"
                  >
                    <span className="flex items-center gap-2">
                      <Wrench className="w-4 h-4 text-indigo-500" />
                      {maintenanceSubcat}
                    </span>
                    <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${maintDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {maintDropdownOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setMaintDropdownOpen(false)}></div>
                      <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-705 rounded-2xl shadow-xl z-20 overflow-hidden py-1 animate-in fade-in slide-in-from-top-2 duration-150">
                        {maintenanceSubcategories.map((sub) => (
                          <button
                            key={sub}
                            type="button"
                            onClick={() => {
                              setMaintenanceSubcat(sub);
                              setMaintDropdownOpen(false);
                            }}
                            className={`w-full text-left px-4 py-3 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-between ${maintenanceSubcat === sub ? 'text-blue-600 bg-blue-50/50 dark:bg-blue-900/10' : 'text-slate-600 dark:text-slate-300'}`}
                          >
                            <span>{sub}</span>
                            {maintenanceSubcat === sub && <Check className="w-4 h-4 text-blue-600" />}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                {/* Amount field */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2 pl-1">
                    Valor total de serviço (R$)
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">R$</span>
                    <input
                      value={generalValue}
                      onChange={(e) => {
                        setGeneralValue(e.target.value);
                        setErrorMsg('');
                      }}
                      className="w-full bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800 pl-10 pr-4 py-3 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-500 transition-all shadow-sm"
                      placeholder="0,00"
                      type="text"
                    />
                  </div>
                </div>

                {/* Date picker */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2 pl-1">
                    Data da Manutenção
                  </label>
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <input
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800 pl-11 pr-4 py-3 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-500 transition-all shadow-sm"
                      type="date"
                    />
                  </div>
                </div>

                {/* Description info */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2 pl-1">
                    Descrição específica / Observações (Opcional)
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800 p-4 rounded-2xl text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-500 transition-all shadow-sm h-24"
                  />
                </div>
              </div>
            )}


            {/* ACESSÓRIOS FORM */}
            {selectedCat.id === 'acc' && (
              <div className="space-y-4">
                
                {/* Accessory subcategory */}
                <div className="relative">
                  <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2 pl-1">
                    Subcategoria de Acessório
                  </label>
                  <button
                    type="button"
                    onClick={() => setAccDropdownOpen(!accDropdownOpen)}
                    className="w-full flex items-center justify-between bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800 p-3.5 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 transition-all shadow-sm"
                  >
                    <span className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-purple-500" />
                      {accSubcat}
                    </span>
                    <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${accDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {accDropdownOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setAccDropdownOpen(false)}></div>
                      <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-705 rounded-2xl shadow-xl z-20 overflow-hidden py-1 animate-in fade-in slide-in-from-top-2 duration-150">
                        {accessoriesSubcategories.map((sub) => (
                          <button
                            key={sub}
                            type="button"
                            onClick={() => {
                              setAccSubcat(sub);
                              setAccDropdownOpen(false);
                            }}
                            className={`w-full text-left px-4 py-3 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-between ${accSubcat === sub ? 'text-blue-600 bg-blue-50/50 dark:bg-blue-900/10' : 'text-slate-600 dark:text-slate-300'}`}
                          >
                            <span>{sub}</span>
                            {accSubcat === sub && <Check className="w-4 h-4 text-blue-600" />}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                {/* Amount / Valor */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2 pl-1">
                    Valor (R$)
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">R$</span>
                    <input
                      value={generalValue}
                      onChange={(e) => {
                        setGeneralValue(e.target.value);
                        setErrorMsg('');
                      }}
                      className="w-full bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800 pl-10 pr-4 py-3 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-500 transition-all shadow-sm"
                      placeholder="0,00"
                      type="text"
                    />
                  </div>
                </div>

                {/* Date Picker */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2 pl-1">
                    Data da Compra / Instalação
                  </label>
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <input
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800 pl-11 pr-4 py-3 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-500 transition-all shadow-sm"
                      type="date"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2 pl-1">
                    Descrição (Opcional)
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-white dark:bg-slate-800 border-2 border-slate-105 p-4 rounded-2xl text-xs font-semibold text-slate-705 dark:text-slate-200 focus:outline-none focus:border-blue-500 transition-all shadow-sm h-20"
                  />
                </div>
              </div>
            )}


            {/* FATURAMENTO CUSTOM FORM */}
            {selectedCat.id === 'faturamento' && (() => {
              const savedSourcesRaw = localStorage.getItem('df_custom_faturamento_sources');
              const customSources = savedSourcesRaw ? JSON.parse(savedSourcesRaw) : [
                { id: 'Uber', label: 'Uber' },
                { id: '99', label: '99' },
                { id: 'Indrive', label: 'Indrive' },
                { id: 'Taxi', label: 'Taxi' },
                { id: 'Ifood', label: 'iFood' },
                { id: 'Particular', label: 'Particular' },
                { id: 'Frete', label: 'Frete' },
                { id: 'Bonus', label: 'Bônus' },
                { id: 'Gorjeta', label: 'Gorjeta' }
              ];

              const platforms = customSources.map((src: any) => {
                const norm = src.label.toLowerCase();
                let icon = '💰';
                let activeBg = 'bg-slate-900 border-slate-900 dark:bg-zinc-200 dark:border-zinc-200 dark:text-slate-950 text-white shadow-sm';

                if (norm.includes('uber')) {
                  icon = '🚗';
                  activeBg = 'bg-slate-900 border-slate-900 dark:bg-slate-100 dark:border-slate-100 dark:text-slate-900 text-white shadow-sm';
                } else if (norm.includes('99')) {
                  icon = '🚕';
                  activeBg = 'bg-amber-400 border-amber-400 dark:bg-amber-400 text-slate-950 shadow-sm font-black';
                } else if (norm.includes('indrive')) {
                  icon = '🚙';
                  activeBg = 'bg-teal-600 border-teal-600 dark:bg-teal-500 dark:border-teal-500 text-white shadow-sm';
                } else if (norm.includes('taxi') || norm.includes('táxi')) {
                  icon = '🚖';
                  activeBg = 'bg-yellow-400 border-yellow-405 dark:bg-yellow-405 text-slate-950 shadow-sm font-black';
                } else if (norm.includes('ifood')) {
                  icon = '🛵';
                  activeBg = 'bg-red-600 border-red-600 dark:bg-red-500 dark:border-red-500 text-white shadow-sm';
                } else if (norm.includes('particular') || norm.includes('private') || norm.includes('direto')) {
                  icon = '👤';
                  activeBg = 'bg-violet-600 border-violet-600 dark:bg-violet-500 dark:border-violet-500 text-white shadow-sm';
                } else if (norm.includes('frete') || norm.includes('lalamove') || norm.includes('loggi')) {
                  icon = '🚚';
                  activeBg = 'bg-sky-600 border-sky-600 dark:bg-sky-500 dark:border-sky-500 text-white shadow-sm';
                } else if (norm.includes('bonus') || norm.includes('bônus') || norm.includes('campanha')) {
                  icon = '🎁';
                  activeBg = 'bg-emerald-600 border-emerald-600 dark:bg-emerald-500 dark:border-emerald-500 text-white shadow-sm';
                } else if (norm.includes('gorjeta') || norm.includes('caixinha') || norm.includes('tip')) {
                  icon = '🪙';
                  activeBg = 'bg-indigo-600 border-indigo-600 dark:bg-indigo-500 dark:border-indigo-500 text-white shadow-sm';
                } else if (norm.includes('maxim')) {
                  icon = '🚘';
                  activeBg = 'bg-orange-500 border-orange-500 dark:bg-orange-500 text-white shadow-sm';
                }

                return {
                  id: src.id,
                  label: src.label,
                  icon,
                  activeBg
                };
              });

              const currentSelectedPlat = platforms.find(p => p.id === selectedFatPlatform);

              return (
                <div className="space-y-5 animate-in fade-in duration-200">
                  {/* Date Picker and Working Hours Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-white dark:bg-slate-800 p-4 rounded-3xl border border-slate-100 dark:border-slate-800/80 shadow-sm">
                      <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2 pl-1">
                        Data do Faturamento
                      </label>
                      <div className="relative">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                          <Calendar className="w-4 h-4" />
                        </div>
                        <input
                          value={date}
                          onChange={(e) => setDate(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 pl-11 pr-4 py-3 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-emerald-500 transition-all shadow-sm"
                          type="date"
                        />
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-800 p-4 rounded-3xl border border-slate-100 dark:border-slate-800/80 shadow-sm">
                      <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2 pl-1">
                        Horas Trabalhadas
                      </label>
                      <div className="relative">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                          <Clock className="w-4 h-4" />
                        </div>
                        <input
                          value={workingHoursTime}
                          onChange={(e) => setWorkingHoursTime(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 pl-11 pr-4 py-3 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-emerald-500 transition-all shadow-sm"
                          type="time"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Standalone Quilometragem Card (Início and Fim) */}
                  <div className="bg-white dark:bg-slate-800 p-4 rounded-3xl border border-slate-100 dark:border-slate-800/80 shadow-sm space-y-3">
                    <div className="flex items-center gap-2 border-b border-slate-55 dark:border-slate-750 pb-2">
                      <span className="text-base">🚗</span>
                      <span className="text-[10px] font-black text-slate-405 uppercase tracking-wider">
                        Quilometragem do Dia
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2 pl-1">
                          Início (KM)
                        </label>
                        <input
                          value={startMileage}
                          onChange={(e) => setStartMileage(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 px-4 py-3 text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-emerald-500 transition-all shadow-sm rounded-2xl"
                          placeholder="Ex: 45000"
                          type="number"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2 pl-1">
                          Fim (KM)
                        </label>
                        <input
                          value={mileage}
                          onChange={(e) => setMileage(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 px-4 py-3 text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-emerald-500 transition-all shadow-sm rounded-2xl"
                          placeholder="Ex: 45150"
                          type="number"
                        />
                      </div>
                    </div>
                    <div className="text-[11px] text-slate-400 font-bold pl-1 pt-1">
                      Quilometragem atualmente registrada: <span className="font-mono text-slate-650 dark:text-zinc-300 font-extrabold">{activeVehicle.mileage.toLocaleString('pt-BR')} km</span>
                    </div>
                  </div>

                  {/* Channel Filter Selector */}
                  <div className="bg-white dark:bg-slate-800 p-4 rounded-3xl border border-slate-100 dark:border-slate-800/80 shadow-sm">
                    <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2 pl-1">
                      1. Toque para selecionar a Origem:
                    </label>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {platforms.map((plat) => {
                        const isSelected = selectedFatPlatform === plat.id;
                        const labelText = plat.label;
                        return (
                          <button
                            key={plat.id}
                            type="button"
                            onClick={() => {
                              setSelectedFatPlatform(plat.id);
                              setErrorMsg('');
                            }}
                            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-black transition-all border select-none cursor-pointer duration-100 active:scale-95 ${
                              isSelected
                                ? plat.activeBg
                                : 'bg-slate-50 dark:bg-slate-900 border-slate-150 dark:border-slate-805 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-850'
                            }`}
                          >
                            <span className="text-sm select-none">{plat.icon}</span>
                            <span>{labelText}</span>
                            {isSelected && (
                              <Check className="w-3.5 h-3.5 text-current stroke-[3px]" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* FIXED INPUTS FOR VALOR AND VIAGENS */}
                  <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-100 dark:border-slate-800/80 shadow-sm space-y-4 animate-in slide-in-from-top-3 duration-200">
                    <div className="flex items-center gap-2 border-b border-slate-50 dark:border-slate-750 pb-2.5">
                      <span className="text-base">💰</span>
                      <span className="text-[10px] font-black text-slate-405 uppercase tracking-wider">
                        2. Preencher Faturamento {currentSelectedPlat ? `para ${currentSelectedPlat.label}` : ''}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 xs:grid-cols-2 gap-4">
                      {/* Fixed value input */}
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2 pl-1">
                          Valor Ganho (R$)
                        </label>
                        <div className="relative">
                          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-black text-slate-400 select-none">R$</span>
                          <input
                            value={fatValue}
                            onChange={(e) => {
                              setFatValue(e.target.value);
                              setErrorMsg('');
                            }}
                            className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 pl-10 pr-4 py-2.5 rounded-2xl text-xs font-black text-slate-700 dark:text-slate-200 focus:outline-none focus:border-emerald-500 transition-all text-right"
                            placeholder="0,00"
                            type="text"
                          />
                        </div>
                      </div>

                      {/* Fixed trips count with +/- controls */}
                      <div>
                        <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2 pl-1">
                          Quantidade de Viagens
                        </label>
                        <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 p-1.5 rounded-2xl h-[42px]">
                          <button
                            type="button"
                            onClick={() => {
                              const currTrips = parseInt(fatTrips) || 0;
                              const nextTrips = Math.max(0, currTrips - 1);
                              setFatTrips(nextTrips > 0 ? nextTrips.toString() : '');
                            }}
                            className="w-7 h-7 rounded-lg bg-white dark:bg-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-extrabold flex items-center justify-center select-none active:scale-95 transition-transform shadow-sm cursor-pointer"
                          >
                            -
                          </button>
                          <div className="flex items-center min-w-[50px] justify-center">
                            <input
                              value={fatTrips}
                              onChange={(e) => {
                                const val = e.target.value.replace(/[^0-9]/g, '');
                                setFatTrips(val);
                              }}
                              className="w-12 bg-transparent border-none text-xs font-black text-slate-700 dark:text-slate-200 outline-none focus:ring-0 p-0 text-center"
                              placeholder="0"
                              type="text"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const currTrips = parseInt(fatTrips) || 0;
                              const nextTrips = currTrips + 1;
                              setFatTrips(nextTrips.toString());
                            }}
                            className="w-7 h-7 rounded-lg bg-white dark:bg-slate-800 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-extrabold flex items-center justify-center select-none active:scale-95 transition-transform shadow-sm cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* "Adicionar" Button */}
                    <button
                      type="button"
                      onClick={handleAddFatItem}
                      className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white font-black text-xs rounded-2xl shadow-md cursor-pointer transition-all active:scale-[0.98]"
                    >
                      <Plus className="w-4 h-4 text-white stroke-[3px]" />
                      <span>Adicionar</span>
                    </button>
                  </div>

                  {/* ADDED ITEMS LIST BELOW */}
                  <div className="bg-white dark:bg-slate-800 p-4 rounded-3xl border border-slate-100 dark:border-slate-800/80 shadow-sm space-y-3">
                    <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2 pl-1">
                      Sua lista vazia
                    </label>

                    {fatItems.length === 0 ? (
                      <p className="text-center py-6 text-slate-400 text-xs font-semibold">
                        Sua lista está vazia. Preencha os ganhos acima e clique em "Adicionar".
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {fatItems.map((item) => {
                          const platInfo = platforms.find(p => p.id === item.platform) || { icon: '💰', label: item.platform };
                          const tripsNum = parseInt(item.trips) || 0;
                          const labelText = platInfo.label;

                          return (
                            <div
                              key={item.platform}
                              className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl hover:bg-slate-100/50 dark:hover:bg-slate-850/50 transition-colors animate-in zoom-in-95 duration-100"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className="text-base select-none shrink-0">{platInfo.icon}</span>
                                <div className="min-w-0">
                                  <p className="text-xs font-black text-slate-700 dark:text-slate-200">
                                    {labelText}
                                  </p>
                                  <span className="text-[9px] text-slate-400 font-bold">
                                    {tripsNum > 1 ? `${tripsNum} viagens` : tripsNum === 1 ? '1 viagem' : 'sem dados de viagens'}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0 pl-2">
                                <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                                  R$ {item.amount}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveFatItem(item.platform)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors cursor-pointer"
                                  title="Remover"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* General observation description input */}
                  <div className="bg-white dark:bg-slate-800 p-4 rounded-3xl border border-slate-100 dark:border-slate-800/80 shadow-sm">
                    <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2 pl-1">
                      Descrição (Opcional)
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-900 border-2 border-slate-100 dark:border-slate-800 p-4 rounded-2xl text-xs font-semibold text-slate-705 dark:text-slate-200 focus:outline-none focus:border-emerald-500 transition-all shadow-sm h-20"
                    />
                  </div>
                </div>
              );
            })()}


            {/* OTHER / GENERIC FORM (Lavagem, Multa, Pedágio, Alimentação, Guincho, Estacionamento, Balsa, Emplacamento, Outro) */}
            {selectedCat.id !== 'fuel' && selectedCat.id !== 'maintenance' && selectedCat.id !== 'acc' && selectedCat.id !== 'faturamento' && selectedCat.id !== 'odometer' && (
              <div className="space-y-4">
                {/* Amount */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2 pl-1">
                    Valor {selectedCat.type === 'faturamento' ? 'Faturado (R$)' : 'Gasto (R$)'}
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">R$</span>
                    <input
                      value={generalValue}
                      onChange={(e) => {
                        setGeneralValue(e.target.value);
                        setErrorMsg('');
                      }}
                      className="w-full bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800 pl-10 pr-4 py-3 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-500 transition-all shadow-sm"
                      placeholder="0,00"
                      type="text"
                    />
                  </div>
                </div>

                {/* Date picker */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2 pl-1">
                    Data do Registro
                  </label>
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <input
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800 pl-11 pr-4 py-3 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-500 transition-all shadow-sm"
                      type="date"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2 pl-1">
                    Descrição (Opcional)
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800 p-4 rounded-2xl text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-500 transition-all shadow-sm h-24"
                  />
                </div>
              </div>
            )}

            {/* ODOMETER FORM SECONDARY FIELDS (Date & Description only, no cost/amount!) */}
            {selectedCat.id === 'odometer' && (
              <div className="space-y-4">
                {/* Date picker */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2 pl-1">
                    Data do Registro
                  </label>
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <input
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800 pl-11 pr-4 py-3 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-500 transition-all shadow-sm"
                      type="date"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2 pl-1">
                    Descrição (Opcional)
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800 p-4 rounded-2xl text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-500 transition-all shadow-sm h-24"
                  />
                </div>

                {/* Inline Save Button so it is right next to the odometer fields */}
                <div className="pt-4">
                  <button
                    onClick={handleSave}
                    className="w-full text-white py-4 px-6 rounded-2xl text-xs font-bold uppercase tracking-wider shadow-md hover:scale-[1.01] active:scale-95 transition-all bg-blue-600 hover:bg-blue-500"
                  >
                    Salvar Novo Odômetro
                  </button>
                </div>
              </div>
            )}

            {/* Anexo / Nota Fiscal universal widget */}
            {selectedCat.id !== 'odometer' && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 mt-4">
                <label className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider mb-2 pl-1">
                  Anexo / Nota Fiscal (Opcional)
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  onChange={handleFileChange}
                  accept="image/*,application/pdf"
                />
                
                {attachmentName ? (
                  <div className="flex items-center justify-between p-3.5 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200/50 dark:border-blue-900/50 rounded-2xl text-xs animate-in zoom-in-95 duration-150">
                    <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200 truncate pr-2">
                      <FileSpreadsheet className="w-4 h-4 text-blue-505 shrink-0" />
                      <span className="truncate font-bold">{attachmentName}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAttachment(null);
                        setAttachmentName('');
                      }}
                      className="text-[10px] font-bold text-rose-500 hover:underline shrink-0 cursor-pointer"
                    >
                      Excluir
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full flex items-center justify-center gap-2 py-4 px-6 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-blue-500 transition-all cursor-pointer"
                  >
                    <Paperclip className="w-4 h-4 text-slate-400" />
                    Escolher arquivo ou cupom fiscal
                  </button>
                )}
              </div>
            )}

          </div>
        )}

      </div>

      {/* Button footer actions */}
      {step === 'form' && selectedCat && selectedCat.id !== 'odometer' && (
        <div className="mt-8">
          <button
            onClick={handleSave}
            className={`w-full text-white py-4 px-6 rounded-2xl text-xs font-bold uppercase tracking-wider shadow-md hover:scale-[1.01] active:scale-95 transition-all ${
              selectedCat.type === 'faturamento'
                ? 'bg-emerald-600 hover:bg-emerald-500'
                : 'bg-blue-600 hover:bg-blue-500'
            }`}
          >
            Salvar {selectedCat.label}
          </button>
        </div>
      )}
    </div>
  );
}
