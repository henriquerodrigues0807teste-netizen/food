import { useMemo } from "react";
import { motion } from "motion/react";
import { 
  ArrowLeft, 
  MapPin, 
  Clock, 
  DollarSign, 
  Navigation,
  Package,
  AlertCircle
} from "lucide-react";
import { useStore } from "../context/StoreContext";
import { useAuth } from "../context/AuthContext";
import { Link, useParams, useNavigate } from "react-router-dom";

export default function AvailableDeliveries() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getStoreBySlug, assignOrderToDriver } = useStore();
  const store = getStoreBySlug(slug || "");
  
  const driverId = user?.id;
  const driver = store?.entregadores.find(d => d.id === driverId);

  const availableOrders = useMemo(() => {
    // Only orders that are 'pronto' and not yet assigned are available for drivers
    return store?.orders.filter(o => 
      o.status === "pronto" && !o.entregadorId
    ) || [];
  }, [store]);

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

  const handleAcceptOrder = (orderId: string) => {
    if (driver.status === "offline") {
      alert("Você precisa estar Online para aceitar entregas.");
      return;
    }
    if (driver.pedidosAtuais.length >= driver.limitePedidos) {
      alert(`Você atingiu o limite de ${driver.limitePedidos} pedidos simultâneos.`);
      return;
    }

    assignOrderToDriver(store.slug, orderId, driver.id);
    navigate(`/delivery/${slug}/active`);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4 py-4 flex items-center gap-4">
          <Link to={`/delivery/${slug}`} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6 text-gray-900" />
          </Link>
          <h1 className="font-bold text-gray-900">Entregas Disponíveis</h1>
          <div className="ml-auto bg-orange-100 text-orange-700 text-xs font-bold px-2 py-1 rounded-full">
            {availableOrders.length}
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto p-4 space-y-4">
        {availableOrders.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl border border-gray-100 text-center space-y-4">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto text-gray-400">
              <Package className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <p className="font-bold text-gray-900">Nenhum pedido disponível</p>
              <p className="text-sm text-gray-500">Aguarde novos pedidos da loja.</p>
            </div>
          </div>
        ) : (
          availableOrders.map((order, index) => (
            <motion.div 
              key={order.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden"
            >
              <div className="p-5 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-orange-600 uppercase tracking-wider">PEDIDO #{order.id}</p>
                    <h3 className="font-bold text-gray-900 text-lg">{order.cliente.nome}</h3>
                  </div>
                  <div className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-sm font-bold flex items-center gap-1">
                    <DollarSign className="w-4 h-4" />
                    R$ {order.valorEntrega?.toFixed(2)}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">{order.cliente.endereco}</p>
                      <p className="text-xs text-gray-500">Distância: {order.distancia} km</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span className="text-xs text-gray-500">Estimativa: 15-20 min</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Navigation className="w-4 h-4 text-gray-400" />
                      <span className="text-xs text-gray-500">Rota rápida</span>
                    </div>
                  </div>
                </div>

                {order.agendadoPara && (
                  <div className="bg-blue-50 p-3 rounded-xl flex items-center gap-3">
                    <Clock className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-xs font-bold text-blue-700">ENTREGA AGENDADA</p>
                      <p className="text-xs text-blue-600">Para: {new Date(order.agendadoPara).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                  </div>
                )}

                <button 
                  onClick={() => handleAcceptOrder(order.id)}
                  className="w-full bg-orange-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-orange-100 active:scale-95 transition-transform flex items-center justify-center gap-2"
                >
                  Aceitar Entrega
                </button>
              </div>
            </motion.div>
          ))
        )}
      </main>
    </div>
  );
}
