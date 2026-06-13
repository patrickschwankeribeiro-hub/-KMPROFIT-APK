import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  User,
  Car,
  Receipt,
  Coins,
  HelpCircle,
  Share2,
  LogOut,
  Mail,
  ChevronDown,
  Moon,
  Sun,
  RefreshCw,
  Copy,
  Check,
  ChevronRight,
  AlertTriangle,
  FileText,
  Edit2,
  Trash2,
  Plus,
  X,
  Save,
  Tag,
  Gauge,
  PlusCircle,
  Target,
  Lock,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Vehicle, Transaction, CategoryId } from '../types';

interface ProfileViewProps {
  vehicles: Vehicle[];
  activeVehicle: Vehicle;
  onUpdateVehicle: (updated: Vehicle) => void;
  onAddVehicle: (newV: Vehicle) => void;
  onDeleteVehicle: (id: string) => void;
  onResetDatabase: () => void;
  onNavigateToTab: (idx: number) => void;
  transactions: Transaction[];
  onAddTransaction: (newTx: Transaction) => void;
  onUpdateTransaction: (updatedTx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
}

interface ExpenseCategory {
  id: string;
  label: string;
  subcategories: string[];
}

interface FaturamentoSource {
  id: string;
  label: string;
}

// Function to check if a category is restricted from having subcategories
export const isRestrictedCategory = (label: string): boolean => {
  const norm = label.toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // remove accents
    .trim();
  
  const restrictedList = [
    'multa',
    'abastecimento',
    'lavagem',
    'pedagio',
    'guincho',
    'estacionamento',
    'balsa',
    'emplacamento',
    'seguro',
    'ipva'
  ];
  return restrictedList.includes(norm);
};

// Default static lists to initialize LocalStorage if empty (restricted categories have empty subcategories)
const DEFAULT_EXPENSE_CATEGORIES: ExpenseCategory[] = [
  { id: 'fuel', label: 'Abastecimento', subcategories: [] },
  { id: 'maintenance', label: 'Manutenção', subcategories: ['Troca de Óleo', 'Pastilha de Freio', 'Alinhamento', 'Balanceamento', 'Suspensão', 'Pneus'] },
  { id: 'wash', label: 'Lavagem', subcategories: [] },
  { id: 'food', label: 'Alimentação', subcategories: ['Almoço', 'Lanche', 'Café'] },
  { id: 'acc', label: 'Acessórios', subcategories: ['Suporte de Celular', 'Carregador', 'Suporte GPS', 'Tapetes', 'Película'] },
  { id: 'fine', label: 'Multa', subcategories: [] },
  { id: 'toll', label: 'Pedágio', subcategories: [] },
  { id: 'tow', label: 'Guincho', subcategories: [] },
  { id: 'parking', label: 'Estacionamento', subcategories: [] },
  { id: 'ferry', label: 'Balsa', subcategories: [] },
  { id: 'registration', label: 'Emplacamento', subcategories: [] },
  { id: 'tax', label: 'IPVA', subcategories: [] },
  { id: 'insurance', label: 'Seguro', subcategories: [] },
  { id: 'other', label: 'Outras Despesas', subcategories: ['Diversos'] }
];

const DEFAULT_FATURAMENTO_SOURCES: FaturamentoSource[] = [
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

export default function ProfileView({
  vehicles,
  activeVehicle,
  onUpdateVehicle,
  onAddVehicle,
  onDeleteVehicle,
  onResetDatabase,
  onNavigateToTab,
  transactions = [],
}: ProfileViewProps) {
  // Navigation active section: "perfil" | "veiculos" | "despesas" | "faturamento" | "ajuda" | "compartilhar" | "sair" | null
  const [activeSection, setActiveSection] = useState<string | null>(null);

  // Profile fields (shared offline stats driver info)
  const [driverName, setDriverName] = useState(() => {
    return localStorage.getItem('df_driver_name') || 'Patrick Schwanker';
  });
  const [driverEmail, setDriverEmail] = useState(() => {
    return localStorage.getItem('df_driver_email') || 'patrickschwankeribeiro@gmail.com';
  });
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [tempName, setTempName] = useState(driverName);
  const [tempEmail, setTempEmail] = useState(driverEmail);

  // Link copy toast feedback
  const [copied, setCopied] = useState(false);

  // Password Fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Password visibility Toggles
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Success / error message state for password update
  const [passwordFeedback, setPasswordFeedback] = useState<{ message: string; isError: boolean } | null>(null);

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordFeedback({ message: 'Por favor, preencha todos os campos.', isError: true });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordFeedback({ message: 'A nova senha e a confirmação não conferem.', isError: true });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordFeedback({ message: 'A nova senha deve ter pelo menos 6 caracteres.', isError: true });
      return;
    }

    // Save password simulation in localStorage
    localStorage.setItem('df_driver_password', newPassword);
    setPasswordFeedback({ message: 'Senha atualizada com sucesso!', isError: false });
    
    // Clear fields
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');

    // Clear feedback after some time
    setTimeout(() => {
      setPasswordFeedback(null);
    }, 4000);
  };

  // Net Profit Goals
  const [metaSemanal, setMetaSemanal] = useState<number>(() => {
    const saved = localStorage.getItem('df_meta_lucro_liquido_semanal');
    return saved ? parseFloat(saved) : 1000;
  });
  const [metaMensal, setMetaMensal] = useState<number>(() => {
    const saved = localStorage.getItem('df_meta_lucro_liquido_mensal');
    return saved ? parseFloat(saved) : 4000;
  });

  useEffect(() => {
    localStorage.setItem('df_meta_lucro_liquido_semanal', String(metaSemanal));
  }, [metaSemanal]);

  useEffect(() => {
    localStorage.setItem('df_meta_lucro_liquido_mensal', String(metaMensal));
  }, [metaMensal]);

  const matchWeek = (dateStr: string, weekIndex: number) => {
    const dateObj = new Date(dateStr + 'T12:00:00');
    const ranges = [
      { start: new Date('2026-06-01T00:00:00'), end: new Date('2026-06-07T23:59:59') },
      { start: new Date('2026-05-25T00:00:00'), end: new Date('2026-05-31T23:59:59') },
      { start: new Date('2026-05-18T00:00:00'), end: new Date('2026-05-24T23:59:59') },
      { start: new Date('2026-05-11T00:00:00'), end: new Date('2026-05-17T23:59:59') },
    ];
    const r = ranges[weekIndex] || ranges[0];
    return dateObj >= r.start && dateObj <= r.end;
  };

  const matchMonth = (dateStr: string, monthIndex: number) => {
    const dateObj = new Date(dateStr + 'T12:00:00');
    const ranges = [
      { year: 2026, month: 5 }, // June
      { year: 2026, month: 4 }, // May
      { year: 2026, month: 3 }, // April
      { year: 2026, month: 2 }, // March
    ];
    const r = ranges[monthIndex] || ranges[0];
    return dateObj.getFullYear() === r.year && dateObj.getMonth() === r.month;
  };

  // Compute current week Lucro Liquido (Week 0)
  const currentWeekTxs = (transactions || []).filter(t => matchWeek(t.date, 0));
  const currentWeekFaturamento = currentWeekTxs.filter(t => t.type === 'faturamento').reduce((sum, t) => sum + t.amount, 0);
  const currentWeekGastos = currentWeekTxs.filter(t => t.type === 'despesa').reduce((sum, t) => sum + t.amount, 0);
  const currentWeekLucro = currentWeekFaturamento - currentWeekGastos;

  // Compute current month Lucro Liquido (Month 0)
  const currentMonthTxs = (transactions || []).filter(t => matchMonth(t.date, 0));
  const currentMonthFaturamento = currentMonthTxs.filter(t => t.type === 'faturamento').reduce((sum, t) => sum + t.amount, 0);
  const currentMonthGastos = currentMonthTxs.filter(t => t.type === 'despesa').reduce((sum, t) => sum + t.amount, 0);
  const currentMonthLucro = currentMonthFaturamento - currentMonthGastos;

  // Theme support
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return document.documentElement.classList.contains('dark');
  });

  // Dynamic state for vehicles list inside menu
  const [showAddVehicleForm, setShowAddVehicleForm] = useState(false);
  const [editingVehicleId, setEditingVehicleId] = useState<string | null>(null);
  const [vehicleForm, setVehicleForm] = useState({
    name: '',
    plate: '',
    mileage: '',
  });

  // Dynamic state for custom Expense Categories
  const [expenseCategories, setExpenseCategories] = useState<ExpenseCategory[]>(() => {
    const saved = localStorage.getItem('df_custom_expense_categories');
    const list: ExpenseCategory[] = saved ? JSON.parse(saved) : DEFAULT_EXPENSE_CATEGORIES;
    // Self-healing migration: strictly clear any subcategories from restricted items
    return list.map(c => {
      if (isRestrictedCategory(c.label)) {
        return { ...c, subcategories: [] };
      }
      return c;
    });
  });
  const [showAddCategoryForm, setShowAddCategoryForm] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [categoryFormLabel, setCategoryFormLabel] = useState('');
  const [newSubcatValue, setNewSubcatValue] = useState<Record<string, string>>({});
  const [editingSubcat, setEditingSubcat] = useState<{ catId: string; index: number; label: string } | null>(null);

  // Dynamic state for custom Revenue Sources
  const [faturamentoSources, setFaturamentoSources] = useState<FaturamentoSource[]>(() => {
    const saved = localStorage.getItem('df_custom_faturamento_sources');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const oldKeys = ['uber', 'nineNine', 'private', 'bonus'];
        const currentKeys = parsed.map((s: any) => s.id);
        const isExactlyOld = currentKeys.length === 4 && currentKeys.every((k: string) => oldKeys.includes(k));
        if (isExactlyOld) {
          localStorage.setItem('df_custom_faturamento_sources', JSON.stringify(DEFAULT_FATURAMENTO_SOURCES));
          return DEFAULT_FATURAMENTO_SOURCES;
        }
        return parsed;
      } catch (e) {
        return DEFAULT_FATURAMENTO_SOURCES;
      }
    }
    return DEFAULT_FATURAMENTO_SOURCES;
  });
  const [showAddSourceForm, setShowAddSourceForm] = useState(false);
  const [editingSourceId, setEditingSourceId] = useState<string | null>(null);
  const [sourceFormLabel, setSourceFormLabel] = useState('');

  // Searches
  const [categorySearch, setCategorySearch] = useState('');
  const [sourceSearch, setSourceSearch] = useState('');

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem('df_driver_name', driverName);
  }, [driverName]);

  useEffect(() => {
    localStorage.setItem('df_driver_email', driverEmail);
  }, [driverEmail]);

  useEffect(() => {
    localStorage.setItem('df_custom_expense_categories', JSON.stringify(expenseCategories));
  }, [expenseCategories]);

  useEffect(() => {
    localStorage.setItem('df_custom_faturamento_sources', JSON.stringify(faturamentoSources));
  }, [faturamentoSources]);

  const toggleDarkMode = () => {
    const nextTheme = !isDarkMode;
    setIsDarkMode(nextTheme);
    if (nextTheme) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleSaveProfile = () => {
    if (tempName.trim()) {
      setDriverName(tempName.trim());
      setDriverEmail(tempEmail.trim());
      setIsEditingProfile(false);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleSection = (section: string) => {
    setActiveSection(activeSection === section ? null : section);
  };

  // ====== VEHICLE CRUD ======
  const resetVehicleForm = () => {
    setVehicleForm({ name: '', plate: '', mileage: '' });
    setEditingVehicleId(null);
    setShowAddVehicleForm(false);
  };

  const handleAddOrEditVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicleForm.name.trim() || !vehicleForm.plate.trim()) {
      alert('Preencha os dados do veículo corretamente.');
      return;
    }

    const kms = parseInt(vehicleForm.mileage) || 0;

    if (editingVehicleId) {
      onUpdateVehicle({
        id: editingVehicleId,
        name: vehicleForm.name.trim(),
        plate: vehicleForm.plate.toUpperCase().trim(),
        mileage: kms,
      });
    } else {
      const newV: Vehicle = {
        id: `card-${Date.now()}`,
        name: vehicleForm.name.trim(),
        plate: vehicleForm.plate.toUpperCase().trim(),
        mileage: kms,
      };
      onAddVehicle(newV);
    }
    resetVehicleForm();
  };

  const handleTriggerEditVehicle = (v: Vehicle) => {
    setVehicleForm({
      name: v.name,
      plate: v.plate,
      mileage: v.mileage.toString(),
    });
    setEditingVehicleId(v.id);
    setShowAddVehicleForm(true);
  };

  // ====== EXPENSE CATEGORY & SUBCATEGORY CRUD ======
  const resetCategoryForm = () => {
    setCategoryFormLabel('');
    setEditingCategoryId(null);
    setShowAddCategoryForm(false);
  };

  const handleAddOrEditCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!categoryFormLabel.trim()) return;

    if (editingCategoryId) {
      setExpenseCategories(
        expenseCategories.map((c) =>
          c.id === editingCategoryId ? { ...c, label: categoryFormLabel.trim() } : c
        )
      );
    } else {
      const newId = `cat-custom-${Date.now()}`;
      const newCat: ExpenseCategory = {
        id: newId,
        label: categoryFormLabel.trim(),
        subcategories: [],
      };
      setExpenseCategories([...expenseCategories, newCat]);
    }
    resetCategoryForm();
  };

  const handleTriggerEditCategory = (cat: ExpenseCategory) => {
    setCategoryFormLabel(cat.label);
    setEditingCategoryId(cat.id);
    setShowAddCategoryForm(true);
  };

  const handleDeleteCategory = (catId: string) => {
    if (confirm('Deseja realmente excluir esta categoria de gasto? Todos as subcategorias vinculadas à ela também serão removidas do cadastro.')) {
      setExpenseCategories(expenseCategories.filter((c) => c.id !== catId));
    }
  };

  // Subcategory management
  const handleAddSubcategory = (catId: string) => {
    const text = newSubcatValue[catId] || '';
    if (!text.trim()) return;

    const findCat = expenseCategories.find(c => c.id === catId);
    if (findCat && isRestrictedCategory(findCat.label)) {
      alert('Esta categoria é de item único e não pode conter subcategorias em seu interior.');
      return;
    }

    setExpenseCategories(
      expenseCategories.map((c) => {
        if (c.id === catId) {
          if (c.subcategories.includes(text.trim())) {
            alert('Esta subcategoria já existe.');
            return c;
          }
          return {
            ...c,
            subcategories: [...c.subcategories, text.trim()],
          };
        }
        return c;
      })
    );

    setNewSubcatValue({
      ...newSubcatValue,
      [catId]: '',
    });
  };

  const handleDeleteSubcategory = (catId: string, subName: string) => {
    setExpenseCategories(
      expenseCategories.map((c) => {
        if (c.id === catId) {
          return {
            ...c,
            subcategories: c.subcategories.filter((s) => s !== subName),
          };
        }
        return c;
      })
    );
  };

  const handleSaveSubcategoryEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSubcat || !editingSubcat.label.trim()) return;

    setExpenseCategories(
      expenseCategories.map((c) => {
        if (c.id === editingSubcat.catId) {
          const updated = [...c.subcategories];
          updated[editingSubcat.index] = editingSubcat.label.trim();
          return {
            ...c,
            subcategories: updated,
          };
        }
        return c;
      })
    );
    setEditingSubcat(null);
  };

  // ====== FATURAMENTO SOURCE CRUD ======
  const resetSourceForm = () => {
    setSourceFormLabel('');
    setEditingSourceId(null);
    setShowAddSourceForm(false);
  };

  const handleAddOrEditSource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceFormLabel.trim()) return;

    if (editingSourceId) {
      setFaturamentoSources(
        faturamentoSources.map((s) =>
          s.id === editingSourceId ? { ...s, label: sourceFormLabel.trim() } : s
        )
      );
    } else {
      const newId = `src-custom-${Date.now()}`;
      const newSrc: FaturamentoSource = {
        id: newId,
        label: sourceFormLabel.trim(),
      };
      setFaturamentoSources([...faturamentoSources, newSrc]);
    }
    resetSourceForm();
  };

  const handleTriggerEditSource = (src: FaturamentoSource) => {
    setSourceFormLabel(src.label);
    setEditingSourceId(src.id);
    setShowAddSourceForm(true);
  };

  const handleDeleteSource = (srcId: string) => {
    if (confirm('Deseja realmente remover esta origem de faturamento? ela não aparecerá mais como opção de cadastro.')) {
      setFaturamentoSources(faturamentoSources.filter((s) => s.id !== srcId));
    }
  };

  // Filters
  const filteredCategories = expenseCategories.filter(
    (c) =>
      c.label.toLowerCase().includes(categorySearch.toLowerCase()) ||
      c.subcategories.some((s) => s.toLowerCase().includes(categorySearch.toLowerCase()))
  );

  const filteredSources = faturamentoSources.filter((s) =>
    s.label.toLowerCase().includes(sourceSearch.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-20 animate-in fade-in duration-200">
      {/* Page Title */}
      <div className="flex flex-col gap-1 text-left">
        <h2 className="text-2xl font-black text-slate-850 dark:text-slate-100 tracking-tight">
          Configurações (Menu)
        </h2>
        <p className="text-xs text-slate-450 font-bold uppercase tracking-wider">
          Cadastre e gerencie frotas, origens de faturamento e tipos de despesas
        </p>
      </div>

      {/* Main Configurations List */}
      <div className="space-y-3">
        {/* 1. PERFIL */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-zinc-800/80 overflow-hidden shadow-sm transition-all">
          <button
            onClick={() => toggleSection('perfil')}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-750/50 transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/30 flex items-center justify-center text-indigo-600 dark:text-indigo-405 shrink-0">
                <User className="w-4.5 h-4.5" />
              </div>
              <div>
                <h4 className="text-xs font-black text-slate-700 dark:text-slate-200">Perfil</h4>
                <p className="text-[10px] text-slate-400">Nome, email e temas visuais</p>
              </div>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                activeSection === 'perfil' ? 'rotate-180 text-indigo-650' : 'rotate-0'
              }`}
            />
          </button>

          <AnimatePresence initial={false}>
            {activeSection === 'perfil' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="overflow-hidden border-t border-slate-100 dark:border-zinc-850 bg-slate-50/40 dark:bg-slate-800/20"
              >
                <div className="p-4 space-y-4">
                  {isEditingProfile ? (
                    <div className="space-y-3">
                      <div>
                        <label className="text-[9.5px] font-black text-slate-400 uppercase tracking-wider block mb-1">Nome Completo</label>
                        <input
                          type="text"
                          value={tempName}
                          onChange={(e) => setTempName(e.target.value)}
                          className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-zinc-800 px-3 py-2 rounded-lg font-bold text-xs dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[9.5px] font-black text-slate-400 uppercase tracking-wider block mb-1">E-mail</label>
                        <input
                          type="email"
                          value={tempEmail}
                          onChange={(e) => setTempEmail(e.target.value)}
                          className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-zinc-800 px-3 py-2 rounded-lg font-bold text-xs dark:text-white"
                        />
                      </div>
                      <div className="flex gap-2 justify-end pt-1">
                        <button
                          onClick={() => setIsEditingProfile(false)}
                          className="px-3 py-1.5 rounded-lg text-[11px] font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          Cancelar
                        </button>
                        <button
                          onClick={handleSaveProfile}
                          className="px-3.5 py-1.5 rounded-lg text-[11px] font-bold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                        >
                          Salvar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      <div className="flex justify-between items-center bg-white dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-zinc-800/40">
                        <div className="text-left">
                          <p className="text-[9.5px] font-black text-slate-400 uppercase leading-none">Motorista Ativo</p>
                          <p className="text-xs font-bold text-slate-700 dark:text-zinc-200 mt-1">{driverName}</p>
                        </div>
                        <button
                          onClick={() => {
                            setTempName(driverName);
                            setTempEmail(driverEmail);
                            setIsEditingProfile(true);
                          }}
                          className="text-[11px] text-indigo-600 dark:text-indigo-400 font-extrabold hover:underline cursor-pointer"
                        >
                          Alterar Dados
                        </button>
                      </div>

                      {/* Theme Toggle option */}
                      <div className="flex items-center justify-between p-3 bg-white dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-zinc-800/40">
                        <div className="flex items-center gap-2.5">
                          {isDarkMode ? <Moon className="w-4.5 h-4.5 text-indigo-400" /> : <Sun className="w-4.5 h-4.5 text-amber-500" />}
                          <span className="text-xs font-bold text-slate-700 dark:text-zinc-200">Tema Escuro</span>
                        </div>
                        <button
                          onClick={toggleDarkMode}
                          className={`w-10 h-5.5 rounded-full p-0.5 transition-all cursor-pointer ${
                            isDarkMode ? 'bg-indigo-500' : 'bg-slate-200 dark:bg-zinc-750'
                          }`}
                        >
                          <div
                            className={`bg-white w-4.5 h-4.5 rounded-full shadow-md transition-transform ${
                              isDarkMode ? 'translate-x-4.5' : 'translate-x-0'
                            }`}
                          ></div>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
 
        {/* SENHA */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-zinc-800/80 overflow-hidden shadow-sm transition-all text-left">
          <button
            type="button"
            onClick={() => toggleSection('senha')}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-750/50 transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-orange-50 dark:bg-orange-950/30 flex items-center justify-center text-orange-600 dark:text-orange-400 shrink-0">
                <Lock className="w-4.5 h-4.5" />
              </div>
              <div>
                <h4 className="text-xs font-black text-slate-700 dark:text-slate-200">Senha</h4>
                <p className="text-[10px] text-slate-400">Alterar senha do painel do motorista</p>
              </div>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                activeSection === 'senha' ? 'rotate-180 text-orange-650' : 'rotate-0'
              }`}
            />
          </button>

          <AnimatePresence initial={false}>
            {activeSection === 'senha' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="overflow-hidden border-t border-slate-100 dark:border-zinc-850 bg-slate-50/40 dark:bg-slate-800/20"
              >
                <form onSubmit={handleUpdatePassword} className="p-4 space-y-4">
                  {passwordFeedback && (
                    <div className={`p-2.5 rounded-lg text-xs font-bold flex items-center gap-2 ${
                      passwordFeedback.isError 
                        ? 'bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-950/30' 
                        : 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 border border-emerald-100'
                    }`}>
                      {!passwordFeedback.isError && <Check className="w-4 h-4 shrink-0" />}
                      {passwordFeedback.isError && <AlertTriangle className="w-4 h-4 shrink-0" />}
                      <span>{passwordFeedback.message}</span>
                    </div>
                  )}

                  {/* Senha Atual */}
                  <div>
                    <label className="text-[9.5px] font-black text-slate-400 uppercase tracking-wider block mb-1">Senha Atual</label>
                    <div className="relative">
                      <input
                        type={showCurrentPassword ? 'text' : 'password'}
                        value={currentPassword || ''}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-zinc-800 pl-3 pr-10 py-2.5 rounded-lg font-bold text-xs dark:text-white focus:outline-none focus:ring-1 focus:ring-orange-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
                      >
                        {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Nova Senha */}
                  <div>
                    <label className="text-[9.5px] font-black text-slate-400 uppercase tracking-wider block mb-1">Nova Senha</label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? 'text' : 'password'}
                        value={newPassword || ''}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-zinc-800 pl-3 pr-10 py-2.5 rounded-lg font-bold text-xs dark:text-white focus:outline-none focus:ring-1 focus:ring-orange-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
                      >
                        {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Confirmar Senha */}
                  <div>
                    <label className="text-[9.5px] font-black text-slate-400 uppercase tracking-wider block mb-1">Confirmar Senha</label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={confirmPassword || ''}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-zinc-800 pl-3 pr-10 py-2.5 rounded-lg font-bold text-xs dark:text-white focus:outline-none focus:ring-1 focus:ring-orange-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
                      >
                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end pt-1">
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg text-xs font-black bg-orange-600 hover:bg-orange-700 text-white cursor-pointer shadow-sm transition-colors flex items-center gap-1.5"
                    >
                      <Save className="w-4 h-4" />
                      <span>Atualizar Senha</span>
                    </button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
 
        {/* 2. VEÍCULOS (FLEET MASTER) */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-zinc-800/80 overflow-hidden shadow-sm transition-all">
          <button
            onClick={() => toggleSection('veiculos')}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-750/50 transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                <Car className="w-4.5 h-4.5" />
              </div>
              <div>
                <h4 className="text-xs font-black text-slate-700 dark:text-slate-200">Veículos</h4>
                <p className="text-[10px] text-slate-400">Adicionar, editar e excluir veículos de trabalho</p>
              </div>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                activeSection === 'veiculos' ? 'rotate-180 text-blue-600' : 'rotate-0'
              }`}
            />
          </button>

          <AnimatePresence initial={false}>
            {activeSection === 'veiculos' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="overflow-hidden border-t border-slate-100 dark:border-zinc-850 bg-slate-50/40 dark:bg-slate-800/20"
              >
                <div className="p-4 space-y-4">
                  {/* Top action header */}
                  <div className="flex justify-between items-center bg-white dark:bg-slate-800/50 p-2.5 rounded-xl border border-slate-100 dark:border-zinc-800">
                    <span className="text-[10px] font-black text-slate-450 uppercase">Cadastros ({vehicles.length})</span>
                    {!showAddVehicleForm && (
                      <button
                        onClick={() => {
                          resetVehicleForm();
                          setShowAddVehicleForm(true);
                        }}
                        className="py-1 px-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-black flex items-center gap-1 shadow-sm transition-all"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Adicionar Veículo</span>
                      </button>
                    )}
                  </div>

                  {showAddVehicleForm && (
                    <form onSubmit={handleAddOrEditVehicle} className="p-3.5 bg-white dark:bg-slate-850 rounded-xl border border-blue-200/50 dark:border-blue-900/40 space-y-3.5 text-left">
                      <div className="flex justify-between items-center border-b pb-1">
                        <span className="text-xs font-black text-slate-700 dark:text-zinc-200">{editingVehicleId ? 'Editar Veículo' : 'Cadastrar Veículo'}</span>
                        <button type="button" onClick={resetVehicleForm} className="text-slate-400 hover:text-slate-600">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="space-y-2">
                        <div>
                          <label className="text-[9.5px] font-black text-slate-400 uppercase block mb-1">Nome do Veículo</label>
                          <input
                            type="text"
                            placeholder="Ex: Chevrolet Onix 2021"
                            value={vehicleForm.name}
                            onChange={(e) => setVehicleForm({ ...vehicleForm, name: e.target.value })}
                            required
                            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 px-3 py-2 rounded-lg font-bold text-xs dark:text-white"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[9.5px] font-black text-slate-400 uppercase block mb-1">Placa</label>
                            <input
                              type="text"
                              maxLength={8}
                              placeholder="Ex: ABC1D23"
                              value={vehicleForm.plate}
                              onChange={(e) => setVehicleForm({ ...vehicleForm, plate: e.target.value })}
                              required
                              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 px-3 py-2 rounded-lg font-black text-xs text-center uppercase dark:text-white"
                            />
                          </div>
                          <div>
                            <label className="text-[9.5px] font-black text-slate-400 uppercase block mb-1">KM Anterior / Inicial</label>
                            <input
                              type="number"
                              placeholder="12000"
                              value={vehicleForm.mileage}
                              onChange={(e) => setVehicleForm({ ...vehicleForm, mileage: e.target.value })}
                              required
                              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 px-3 py-2 rounded-lg font-black text-xs text-center dark:text-white"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2 justify-end pt-1">
                        <button
                          type="button"
                          onClick={resetVehicleForm}
                          className="px-3 py-1 text-[11px] font-bold text-slate-500 hover:bg-slate-100 rounded-md"
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-1.5 bg-blue-600 text-white rounded-md text-[11px] font-bold flex items-center gap-1 hover:bg-blue-700"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Salvar veículo</span>
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Vehicles List */}
                  <div className="space-y-2">
                    {vehicles.map((v) => {
                      const isActive = activeVehicle.id === v.id;
                      return (
                        <div
                          key={v.id}
                          className={`p-3 rounded-xl border text-left text-xs bg-white dark:bg-slate-800/40 flex items-center justify-between transition-all ${
                            isActive ? 'border-blue-500/50 bg-blue-50/10 dark:bg-blue-950/10' : 'border-slate-100 dark:border-zinc-800'
                          }`}
                        >
                          <div className="flex gap-2.5 items-center">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                              isActive ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'
                            }`}>
                              <Car className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="font-extrabold text-slate-705 dark:text-zinc-200">{v.name}</span>
                                {isActive && (
                                  <span className="text-[9px] font-extrabold bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-1.5 py-0.5 rounded-full uppercase">
                                    Ativo
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2 mt-0.5 text-[10.5px] text-slate-400">
                                <span className="font-mono uppercase">{v.plate}</span>
                                <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                                <span>{v.mileage.toLocaleString()} km</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {!isActive && (
                              <button
                                onClick={() => onUpdateVehicle(v)}
                                className="text-[10px] bg-slate-100 hover:bg-blue-105 hover:text-blue-600 dark:bg-slate-750 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700 font-extrabold px-2 py-1 rounded"
                              >
                                Ativar
                              </button>
                            )}
                            <button
                              onClick={() => handleTriggerEditVehicle(v)}
                              className="p-1 text-slate-400 hover:text-blue-605"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (vehicles.length === 1) {
                                  alert('Você deve manter pelo menos um veículo cadastrado no aplicativo.');
                                  return;
                                }
                                if (confirm(`Deseja realmente excluir o veículo: ${v.name}?`)) {
                                  onDeleteVehicle(v.id);
                                }
                              }}
                              className="p-1 text-slate-400 hover:text-rose-500"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 3. DESPESASCATEGORIES & SUBCATEGORIES MANAGEMENT */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-zinc-800/80 overflow-hidden shadow-sm transition-all md:col-span-1">
          <button
            onClick={() => toggleSection('despesas')}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-750/50 transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/30 flex items-center justify-center text-rose-650 dark:text-rose-455 shrink-0">
                <Receipt className="w-4.5 h-4.5" />
              </div>
              <div>
                <h4 className="text-xs font-black text-slate-700 dark:text-slate-200">Categorias de Despesa</h4>
                <p className="text-[10px] text-slate-400">Adicionar, editar e excluir categorias e subcategorias de despesa</p>
              </div>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                activeSection === 'despesas' ? 'rotate-180 text-rose-600' : 'rotate-0'
              }`}
            />
          </button>

          <AnimatePresence initial={false}>
            {activeSection === 'despesas' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="overflow-hidden border-t border-slate-100 dark:border-zinc-850 bg-slate-50/40 dark:bg-slate-800/20"
              >
                <div className="p-4 space-y-4 text-left">
                  {/* Search and Trigger Header */}
                  <div className="flex flex-col md:flex-row gap-2 justify-between items-center bg-white dark:bg-slate-800/50 p-2.5 rounded-xl border border-slate-100 dark:border-zinc-805">
                    <input
                      type="text"
                      placeholder="Filtrar categorias..."
                      value={categorySearch}
                      onChange={(e) => setCategorySearch(e.target.value)}
                      className="text-xs w-full md:max-w-[200px] bg-slate-50 dark:bg-slate-900 border border-slate-200 px-2 py-1.5 focus:outline-none rounded-lg"
                    />
                    {!showAddCategoryForm && (
                      <button
                        onClick={() => {
                          resetCategoryForm();
                          setShowAddCategoryForm(true);
                        }}
                        className="py-1.5 px-3 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[10px] font-black flex items-center gap-1 shadow-sm transition-all text-center self-end md:self-auto"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Nova Categoria Pai</span>
                      </button>
                    )}
                  </div>

                  {showAddCategoryForm && (
                    <form onSubmit={handleAddOrEditCategory} className="p-3.5 bg-white dark:bg-slate-850 rounded-xl border border-rose-200/50 dark:border-rose-900/40 space-y-3 text-left">
                      <div className="flex justify-between items-center border-b pb-1">
                        <span className="text-xs font-black text-rose-700 dark:text-rose-400">
                          {editingCategoryId ? 'Alterar Nome da Categoria' : 'Nova Categoria de Despesa'}
                        </span>
                        <button type="button" onClick={resetCategoryForm} className="text-slate-400">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div>
                        <label className="text-[9.5px] font-black text-slate-400 uppercase tracking-wider block mb-1">Nome da Categoria</label>
                        <input
                          type="text"
                          required
                          placeholder="Ex: Seguros, Impostos, Conectividade"
                          value={categoryFormLabel}
                          onChange={(e) => setCategoryFormLabel(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 px-3 py-2 rounded-lg font-bold text-xs dark:text-white"
                        />
                      </div>

                      <div className="flex justify-end gap-2 pt-1 border-t">
                        <button type="button" onClick={resetCategoryForm} className="px-3 py-1 text-[11px] font-bold text-slate-500">
                          Cancelar
                        </button>
                        <button type="submit" className="px-3.5 py-1 bg-rose-600 text-white rounded-md text-[11px] font-bold flex items-center gap-1">
                          <Save className="w-3.5 h-3.5" />
                          <span>Gravar</span>
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Subcategory Editing Modal/Inline Form */}
                  {editingSubcat && (
                    <form onSubmit={handleSaveSubcategoryEdit} className="p-3.5 bg-amber-50/40 dark:bg-amber-950/10 rounded-xl border border-amber-200 dark:border-amber-900/40 space-y-3 text-left">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-black text-amber-700">Editar Subcategoria</span>
                        <button type="button" onClick={() => setEditingSubcat(null)} className="text-slate-455">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        required
                        value={editingSubcat.label}
                        onChange={(e) => setEditingSubcat({ ...editingSubcat, label: e.target.value })}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-200 px-3 py-1.5 rounded-lg font-bold text-xs"
                      />
                      <div className="flex justify-end gap-1.5">
                        <button type="button" onClick={() => setEditingSubcat(null)} className="px-2.5 py-1 text-[10.5px] text-slate-500">
                          Cancelar
                        </button>
                        <button type="submit" className="px-3 py-1 bg-amber-500 text-white rounded-md text-[10.5px] font-bold">
                          Salvar Alteração
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Categories list tree */}
                  <div className="space-y-3">
                    {filteredCategories.map((cat) => {
                      const restricted = isRestrictedCategory(cat.label);
                      return (
                        <div key={cat.id} className="border border-slate-100 dark:border-zinc-805 bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-xs text-left">
                          {/* Row for main parent Category */}
                          <div className="flex items-center justify-between p-3.5 bg-slate-50/40 dark:bg-slate-850/20 hover:bg-slate-50 dark:hover:bg-slate-750/30 transition-colors">
                            <div className="flex items-center gap-3">
                              <div className={`w-2 h-2 rounded-full ${restricted ? 'bg-amber-500' : 'bg-rose-500'} shrink-0`} />
                              <div className="text-left">
                                <span className="font-extrabold text-xs text-slate-850 dark:text-zinc-100">{cat.label}</span>
                                {restricted && (
                                  <span className="ml-2 text-[9px] font-extrabold bg-amber-50 dark:bg-amber-955/40 text-amber-600 dark:text-amber-400 px-1.5 py-0.5 rounded uppercase tracking-wider">
                                    Item Único (Sem Subcategorias)
                                  </span>
                                )}
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => handleTriggerEditCategory(cat)}
                                className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                                title="Renomear Categoria"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteCategory(cat.id)}
                                className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-400 hover:text-rose-500 transition-colors cursor-pointer"
                                title="Excluir Categoria"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Nested Subcategories (only for non-restricted categories) */}
                          {!restricted && (
                            <div className="px-4 py-3 bg-white dark:bg-slate-800 border-t border-slate-100/60 dark:border-zinc-800/60 flex gap-3 text-left">
                              {/* Vertical Nesting/Tree line connector */}
                              <div className="relative w-4 shrink-0 flex justify-center">
                                <div className="absolute top-0 bottom-6 w-0.5 bg-slate-200 dark:bg-zinc-700" />
                                <div className="absolute top-4 w-3.5 h-0.5 bg-slate-200 dark:bg-zinc-700 left-1/2" />
                              </div>

                              <div className="grow space-y-2.5">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                                  Subcategorias Aninhadas
                                </span>

                                {cat.subcategories.length === 0 ? (
                                  <p className="text-[10.5px] text-slate-450 italic pl-1">
                                    Nenhuma subcategoria aninhada ainda.
                                  </p>
                                ) : (
                                  <div className="flex flex-wrap gap-1.5 pt-1">
                                    {cat.subcategories.map((sub, sIdx) => (
                                      <div
                                        key={`${cat.id}-sub-${sIdx}`}
                                        className="group bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 rounded-lg px-2 py-1 flex items-center gap-1.5 text-[10.5px] font-semibold hover:border-indigo-200 hover:bg-indigo-50/10 dark:hover:bg-indigo-950/20 transition-all shadow-xs"
                                      >
                                        <span>{sub}</span>
                                        <div className="flex items-center gap-1 shrink-0">
                                          <button
                                            onClick={() => setEditingSubcat({ catId: cat.id, index: sIdx, label: sub })}
                                            className="text-slate-400 hover:text-amber-500 cursor-pointer transition-colors"
                                            title="Editar"
                                          >
                                            <Edit2 className="w-2.5 h-2.5" />
                                          </button>
                                          <button
                                            onClick={() => handleDeleteSubcategory(cat.id, sub)}
                                            className="text-slate-400 hover:text-rose-500 cursor-pointer transition-colors"
                                            title="Excluir"
                                          >
                                            <X className="w-3 h-3" />
                                          </button>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {/* Add subcategory inline form */}
                                <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-zinc-800/50 mt-2">
                                  <input
                                    type="text"
                                    placeholder="Incluir subcategoria..."
                                    value={newSubcatValue[cat.id] || ''}
                                    onChange={(e) =>
                                      setNewSubcatValue({
                                        ...newSubcatValue,
                                        [cat.id]: e.target.value,
                                      })
                                    }
                                    className="text-[10.5px] font-medium grow bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-zinc-800 px-2 py-1 rounded focus:outline-none focus:border-indigo-500 dark:text-white transition-all"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleAddSubcategory(cat.id)}
                                    className="text-[10px] font-black bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 hover:bg-indigo-100 px-2.5 py-1 rounded-md flex items-center justify-center gap-1 transition-all shrink-0 active:scale-95 cursor-pointer"
                                  >
                                    <Plus className="w-3 h-3" />
                                    <span>Aninhar</span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 4. ORIGENS DEFATURAMENTO */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-zinc-800/80 overflow-hidden shadow-sm transition-all md:col-span-1">
          <button
            onClick={() => toggleSection('faturamento')}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-750/50 transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center text-emerald-650 dark:text-emerald-450 shrink-0">
                <Coins className="w-4.5 h-4.5" />
              </div>
              <div>
                <h4 className="text-xs font-black text-slate-700 dark:text-slate-200">Origens de Faturamento</h4>
                <p className="text-[10px] text-slate-400">Adicionar, editar e excluir origens de corridas e ganhos</p>
              </div>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                activeSection === 'faturamento' ? 'rotate-180 text-emerald-600' : 'rotate-0'
              }`}
            />
          </button>

          <AnimatePresence initial={false}>
            {activeSection === 'faturamento' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="overflow-hidden border-t border-slate-100 dark:border-zinc-850 bg-slate-50/40 dark:bg-slate-800/20"
              >
                <div className="p-4 space-y-4 text-left">
                  {/* Search and Action Header */}
                  <div className="flex flex-col md:flex-row gap-2 justify-between items-center bg-white dark:bg-slate-800/50 p-2.5 rounded-xl border border-slate-100 dark:border-zinc-805">
                    <input
                      type="text"
                      placeholder="Filtrar origens..."
                      value={sourceSearch}
                      onChange={(e) => setSourceSearch(e.target.value)}
                      className="text-xs w-full md:max-w-[200px] bg-slate-50 dark:bg-slate-900 border border-slate-200 px-2 py-1.5 focus:outline-none rounded-lg"
                    />
                    {!showAddSourceForm && (
                      <button
                        onClick={() => {
                          resetSourceForm();
                          setShowAddSourceForm(true);
                        }}
                        className="py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-black flex items-center gap-1 shadow-sm transition-all text-center self-end md:self-auto"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Nova Origem</span>
                      </button>
                    )}
                  </div>

                  {showAddSourceForm && (
                    <form onSubmit={handleAddOrEditSource} className="p-3.5 bg-white dark:bg-slate-850 rounded-xl border border-emerald-200/50 dark:border-emerald-900/40 space-y-3 text-left">
                      <div className="flex justify-between items-center border-b pb-1">
                        <span className="text-xs font-black text-emerald-700 dark:text-emerald-400">
                          {editingSourceId ? 'Alterar Nome da Origem' : 'Adicionar Nova Origem de Faturamento'}
                        </span>
                        <button type="button" onClick={resetSourceForm} className="text-slate-400">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div>
                        <label className="text-[9.5px] font-black text-slate-400 uppercase tracking-wider block mb-1">Nome da Origem/Recibo</label>
                        <input
                          type="text"
                          required
                          placeholder="Ex: Corrida Uber, Corrida 99, Particular, Bônus, InDrive, Lalamove"
                          value={sourceFormLabel}
                          onChange={(e) => setSourceFormLabel(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 px-3 py-2 rounded-lg font-bold text-xs dark:text-white"
                        />
                      </div>

                      <div className="flex justify-end gap-2 pt-1 border-t">
                        <button type="button" onClick={resetSourceForm} className="px-3 py-1 text-[11px] font-bold text-slate-500">
                          Cancelar
                        </button>
                        <button type="submit" className="px-3.5 py-1 bg-emerald-600 text-white rounded-md text-[11px] font-bold flex items-center gap-1">
                          <Save className="w-3.5 h-3.5" />
                          <span>Salvar Origem</span>
                        </button>
                      </div>
                    </form>
                  )}

                  {/* List of sources */}
                  <div className="grid grid-cols-1 gap-2.5">
                    {filteredSources.map((source) => (
                      <div
                        key={source.id}
                        className="p-3.5 bg-white dark:bg-slate-800/40 border border-slate-100 dark:border-zinc-800 rounded-xl flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 flex items-center justify-center shrink-0">
                            <Coins className="w-4 h-4" />
                          </div>
                          <div>
                            <span className="font-extrabold text-slate-800 dark:text-zinc-200 block">{source.label}</span>
                            <span className="text-[9.5px] font-black text-slate-400 uppercase block mt-0.5">Canal Ativo</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => handleTriggerEditSource(source)}
                            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200"
                            title="Editar"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteSource(source.id)}
                            className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-rose-500"
                            title="Excluir"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 5. META DE LUCRO LÍQUIDO */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-zinc-800/80 overflow-hidden shadow-sm transition-all md:col-span-1">
          <button
            onClick={() => toggleSection('metaLucro')}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-750/50 transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/30 flex items-center justify-center text-indigo-650 dark:text-indigo-405 shrink-0">
                <Target className="w-4.5 h-4.5" />
              </div>
              <div>
                <h4 className="text-xs font-black text-slate-700 dark:text-slate-200">Meta de Lucro Líquido</h4>
                <p className="text-[10px] text-slate-400">Gerenciar e acompanhar metas semanais e mensais</p>
              </div>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                activeSection === 'metaLucro' ? 'rotate-180 text-indigo-600' : 'rotate-0'
              }`}
            />
          </button>

          <AnimatePresence initial={false}>
            {activeSection === 'metaLucro' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="overflow-hidden border-t border-slate-100 dark:border-zinc-850 bg-slate-50/40 dark:bg-slate-800/20"
              >
                <div className="p-4 space-y-4 text-left">
                  {/* Inputs Row */}
                  <div className="grid grid-cols-2 gap-3.5">
                    <div className="bg-white dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-zinc-805">
                      <label className="text-[9.5px] font-black text-slate-400 uppercase tracking-wider block mb-1">Meta Semanal (R$)</label>
                      <input
                        type="number"
                        min="0"
                        step="50"
                        value={metaSemanal || ''}
                        onChange={(e) => setMetaSemanal(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 px-3 py-1.5 focus:outline-none rounded-lg text-xs font-bold dark:text-white"
                      />
                    </div>
                    <div className="bg-white dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-zinc-805">
                      <label className="text-[9.5px] font-black text-slate-400 uppercase tracking-wider block mb-1">Meta Mensal (R$)</label>
                      <input
                        type="number"
                        min="0"
                        step="100"
                        value={metaMensal || ''}
                        onChange={(e) => setMetaMensal(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 px-3 py-1.5 focus:outline-none rounded-lg text-xs font-bold dark:text-white"
                      />
                    </div>
                  </div>

                  {/* Progress Indicators */}
                  <div className="space-y-3 pt-1">
                    {/* Weekly progress bar */}
                    {(() => {
                      const pct = metaSemanal > 0 ? Math.min(100, Math.max(0, (currentWeekLucro / metaSemanal) * 100)) : 0;
                      const formattedPct = pct.toFixed(1);
                      const remains = metaSemanal - currentWeekLucro;
                      return (
                        <div className="bg-white dark:bg-slate-800/30 p-3.5 rounded-xl border border-slate-100 dark:border-zinc-800/60 text-xs">
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-bold text-slate-600 dark:text-zinc-300">Progresso Semanal</span>
                            <span className="font-extrabold text-indigo-600 dark:text-indigo-400">{formattedPct}%</span>
                          </div>
                          
                          {/* Progress bar container */}
                          <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-755 rounded-full overflow-hidden mb-2">
                            <div 
                              className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          
                          <div className="flex justify-between items-center text-[10.5px] text-slate-450 dark:text-slate-400 mt-1">
                            <span>Atual: <strong>R$ {currentWeekLucro.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></span>
                            <span>Meta: <strong>R$ {metaSemanal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></span>
                          </div>

                          {remains > 0 ? (
                            <p className="text-[9.5px] mt-1.5 text-slate-400 italic">
                              Faltam R$ {remains.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} para atingir a meta semanal.
                            </p>
                          ) : metaSemanal > 0 ? (
                            <p className="text-[9.5px] mt-1.5 text-emerald-600 dark:text-emerald-450 font-bold">
                              🎉 Parabéns! Meta semanal superada em R$ {Math.abs(remains).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.
                            </p>
                          ) : (
                            <p className="text-[9.5px] mt-1.5 text-slate-400">Insira uma meta semanal maior que zero.</p>
                          )}
                        </div>
                      );
                    })()}

                    {/* Monthly progress bar */}
                    {(() => {
                      const pct = metaMensal > 0 ? Math.min(100, Math.max(0, (currentMonthLucro / metaMensal) * 100)) : 0;
                      const formattedPct = pct.toFixed(1);
                      const remains = metaMensal - currentMonthLucro;
                      return (
                        <div className="bg-white dark:bg-slate-800/30 p-3.5 rounded-xl border border-slate-100 dark:border-zinc-800/60 text-xs">
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-bold text-slate-600 dark:text-zinc-300">Progresso Mensal</span>
                            <span className="font-extrabold text-emerald-600 dark:text-emerald-450">{formattedPct}%</span>
                          </div>
                          
                          {/* Progress bar container */}
                          <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-755 rounded-full overflow-hidden mb-2">
                            <div 
                              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          
                          <div className="flex justify-between items-center text-[10.5px] text-slate-450 dark:text-slate-400 mt-1">
                            <span>Atual: <strong>R$ {currentMonthLucro.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></span>
                            <span>Meta: <strong>R$ {metaMensal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></span>
                          </div>

                          {remains > 0 ? (
                            <p className="text-[9.5px] mt-1.5 text-slate-400 italic">
                              Faltam R$ {remains.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} para atingir a meta mensal.
                            </p>
                          ) : metaMensal > 0 ? (
                            <p className="text-[9.5px] mt-1.5 text-emerald-600 dark:text-emerald-450 font-bold">
                              🎉 Parabéns! Meta mensal superada em R$ {Math.abs(remains).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}.
                            </p>
                          ) : (
                            <p className="text-[9.5px] mt-1.5 text-slate-400">Insira uma meta mensal maior que zero.</p>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 6. AJUDA */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-zinc-800/80 overflow-hidden shadow-sm transition-all md:col-span-1">
          <button
            onClick={() => toggleSection('ajuda')}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-750/50 transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-teal-50 dark:bg-teal-950/30 flex items-center justify-center text-teal-600 dark:text-teal-450 shrink-0">
                <HelpCircle className="w-4.5 h-4.5" />
              </div>
              <div>
                <h4 className="text-xs font-black text-slate-700 dark:text-slate-200">Ajuda & F.A.Q.</h4>
                <p className="text-[10px] text-slate-400">Dicas de uso e dúvidas cadastrais</p>
              </div>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                activeSection === 'ajuda' ? 'rotate-180 text-teal-600' : 'rotate-0'
              }`}
            />
          </button>

          <AnimatePresence initial={false}>
            {activeSection === 'ajuda' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="overflow-hidden border-t border-slate-100 dark:border-zinc-850 bg-slate-50/40 dark:bg-slate-800/20"
              >
                <div className="p-4 space-y-3.5 text-left">
                  <div className="border-b border-slate-100 dark:border-zinc-850 pb-2.5">
                    <h5 className="text-[11px] font-black text-indigo-600 dark:text-indigo-400 uppercase">Como funciona o cadastro acima?</h5>
                    <p className="text-[10.5px] text-slate-500 dark:text-zinc-400 mt-1 leading-relaxed">
                      Este painel permite a customização completa dos parâmetros da sua frota de automóveis, das fontes de ganhos e das categorias aplicáveis às saídas. Configure esses itens e suas alterações serão aplicadas em todo o applet instantaneamente.
                    </p>
                  </div>

                  <div className="border-b border-slate-100 dark:border-zinc-850 pb-2.5">
                    <h5 className="text-[11px] font-black text-indigo-600 dark:text-indigo-400 uppercase">O que é a barra de Cronômetro flutuante?</h5>
                    <p className="text-[10.5px] text-slate-500 dark:text-zinc-400 mt-1 leading-relaxed">
                      É o seu **Rastreador de Jornada de Trabalho**. Ative-o ao iniciar suas corridas por aplicativos no dia para computar precisamente o tempo em trânsito, avaliar o faturamento estimado por hora e computar sua lucratividade de forma profissional.
                    </p>
                  </div>

                  <div>
                    <h5 className="text-[11px] font-black text-indigo-600 dark:text-indigo-400 uppercase">Meus dados estão sincronizados?</h5>
                    <p className="text-[10.5px] text-slate-500 dark:text-zinc-400 mt-1 leading-relaxed">
                      Sim, todos os dados de veículos, histórico e configurações de despesas que você registra são salvos localmente e de forma privada e robusta no seu navegador de internet, não necessitando de internet para consulta de relatórios.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 7. COMPARTILHAR */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-zinc-800/80 overflow-hidden shadow-sm transition-all md:col-span-1">
          <button
            onClick={() => toggleSection('compartilhar')}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-750/50 transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center text-amber-600 dark:text-amber-450 shrink-0">
                <Share2 className="w-4.5 h-4.5" />
              </div>
              <div>
                <h4 className="text-xs font-black text-slate-700 dark:text-slate-200">Compartilhar</h4>
                <p className="text-[10px] text-slate-400">Recomendar Applet para outros profissionais</p>
              </div>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                activeSection === 'compartilhar' ? 'rotate-180 text-amber-600' : 'rotate-0'
              }`}
            />
          </button>

          <AnimatePresence initial={false}>
            {activeSection === 'compartilhar' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="overflow-hidden border-t border-slate-100 dark:border-zinc-850 bg-slate-50/40 dark:bg-slate-800/20"
              >
                <div className="p-4 space-y-3.5 text-center">
                  <div className="flex flex-col items-center justify-center pt-2">
                    <p className="text-xs font-extrabold text-slate-700 dark:text-zinc-200 leading-snug">
                      Ajude outros motoristas parceiros!
                    </p>
                    <p className="text-[10.5px] text-slate-400 max-w-sm mt-1">
                      Compartilhe esta calculadora de faturamento e controle de custos de frota para ajudar a categoria a rodar com melhores lucros.
                    </p>
                  </div>

                  <div className="flex gap-2 items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-zinc-800 p-2.5 rounded-xl font-mono text-[10.5px] text-slate-500 truncate justify-between">
                    <span className="truncate mr-4">{window.location.href}</span>
                    <button
                      onClick={handleCopyLink}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-sans font-extrabold flex items-center gap-1.5 text-xs transition-all shrink-0 cursor-pointer active:scale-95"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Copiado</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copiar</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 8. SAIR */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-zinc-800/80 overflow-hidden shadow-sm transition-all md:col-span-1">
          <button
            onClick={() => toggleSection('sair')}
            className="w-full px-4 py-3.5 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-750/50 transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-955/30 flex items-center justify-center text-rose-650 dark:text-rose-455 shrink-0">
                <LogOut className="w-4.5 h-4.5" />
              </div>
              <div>
                <h4 className="text-xs font-black text-slate-705 dark:text-slate-205">Sair</h4>
                <p className="text-[10px] text-slate-400">Limpar histórico e encerrar sessão</p>
              </div>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                activeSection === 'sair' ? 'rotate-180 text-rose-650' : 'rotate-0'
              }`}
            />
          </button>

          <AnimatePresence initial={false}>
            {activeSection === 'sair' && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="overflow-hidden border-t border-slate-100 dark:border-zinc-850 bg-slate-50/40 dark:bg-slate-800/20"
              >
                <div className="p-4 space-y-4 text-left">
                  <div className="bg-rose-50 dark:bg-rose-950/20 p-3 rounded-lg border border-rose-250/20 dark:border-rose-900/10 text-left flex items-start gap-2.5">
                    <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                    <div>
                      <h5 className="text-[11px] font-black text-rose-900 dark:text-rose-300 uppercase animate-pulse">Atenção!</h5>
                      <p className="text-[10.5px] text-slate-400 mt-1 leading-relaxed">
                        Ao efetuar a limpeza de dados (Sair), todas as suas corridas e abastecimentos registrados até hoje serão deletados do armazenamento do navegador e recarregados com os dados originais de exemplo do painel.
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2 justify-end">
                    <button
                      onClick={() => setActiveSection(null)}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('Tem certeza de que deseja resetar os dados e sair da conta?')) {
                          onResetDatabase();
                        }
                      }}
                      className="px-4 py-2 rounded-xl text-xs font-black bg-rose-600 hover:bg-rose-700 text-white flex items-center gap-2 cursor-pointer shadow-sm active:scale-95 transition-all"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Limpar e Sair</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Information credits Footer with KM Profit brand showcase */}
      <div className="bg-slate-50 dark:bg-slate-800/40 p-5 rounded-2xl border border-slate-100 dark:border-zinc-800/60 text-left flex items-center gap-4">
        <div className="w-14 h-14 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700/50 shadow-md shrink-0">
          <img 
            src="/src/assets/images/km_profit_super_clean_icon_1781355216501.jpg" 
            alt="KM Profit Icon" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="space-y-1 text-left min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-black text-slate-800 dark:text-slate-100 tracking-tight">KM Profit</h4>
            <span className="text-[8px] font-black bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 rounded uppercase tracking-wider">v1.1.0</span>
          </div>
          <p className="text-[10.5px] text-slate-450 dark:text-slate-400 leading-snug text-left">
            Desenvolvido sob medida para motoristas de transporte por aplicativo maximizarem seus lucros por quilômetro rodado e gerenciarem frotas de forma profissional.
          </p>
        </div>
      </div>
    </div>
  );
}
