import { useState, useMemo } from "react";
import { motion } from "motion/react";
import { 
  Package, 
  Truck, 
  MapPin, 
  Clock, 
  ChevronRight, 
  History, 
  Settings, 
  Power,
  CheckCircle2,
  AlertCircle,
  DollarSign
} from "lucide-react";
import { useStore } from "../context/StoreContext";
import { useAuth } from "../context/AuthContext";
import { Link, useParams } from "react-router-dom";

export default function DeliveryDashboard() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const { getStoreBySlug, updateDriverStatus } = useStore();
  const store = getStoreBySlug(slug || "");
  
  const driverId = user?.id;
  const driver = store?.entregadores.find(d => d.id === driverId);

  const availableOrders = useMemo(() => {
    return store?.orders.filter(o => o.status === "novo" || o.status === "aceito" || o.status === "preparo") || [];
  }, [store]);

  const ongoingOrders = useMemo(() => {
    return store?.orders.filter(o => o.entregadorId === driverId && o.status === "entrega") || [];
  }, [store, driverId]);

  const driverEarnings = useMemo(() => {
    return driver.historicoPedidos.reduce((acc, orderId) => {
      const order = store.orders.find(o => o.id === orderId);
      return acc + (order?.valorEntrega || 0);
    }, 0);
  }, [store, driver]);

  const stats = {
    totalDisponivel: availableOrders.length,
    emAndamento: ongoingOrders.length,
    ganhosDia: driverEarnings,
    distanciaDia: driver.historicoPedidos.length * 4.5, // Mock distance per delivery
  };

  if (!store || !driver) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-gray-900">Loja ou Entregador não encontrado</h1>
          <Link to="/" className="mt-4 inline-block text-orange-600 font-medium">Voltar para o Início</Link>
        </div>
      </div>
    );
  }

  const toggleStatus = () => {
    const newStatus = driver.status === "online" ? "offline" : "online";
    updateDriverStatus(store.slug, driver.id, newStatus);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold">
              {driver.nome.charAt(0)}
            </div>
            <div>
              <h1 className="font-bold text-gray-900">{driver.nome}</h1>
              <p className="text-xs text-gray-500 capitalize">{driver.tipo} • {store.settings.nome}</p>
            </div>
          </div>
          <button 
            onClick={toggleStatus}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
              driver.status === "online" 
                ? "bg-green-100 text-green-700" 
                : "bg-gray-100 text-gray-600"
            }`}
          >
            <Power className="w-3 h-3" />
            {driver.status === "online" ? "Online" : "Offline"}
          </button>
        </div>
      </header>

      <main className="max-w-md mx-auto p-4 space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm"
          >
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 mb-2">
              <Package className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.totalDisponivel}</p>
            <p className="text-xs text-gray-500 font-medium">Pedidos Disponíveis</p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm"
          >
            <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center text-orange-600 mb-2">
              <Truck className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.emAndamento} <span className="text-sm font-normal text-gray-400">/ {driver.limitePedidos}</span></p>
            <p className="text-xs text-gray-500 font-medium">Em Andamento</p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm"
          >
            <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center text-green-600 mb-2">
              <DollarSign className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-gray-900">R$ {stats.ganhosDia.toFixed(2)}</p>
            <p className="text-xs text-gray-500 font-medium">Ganhos do Dia</p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm"
          >
            <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600 mb-2">
              <MapPin className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.distanciaDia.toFixed(1)} <span className="text-sm font-normal text-gray-500">km</span></p>
            <p className="text-xs text-gray-500 font-medium">Distância Total</p>
          </motion.div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <Link 
            to={`/delivery/${slug}/available`}
            className="w-full bg-orange-600 text-white p-4 rounded-2xl font-bold flex items-center justify-between shadow-lg shadow-orange-200 active:scale-95 transition-transform"
          >
            <div className="flex items-center gap-3">
              <Package className="w-5 h-5" />
              <span>Ver Entregas Disponíveis</span>
            </div>
            <ChevronRight className="w-5 h-5" />
          </Link>

          <Link 
            to={`/delivery/${slug}/active`}
            className="w-full bg-white text-gray-900 border border-gray-200 p-4 rounded-2xl font-bold flex items-center justify-between active:scale-95 transition-transform"
          >
            <div className="flex items-center gap-3">
              <Truck className="w-5 h-5 text-orange-600" />
              <span>Minhas Entregas</span>
              {ongoingOrders.length > 0 && (
                <span className="bg-orange-600 text-white text-[10px] px-1.5 py-0.5 rounded-full">
                  {ongoingOrders.length}
                </span>
              )}
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </Link>
        </div>

        {/* Recent History Preview */}
        <div className="space-y-4 pt-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-bold text-gray-900">Atividades Recentes</h2>
            <Link to={`/delivery/${slug}/history`} className="text-xs text-orange-600 font-bold">Ver Tudo</Link>
          </div>
          
          <div className="space-y-3">
            {driver.historicoPedidos.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl border border-dashed border-gray-200 text-center">
                <p className="text-sm text-gray-500">Nenhuma entrega realizada hoje.</p>
              </div>
            ) : (
              driver.historicoPedidos.slice(-3).reverse().map(orderId => {
                const order = store.orders.find(o => o.id === orderId);
                return (
                  <div key={orderId} className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900">Pedido #{orderId}</p>
                        <p className="text-xs text-gray-500">{order?.cliente.nome} • {new Date(order?.data || "").toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                    </div>
                    <p className="text-sm font-bold text-green-600">+ R$ {order?.valorEntrega?.toFixed(2)}</p>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-3 z-20">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <Link to={`/delivery/${slug}`} className="flex flex-col items-center gap-1 text-orange-600">
            <Truck className="w-6 h-6" />
            <span className="text-[10px] font-bold">Painel</span>
          </Link>
          <Link to={`/delivery/${slug}/history`} className="flex flex-col items-center gap-1 text-gray-400">
            <History className="w-6 h-6" />
            <span className="text-[10px] font-bold">Histórico</span>
          </Link>
          <Link to={`/delivery/${slug}/settings`} className="flex flex-col items-center gap-1 text-gray-400">
            <Settings className="w-6 h-6" />
            <span className="text-[10px] font-bold">Ajustes</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
