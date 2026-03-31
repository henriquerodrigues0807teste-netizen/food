import { useAuth } from "../context/AuthContext";
import { useStore, Order } from "../context/StoreContext";
import { 
  LayoutDashboard, Package, Truck, Settings, LogOut, Bell, Search, 
  Plus, Edit2, Trash2, Image as ImageIcon, Save, X, Check, ExternalLink, Menu as MenuIcon, MapPin
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useState, useMemo, useEffect } from "react";
import { Link, useParams, Navigate } from "react-router-dom";

type Tab = "dashboard" | "pedidos" | "produtos" | "promocoes" | "configuracoes" | "logistica";

export default function Dashboard() {
  const { slug } = useParams<{ slug: string }>();
  const { user, logout } = useAuth();
  const { 
    getStoreBySlug, 
    updateStoreSettings, 
    updateOrderStatus, 
    deleteProductFromStore,
    toggleStoreStatus,
    addProductToStore,
    updateProductInStore,
    addPromotionToStore,
    updatePromotionInStore,
    deletePromotionFromStore
  } = useStore();

  const store = useMemo(() => getStoreBySlug(slug || ""), [slug, getStoreBySlug]);
  
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [tempSettings, setTempSettings] = useState(store?.settings);
  const [isSaving, setIsSaving] = useState(false);

  // Modals state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isPromoModalOpen, setIsPromoModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [editingPromo, setEditingPromo] = useState<any>(null);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (store) {
      setTempSettings(store.settings);
    }
  }, [store]);

  // Close mobile menu on tab change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [activeTab]);

  if (!user) return null;
  if (!store) return <Navigate to="/" replace />;

  const { settings, products, orders, promocoes } = store;

  const handleToggleStatus = () => {
    if (slug) toggleStoreStatus(slug);
  };

  const handleSaveSettings = () => {
    if (!slug || !tempSettings) return;
    setIsSaving(true);
    setTimeout(() => {
      updateStoreSettings(slug, tempSettings);
      setIsSaving(false);
    }, 1000);
  };

  const stats = [
    { label: "Pedidos Hoje", value: orders.filter(o => {
      const orderDate = new Date(o.data);
      const today = new Date();
      return orderDate.toDateString() === today.toDateString();
    }).length.toString(), color: "text-orange-500" },
    { label: "Faturamento Total", value: `R$ ${orders.filter(o => o.status === "concluido").reduce((acc, o) => acc + o.total, 0).toFixed(2)}`, color: "text-green-500" },
    { label: "Pedidos Pendentes", value: orders.filter(o => ["novo", "aceito", "preparo"].includes(o.status)).length.toString(), color: "text-blue-500" },
  ];

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "pedidos", label: "Pedidos", icon: Package },
    { id: "produtos", label: "Produtos", icon: Package },
    { id: "promocoes", label: "Promoções", icon: Truck },
    { id: "logistica", label: "Logística", icon: MapPin },
    { id: "configuracoes", label: "Loja", icon: Settings },
  ] as const;

  const getStatusColor = (status: Order["status"]) => {
    switch (status) {
      case "novo": return "bg-zinc-800 text-zinc-400";
      case "aceito": return "bg-blue-500/10 text-blue-500";
      case "preparo": return "bg-orange-500/10 text-orange-500";
      case "pronto": return "bg-yellow-500/10 text-yellow-500";
      case "entrega": return "bg-purple-500/10 text-purple-500";
      case "concluido": return "bg-green-500/10 text-green-500";
      case "cancelado": return "bg-red-500/10 text-red-500";
      default: return "bg-zinc-800 text-zinc-400";
    }
  };

  const getStatusLabel = (status: Order["status"]) => {
    switch (status) {
      case "novo": return "Novo";
      case "aceito": return "Aceito";
      case "preparo": return "Preparando";
      case "pronto": return "Pronto / Aguardando";
      case "entrega": return "Em Rota";
      case "concluido": return "Entregue";
      case "cancelado": return "Cancelado";
      default: return status;
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 border-b border-zinc-800 bg-[#0A0A0A] sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
            <LayoutDashboard className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tighter uppercase">{settings.nome}</span>
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 bg-zinc-900 border border-zinc-800 rounded-xl"
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 border-r border-zinc-800 p-6 flex flex-col bg-[#0A0A0A] transition-transform duration-300 md:translate-x-0 md:static md:h-screen
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex items-center gap-2 mb-12">
          <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
            <LayoutDashboard className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tighter uppercase">{settings.nome}</span>
        </div>

        <nav className="flex-1 space-y-2">
          {menuItems.map((item) => (
            <button 
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === item.id 
                  ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' 
                  : 'text-zinc-500 hover:text-white hover:bg-zinc-900'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
          
          <div className="pt-4 mt-4 border-t border-zinc-800">
            <Link 
              to={`/${slug}`}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-500 hover:text-white hover:bg-zinc-900 transition-all"
            >
              <ExternalLink className="w-5 h-5" />
              <span className="font-medium">Ver Loja</span>
            </Link>
          </div>
        </nav>

        <button 
          onClick={logout}
          className="flex items-center gap-3 px-4 py-3 text-zinc-500 hover:text-red-500 transition-all mt-auto"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Sair</span>
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between mb-8 md:mb-12 gap-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">
              {activeTab === "dashboard" && `Painel do ${user.name}`}
              {activeTab === "pedidos" && "Gestão de Pedidos"}
              {activeTab === "produtos" && "Gestão de Produtos"}
              {activeTab === "promocoes" && "Promoções e Ofertas"}
              {activeTab === "configuracoes" && "Configurações da Loja"}
            </h1>
            <p className="text-zinc-500">
              {activeTab === "dashboard" && "Bem-vindo de volta ao seu centro de comando."}
              {activeTab === "pedidos" && "Acompanhe e gerencie as ordens em tempo real."}
              {activeTab === "produtos" && "Adicione, edite ou remova itens do seu cardápio."}
              {activeTab === "promocoes" && "Crie descontos e atraia mais clientes."}
              {activeTab === "configuracoes" && "Personalize a identidade visual da sua loja."}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-zinc-900 border border-zinc-800 p-1 rounded-xl">
              <button 
                onClick={handleToggleStatus}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  settings.aberto 
                    ? 'bg-green-500 text-white shadow-lg shadow-green-500/20' 
                    : 'text-zinc-500 hover:text-white'
                }`}
              >
                ABERTO
              </button>
              <button 
                onClick={handleToggleStatus}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  !settings.aberto 
                    ? 'bg-red-500 text-white shadow-lg shadow-red-500/20' 
                    : 'text-zinc-500 hover:text-white'
                }`}
              >
                FECHADO
              </button>
            </div>
            <button className="p-2 bg-zinc-900 border border-zinc-800 rounded-xl hover:bg-zinc-800 transition-colors relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-orange-500 rounded-full border border-[#0A0A0A]" />
            </button>
            <div className="w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 overflow-hidden">
              <img src={settings.logo} alt="User" className="w-full h-full object-cover" />
            </div>
          </div>
        </header>

        <AnimatePresence mode="wait">
          {activeTab === "dashboard" && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-12"
            >
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {stats.map((stat) => (
                  <div key={stat.label} className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-3xl">
                    <p className="text-zinc-500 text-sm mb-1">{stat.label}</p>
                    <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
                  </div>
                ))}
              </div>

              {/* Plan Banner */}
              <div className="bg-gradient-to-r from-orange-600 to-orange-400 rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl shadow-orange-500/20">
                <div className="space-y-2 text-center md:text-left">
                  <h3 className="text-2xl font-bold text-white">Plano Foodi Pro</h3>
                  <p className="text-orange-100">Você está usando o plano gratuito. Faça o upgrade para desbloquear pedidos ilimitados e taxas reduzidas.</p>
                </div>
                <button className="bg-white text-orange-600 px-8 py-4 rounded-2xl font-bold hover:bg-orange-50 transition-all shadow-lg active:scale-95">
                  Fazer Upgrade
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Recent Orders */}
                <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold">Pedidos Recentes</h3>
                    <button onClick={() => setActiveTab("pedidos")} className="text-orange-500 text-sm font-bold hover:underline">Ver todos</button>
                  </div>
                  <div className="space-y-6">
                    {orders.length === 0 ? (
                      <p className="text-zinc-500 text-center py-8">Nenhum pedido recebido ainda.</p>
                    ) : (
                      orders.slice(0, 5).map((order) => (
                        <div key={order.id} className="flex items-center justify-between py-4 border-b border-zinc-800 last:border-0">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-zinc-800 rounded-2xl flex items-center justify-center">
                              <Package className="w-6 h-6 text-zinc-400" />
                            </div>
                            <div>
                              <p className="font-bold">Pedido #{order.id}</p>
                              <p className="text-sm text-zinc-500">{order.cliente.nome} • R$ {order.total.toFixed(2)}</p>
                            </div>
                          </div>
                          <span className={`px-3 py-1 text-xs font-bold rounded-full uppercase tracking-wider ${getStatusColor(order.status)}`}>
                            {getStatusLabel(order.status)}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Top Products */}
                <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8">
                  <h3 className="text-xl font-bold mb-6">Produtos mais vendidos</h3>
                  <div className="space-y-6">
                    {products.slice(0, 5).map((product) => {
                      const salesCount = orders.reduce((acc, o) => 
                        acc + o.items.filter(item => item.id === product.id).reduce((sum, item) => sum + item.quantidade, 0), 0
                      );
                      return (
                        <div key={product.id} className="flex items-center justify-between py-4 border-b border-zinc-800 last:border-0">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl overflow-hidden bg-zinc-800">
                              <img src={product.image} className="w-full h-full object-cover" alt="" />
                            </div>
                            <div>
                              <p className="font-bold">{product.nome}</p>
                              <p className="text-sm text-zinc-500">{salesCount} vendas</p>
                            </div>
                          </div>
                          <p className="font-bold text-orange-500">R$ {product.preco.toFixed(2)}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "pedidos" && (
            <motion.div 
              key="orders"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl overflow-x-auto">
                <table className="w-full text-left min-w-[800px]">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-500 text-xs uppercase tracking-widest">
                      <th className="p-6">ID</th>
                      <th className="p-6">Cliente</th>
                      <th className="p-6">Itens</th>
                      <th className="p-6">Total</th>
                      <th className="p-6">Status</th>
                      <th className="p-6 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-zinc-800/30 transition-colors">
                        <td className="p-6 font-mono text-zinc-500">#{order.id}</td>
                        <td className="p-6 font-bold">{order.cliente.nome}</td>
                        <td className="p-6 text-zinc-400">{order.items.length} itens</td>
                        <td className="p-6 font-bold">R$ {order.total.toFixed(2)}</td>
                        <td className="p-6">
                          <span className={`px-3 py-1 text-xs font-bold rounded-full uppercase tracking-wider ${getStatusColor(order.status)}`}>
                            {getStatusLabel(order.status)}
                          </span>
                        </td>
                        <td className="p-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {order.status === "novo" && (
                              <button 
                                onClick={() => slug && updateOrderStatus(slug, order.id, "aceito")}
                                className="bg-blue-500 hover:bg-blue-600 text-white text-[10px] font-bold px-3 py-1 rounded-lg transition-colors"
                              >
                                ACEITAR
                              </button>
                            )}
                            {order.status === "aceito" && (
                              <button 
                                onClick={() => slug && updateOrderStatus(slug, order.id, "preparo")}
                                className="bg-orange-500 hover:bg-orange-600 text-white text-[10px] font-bold px-3 py-1 rounded-lg transition-colors"
                              >
                                PREPARAR
                              </button>
                            )}
                            {order.status === "preparo" && (
                              <button 
                                onClick={() => slug && updateOrderStatus(slug, order.id, "pronto")}
                                className="bg-yellow-500 hover:bg-yellow-600 text-white text-[10px] font-bold px-3 py-1 rounded-lg transition-colors"
                              >
                                PRONTO
                              </button>
                            )}
                            {order.status === "pronto" && (
                              <span className="text-[10px] text-zinc-500 font-bold italic">Aguardando Entregador</span>
                            )}
                            {order.status === "entrega" && (
                              <span className="text-[10px] text-purple-500 font-bold">Em Rota</span>
                            )}
                            <select 
                              value={order.status}
                              onChange={(e) => slug && updateOrderStatus(slug, order.id, e.target.value as Order["status"])}
                              className="bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-1 text-[10px] focus:outline-none focus:border-orange-500"
                            >
                              <option value="novo">Novo</option>
                              <option value="aceito">Aceito</option>
                              <option value="preparo">Preparo</option>
                              <option value="pronto">Pronto</option>
                              <option value="entrega">Entrega</option>
                              <option value="concluido">Concluído</option>
                              <option value="cancelado">Cancelado</option>
                            </select>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === "produtos" && (
            <motion.div 
              key="products"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <div className="flex justify-between items-center">
                <div className="relative w-96">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                  <input 
                    type="text" 
                    placeholder="Buscar produto..."
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:border-orange-500"
                  />
                </div>
                <button 
                  onClick={() => {
                    setEditingProduct(null);
                    setIsProductModalOpen(true);
                  }}
                  className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-6 py-3 rounded-2xl flex items-center gap-2 transition-all"
                >
                  <Plus className="w-5 h-5" />
                  Novo Produto
                </button>
              </div>

              <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl overflow-x-auto">
                <table className="w-full text-left min-w-[800px]">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-500 text-xs uppercase tracking-widest">
                      <th className="p-6">Produto</th>
                      <th className="p-6">Categoria</th>
                      <th className="p-6">Preço</th>
                      <th className="p-6">Tipo</th>
                      <th className="p-6 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800">
                    {products.map((p) => (
                      <tr key={p.id} className="hover:bg-zinc-800/30 transition-colors group">
                        <td className="p-6">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-zinc-800 overflow-hidden">
                              <img src={p.image} className="w-full h-full object-cover" alt="" />
                            </div>
                            <span className="font-bold">{p.nome}</span>
                          </div>
                        </td>
                        <td className="p-6 text-zinc-400">{p.categoria}</td>
                        <td className="p-6 font-bold text-orange-500">R$ {p.preco.toFixed(2)}</td>
                        <td className="p-6">
                          <span className="text-xs bg-zinc-800 px-2 py-1 rounded text-zinc-400 uppercase font-bold">{p.tipo}</span>
                        </td>
                        <td className="p-6 text-right">
                          <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => {
                                setEditingProduct(p);
                                setIsProductModalOpen(true);
                              }}
                              className="p-2 hover:bg-zinc-700 rounded-lg transition-colors text-zinc-400 hover:text-white"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => slug && deleteProductFromStore(slug, p.id)}
                              className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-zinc-400 hover:text-red-500"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}

          {activeTab === "promocoes" && (
            <motion.div 
              key="promotions"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold">Promoções Ativas</h3>
                <button 
                  onClick={() => {
                    setEditingPromo(null);
                    setIsPromoModalOpen(true);
                  }}
                  className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-6 py-3 rounded-2xl flex items-center gap-2 transition-all"
                >
                  <Plus className="w-5 h-5" />
                  Nova Promoção
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {promocoes.map((p, i) => (
                  <div key={i} className={`bg-zinc-900/50 border border-zinc-800 p-6 rounded-3xl flex justify-between items-start ${!p.ativa && 'opacity-50'}`}>
                    <div>
                      <span className="text-xs font-bold text-orange-500 uppercase tracking-widest bg-orange-500/10 px-2 py-1 rounded mb-4 inline-block">
                        {p.tipo === "percentual" ? "Percentual" : p.tipo === "fixo" ? "Fixo" : "Combo"}
                      </span>
                      <h4 className="text-xl font-bold mb-1">{p.nome}</h4>
                      <p className="text-zinc-500 text-sm">
                        {p.horarioInicio && p.horarioFim ? `${p.horarioInicio} - ${p.horarioFim}` : "Tempo ilimitado"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-black text-white">
                        {p.tipo === "percentual" ? `${p.valor}% OFF` : p.tipo === "fixo" ? `R$ ${p.valor} OFF` : "Combo Especial"}
                      </p>
                      <div className="flex gap-2 mt-4">
                        <button 
                          onClick={() => {
                            setEditingPromo(p);
                            setIsPromoModalOpen(true);
                          }}
                          className="p-2 hover:bg-zinc-800 rounded-lg transition-colors text-zinc-500 hover:text-white"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => slug && deletePromotionFromStore(slug, p.id)}
                          className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-zinc-500 hover:text-red-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === "logistica" && tempSettings && (
            <motion.div 
              key="logistics"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-4xl space-y-8"
            >
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <label className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Raio de Entrega (km)</label>
                    <input 
                      type="number" 
                      value={tempSettings.raioEntrega}
                      onChange={(e) => setTempSettings({...tempSettings, raioEntrega: parseFloat(e.target.value)})}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl p-4 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Tipo de Entregador</label>
                    <div className="flex gap-4">
                      {["fixo", "rotativo"].map((type) => (
                        <button
                          key={type}
                          onClick={() => setTempSettings({...tempSettings, tipoEntregador: type as any})}
                          className={`flex-1 py-4 rounded-2xl border font-bold uppercase tracking-widest transition-all ${
                            tempSettings.tipoEntregador === type 
                              ? 'bg-orange-500 border-orange-500 text-white' 
                              : 'bg-zinc-800 border-zinc-700 text-zinc-500'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <label className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Tipo de Taxa</label>
                    <div className="flex gap-4">
                      {["fixa", "dinamica"].map((type) => (
                        <button
                          key={type}
                          onClick={() => setTempSettings({...tempSettings, tipoTaxa: type as any})}
                          className={`flex-1 py-4 rounded-2xl border font-bold uppercase tracking-widest transition-all ${
                            tempSettings.tipoTaxa === type 
                              ? 'bg-orange-500 border-orange-500 text-white' 
                              : 'bg-zinc-800 border-zinc-700 text-zinc-500'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-4">
                    <label className="text-sm font-bold text-zinc-500 uppercase tracking-widest">
                      {tempSettings.tipoTaxa === "fixa" ? "Valor da Taxa (R$)" : "Valor por KM (R$)"}
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">R$</span>
                      <input 
                        type="number" 
                        value={tempSettings.valorTaxa}
                        onChange={(e) => setTempSettings({...tempSettings, valorTaxa: parseFloat(e.target.value)})}
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl p-4 pl-12 focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-zinc-800">
                  <button 
                    onClick={handleSaveSettings}
                    disabled={isSaving}
                    className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-5 rounded-2xl shadow-lg shadow-orange-500/20 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                  >
                    {isSaving ? (
                      <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Save className="w-5 h-5" />
                        Salvar Configurações de Logística
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "configuracoes" && (
            <motion.div 
              key="config"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-4xl space-y-8"
            >
              <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <label className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Nome da Loja</label>
                    <input 
                      type="text" 
                      value={tempSettings.nome}
                      onChange={(e) => setTempSettings({...tempSettings, nome: e.target.value})}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl p-4 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Categoria</label>
                    <input 
                      type="text" 
                      value={tempSettings.categoria}
                      onChange={(e) => setTempSettings({...tempSettings, categoria: e.target.value})}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl p-4 focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Descrição</label>
                  <textarea 
                    value={tempSettings.descricao}
                    onChange={(e) => setTempSettings({...tempSettings, descricao: e.target.value})}
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl p-4 focus:outline-none focus:border-orange-500 h-32 resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <label className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Logo (URL)</label>
                    <div className="flex gap-4">
                      <div className="w-16 h-16 rounded-2xl bg-zinc-800 border border-zinc-700 overflow-hidden flex-shrink-0">
                        <img src={tempSettings.logo} className="w-full h-full object-cover" alt="Logo Preview" />
                      </div>
                      <input 
                        type="text" 
                        value={tempSettings.logo}
                        onChange={(e) => setTempSettings({...tempSettings, logo: e.target.value})}
                        className="flex-1 bg-zinc-800 border border-zinc-700 rounded-2xl p-4 focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <label className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Banner (URL)</label>
                    <div className="flex gap-4">
                      <div className="w-16 h-16 rounded-2xl bg-zinc-800 border border-zinc-700 overflow-hidden flex-shrink-0">
                        <img src={tempSettings.banner} className="w-full h-full object-cover" alt="Banner Preview" />
                      </div>
                      <input 
                        type="text" 
                        value={tempSettings.banner}
                        onChange={(e) => setTempSettings({...tempSettings, banner: e.target.value})}
                        className="flex-1 bg-zinc-800 border border-zinc-700 rounded-2xl p-4 focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="space-y-4">
                    <label className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Taxa de Entrega</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">R$</span>
                      <input 
                        type="number" 
                        value={tempSettings.taxaEntrega}
                        onChange={(e) => setTempSettings({...tempSettings, taxaEntrega: parseFloat(e.target.value)})}
                        className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl p-4 pl-12 focus:outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <label className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Tempo de Preparo</label>
                    <input 
                      type="text" 
                      value={tempSettings.tempoPreparo}
                      onChange={(e) => setTempSettings({...tempSettings, tempoPreparo: e.target.value})}
                      className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl p-4 focus:outline-none focus:border-orange-500"
                      placeholder="Ex: 30-45 min"
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="text-sm font-bold text-zinc-500 uppercase tracking-widest">Aceita Retirada?</label>
                    <div className="flex items-center gap-4 h-[60px]">
                      <button 
                        onClick={() => setTempSettings({...tempSettings, aceitaRetirada: !tempSettings.aceitaRetirada})}
                        className={`w-full h-full rounded-2xl border transition-all font-bold ${
                          tempSettings.aceitaRetirada 
                            ? 'bg-orange-500/10 border-orange-500 text-orange-500' 
                            : 'bg-zinc-800 border-zinc-700 text-zinc-500'
                        }`}
                      >
                        {tempSettings.aceitaRetirada ? "SIM" : "NÃO"}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button 
                    onClick={handleSaveSettings}
                    disabled={isSaving}
                    className="bg-orange-500 hover:bg-orange-600 text-white font-bold px-8 py-4 rounded-2xl flex items-center gap-2 transition-all disabled:opacity-50"
                  >
                    {isSaving ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Save className="w-5 h-5" />
                    )}
                    Salvar Alterações
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Product Modal */}
      <AnimatePresence>
        {isProductModalOpen && (
          <ProductFormModal 
            slug={slug!}
            product={editingProduct}
            onClose={() => setIsProductModalOpen(false)}
            onSave={(p) => {
              if (editingProduct) {
                updateProductInStore(slug!, editingProduct.id, p);
              } else {
                addProductToStore(slug!, p as any);
              }
              setIsProductModalOpen(false);
            }}
          />
        )}
      </AnimatePresence>

      {/* Promotion Modal */}
      <AnimatePresence>
        {isPromoModalOpen && (
          <PromotionFormModal 
            slug={slug!}
            promo={editingPromo}
            products={products}
            onClose={() => setIsPromoModalOpen(false)}
            onSave={(p) => {
              if (editingPromo) {
                updatePromotionInStore(slug!, editingPromo.id, p);
              } else {
                addPromotionToStore(slug!, p as any);
              }
              setIsPromoModalOpen(false);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function ProductFormModal({ slug, product, onClose, onSave }: any) {
  const [formData, setFormData] = useState(product || {
    nome: "",
    preco: 0,
    image: "https://picsum.photos/seed/newproduct/400/300",
    description: "",
    categoria: "Burgers",
    tipo: "normal",
    sabores: [],
    opcoesAdicionais: []
  });

  const [newAddon, setNewAddon] = useState({ nome: "", preco: 0 });

  const handleAddAddon = () => {
    if (!newAddon.nome) return;
    setFormData({
      ...formData,
      opcoesAdicionais: [...formData.opcoesAdicionais, { ...newAddon, id: Date.now() }]
    });
    setNewAddon({ nome: "", preco: 0 });
  };

  const removeAddon = (id: number) => {
    setFormData({
      ...formData,
      opcoesAdicionais: formData.opcoesAdicionais.filter((a: any) => a.id !== id)
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-zinc-900 border border-zinc-800 w-full max-w-2xl rounded-3xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="p-6 border-b border-zinc-800 flex justify-between items-center">
          <h2 className="text-2xl font-bold">{product ? "Editar Produto" : "Novo Produto"}</h2>
          <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase">Nome</label>
              <input 
                type="text" 
                value={formData.nome}
                onChange={(e) => setFormData({...formData, nome: e.target.value})}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-3 focus:outline-none focus:border-orange-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase">Preço Base</label>
              <input 
                type="number" 
                value={formData.preco}
                onChange={(e) => setFormData({...formData, preco: parseFloat(e.target.value)})}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-3 focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-500 uppercase">Descrição</label>
            <textarea 
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-3 focus:outline-none focus:border-orange-500 h-24 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase">Categoria</label>
              <select 
                value={formData.categoria}
                onChange={(e) => setFormData({...formData, categoria: e.target.value})}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-3 focus:outline-none focus:border-orange-500"
              >
                <option value="Burgers">Burgers</option>
                <option value="Pizza">Pizza</option>
                <option value="Bebidas">Bebidas</option>
                <option value="Combos">Combos</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase">Tipo de Produto</label>
              <div className="flex gap-2">
                {["normal", "pizza", "adicionais"].map((t) => (
                  <button
                    key={t}
                    disabled={formData.categoria === "Bebidas" && t !== "normal"}
                    onClick={() => setFormData({...formData, tipo: t})}
                    className={`flex-1 py-2 rounded-lg text-[10px] font-bold border transition-all ${
                      formData.tipo === t 
                        ? 'bg-orange-500 border-orange-500 text-white' 
                        : 'bg-zinc-800 border-zinc-700 text-zinc-500'
                    } disabled:opacity-30`}
                  >
                    {t.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {formData.tipo === "pizza" && (
            <div className="space-y-4 p-4 bg-zinc-800/50 rounded-2xl border border-zinc-800">
              <h3 className="text-sm font-bold">Configuração de Sabores</h3>
              <p className="text-xs text-zinc-500">Adicione os sabores disponíveis para esta pizza.</p>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Novo sabor..."
                  id="new-flavor"
                  className="flex-1 bg-zinc-800 border border-zinc-700 rounded-xl p-2 text-sm focus:outline-none focus:border-orange-500"
                />
                <button 
                  onClick={() => {
                    const input = document.getElementById('new-flavor') as HTMLInputElement;
                    if (input.value) {
                      setFormData({...formData, sabores: [...formData.sabores, input.value]});
                      input.value = "";
                    }
                  }}
                  className="bg-orange-500 p-2 rounded-xl"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.sabores.map((s: string, i: number) => (
                  <span key={i} className="bg-zinc-800 px-3 py-1 rounded-full text-xs flex items-center gap-2 border border-zinc-700">
                    {s}
                    <X className="w-3 h-3 cursor-pointer hover:text-red-500" onClick={() => setFormData({...formData, sabores: formData.sabores.filter((_: any, idx: number) => idx !== i)})} />
                  </span>
                ))}
              </div>
            </div>
          )}

          {formData.tipo === "adicionais" && (
            <div className="space-y-4 p-4 bg-zinc-800/50 rounded-2xl border border-zinc-800">
              <h3 className="text-sm font-bold">Adicionais Disponíveis</h3>
              <div className="grid grid-cols-3 gap-2">
                <input 
                  type="text" 
                  placeholder="Nome"
                  value={newAddon.nome}
                  onChange={(e) => setNewAddon({...newAddon, nome: e.target.value})}
                  className="bg-zinc-800 border border-zinc-700 rounded-xl p-2 text-sm focus:outline-none focus:border-orange-500"
                />
                <input 
                  type="number" 
                  placeholder="Preço"
                  value={newAddon.preco}
                  onChange={(e) => setNewAddon({...newAddon, preco: parseFloat(e.target.value)})}
                  className="bg-zinc-800 border border-zinc-700 rounded-xl p-2 text-sm focus:outline-none focus:border-orange-500"
                />
                <button 
                  onClick={handleAddAddon}
                  className="bg-orange-500 text-white font-bold rounded-xl flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" /> ADD
                </button>
              </div>
              <div className="space-y-2">
                {formData.opcoesAdicionais.map((a: any) => (
                  <div key={a.id} className="flex justify-between items-center bg-zinc-800 p-3 rounded-xl border border-zinc-700">
                    <span className="text-sm">{a.nome}</span>
                    <div className="flex items-center gap-4">
                      <span className="text-orange-500 font-bold text-sm">R$ {a.preco.toFixed(2)}</span>
                      <button onClick={() => removeAddon(a.id)} className="text-zinc-500 hover:text-red-500">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-zinc-800 flex gap-4">
          <button onClick={onClose} className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-4 rounded-2xl transition-all">
            Cancelar
          </button>
          <button 
            onClick={() => onSave(formData)}
            className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all"
          >
            <Save className="w-5 h-5" />
            Salvar Produto
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function PromotionFormModal({ slug, promo, products, onClose, onSave }: any) {
  const [formData, setFormData] = useState(promo || {
    nome: "",
    tipo: "percentual",
    valor: 0,
    ativa: true,
    horarioInicio: "",
    horarioFim: "",
    produtosIds: []
  });

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4"
    >
      <motion.div 
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-zinc-900 border border-zinc-800 w-full max-w-2xl rounded-3xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="p-6 border-b border-zinc-800 flex justify-between items-center">
          <h2 className="text-2xl font-bold">{promo ? "Editar Promoção" : "Nova Promoção"}</h2>
          <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-500 uppercase">Nome da Promoção</label>
            <input 
              type="text" 
              value={formData.nome}
              onChange={(e) => setFormData({...formData, nome: e.target.value})}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-3 focus:outline-none focus:border-orange-500"
              placeholder="Ex: Black Friday, Combo Casal..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase">Tipo</label>
              <select 
                value={formData.tipo}
                onChange={(e) => setFormData({...formData, tipo: e.target.value})}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-3 focus:outline-none focus:border-orange-500"
              >
                <option value="percentual">Desconto %</option>
                <option value="fixo">Desconto Fixo (R$)</option>
                <option value="combo">Combo</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase">Valor</label>
              <input 
                type="number" 
                value={formData.valor}
                onChange={(e) => setFormData({...formData, valor: parseFloat(e.target.value)})}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-3 focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase">Horário Início</label>
              <input 
                type="time" 
                value={formData.horarioInicio}
                onChange={(e) => setFormData({...formData, horarioInicio: e.target.value})}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-3 focus:outline-none focus:border-orange-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-zinc-500 uppercase">Horário Fim</label>
              <input 
                type="time" 
                value={formData.horarioFim}
                onChange={(e) => setFormData({...formData, horarioFim: e.target.value})}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl p-3 focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>

          {formData.tipo === "combo" && (
            <div className="space-y-4">
              <label className="text-xs font-bold text-zinc-500 uppercase">Produtos do Combo</label>
              <div className="grid grid-cols-2 gap-2">
                {products.map((p: any) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      const ids = formData.produtosIds.includes(p.id)
                        ? formData.produtosIds.filter((id: number) => id !== p.id)
                        : [...formData.produtosIds, p.id];
                      setFormData({...formData, produtosIds: ids});
                    }}
                    className={`p-3 rounded-xl border text-left text-xs transition-all ${
                      formData.produtosIds.includes(p.id)
                        ? 'border-orange-500 bg-orange-500/10 text-orange-500'
                        : 'border-zinc-800 bg-zinc-800/50 text-zinc-500'
                    }`}
                  >
                    {p.nome}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-3">
            <button 
              onClick={() => setFormData({...formData, ativa: !formData.ativa})}
              className={`w-12 h-6 rounded-full transition-all relative ${formData.ativa ? 'bg-orange-500' : 'bg-zinc-800'}`}
            >
              <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${formData.ativa ? 'right-1' : 'left-1'}`} />
            </button>
            <span className="text-sm font-bold">{formData.ativa ? "Promoção Ativa" : "Promoção Inativa"}</span>
          </div>
        </div>

        <div className="p-6 border-t border-zinc-800 flex gap-4">
          <button onClick={onClose} className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-4 rounded-2xl transition-all">
            Cancelar
          </button>
          <button 
            onClick={() => onSave(formData)}
            className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all"
          >
            <Save className="w-5 h-5" />
            Salvar Promoção
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
