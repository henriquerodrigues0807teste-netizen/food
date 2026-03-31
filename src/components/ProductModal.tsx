import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Plus, Minus, ShoppingBag, AlertCircle } from "lucide-react";
import { Product, useCart, CartItem, Addon, Sabor } from "../context/CartContext";

interface ProductModalProps {
  product: Product;
  onClose: () => void;
}

export default function ProductModal({ product, onClose }: ProductModalProps) {
  const { addItem } = useCart();
  const [quantidade, setQuantidade] = useState(1);
  const [saboresSelecionados, setSaboresSelecionados] = useState<Sabor[]>([]);
  const [adicionaisSelecionados, setAdicionaisSelecionados] = useState<Addon[]>([]);
  const [observacao, setObservacao] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleAddonToggle = (addon: Addon) => {
    setAdicionaisSelecionados(prev => 
      prev.find(a => a.id === addon.id) 
        ? prev.filter(a => a.id !== addon.id)
        : [...prev, addon]
    );
  };

  const handleSaborToggle = (sabor: Sabor) => {
    setSaboresSelecionados(prev => {
      if (prev.find(s => s.nome === sabor.nome)) return prev.filter(s => s.nome !== sabor.nome);
      if (prev.length < 2) return [...prev, sabor];
      return [prev[1], sabor];
    });
    setError(null);
  };

  const calcularPrecoFinal = () => {
    let base = product.preco;
    
    if (product.tipo === "pizza" && saboresSelecionados.length > 0) {
      base = Math.max(...saboresSelecionados.map(s => s.preco));
    }

    // Lógica de promoção
    if (product.promocao) {
      if (product.promocao.tipo === "percentual") {
        base = base * (1 - product.promocao.valor / 100);
      } else {
        base = Math.max(0, base - product.promocao.valor);
      }
    }

    // Adicionais
    const totalAdicionais = adicionaisSelecionados.reduce((acc, a) => acc + a.preco, 0);
    
    return base + totalAdicionais;
  };

  const precoFinal = calcularPrecoFinal();

  const handleAddToCart = () => {
    if (product.tipo === "pizza" && saboresSelecionados.length !== 2) {
      setError("Por favor, selecione exatamente 2 sabores.");
      return;
    }

    const cartItem: CartItem = {
      ...product,
      cartId: Math.random().toString(36).substr(2, 9),
      quantidade,
      precoFinal,
      saboresSelecionados,
      adicionaisSelecionados,
      observacao
    };

    addItem(cartItem);
    onClose();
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
        className="bg-zinc-900 border border-zinc-800 w-full max-w-2xl rounded-none sm:rounded-3xl overflow-hidden flex flex-col h-full sm:h-auto sm:max-h-[90vh]"
      >
        {/* Header Image */}
        <div className="relative h-48 sm:h-64">
          <img src={product.image} alt={product.nome} className="w-full h-full object-cover" />
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 w-12 h-12 bg-black/50 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-colors"
          >
            <X className="w-7 h-7" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          <div className="space-y-2">
            <div className="flex justify-between items-start">
              <h2 className="text-3xl font-bold">{product.nome}</h2>
              <div className="text-right">
                {product.promocao && (
                  <span className="text-sm text-zinc-500 line-through block">
                    R$ {(product.tipo === "pizza" && saboresSelecionados.length > 0 
                      ? Math.max(...saboresSelecionados.map(s => s.preco)) 
                      : product.preco).toFixed(2)}
                  </span>
                )}
                <span className="text-2xl font-bold text-orange-500">R$ {precoFinal.toFixed(2)}</span>
              </div>
            </div>
            <p className="text-zinc-400">{product.description}</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-2xl flex items-center gap-3 text-red-500">
              <AlertCircle className="w-5 h-5" />
              <span className="font-bold text-sm">{error}</span>
            </div>
          )}

          {/* Pizza Flavors */}
          {product.tipo === "pizza" && product.opcoesSabores && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold">Escolha 2 sabores</h3>
                <span className="text-xs bg-zinc-800 px-2 py-1 rounded text-zinc-400">
                  {saboresSelecionados.length}/2 selecionados
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {product.opcoesSabores.map(sabor => (
                  <button
                    key={sabor.nome}
                    onClick={() => handleSaborToggle(sabor)}
                    className={`p-4 rounded-xl border text-left transition-all flex flex-col gap-1 ${
                      saboresSelecionados.find(s => s.nome === sabor.nome) 
                        ? 'border-orange-500 bg-orange-500/10 text-orange-500' 
                        : 'border-zinc-800 bg-zinc-800/50 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    <span className="font-bold">{sabor.nome}</span>
                    <span className="text-xs opacity-60">R$ {sabor.preco.toFixed(2)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Addons */}
          {product.opcoesAdicionais && product.opcoesAdicionais.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold">Adicionais</h3>
              <div className="space-y-2">
                {product.opcoesAdicionais.map(addon => (
                  <button
                    key={addon.id}
                    onClick={() => handleAddonToggle(addon)}
                    className={`w-full flex justify-between items-center p-4 rounded-xl border transition-all ${
                      adicionaisSelecionados.find(a => a.id === addon.id)
                        ? 'border-orange-500 bg-orange-500/10'
                        : 'border-zinc-800 bg-zinc-800/50 hover:border-zinc-700'
                    }`}
                  >
                    <span className={adicionaisSelecionados.find(a => a.id === addon.id) ? 'text-white' : 'text-zinc-400'}>
                      {addon.nome}
                    </span>
                    <span className="text-orange-500 font-bold">+ R$ {addon.preco.toFixed(2)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Observations */}
          <div className="space-y-2">
            <h3 className="text-lg font-bold">Observações</h3>
            <textarea 
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
              placeholder="Ex: Sem cebola, bem passado, etc."
              className="w-full bg-zinc-800 border border-zinc-700 rounded-2xl p-4 text-white focus:outline-none focus:border-orange-500 h-24 resize-none text-base"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-zinc-800 flex items-center gap-4">
          <div className="flex items-center bg-zinc-800 rounded-2xl p-1">
            <button 
              onClick={() => setQuantidade(q => Math.max(1, q - 1))}
              className="w-12 h-12 flex items-center justify-center hover:text-orange-500 transition-colors"
            >
              <Minus className="w-6 h-6" />
            </button>
            <span className="w-12 text-center font-bold text-lg">{quantidade}</span>
            <button 
              onClick={() => setQuantidade(q => q + 1)}
              className="w-12 h-12 flex items-center justify-center hover:text-orange-500 transition-colors"
            >
              <Plus className="w-6 h-6" />
            </button>
          </div>
          <button 
            onClick={handleAddToCart}
            className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all"
          >
            <ShoppingBag className="w-5 h-5" />
            Adicionar • R$ {(precoFinal * quantidade).toFixed(2)}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
