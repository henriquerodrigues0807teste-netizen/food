import { useMemo } from "react";
import { motion } from "motion/react";
import { 
  ArrowLeft, 
  MapPin, 
  Phone, 
  MessageSquare, 
  Navigation, 
  CheckCircle2,
  AlertCircle,
  Truck
} from "lucide-react";
import { useStore } from "../context/StoreContext";
import { useAuth } from "../context/AuthContext";
import { Link, useParams, useNavigate } from "react-router-dom";

export default function ActiveDeliveries() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getStoreBySlug, completeDelivery } = useStore();
  const store = getStoreBySlug(slug || "");
  
  const driverId = user?.id;
  const driver = store?.entregadores.find(d => d.id === driverId);

  const ongoingOrders = useMemo(() => {
    return store?.orders.filter(o => o.entregadorId === driverId && o.status === "entrega") || [];
  }, [store, driverId]);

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

  const handleCompleteDelivery = (orderId: string) => {
    completeDelivery(store.slug, orderId, driver.id);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4 py-4 flex items-center gap-4">
          <Link to={`/delivery/${slug}`} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6 text-gray-900" />
          </Link>
          <h1 className="font-bold text-gray-900">Minhas Entregas</h1>
          <div className="ml-auto bg-orange-100 text-orange-700 text-xs font-bold px-2 py-1 rounded-full">
            {ongoingOrders.length}
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto p-4 space-y-4">
        {ongoingOrders.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl border border-gray-100 text-center space-y-4">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto text-gray-400">
              <Truck className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <p className="font-bold text-gray-900">Nenhuma entrega ativa</p>
              <p className="text-sm text-gray-500">Aceite novos pedidos para começar.</p>
            </div>
            <Link 
              to={`/delivery/${slug}/available`}
              className="mt-4 inline-block bg-orange-600 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-orange-100 active:scale-95 transition-transform"
            >
              Ver Pedidos Disponíveis
            </Link>
          </div>
        ) : (
          ongoingOrders.map((order, index) => (
            <motion.div 
              key={order.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden"
            >
              <div className="p-5 space-y-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-orange-600 uppercase tracking-wider">PEDIDO #{order.id}</p>
                    <h3 className="font-bold text-gray-900 text-lg">{order.cliente.nome}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <a 
                      href={`tel:${order.cliente.telefone}`}
                      className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 active:scale-90 transition-transform"
                    >
                      <Phone className="w-5 h-5" />
                    </a>
                    <a 
                      href={`https://wa.me/${order.cliente.telefone}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600 active:scale-90 transition-transform"
                    >
                      <MessageSquare className="w-5 h-5" />
                    </a>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{order.cliente.endereco}</p>
                      <p className="text-xs text-gray-500">Distância: {order.distancia} km</p>
                    </div>
                    <button className="bg-gray-100 p-2 rounded-lg text-gray-600 flex items-center gap-2 text-xs font-bold active:scale-95 transition-transform">
                      <Navigation className="w-4 h-4" />
                      GPS
                    </button>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-2xl space-y-2">
                    <p className="text-xs font-bold text-gray-400 uppercase">ITENS DO PEDIDO</p>
                    <div className="space-y-1">
                      {order.items.length === 0 ? (
                        <p className="text-sm text-gray-500 italic">Detalhes dos itens não disponíveis.</p>
                      ) : (
                        order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-sm">
                            <span className="text-gray-700 font-medium">{item.quantidade}x {item.nome}</span>
                            <span className="text-gray-500">R$ {(item.preco * item.quantidade).toFixed(2)}</span>
                          </div>
                        ))
                      )}
                    </div>
                    <div className="pt-2 border-t border-gray-200 flex justify-between items-center">
                      <span className="text-sm font-bold text-gray-900">Total a Receber</span>
                      <span className="text-lg font-bold text-orange-600">R$ {order.total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button 
                    className="bg-white text-gray-900 border border-gray-200 py-4 rounded-2xl font-bold active:scale-95 transition-transform"
                  >
                    Cheguei no Local
                  </button>
                  <button 
                    onClick={() => handleCompleteDelivery(order.id)}
                    className="bg-green-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-green-100 active:scale-95 transition-transform flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-5 h-5" />
                    Finalizar
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </main>
    </div>
  );
}
