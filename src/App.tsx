import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, Receipt, PieChart, Settings, LogOut, Bell, Search, Plus, Filter, Download, Trash2, Menu, X, Sparkles, Bot, Loader2, Wand2, CheckCircle2, ArrowRight, MessageSquare, Send, Minimize2, Compass, Tags, AlertTriangle, TrendingUp, ShieldAlert, Upload, Camera, Mail, Copy, FileText, Calendar, ClipboardCheck, PiggyBank, User, Users, CreditCard, Lock, ChevronDown, FilterX, FileSpreadsheet, Edit2, Save, UploadCloud, CalendarRange, KeyRound, ChevronLeft, Target
} from 'lucide-react';

// --- TIPOS ---
interface Transaction {
  id: number | string;
  description: string;
  category: string;
  amount: number;
  type: 'income' | 'expense';
  date: string;
  status: string;
  createdBy?: string;
}

interface UserProfile {
  id: number;
  name: string;
  role: 'admin' | 'employee';
  email: string;
  password?: string;
}

// Novos tipos para as novas funcionalidades
interface BudgetPlan {
  category: string;
  current_spend: string;
  suggested_limit: string;
  reason: string;
}

interface InvestmentAdvice {
  profile: string; // Conservador, Moderado, Arrojado
  allocation: string;
  expected_return: string;
  rationale: string;
}

interface SavingTip {
  title: string;
  impact: string;
  description: string;
}

export default function App() {
  // --- ESTADOS GERAIS ---
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false); 
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // --- ESTADOS DE LOGIN ---
  const [loginStep, setLoginStep] = useState<'select' | 'password'>('select');
  const [selectedLoginUser, setSelectedLoginUser] = useState<UserProfile | null>(null);
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // --- GESTÃO DE DATA ---
  const [currentDate, setCurrentDate] = useState(new Date());

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.value) return;
    const [year, month, day] = e.target.value.split('-').map(Number);
    const d = day || 1; 
    setCurrentDate(new Date(year, month - 1, d, 12, 0, 0));
  };

  const dateInputFormat = currentDate.toISOString().split('T')[0];
  const monthInputFormat = currentDate.toISOString().slice(0, 7);
  const monthDisplay = currentDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const fullDateDisplay = currentDate.toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  // --- FILTROS ---
  const [dateFilterType, setDateFilterType] = useState<'month' | 'range'>('month');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

  // --- USUÁRIOS (COM PERSISTÊNCIA) ---
  const [users, setUsers] = useState<UserProfile[]>(() => {
    const saved = localStorage.getItem('company_users');
    if (saved) return JSON.parse(saved);
    return [
      { id: 1, name: 'Admin Principal', role: 'admin', email: 'admin@financecorp.com', password: '123' },
      { id: 2, name: 'João Vendedor', role: 'employee', email: 'joao@financecorp.com', password: '123' }
    ];
  });
  
  const [currentUser, setCurrentUser] = useState<UserProfile>(users[0]);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'employee' as 'admin' | 'employee' });

  // Estados para troca de senha (Settings)
  const [passData, setPassData] = useState({ current: '', new: '', confirm: '' });
  
  // Estados para reset de senha (Admin)
  const [resetUserId, setResetUserId] = useState<number | null>(null);
  const [newResetPass, setNewResetPass] = useState('');

  // --- DADOS ---
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('company_transactions');
    if (saved) return JSON.parse(saved);
    const today = new Date().toISOString().split('T')[0];
    return [
      { id: 1, description: 'Pagamento Cliente A', category: 'Vendas', amount: 5400.00, type: 'income', date: today, status: 'Concluído', createdBy: 'Admin Principal' },
      { id: 2, description: 'Licença de Software', category: 'Infraestrutura', amount: 290.00, type: 'expense', date: today, status: 'Pendente', createdBy: 'Admin Principal' },
      { id: 3, description: 'Consultoria TI', category: 'Serviços', amount: 1500.00, type: 'expense', date: today, status: 'Concluído', createdBy: 'João Vendedor' },
      { id: 4, description: 'Compra de Teclados', category: 'Geral', amount: 450.00, type: 'expense', date: today, status: 'Concluído', createdBy: 'Admin Principal' },
    ];
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Estados Formulário
  const [newDesc, setNewDesc] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newType, setNewType] = useState<'income' | 'expense'>('income');
  const [newCategory, setNewCategory] = useState('Geral');
  const [newDate, setNewDate] = useState(dateInputFormat);

  // Estados IA e Funcionalidades
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [showAiModal, setShowAiModal] = useState(false);
  const [magicMode, setMagicMode] = useState(false);
  const [magicText, setMagicText] = useState('');
  const [isMagicLoading, setIsMagicLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([{ role: 'assistant', text: 'Olá! Como posso ajudar com as finanças hoje?' }]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [showSimModal, setShowSimModal] = useState(false);
  const [simText, setSimText] = useState('');
  const [isSimulating, setIsSimulating] = useState(false);
  const [simResult, setSimResult] = useState<any>(null);
  const [isCategorizing, setIsCategorizing] = useState(false);
  const [emailDraft, setEmailDraft] = useState<any>(null);
  const [isDrafting, setIsDrafting] = useState(false);
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [auditResults, setAuditResults] = useState<any[] | null>(null);
  const [isAuditing, setIsAuditing] = useState(false);
  const [showSavingsModal, setShowSavingsModal] = useState(false);
  const [savingsResults, setSavingsResults] = useState<any[] | null>(null);
  const [isSavingPlan, setIsSavingPlan] = useState(false);
  const [editingId, setEditingId] = useState<number | string | null>(null);
  const [editFormData, setEditFormData] = useState<Partial<Transaction>>({});
  const [showImportModal, setShowImportModal] = useState(false);
  const [importText, setImportText] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  
  // NOVOS ESTADOS PARA ORÇAMENTO E INVESTIMENTO
  const [showBudgetModal, setShowBudgetModal] = useState<boolean>(false);
  const [budgetResults, setBudgetResults] = useState<BudgetPlan[] | null>(null);
  const [isBudgeting, setIsBudgeting] = useState<boolean>(false);

  const [showInvestModal, setShowInvestModal] = useState<boolean>(false);
  const [investResults, setInvestResults] = useState<InvestmentAdvice[] | null>(null);
  const [isInvesting, setIsInvesting] = useState<boolean>(false);

  useEffect(() => { localStorage.setItem('company_transactions', JSON.stringify(transactions)); }, [transactions]);
  useEffect(() => { localStorage.setItem('company_users', JSON.stringify(users)); }, [users]);
  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [chatMessages, isChatOpen]);
  useEffect(() => { if (currentUser.role === 'employee' && activeTab !== 'transactions' && activeTab !== 'settings') { setActiveTab('transactions'); } }, [currentUser]);
  useEffect(() => { setNewDate(dateInputFormat); }, [currentDate]);

  // --- LÓGICA DE FILTRAGEM ---
  const currentMonthFilter = currentDate.getMonth();
  const currentYearFilter = currentDate.getFullYear();

  const monthlyTransactions = transactions.filter(t => {
    const tDate = new Date(t.date + 'T12:00:00');
    const isOwner = currentUser.role === 'admin' || t.createdBy === currentUser.name;
    return isOwner && tDate.getMonth() === currentMonthFilter && tDate.getFullYear() === currentYearFilter;
  });

  const transactionsTabList = transactions.filter(t => {
    const tDate = new Date(t.date + 'T12:00:00');
    const isOwner = currentUser.role === 'admin' || t.createdBy === currentUser.name;
    let isDateMatch = true;
    if (dateFilterType === 'month') {
      isDateMatch = tDate.getMonth() === currentMonthFilter && tDate.getFullYear() === currentYearFilter;
    } else if (dateFilterType === 'range' && customStartDate && customEndDate) {
      const start = new Date(customStartDate + 'T00:00:00');
      const end = new Date(customEndDate + 'T23:59:59');
      isDateMatch = tDate >= start && tDate <= end;
    }
    return isOwner && isDateMatch;
  });

  const totalIncome = monthlyTransactions.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
  const totalExpense = monthlyTransactions.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
  const balance = totalIncome - totalExpense;

  const formatCurrency = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  // --- AÇÕES LOGIN ---
  const initiateLogin = (user: UserProfile) => { setSelectedLoginUser(user); setLoginStep('password'); setLoginPassword(''); setLoginError(''); };
  
  const confirmLogin = (e: React.FormEvent) => { 
    e.preventDefault(); 
    const userRecord = users.find(u => u.id === selectedLoginUser?.id);
    if (userRecord && loginPassword === userRecord.password) { 
      setCurrentUser(userRecord); 
      setIsAuthenticated(true); 
      setLoginStep('select'); 
    } else { 
      setLoginError('Senha incorreta.'); 
    } 
  };
  
  const backToUserSelect = () => { setLoginStep('select'); setSelectedLoginUser(null); setLoginError(''); };
  const handleLogout = () => { setIsAuthenticated(false); setSidebarOpen(true); setLoginStep('select'); };

  // --- AÇÕES DE SENHA ---
  const handleChangeOwnPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (passData.current !== currentUser.password) {
      alert("A senha atual está incorreta.");
      return;
    }
    if (passData.new.length < 3) {
      alert("A nova senha é muito curta.");
      return;
    }
    if (passData.new !== passData.confirm) {
      alert("A confirmação da senha não coincide.");
      return;
    }

    const updatedUser = { ...currentUser, password: passData.new };
    const updatedUsers = users.map(u => u.id === currentUser.id ? updatedUser : u);
    
    setUsers(updatedUsers);
    setCurrentUser(updatedUser);
    setPassData({ current: '', new: '', confirm: '' });
    alert("Senha alterada com sucesso!");
  };

  const handleAdminResetPassword = (userId: number) => {
    if (!newResetPass) return alert("Digite uma nova senha.");
    const updatedUsers = users.map(u => u.id === userId ? { ...u, password: newResetPass } : u);
    setUsers(updatedUsers);
    setResetUserId(null);
    setNewResetPass('');
    alert("Senha redefinida com sucesso!");
  };

  // --- OUTRAS AÇÕES ---
  const resetForm = () => { setNewDesc(''); setNewAmount(''); setNewType('income'); setNewCategory('Geral'); setNewDate(dateInputFormat); setMagicText(''); setMagicMode(false); };
  const handleAdd = (e: React.FormEvent) => { e.preventDefault(); if (!newDesc || !newAmount) return; const newItem: Transaction = { id: Date.now(), description: newDesc, category: newCategory, amount: parseFloat(newAmount), type: newType, date: newDate, status: 'Concluído', createdBy: currentUser.name }; setTransactions([newItem, ...transactions]); setIsModalOpen(false); resetForm(); };
  const handleDelete = (id: number | string) => { if (confirm('Tem a certeza?')) setTransactions(transactions.filter(t => t.id !== id)); };
  const handleRegisterUser = (e: React.FormEvent) => { e.preventDefault(); if (!newUser.name || !newUser.email) return; setUsers([...users, { id: Date.now(), ...newUser, password: '123' }]); setNewUser({ name: '', email: '', role: 'employee' }); alert(`Usuário ${newUser.name} cadastrado! Senha padrão: 123`); };
  const startEditing = (t: Transaction) => { setEditingId(t.id); setEditFormData({ ...t }); };
  const saveEdit = () => { setTransactions(transactions.map(t => t.id === editingId ? { ...t, ...editFormData } as Transaction : t)); setEditingId(null); setEditFormData({}); };
  const cancelEdit = () => { setEditingId(null); setEditFormData({}); };

  const handleImportStatement = async () => { if (!importText.trim()) return; setIsImporting(true); const apiKey = ""; try { const prompt = `Analise extrato: "${importText}". Data ref: ${dateInputFormat}. JSON Array: [{"description","amount","type","category","date"}]`; const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json" } }) }); const items = JSON.parse((await res.json()).candidates[0].content.parts[0].text).map((t: any) => ({ id: Date.now() + Math.random(), ...t, status: 'Concluído', createdBy: currentUser.name })); setTransactions([...items, ...transactions]); setShowImportModal(false); setImportText(''); alert(`${items.length} itens!`); } catch(e) { alert("Erro."); } finally { setIsImporting(false); } };
  const handleAiAnalysis = async () => { setIsAnalyzing(true); setAiAnalysis(null); setShowAiModal(true); const apiKey = ""; try { const prompt = `CFO. Analise mês ${monthDisplay}: Rec ${totalIncome}, Desp ${totalExpense}. JSON pt-BR.`; const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }) }); setAiAnalysis((await res.json()).candidates[0].content.parts[0].text); } catch(e) { setAiAnalysis("Erro."); } finally { setIsAnalyzing(false); } };
  const handleMagicFill = async () => { if (!magicText.trim()) return; setIsMagicLoading(true); const apiKey = ""; try { const prompt = `Extraia dados: "${magicText}". Ref: ${dateInputFormat}. JSON: {"description","amount","type","category","date"}`; const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json" } }) }); const json = JSON.parse((await res.json()).candidates[0].content.parts[0].text); setNewDesc(json.description||''); setNewAmount(json.amount||''); setNewType(json.type||'expense'); setNewCategory(json.category||'Geral'); setNewDate(json.date||dateInputFormat); setMagicMode(false); } catch(e) { alert("Erro."); } finally { setIsMagicLoading(false); } };
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => { const file = e.target.files?.[0]; if(!file) return; setIsMagicLoading(true); setMagicMode(true); const reader = new FileReader(); reader.onloadend = async () => { const base64 = reader.result?.toString().split(',')[1]; const apiKey = ""; try { const prompt = `Analise recibo. JSON: {"description","amount","type","category","date"}`; const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }, { inlineData: { mimeType: file.type, data: base64 } }] }], generationConfig: { responseMimeType: "application/json" } }) }); const json = JSON.parse((await res.json()).candidates[0].content.parts[0].text); setNewDesc(json.description||''); setNewAmount(json.amount||''); setNewType(json.type||'expense'); setNewCategory(json.category||'Geral'); setNewDate(json.date||dateInputFormat); setMagicMode(false); } catch(e) { alert("Erro."); } finally { setIsMagicLoading(false); } }; reader.readAsDataURL(file); };
  const handleSendMessage = async (e: React.FormEvent) => { e.preventDefault(); if(!chatInput.trim()) return; const msg = { role: 'user', text: chatInput }; setChatMessages(p => [...p, msg]); setChatInput(''); setIsChatLoading(true); const apiKey = ""; try { const prompt = `Assistente FC. Dados: ${JSON.stringify(monthlyTransactions.slice(0, 20))}. Usuário: "${msg.text}". Responda curto.`; const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }) }); const data = await res.json(); setChatMessages(p => [...p, { role: 'assistant', text: data.candidates[0].content.parts[0].text }]); } catch (e) { setChatMessages(p => [...p, { role: 'assistant', text: "Erro." }]); } finally { setIsChatLoading(false); } };
  const handleRiskAudit = async () => { setIsAuditing(true); setAuditResults(null); setShowAuditModal(true); const apiKey = ""; try { const prompt = `Auditor. Analise: ${JSON.stringify(monthlyTransactions)}. Anomalias? JSON Array: [{"severity","issue"}]`; const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json" } }) }); const data = await res.json(); setAuditResults(JSON.parse(data.candidates[0].content.parts[0].text)); } catch(e) { setAuditResults([]); } finally { setIsAuditing(false); } };
  const handleCostReduction = async () => { setIsSavingPlan(true); setSavingsResults(null); setShowSavingsModal(true); const apiKey = ""; try { const prompt = `Analise despesas: ${JSON.stringify(monthlyTransactions.filter(t=>t.type==='expense'))}. 3 ações. JSON Array: [{"title","impact","description"}]`; const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json" } }) }); const data = await res.json(); setSavingsResults(JSON.parse(data.candidates[0].content.parts[0].text)); } catch(e) { setSavingsResults([]); } finally { setIsSavingPlan(false); } };
  const handleSimulateScenario = async () => { if(!simText.trim()) return; setIsSimulating(true); setSimResult(null); const apiKey = ""; try { const prompt = `Estrategista. Cenário: "${simText}". Dados: Rec ${totalIncome}, Desp ${totalExpense}. JSON: { "prediction_text", "financial_impact_estimate", "risk_level", "strategic_advice" }`; const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json" } }) }); setSimResult(JSON.parse((await res.json()).candidates[0].content.parts[0].text)); } catch(e) {} finally { setIsSimulating(false); } };
  const handleAutoCategorize = async () => { const targets = transactions.filter(t=>!t.category||t.category==='Geral'||t.category==='Outros'); if(!targets.length) return alert("Tudo organizado!"); if(!confirm(`Categorizar ${targets.length} itens?`)) return; setIsCategorizing(true); const apiKey = ""; try { const prompt = `Categorize: ${JSON.stringify(targets.map(t=>({id:t.id,d:t.description})))}. JSON Array: [{"id":1,"category":"Nome"}]`; const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json" } }) }); const updates = JSON.parse((await res.json()).candidates[0].content.parts[0].text); setTransactions(transactions.map(t=>{ const u = updates.find((up: any)=>up.id===t.id); return u ? {...t, category: u.category} : t; })); alert("Feito!"); } catch(e) { alert("Erro."); } finally { setIsCategorizing(false); } };
  const handleDraftEmail = async (t: Transaction) => { setIsDrafting(true); setEmailDraft(null); const apiKey = ""; try { const prompt = `Email cobrança curto para: ${t.description}, ${t.amount}. JSON: {"subject","body"}`; const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json" } }) }); setEmailDraft(JSON.parse((await res.json()).candidates[0].content.parts[0].text)); } catch(e) { alert("Erro."); } finally { setIsDrafting(false); } };

  // NOVA FUNÇÃO: ORÇAMENTO INTELIGENTE
  const handleSmartBudget = async () => {
    setIsBudgeting(true);
    setBudgetResults(null);
    setShowBudgetModal(true);
    const apiKey = "";
    try {
      const expenses = monthlyTransactions.filter(t => t.type === 'expense');
      const prompt = `
        Atue como Controller Financeiro. Analise estas despesas recentes: ${JSON.stringify(expenses)}.
        Crie um plano de orçamento para o próximo mês. Para cada categoria identificada, sugira um limite de gastos.
        Retorne APENAS um JSON Array com este formato:
        [
          { "category": "Nome da Categoria", "current_spend": "R$ valor gasto", "suggested_limit": "R$ valor sugerido", "reason": "Explicação curta da mudança" }
        ]
      `;
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" }
        })
      });
      const data = await res.json();
      setBudgetResults(JSON.parse(data.candidates[0].content.parts[0].text));
    } catch(e) {
      setBudgetResults([]);
    } finally {
      setIsBudgeting(false);
    }
  };

  // NOVA FUNÇÃO: CONSULTOR DE INVESTIMENTOS
  const handleInvestAdvice = async () => {
    setIsInvesting(true);
    setInvestResults(null);
    setShowInvestModal(true);
    const apiKey = "";
    try {
      const prompt = `
        A empresa tem um saldo de caixa atual de ${formatCurrency(balance)}.
        Atue como Consultor de Investimentos Corporativos.
        Sugira 3 estratégias de alocação para este excedente de caixa (Curto, Médio e Longo prazo ou perfis de risco).
        Retorne APENAS um JSON Array com este formato:
        [
          { "profile": "Nome da Estratégia (ex: Reserva de Emergência, Crescimento)", "allocation": "X% do saldo", "expected_return": "ex: 100% do CDI", "rationale": "Por que escolher esta opção" }
        ]
      `;
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" }
        })
      });
      const data = await res.json();
      setInvestResults(JSON.parse(data.candidates[0].content.parts[0].text));
    } catch(e) {
      setInvestResults([]);
    } finally {
      setIsInvesting(false);
    }
  };

  // --- RENDER: LOGIN ---
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 text-center animate-in fade-in zoom-in duration-300">
          <div className="bg-blue-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShieldAlert size={40} className="text-blue-600" />
          </div>
          {loginStep === 'select' ? (
            <>
              <h1 className="text-2xl font-bold text-slate-800 mb-2">FinanceCorp Login</h1>
              <p className="text-slate-500 mb-8">Selecione o seu perfil.</p>
              <div className="space-y-3">
                {users.map(user => (
                  <button key={user.id} onClick={() => initiateLogin(user)} className={`w-full p-4 rounded-xl border transition-all flex items-center gap-4 hover:shadow-md ${user.role === 'admin' ? 'border-blue-200 hover:bg-blue-50' : 'border-purple-200 hover:bg-purple-50'}`}>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${user.role === 'admin' ? 'bg-blue-600' : 'bg-purple-600'}`}>{user.name.substring(0,2).toUpperCase()}</div>
                    <div className="text-left"><p className="font-bold text-slate-800">{user.name}</p><p className="text-xs text-slate-500 capitalize">{user.role}</p></div>
                    <ArrowRight className="ml-auto text-slate-300" size={20} />
                  </button>
                ))}
              </div>
            </>
          ) : (
            <form onSubmit={confirmLogin} className="text-left animate-in slide-in-from-right duration-300">
               <button type="button" onClick={backToUserSelect} className="mb-4 text-slate-400 hover:text-blue-600 flex items-center gap-1 text-sm"><ChevronLeft size={16}/> Voltar</button>
               <div className="flex items-center gap-4 mb-6 p-3 bg-slate-50 rounded-lg border">
                 <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${selectedLoginUser?.role === 'admin' ? 'bg-blue-600' : 'bg-purple-600'}`}>{selectedLoginUser?.name.substring(0,2).toUpperCase()}</div>
                 <div><p className="font-bold text-slate-800">{selectedLoginUser?.name}</p><p className="text-xs text-slate-500">{selectedLoginUser?.email}</p></div>
               </div>
               <div className="mb-6">
                 <label className="block text-sm font-medium text-slate-600 mb-1">Senha de Acesso</label>
                 <div className="relative">
                   <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18}/>
                   <input type="password" autoFocus className="w-full pl-10 p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="••••••" value={loginPassword} onChange={e=>setLoginPassword(e.target.value)} />
                 </div>
                 {loginError && <p className="text-red-500 text-xs mt-2 flex items-center gap-1"><AlertTriangle size={12}/> {loginError}</p>}
               </div>
               <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all">Entrar no Sistema</button>
            </form>
          )}
        </div>
      </div>
    );
  }

  // --- RENDER: APP ---
  return (
    <div className="flex h-screen bg-slate-100 font-sans text-slate-800">
      
      {/* Sidebar */}
      <aside className={`bg-slate-900 text-white transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-20'} hidden md:flex flex-col flex-shrink-0`}>
        <div className="h-16 flex items-center justify-center border-b border-slate-700">
          {sidebarOpen ? <h1 className="text-xl font-bold tracking-wider text-blue-400">FINANCE<span className="text-white">CORP</span></h1> : <h1 className="text-xl font-bold text-blue-400">FC</h1>}
        </div>
        <nav className="flex-1 py-6 px-3 space-y-2 overflow-y-auto">
          {currentUser.role === 'admin' && (
            <>
              <NavItem icon={<LayoutDashboard size={20} />} label="Dashboard" active={activeTab === 'dashboard'} expanded={sidebarOpen} onClick={() => setActiveTab('dashboard')} />
              <NavItem icon={<PieChart size={20} />} label="Relatórios" active={activeTab === 'reports'} expanded={sidebarOpen} onClick={() => setActiveTab('reports')} />
            </>
          )}
          <NavItem icon={<Receipt size={20} />} label="Transações" active={activeTab === 'transactions'} expanded={sidebarOpen} onClick={() => setActiveTab('transactions')} />
          {currentUser.role === 'admin' && <NavItem icon={<Users size={20} />} label="Equipe" active={activeTab === 'users'} expanded={sidebarOpen} onClick={() => setActiveTab('users')} />}
          <NavItem icon={<Settings size={20} />} label="Configurações" active={activeTab === 'settings'} expanded={sidebarOpen} onClick={() => setActiveTab('settings')} />
        </nav>
        <div className="p-4 border-t border-slate-700">
          <button onClick={handleLogout} className="flex items-center gap-3 text-slate-400 hover:text-white transition-colors w-full group">
            <LogOut size={20} className="group-hover:text-red-400 transition-colors" />{sidebarOpen && <span>Sair</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden relative w-full">
        
        {/* Header */}
        <header className="h-16 bg-white shadow-sm flex items-center justify-between px-6 z-10 flex-shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 md:block hidden"><Menu size={20} /></button>
            <h2 className="text-lg font-bold text-slate-700 capitalize hidden sm:block">
              {activeTab === 'dashboard' ? 'Visão Geral' : activeTab === 'transactions' ? 'Transações' : activeTab === 'users' ? 'Equipe' : 'Configurações'}
            </h2>
          </div>

          <div className="flex items-center gap-4">
             <div className="flex items-center text-slate-600 text-sm bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100 relative group cursor-pointer hover:border-blue-300 transition-colors">
              <Calendar className="w-4 h-4 mr-2 text-blue-600" />
              <span className="capitalize font-medium min-w-[140px] text-center pointer-events-none">{fullDateDisplay}</span>
              <input type="date" className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-20" onChange={handleDateChange} value={dateInputFormat} />
            </div>

            <div className="relative">
              <button onClick={() => setShowUserMenu(!showUserMenu)} className="flex items-center gap-2 hover:bg-slate-50 p-1 pr-2 rounded-full transition-colors">
                <div className={`h-9 w-9 rounded-full flex items-center justify-center text-white font-bold text-sm ${currentUser.role === 'admin' ? 'bg-blue-600' : 'bg-purple-600'}`}>{currentUser.name.substring(0,2).toUpperCase()}</div>
                <div className="text-left hidden md:block"><p className="text-sm font-semibold text-slate-700 leading-tight">{currentUser.name}</p><p className="text-xs text-slate-500 capitalize">{currentUser.role === 'admin' ? 'Admin' : 'Func.'}</p></div>
                <ChevronDown size={16} className="text-slate-400"/>
              </button>
              {showUserMenu && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-50">
                  <div className="px-4 py-2 border-b border-slate-50"><p className="text-xs font-bold text-slate-400 uppercase">Menu</p></div>
                  <div className="border-t border-slate-100 mt-1">
                    <button onClick={handleLogout} className="w-full text-left px-4 py-3 hover:bg-red-50 text-red-600 flex items-center gap-3 text-sm"><LogOut size={16}/> Sair da Conta</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Body */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-50 p-4 md:p-6 pb-24">
          
          {/* DASHBOARD */}
          {activeTab === 'dashboard' && currentUser.role === 'admin' && (
            <div className="animate-in fade-in duration-500 space-y-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-bold text-slate-800">Resumo de <span className="text-blue-600 capitalize underline decoration-dotted cursor-pointer relative group">
                    {monthDisplay}
                    <input type="month" className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" value={monthInputFormat} onChange={handleDateChange}/>
                  </span></h2>
                  <div className="relative group p-2 hover:bg-slate-100 rounded-full cursor-pointer text-slate-400 hover:text-blue-600 transition-colors" title="Alterar Mês">
                     <Edit2 size={16}/>
                     <input type="month" className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" value={monthInputFormat} onChange={handleDateChange}/>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setShowImportModal(true)} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 shadow-sm"><FileSpreadsheet size={16} /> Importar Extrato</button>
                  <button onClick={handleAiAnalysis} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 shadow-sm"><Sparkles size={16} /> Relatório IA</button>
                  <button onClick={() => { resetForm(); setIsModalOpen(true); }} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 shadow-sm"><Plus size={16} /> Nova</button>
                </div>
              </div>

              {/* Botões IA */}
              <div className="flex bg-white rounded-lg p-2 border border-slate-200 shadow-sm gap-2 w-fit flex-wrap">
                <button onClick={handleRiskAudit} className="flex items-center gap-2 px-3 py-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors text-sm font-medium"><ClipboardCheck size={18} /> Auditoria</button>
                <div className="w-px bg-slate-200 hidden sm:block"></div>
                <button onClick={handleCostReduction} className="flex items-center gap-2 px-3 py-2 text-slate-600 hover:text-green-600 hover:bg-green-50 rounded-md transition-colors text-sm font-medium"><PiggyBank size={18} /> Economia</button>
                <div className="w-px bg-slate-200 hidden sm:block"></div>
                <button onClick={handleSmartBudget} className="flex items-center gap-2 px-3 py-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors text-sm font-medium"><Target size={18} /> Orçamento</button>
                <div className="w-px bg-slate-200 hidden sm:block"></div>
                <button onClick={handleInvestAdvice} className="flex items-center gap-2 px-3 py-2 text-slate-600 hover:text-amber-600 hover:bg-amber-50 rounded-md transition-colors text-sm font-medium"><TrendingUp size={18} /> Investir</button>
                <div className="w-px bg-slate-200 hidden sm:block"></div>
                <button onClick={() => setShowSimModal(true)} className="flex items-center gap-2 px-3 py-2 text-slate-600 hover:text-purple-600 hover:bg-purple-50 rounded-md transition-colors text-sm font-medium"><Compass size={18} /> Simulador</button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <KpiCard title="Receitas (Mês)" value={formatCurrency(totalIncome)} isPositive={true} />
                <KpiCard title="Despesas (Mês)" value={formatCurrency(totalExpense)} isPositive={false} />
                <KpiCard title="Saldo (Mês)" value={formatCurrency(balance)} highlight={true} />
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50"><h3 className="font-semibold text-slate-700">Movimentações de {monthDisplay}</h3><button onClick={() => setActiveTab('transactions')} className="text-blue-600 text-sm hover:underline font-medium">Ver todas</button></div>
                <TransactionsTable transactions={monthlyTransactions.slice(0, 5)} formatCurrency={formatCurrency} showUserColumn={true} handleDelete={handleDelete} handleDraftEmail={handleDraftEmail} editingId={editingId} editFormData={editFormData} startEditing={startEditing} saveEdit={saveEdit} cancelEdit={cancelEdit} setEditFormData={setEditFormData} />
              </div>
            </div>
          )}

          {/* TRANSAÇÕES */}
          {activeTab === 'transactions' && (
            <div className="animate-in slide-in-from-right duration-300 space-y-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-800">{dateFilterType === 'month' ? `Transações de ${monthDisplay}` : 'Transações por Período'}</h2>
                  <p className="text-slate-500 text-sm">Mostrando registos conforme o filtro selecionado.</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setShowImportModal(true)} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 shadow-sm"><FileSpreadsheet size={16} /> Importar</button>
                  <button onClick={() => { resetForm(); setIsModalOpen(true); }} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 shadow-sm"><Plus size={16} /> Nova</button>
                </div>
              </div>
              
              {/* ÁREA DE FILTRO AVANÇADO */}
              <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2"><Filter size={18} className="text-blue-600"/><span className="text-sm font-bold text-slate-700">FILTRAR POR:</span></div>
                <div className="flex bg-slate-100 rounded-lg p-1">
                  <button onClick={() => setDateFilterType('month')} className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md transition-all ${dateFilterType==='month' ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}><Calendar size={14}/> Mês do Cabeçalho</button>
                  <button onClick={() => setDateFilterType('range')} className={`flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md transition-all ${dateFilterType==='range' ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}><CalendarRange size={14}/> Período Específico</button>
                </div>
                {dateFilterType === 'range' && (
                  <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-2 border-l border-slate-200 pl-4">
                    <div className="flex items-center gap-2"><span className="text-xs text-slate-500 font-bold">DE</span><input type="date" value={customStartDate} onChange={e=>setCustomStartDate(e.target.value)} className="text-sm bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 outline-none focus:ring-2 focus:ring-blue-500 text-slate-600" /></div>
                    <span className="text-slate-300">—</span>
                    <div className="flex items-center gap-2"><span className="text-xs text-slate-500 font-bold">ATÉ</span><input type="date" value={customEndDate} onChange={e=>setCustomEndDate(e.target.value)} className="text-sm bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 outline-none focus:ring-2 focus:ring-blue-500 text-slate-600" /></div>
                  </div>
                )}
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <TransactionsTable transactions={transactionsTabList} handleDelete={handleDelete} formatCurrency={formatCurrency} showUserColumn={currentUser.role === 'admin'} isAdmin={currentUser.role === 'admin'} handleDraftEmail={handleDraftEmail} isDrafting={isDrafting} emailDraft={emailDraft} editingId={editingId} editFormData={editFormData} startEditing={startEditing} saveEdit={saveEdit} cancelEdit={cancelEdit} setEditFormData={setEditFormData} />
              </div>
            </div>
          )}

          {/* EQUIPE */}
          {activeTab === 'users' && currentUser.role === 'admin' && (
            <div className="animate-in zoom-in duration-300 grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200"><h3 className="font-semibold text-slate-700">Equipe Atual</h3></div>
                <table className="w-full text-left text-sm text-slate-600">
                  <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500"><tr><th className="px-6 py-4">Nome</th><th className="px-6 py-4">Role</th><th className="px-6 py-4">Ações</th></tr></thead>
                  <tbody className="divide-y divide-slate-100">{users.map(u => (
                    <tr key={u.id}>
                      <td className="px-6 py-4 font-medium">{u.name}</td>
                      <td className="px-6 py-4"><span className="bg-slate-100 px-2 py-1 rounded text-xs uppercase">{u.role}</span></td>
                      <td className="px-6 py-4">
                        {resetUserId === u.id ? (
                          <div className="flex gap-2">
                            <input type="text" placeholder="Nova senha" className="p-1 border rounded text-xs w-24" value={newResetPass} onChange={e=>setNewResetPass(e.target.value)}/>
                            <button onClick={()=>handleAdminResetPassword(u.id)} className="text-xs bg-blue-600 text-white px-2 rounded">OK</button>
                            <button onClick={()=>{setResetUserId(null);setNewResetPass('')}} className="text-xs text-red-500">X</button>
                          </div>
                        ) : (
                          <button onClick={()=>setResetUserId(u.id)} className="text-blue-600 text-xs hover:underline">Redefinir Senha</button>
                        )}
                      </td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
              <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-slate-200 p-6 h-fit"><h3 className="font-bold text-slate-800 mb-4">Adicionar Membro</h3><form onSubmit={handleRegisterUser} className="space-y-4"><input type="text" placeholder="Nome" className="w-full p-2 border rounded" value={newUser.name} onChange={e=>setNewUser({...newUser,name:e.target.value})} required/><input type="email" placeholder="Email" className="w-full p-2 border rounded" value={newUser.email} onChange={e=>setNewUser({...newUser,email:e.target.value})} required/><select className="w-full p-2 border rounded bg-white" value={newUser.role} onChange={e=>setNewUser({...newUser,role:e.target.value as 'admin' | 'employee'})}><option value="employee">Funcionário</option><option value="admin">Admin</option></select><button type="submit" className="w-full py-2 bg-blue-600 text-white rounded font-bold">Salvar</button></form></div>
            </div>
          )}

          {/* CONFIGURAÇÕES */}
          {activeTab === 'settings' && (
            <div className="max-w-2xl mx-auto bg-white rounded-xl border border-slate-200 shadow-sm animate-in fade-in duration-300">
              <div className="p-6 border-b border-slate-100"><h3 className="text-lg font-bold text-slate-800">Alterar Minha Senha</h3></div>
              <div className="p-6 space-y-4">
                <div><label className="block text-sm font-medium text-slate-600 mb-1">Senha Atual</label><input type="password" className="w-full p-2 border rounded" value={passData.current} onChange={e=>setPassData({...passData, current: e.target.value})} /></div>
                <div><label className="block text-sm font-medium text-slate-600 mb-1">Nova Senha</label><input type="password" className="w-full p-2 border rounded" value={passData.new} onChange={e=>setPassData({...passData, new: e.target.value})} /></div>
                <div><label className="block text-sm font-medium text-slate-600 mb-1">Confirmar Nova Senha</label><input type="password" className="w-full p-2 border rounded" value={passData.confirm} onChange={e=>setPassData({...passData, confirm: e.target.value})} /></div>
                <button onClick={handleChangeOwnPassword} className="w-full py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-700 transition-colors">Salvar Alterações</button>
              </div>
            </div>
          )}

        </main>
      </div>

      {/* MODALS & WIDGETS */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b flex justify-between items-center bg-slate-50"><h3 className="font-semibold">Nova Transação</h3><button onClick={()=>setIsModalOpen(false)}><X size={20} className="text-slate-400"/></button></div>
            <div className="p-6">{!magicMode ? (<><div className="grid grid-cols-2 gap-3 mb-6"><button onClick={()=>setMagicMode(true)} className="py-3 bg-purple-50 border border-purple-200 rounded-lg text-purple-700 text-sm flex flex-col items-center"><Wand2 className="mb-1"/> Texto Mágico</button><button onClick={()=>fileInputRef.current?.click()} className="py-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-700 text-sm flex flex-col items-center"><Camera className="mb-1"/> Ler Recibo</button><input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" className="hidden" /></div><form onSubmit={handleAdd} className="space-y-4"><div><label className="text-xs font-bold text-slate-500">Descrição</label><input autoFocus type="text" className="w-full p-2 border rounded" value={newDesc} onChange={e=>setNewDesc(e.target.value)} /></div><div className="grid grid-cols-2 gap-4"><div><label className="text-xs font-bold text-slate-500">Valor</label><input type="number" step="0.01" className="w-full p-2 border rounded" value={newAmount} onChange={e=>setNewAmount(e.target.value)} /></div><div><label className="text-xs font-bold text-slate-500">Data</label><input type="date" className="w-full p-2 border rounded" value={newDate} onChange={e=>setNewDate(e.target.value)} /></div></div><div className="grid grid-cols-2 gap-4"><div><label className="text-xs font-bold text-slate-500">Categoria</label><input type="text" className="w-full p-2 border rounded" value={newCategory} onChange={e=>setNewCategory(e.target.value)} /></div><div><label className="text-xs font-bold text-slate-500">Tipo</label><select className="w-full p-2 border rounded bg-white" value={newType} onChange={e=>setNewType(e.target.value as 'income' | 'expense')}><option value="income">Entrada</option><option value="expense">Saída</option></select></div></div><button type="submit" className="w-full py-3 bg-blue-600 text-white rounded font-bold">Salvar</button></form></>) : (<div className="space-y-4">{isMagicLoading ? <div className="text-center py-8"><Loader2 className="animate-spin mx-auto text-purple-600"/> Processando...</div> : <textarea className="w-full p-3 border rounded h-32" placeholder="Ex: Almoço ontem 50 reais" value={magicText} onChange={e=>setMagicText(e.target.value)}/>} <div className="flex gap-2"><button onClick={()=>setMagicMode(false)} className="flex-1 py-2 text-slate-500">Voltar</button><button onClick={handleMagicFill} disabled={isMagicLoading} className="flex-1 py-2 bg-purple-600 text-white rounded">Processar</button></div></div>)}</div>
          </div>
        </div>
      )}
      {/* Widget Chat */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end">{isChatOpen && (<div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-80 md:w-96 mb-4 overflow-hidden flex flex-col animate-in slide-in-from-bottom-10 fade-in duration-300"><div className="bg-blue-600 p-4 text-white flex justify-between items-center shadow-md"><div className="flex items-center gap-2"><Bot size={20}/><h3>Assistente FC</h3></div><button onClick={()=>setIsChatOpen(false)}><Minimize2 size={18}/></button></div><div className="flex-1 p-4 h-80 overflow-y-auto bg-slate-50 space-y-4">{chatMessages.map((msg,i)=><div key={i} className={`flex ${msg.role==='user'?'justify-end':'justify-start'}`}><div className={`max-w-[85%] p-3 rounded-2xl text-sm ${msg.role==='user'?'bg-blue-600 text-white':'bg-white border'}`}>{msg.text}</div></div>)}{isChatLoading && <div className="flex"><div className="bg-white p-2 rounded"><Loader2 className="animate-spin"/></div></div>}<div ref={chatEndRef}/></div><form onSubmit={handleSendMessage} className="p-3 border-t flex gap-2"><input className="flex-1 p-2 border rounded" value={chatInput} onChange={e=>setChatInput(e.target.value)}/><button type="submit"><Send size={18}/></button></form></div>)}<button onClick={()=>setIsChatOpen(!isChatOpen)} className="p-4 rounded-full shadow-lg bg-blue-600 text-white flex items-center justify-center">{isChatOpen?<X size={24}/>:<MessageSquare size={24}/>}</button></div>

      {/* Modals de Suporte (IA, Import, etc) */}
      {showImportModal && <Modal title="Importar Extrato" icon={<UploadCloud/>} onClose={()=>setShowImportModal(false)}><textarea className="w-full h-40 p-3 border rounded text-xs font-mono" placeholder="Cole aqui..." value={importText} onChange={e=>setImportText(e.target.value)}/><div className="flex gap-2 mt-4"><button onClick={()=>setShowImportModal(false)} className="flex-1 py-2 border rounded">Cancelar</button><button onClick={handleImportStatement} disabled={isImporting} className="flex-1 py-2 bg-emerald-600 text-white rounded">{isImporting?<Loader2 className="animate-spin mx-auto"/>:'Importar'}</button></div></Modal>}
      {showSimModal && <Modal title="Simulador" icon={<Compass/>} onClose={()=>setShowSimModal(false)}>{!simResult ? <><textarea className="w-full p-3 border rounded h-32" value={simText} onChange={e=>setSimText(e.target.value)}/><button onClick={handleSimulateScenario} disabled={isSimulating} className="w-full mt-2 py-2 bg-purple-600 text-white rounded">{isSimulating?'...':'Simular'}</button></> : <div><h4 className="font-bold">Previsão</h4><p>{simResult.prediction_text}</p><div className="grid grid-cols-2 gap-2 mt-2"><div className="p-2 bg-slate-50 border rounded">Impacto: {simResult.financial_impact_estimate}</div><div className="p-2 bg-slate-50 border rounded">Risco: {simResult.risk_level}</div></div><p className="mt-2 text-sm text-blue-600">{simResult.strategic_advice}</p><button onClick={()=>setSimResult(null)} className="mt-2 text-xs underline w-full">Novo</button></div>}</Modal>}
      {showAiModal && <Modal title="Consultor" icon={<Bot/>} onClose={()=>setShowAiModal(false)}>{isAnalyzing ? <Loader2 className="animate-spin mx-auto"/> : <div className="prose prose-sm" dangerouslySetInnerHTML={{__html: aiAnalysis?.replace(/\*\*(.*?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br/>')}} />}</Modal>}
      {showAuditModal && <Modal title="Auditoria de Riscos" icon={<ClipboardCheck/>} onClose={()=>setShowAuditModal(false)} headerColor="bg-red-600">{isAuditing ? <Loader2 className="animate-spin mx-auto text-red-500"/> : (auditResults?.length ? auditResults.map((r,i)=><div key={i} className="mb-2 p-2 bg-red-50 border border-red-100 rounded text-sm"><span className="font-bold block">{r.severity}</span>{r.issue}</div>) : <div className="text-center text-emerald-600"><CheckCircle2 className="mx-auto mb-2"/>Tudo certo!</div>)}</Modal>}
      {showSavingsModal && <Modal title="Plano de Economia" icon={<PiggyBank/>} onClose={()=>setShowSavingsModal(false)} headerColor="bg-emerald-600">{isSavingPlan ? <Loader2 className="animate-spin mx-auto text-emerald-500"/> : savingsResults?.map((r,i)=><div key={i} className="mb-2 p-2 bg-emerald-50 border border-emerald-100 rounded"><div className="flex justify-between font-bold text-sm"><span>{r.title}</span><span>{r.impact}</span></div><p className="text-xs">{r.description}</p></div>)}</Modal>}
      
      {/* MODAL ORÇAMENTO (NOVO) */}
      {showBudgetModal && (
        <Modal title="Orçamento Inteligente" icon={<Target/>} onClose={()=>setShowBudgetModal(false)} headerColor="bg-blue-600">
          {isBudgeting ? (
            <div className="text-center py-8"><Loader2 className="animate-spin mx-auto text-blue-600" size={32}/><p className="text-sm text-slate-500 mt-2">Calculando metas...</p></div>
          ) : (
            <div className="space-y-3">
              {budgetResults?.map((item, idx) => (
                <div key={idx} className="bg-blue-50 border border-blue-100 p-3 rounded-lg text-sm">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-blue-900">{item.category}</span>
                    <div className="text-right">
                      <span className="text-xs text-slate-500 line-through mr-2">{item.current_spend}</span>
                      <span className="font-bold text-emerald-600">{item.suggested_limit}</span>
                    </div>
                  </div>
                  <p className="text-xs text-blue-700 italic">"{item.reason}"</p>
                </div>
              ))}
              {!budgetResults?.length && <p className="text-center text-slate-500">Sem dados suficientes para orçar.</p>}
            </div>
          )}
        </Modal>
      )}

      {/* MODAL INVESTIMENTO (NOVO) */}
      {showInvestModal && (
        <Modal title="Consultor de Investimentos" icon={<TrendingUp/>} onClose={()=>setShowInvestModal(false)} headerColor="bg-amber-600">
          {isInvesting ? (
            <div className="text-center py-8"><Loader2 className="animate-spin mx-auto text-amber-600" size={32}/><p className="text-sm text-slate-500 mt-2">Analisando mercado...</p></div>
          ) : (
            <div className="space-y-4">
              <div className="p-3 bg-amber-50 border border-amber-100 rounded-lg text-center">
                <p className="text-xs text-amber-800 font-bold uppercase">Caixa Disponível</p>
                <p className="text-2xl font-bold text-amber-600">{formatCurrency(balance)}</p>
              </div>
              {investResults?.map((item, idx) => (
                <div key={idx} className="border rounded-lg p-3 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-bold text-slate-800">{item.profile}</h4>
                      <span className="text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-600">{item.allocation}</span>
                    </div>
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded">{item.expected_return}</span>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.rationale}</p>
                </div>
              ))}
            </div>
          )}
        </Modal>
      )}

      {emailDraft && <Modal title="Email" icon={<Mail/>} onClose={()=>setEmailDraft(null)} headerColor="bg-slate-800"><div className="space-y-2"><div className="p-2 bg-slate-50 border rounded"><p className="text-xs font-bold text-slate-400">ASSUNTO</p>{emailDraft.subject}</div><div className="p-2 bg-slate-50 border rounded h-32 overflow-y-auto"><p className="text-xs font-bold text-slate-400">CORPO</p>{emailDraft.body}</div><button onClick={()=>{navigator.clipboard.writeText(`${emailDraft.subject}\n\n${emailDraft.body}`);alert("Copiado!");setEmailDraft(null)}} className="w-full py-2 bg-blue-600 text-white rounded">Copiar</button></div></Modal>}

    </div>
  );
}

// --- COMPONENTES AUXILIARES ---
function NavItem({ icon, label, active, expanded, onClick }: any) { return <button onClick={onClick} className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${active ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}><div>{icon}</div>{expanded && <span className="font-medium text-sm">{label}</span>}</button>; }
function KpiCard({ title, value, change, isPositive, highlight }: any) { return <div className={`p-6 rounded-xl shadow-sm border ${highlight ? 'bg-blue-600 text-white border-blue-500' : 'bg-white border-slate-200'}`}><div className="flex justify-between items-start mb-4"><div><p className={`text-sm font-medium ${highlight ? 'text-blue-100' : 'text-slate-500'}`}>{title}</p><h3 className="text-2xl font-bold mt-1">{value}</h3></div>{!highlight && <span className={`text-xs font-semibold px-2 py-1 rounded-full ${isPositive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>{change}</span>}</div></div>; }
function Modal({ title, icon, onClose, children, headerColor = "bg-indigo-600" }: any) { return <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[80] flex items-center justify-center p-4"><div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200"><div className={`${headerColor} px-6 py-4 flex justify-between items-center text-white`}><h3 className="font-semibold flex items-center gap-2">{icon} {title}</h3><button onClick={onClose} className="hover:text-white/70"><X size={20}/></button></div><div className="p-6">{children}</div></div></div>; }
function TransactionsTable({ transactions, handleDelete, handleDraftEmail, isDrafting, emailDraft, formatCurrency, showUserColumn, isAdmin, editingId, editFormData, startEditing, saveEdit, cancelEdit, setEditFormData }: any) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm text-slate-600">
        <thead className="bg-slate-50 text-xs uppercase font-semibold text-slate-500"><tr><th className="px-6 py-4">Descrição</th><th className="px-6 py-4">Categoria</th><th className="px-6 py-4">Data</th>{showUserColumn && <th className="px-6 py-4">Resp.</th>}<th className="px-6 py-4">Status</th><th className="px-6 py-4 text-right">Valor</th><th className="px-6 py-4 text-center">Ações</th></tr></thead>
        <tbody className="divide-y divide-slate-100">
          {transactions.map((t: any) => (
            <tr key={t.id} className="hover:bg-slate-50 transition-colors">
              <td className="px-6 py-4 font-medium text-slate-800">{editingId===t.id?<input className="w-full p-1 border rounded" value={editFormData.description} onChange={(e:any)=>setEditFormData({...editFormData,description:e.target.value})}/>:t.description}</td>
              <td className="px-6 py-4">{editingId===t.id?<input className="w-24 p-1 border rounded text-xs" value={editFormData.category} onChange={(e:any)=>setEditFormData({...editFormData,category:e.target.value})}/>:<span className="bg-slate-100 px-2 py-1 rounded-md text-xs">{t.category||'Geral'}</span>}</td>
              <td className="px-6 py-4 text-xs">{new Date(t.date+'T12:00:00').toLocaleDateString('pt-BR')}</td>
              {showUserColumn && <td className="px-6 py-4 text-xs text-slate-500">{t.createdBy}</td>}
              <td className="px-6 py-4"><span className={`px-2 py-1 rounded-full text-xs font-semibold ${t.status==='Concluído'?'bg-emerald-100 text-emerald-700':t.status==='Pendente'?'bg-amber-100 text-amber-700':'bg-blue-100 text-blue-700'}`}>{t.status}</span></td>
              <td className={`px-6 py-4 text-right font-semibold ${t.type==='income'?'text-emerald-600':'text-red-600'}`}>{editingId===t.id?<input className="w-20 p-1 border rounded text-right" type="number" value={editFormData.amount} onChange={(e:any)=>setEditFormData({...editFormData,amount:parseFloat(e.target.value)})}/>:<span>{t.type==='income'?'+':'-'} {formatCurrency(t.amount)}</span>}</td>
              <td className="px-6 py-4 text-center flex items-center justify-center gap-2">{editingId===t.id?(<><button onClick={saveEdit} className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"><Save size={16}/></button><button onClick={cancelEdit} className="p-1 text-red-500 hover:bg-red-50 rounded"><X size={16}/></button></>):(<><button onClick={()=>startEditing(t)} className="p-1 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded"><Edit2 size={16}/></button>{t.status==='Pendente'&&t.type==='income'&&<button onClick={()=>handleDraftEmail(t)} className="p-1 hover:bg-blue-50 text-slate-400 hover:text-blue-500 rounded">{isDrafting&&emailDraft?.id===t.id?<Loader2 size={16} className="animate-spin"/>:<Mail size={16}/>}</button>}{isAdmin&&<button onClick={()=>handleDelete(t.id)} className="p-1 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded"><Trash2 size={16}/></button>}</>)}</td>
            </tr>
          ))}
          {transactions.length===0 && <tr><td colSpan={showUserColumn?7:6} className="px-6 py-10 text-center text-slate-400">Nenhum registo encontrado neste período.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}