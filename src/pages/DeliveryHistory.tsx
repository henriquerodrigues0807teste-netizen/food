import { useMemo } from "react";
import { motion } from "motion/react";
import { 
  ArrowLeft, 
  History, 
  CheckCircle2,
  Calendar,
  DollarSign,
  MapPin,
  AlertCircle
} from "lucide-react";
import { useStore } from "../context/StoreContext";
import { useAuth } from "../context/AuthContext";
import { Link, useParams } from "react-router-dom";

export default function DeliveryHistory() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const { getStoreBySlug } = useStore();
  const store = getStoreBySlug(slug || "");
  
  const driverId = user?.id;
  const driver = store?.entregadores.find(d => d.id === driverId);

  const completedOrders = useMemo(() => {
    return store?.orders.filter(o => driver?.historicoPedidos.includes(o.id)) || [];
  }, [store, driver]);

  const totalEarnings = useMemo(() => {
    return completedOrders.reduce((acc, curr) => acc + (curr.valorEntrega || 0), 0);
  }, [completedOrders]);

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

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4 py-4 flex items-center gap-4">
          <Link to={`/delivery/${slug}`} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6 text-gray-900" />
          </Link>
          <h1 className="font-bold text-gray-900">Histórico de Entregas</h1>
        </div>
      </header>

      <main className="max-w-md mx-auto p-4 space-y-6">
        {/* Summary Card */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">TOTAL GANHO HOJE</p>
            <p className="text-3xl font-black text-gray-900">R$ {totalEarnings.toFixed(2)}</p>
          </div>
          <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center text-green-600">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        {/* Filters/Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
          <button className="bg-orange-600 text-white px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap">Hoje</button>
          <button className="bg-white text-gray-600 border border-gray-200 px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap">Ontem</button>
          <button className="bg-white text-gray-600 border border-gray-200 px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap">Esta Semana</button>
          <button className="bg-white text-gray-600 border border-gray-200 px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap">Este Mês</button>
        </div>

        {/* History List */}
        <div className="space-y-4">
          {completedOrders.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl border border-gray-100 text-center space-y-4">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto text-gray-400">
                <History className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <p className="font-bold text-gray-900">Nenhuma entrega no histórico</p>
                <p className="text-sm text-gray-500">Suas entregas concluídas aparecerão aqui.</p>
              </div>
            </div>
          ) : (
            completedOrders.map((order, index) => (
              <motion.div 
                key={order.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white p-4 rounded-2xl border border-gray-100 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-gray-900">Pedido #{order.id}</p>
                      <span className="text-[10px] bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full font-bold">CONCLUÍDO</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(order.data).toLocaleDateString([], { day: '2-digit', month: '2-digit' })}
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {order.distancia} km
                      </div>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-green-600">+ R$ {order.valorEntrega?.toFixed(2)}</p>
                  <p className="text-[10px] text-gray-400">{new Date(order.data).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
