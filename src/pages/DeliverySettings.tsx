import { 
  ArrowLeft, 
  User, 
  Clock, 
  Layers, 
  Power, 
  ChevronRight, 
  LogOut,
  AlertCircle,
  Calendar
} from "lucide-react";
import { useStore } from "../context/StoreContext";
import { useAuth } from "../context/AuthContext";
import { Link, useParams } from "react-router-dom";

export default function DeliverySettings() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const { getStoreBySlug, updateDriverStatus } = useStore();
  const store = getStoreBySlug(slug || "");
  
  const driverId = user?.id;
  const driver = store?.entregadores.find(d => d.id === driverId);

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

  const daysOfWeek = ["D", "S", "T", "Q", "Q", "S", "S"];

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4 py-4 flex items-center gap-4">
          <Link to={`/delivery/${slug}`} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6 text-gray-900" />
          </Link>
          <h1 className="font-bold text-gray-900">Ajustes</h1>
        </div>
      </header>

      <main className="max-w-md mx-auto p-4 space-y-6">
        {/* Profile Section */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-black text-2xl">
            {driver.nome.charAt(0)}
          </div>
          <div className="flex-1">
            <h2 className="font-bold text-gray-900 text-lg">{driver.nome}</h2>
            <p className="text-sm text-gray-500 capitalize">{driver.tipo} • {store.settings.nome}</p>
          </div>
          <button className="p-2 bg-gray-50 rounded-full text-gray-400">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Status Toggle */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${driver.status === "online" ? "bg-green-50 text-green-600" : "bg-gray-50 text-gray-400"}`}>
                <Power className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-gray-900">Status de Trabalho</p>
                <p className="text-xs text-gray-500">Você está {driver.status === "online" ? "disponível" : "indisponível"} para entregas.</p>
              </div>
            </div>
            <button 
              onClick={toggleStatus}
              className={`w-12 h-6 rounded-full transition-colors relative ${driver.status === "online" ? "bg-green-500" : "bg-gray-300"}`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${driver.status === "online" ? "right-1" : "left-1"}`} />
            </button>
          </div>
        </div>

        {/* Working Hours */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-gray-900">Horário de Trabalho</p>
              <p className="text-xs text-gray-500">Defina seu período de disponibilidade.</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 p-3 rounded-2xl">
              <p className="text-[10px] font-bold text-gray-400 uppercase">INÍCIO</p>
              <p className="text-lg font-bold text-gray-900">{driver.horarioTrabalho.inicio}</p>
            </div>
            <div className="bg-gray-50 p-3 rounded-2xl">
              <p className="text-[10px] font-bold text-gray-400 uppercase">FIM</p>
              <p className="text-lg font-bold text-gray-900">{driver.horarioTrabalho.fim}</p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[10px] font-bold text-gray-400 uppercase">DIAS DA SEMANA</p>
            <div className="flex items-center justify-between">
              {daysOfWeek.map((day, idx) => (
                <div 
                  key={idx} 
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                    driver.horarioTrabalho.dias.includes(idx) 
                      ? "bg-blue-600 text-white" 
                      : "bg-gray-100 text-gray-400"
                  }`}
                >
                  {day}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Load Control */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center text-purple-600">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-gray-900">Controle de Carga</p>
              <p className="text-xs text-gray-500">Limite de pedidos simultâneos.</p>
            </div>
          </div>
          
          <div className="flex items-center justify-between bg-gray-50 p-4 rounded-2xl">
            <span className="text-sm font-medium text-gray-700">Limite Máximo</span>
            <span className="text-lg font-bold text-purple-600">{driver.limitePedidos} pedidos</span>
          </div>
          <p className="text-[10px] text-gray-400 text-center">Este limite ajuda a garantir a qualidade e o tempo das entregas.</p>
        </div>

        {/* Logout Button */}
        <button className="w-full bg-red-50 text-red-600 p-4 rounded-2xl font-bold flex items-center justify-center gap-2 active:scale-95 transition-transform">
          <LogOut className="w-5 h-5" />
          Sair da Conta
        </button>

        <p className="text-center text-[10px] text-gray-400 uppercase tracking-widest">APP ENTREGADOR V1.0.0</p>
      </main>
    </div>
  );
}
