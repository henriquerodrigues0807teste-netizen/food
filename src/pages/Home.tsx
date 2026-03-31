import { useStore } from "../context/StoreContext";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { MapPin, Star, Clock, ChevronRight, Search } from "lucide-react";
import { useState } from "react";

export default function Home() {
  const { stores } = useStore();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredStores = stores.filter(s => 
    s.settings.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.settings.categoria.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      {/* Hero Section */}
      <section className="relative h-[40vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=2070" 
            className="w-full h-full object-cover opacity-30"
            alt="Hero"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0A0A0A]" />
        </div>
        
        <div className="relative z-10 text-center space-y-6 px-6 max-w-3xl">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-5xl md:text-7xl font-black tracking-tighter uppercase"
          >
            Foodi <span className="text-orange-500">Multi</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-zinc-400 text-base sm:text-lg md:text-xl"
          >
            Descubra os melhores sabores da sua região em um só lugar.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="relative max-w-xl mx-auto"
          >
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Buscar por restaurante ou cozinha..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-zinc-900/80 backdrop-blur-md border border-zinc-800 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-orange-500 transition-all text-base"
            />
          </motion.div>
        </div>
      </section>

      {/* Stores Grid */}
      <main className="max-w-7xl mx-auto p-6 md:p-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold">Restaurantes Disponíveis</h2>
          <span className="text-zinc-500 text-sm font-medium">{filteredStores.length} lojas encontradas</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {filteredStores.map((store, index) => (
            <motion.div
              key={store.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
            >
              <Link 
                to={`/${store.slug}`}
                className="group block bg-zinc-900/40 border border-zinc-800 rounded-[2.5rem] overflow-hidden hover:border-orange-500/30 transition-all duration-500"
              >
                <div className="relative h-48 overflow-hidden">
                  <img 
                    src={store.settings.banner} 
                    alt={store.settings.nome}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-80"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 to-transparent" />
                  <div className="absolute bottom-4 left-6 flex items-center gap-3">
                    <img 
                      src={store.settings.logo} 
                      className="w-12 h-12 rounded-xl border-2 border-zinc-900 shadow-xl object-cover"
                      alt="Logo"
                    />
                    <div>
                      <h3 className="text-xl font-bold text-white">{store.settings.nome}</h3>
                      <p className="text-xs text-zinc-400 font-medium uppercase tracking-widest">{store.settings.categoria}</p>
                    </div>
                  </div>
                </div>
                
                <div className="p-6 space-y-4">
                  <p className="text-zinc-500 text-sm line-clamp-2 leading-relaxed">
                    {store.settings.descricao}
                  </p>
                  
                  <div className="flex items-center justify-between pt-2 border-t border-zinc-800/50">
                    <div className="flex items-center gap-4 text-xs font-bold text-zinc-400">
                      <span className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" /> 4.9
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {store.settings.horario}
                      </span>
                    </div>
                    <div className="w-8 h-8 bg-zinc-800 rounded-lg flex items-center justify-center group-hover:bg-orange-500 transition-colors">
                      <ChevronRight className="w-4 h-4 group-hover:text-white" />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {filteredStores.length === 0 && (
          <div className="text-center py-24 space-y-4">
            <div className="w-20 h-20 bg-zinc-900 rounded-3xl flex items-center justify-center mx-auto">
              <Search className="w-10 h-10 text-zinc-700" />
            </div>
            <h3 className="text-xl font-bold text-zinc-400">Nenhum restaurante encontrado</h3>
            <p className="text-zinc-600">Tente buscar por outro termo ou categoria.</p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 py-12 mt-12">
        <div className="max-w-7xl mx-auto px-6 text-center space-y-4">
          <p className="text-zinc-600 text-sm">© 2026 Foodi Multi. Todos os direitos reservados.</p>
          <div className="flex justify-center gap-6 text-zinc-500 text-xs font-bold uppercase tracking-widest">
            <a href="#" className="hover:text-white transition-colors">Privacidade</a>
            <a href="#" className="hover:text-white transition-colors">Termos</a>
            <a href="#" className="hover:text-white transition-colors">Contato</a>
            <Link to="/delivery/burger-house" className="hover:text-orange-500 transition-colors">Área do Entregador (Test)</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
