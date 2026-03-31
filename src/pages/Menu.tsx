import { 
  ShoppingBag, Plus, Minus, Search, Filter, Star, Clock, MapPin, 
  Trash2, X, AlertCircle, CheckCircle2, Percent, Tag, Info, ChevronRight, ArrowLeft,
  ShoppingCart, Truck, Heart
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import React, { useState, useMemo, useEffect } from "react";
import { Link, useParams, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart, Product, CartItem } from "../context/CartContext";
import { useStore } from "../context/StoreContext";
import ProductModal from "../components/ProductModal";

export default function Menu() {
  const { slug } = useParams<{ slug: string }>();
  const { cart, total, addItem, removeItem, updateQuantity, clearCart } = useCart();
  const { user, logout } = useAuth();
  const { getStoreBySlug, addOrderToStore } = useStore();
  
  const store = useMemo(() => getStoreBySlug(slug || ""), [slug, getStoreBySlug]);
  const settings = store?.settings;
  const products = store?.products || [];

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isConfirmingClear, setIsConfirmingClear] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activeCategory, setActiveCategory] = useState("Tudo");
  const [isOrderSuccess, setIsOrderSuccess] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [coupon, setCoupon] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [mockDistance, setMockDistance] = useState(3.5); // Mock distance for PRD 06
  const [lastOrder, setLastOrder] = useState<CartItem[] | null>(() => {
    const saved = localStorage.getItem("lastOrder");
    return saved ? JSON.parse(saved) : null;
  });
  const [favorites, setFavorites] = useState<number[]>(() => {
    const saved = localStorage.getItem("favorites");
    return saved ? JSON.parse(saved) : [];
  });
  const [currentOrderStatus, setCurrentOrderStatus] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<"cart" | "checkout">("cart");
  const [address, setAddress] = useState({
    street: "",
    number: "",
    complement: "",
    neighborhood: "",
    reference: ""
  });
  const [paymentMethod, setPaymentMethod] = useState<string>("");
  const [needsChange, setNeedsChange] = useState<boolean | null>(null);
  const [changeValue, setChangeValue] = useState("");

  useEffect(() => {
    if (isOrderSuccess) {
      setCurrentOrderStatus("novo");
      const t1 = setTimeout(() => setCurrentOrderStatus("aceito"), 5000);
      const t2 = setTimeout(() => setCurrentOrderStatus("preparo"), 15000);
      const t3 = setTimeout(() => setCurrentOrderStatus("entrega"), 30000);
      const t4 = setTimeout(() => setCurrentOrderStatus("concluido"), 45000);
      return () => {
        [t1, t2, t3, t4].forEach(clearTimeout);
      };
    } else {
      setCurrentOrderStatus(null);
    }
  }, [isOrderSuccess]);

  useEffect(() => {
    localStorage.setItem("favorites", JSON.stringify(favorites));
  }, [favorites]);

  const deliveryFee = useMemo(() => {
    if (!settings) return 0;
    if (settings.tipoTaxa === "fixa") {
      return settings.valorTaxa;
    } else {
      return mockDistance * settings.valorTaxa;
    }
  }, [settings, mockDistance]);

  const finalTotal = useMemo(() => {
    let t = total;
    if (appliedCoupon) {
      t = t * (1 - appliedCoupon.discount / 100);
    }
    return t + deliveryFee;
  }, [total, appliedCoupon, deliveryFee]);

  const isOutsideRadius = settings ? mockDistance > settings.raioEntrega : false;

  const handleApplyCoupon = () => {
    if (coupon.toUpperCase() === "PRIMEIRACOMPRA") {
      setAppliedCoupon({ code: "PRIMEIRACOMPRA", discount: 15 });
      setCoupon("");
    } else if (coupon.toUpperCase() === "BURGER10") {
      setAppliedCoupon({ code: "BURGER10", discount: 10 });
      setCoupon("");
    } else {
      alert("Cupom inválido");
    }
  };

  const handleRepeatOrder = () => {
    if (!lastOrder) return;
    lastOrder.forEach(item => {
      addItem({ ...item, cartId: Math.random().toString(36).substr(2, 9) });
    });
    setIsCartOpen(true);
  };

  const toggleFavorite = (e: React.MouseEvent, productId: number) => {
    e.stopPropagation();
    setFavorites(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId) 
        : [...prev, productId]
    );
  };

  if (!store || !settings) {
    return <Navigate to="/" replace />;
  }

  const categories = useMemo(() => ["Tudo", ...new Set(products.map(p => p.categoria))], [products]);

  const filteredProducts = useMemo(() => {
    let filtered = activeCategory === "Tudo" 
      ? products 
      : products.filter(p => p.categoria === activeCategory);
    
    if (searchTerm) {
      filtered = filtered.filter(p => 
        p.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    return filtered;
  }, [products, activeCategory, searchTerm]);

  const handleQuickAdd = (e: React.MouseEvent, p: Product) => {
    e.stopPropagation();
    
    if (p.tipo !== "normal") {
      setSelectedProduct(p);
      return;
    }

    let precoFinal = p.preco;
    if (p.promocao) {
      if (p.promocao.tipo === "percentual") {
        precoFinal = p.preco * (1 - p.promocao.valor/100);
      } else {
        precoFinal = p.preco - p.promocao.valor;
      }
    }

    const cartItem: CartItem = {
      ...p,
      cartId: Math.random().toString(36).substr(2, 9),
      quantidade: 1,
      precoFinal,
    };

    addItem(cartItem);
  };

  const handleFinalizeOrder = () => {
    if (cart.length === 0 || !slug || isSubmitting) return;

    const itemsList = cart.map(item => {
      let detail = `- ${item.quantidade}x ${item.nome}`;
      if (item.saboresSelecionados && item.saboresSelecionados.length > 0) {
        detail += ` (${item.saboresSelecionados.map(s => s.nome).join(", ")})`;
      }
      if (item.adicionaisSelecionados && item.adicionaisSelecionados.length > 0) {
        detail += ` + Extras: ${item.adicionaisSelecionados.map(a => a.nome).join(", ")}`;
      }
      return detail;
    }).join("\n");

    let trocoInfo = "Não precisa";
    if (paymentMethod === "Dinheiro" && changeValue) {
      trocoInfo = `Preciso de troco para R$ ${changeValue}`;
    }

    const mensagem = `
🍔 *NOVO PEDIDO* 🍔

🧾 *Itens:*
${itemsList}

--------------------------
💰 *Subtotal:* R$ ${total.toFixed(2)}
🚀 *Entrega:* R$ ${deliveryFee.toFixed(2)}
🔥 *Total:* R$ ${finalTotal.toFixed(2)}
--------------------------

📍 *Endereço:* ${address.street}, ${address.number}
📌 *Bairro:* ${address.neighborhood}
🧭 *Referência:* ${address.reference || "Não informada"}
${address.complement ? `🏠 *Complemento:* ${address.complement}` : ""}

💳 *Pagamento:* ${paymentMethod}
💵 *Troco:* ${trocoInfo}

🚀 *Enviado pelo App*
`;

    const whatsappNumber = settings.whatsapp;
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(mensagem.trim())}`;

    setIsSubmitting(true);

    setTimeout(() => {
      addOrderToStore(slug, {
        cliente: {
          nome: user?.name || "Cliente Anônimo",
          endereco: address,
          pagamento: paymentMethod
        },
        items: cart,
        total: finalTotal,
        distancia: mockDistance,
        valorEntrega: deliveryFee,
      });

      localStorage.setItem("lastOrder", JSON.stringify(cart));
      setLastOrder(cart);
      clearCart();
      setAppliedCoupon(null);
      setIsCartOpen(false);
      setCheckoutStep("cart");
      setIsOrderSuccess(true);
      setIsSubmitting(false);
      
      window.open(url, "_blank");
      
      setTimeout(() => setIsOrderSuccess(false), 5000);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#0A0A0A]/80 backdrop-blur-md border-b border-zinc-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="p-2 hover:bg-zinc-900 rounded-full transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <img src={settings.logo} alt="Logo" className="w-10 h-10 rounded-xl object-cover" />
            <span className="text-2xl font-bold tracking-tighter uppercase">{settings.nome}</span>
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-4">
                <Link to={`/${slug}/${user.tipo}`} className="text-sm font-medium hover:text-orange-500 transition-colors">
                  Dashboard
                </Link>
                <button onClick={logout} className="text-sm text-zinc-500 hover:text-white transition-colors">
                  Sair
                </button>
              </div>
            ) : (
              <Link to={`/${slug}/login`} className="text-sm font-medium bg-zinc-900 px-4 py-2 rounded-full hover:bg-zinc-800 transition-colors">
                Entrar
              </Link>
            )}
            
            <button 
              onClick={() => setIsCartOpen(true)}
              className="relative p-3 hover:bg-zinc-900 rounded-full transition-colors"
            >
              <ShoppingBag className="w-7 h-7" />
              {cart.length > 0 && (
                <span className="absolute top-1 right-1 w-5 h-5 bg-orange-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-[#0A0A0A]">
                  {cart.reduce((acc, item) => acc + item.quantidade, 0)}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 space-y-8 pb-32">
        {/* Store Banner & Info */}
        <section className="space-y-6">
          <div className="relative h-48 md:h-80 rounded-[2rem] overflow-hidden">
            <img 
              src={settings.banner} 
              alt="Banner" 
              className="w-full h-full object-cover opacity-60"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-transparent" />
          </div>
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 -mt-12 sm:-mt-16 relative px-4 sm:px-8">
            <div className="flex items-end gap-4 sm:gap-6">
              <img 
                src={settings.logo} 
                className="w-20 h-20 sm:w-24 sm:h-24 md:w-32 md:h-32 rounded-2xl sm:rounded-3xl border-4 border-[#0A0A0A] shadow-2xl object-cover" 
                alt="Logo" 
              />
              <div className="pb-2">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                  <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold tracking-tight">{settings.nome}</h1>
                  <span className={`w-fit px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${settings.aberto ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                    {settings.aberto ? 'Aberto' : 'Fechado'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-zinc-400 mt-2 text-xs sm:text-sm md:text-base">
                  <span className="flex items-center gap-1"><Star className="w-4 h-4 text-yellow-500 fill-yellow-500" /> 4.9 (500+)</span>
                  <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {settings.tempoPreparo}</span>
                  <span className="flex items-center gap-1"><Truck className="w-4 h-4" /> R$ {settings.taxaEntrega.toFixed(2)}</span>
                  {settings.aceitaRetirada && <span className="flex items-center gap-1"><ShoppingBag className="w-4 h-4" /> Retirada</span>}
                </div>
                <button 
                  onClick={() => document.getElementById("menu-content")?.scrollIntoView({ behavior: "smooth", block: "start" })}
                  className="mt-6 bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 px-8 rounded-2xl flex items-center gap-2 transition-all shadow-lg shadow-orange-500/20 md:hidden"
                >
                  Ver Cardápio
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Search & Filter */}
        <div id="menu-content" className="flex flex-col md:flex-row gap-4 scroll-mt-24">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
            <input 
              type="text" 
              placeholder="O que você quer comer hoje?"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:border-orange-500 transition-colors text-base"
            />
          </div>
          <button className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl hover:bg-zinc-800 transition-colors">
            <Filter className="w-6 h-6" />
          </button>
        </div>

        {/* Categories */}
        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map((cat) => (
            <button 
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-8 py-4 rounded-2xl whitespace-nowrap font-bold transition-all ${
                activeCategory === cat 
                  ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20' 
                  : 'bg-zinc-900 text-zinc-500 hover:text-white hover:bg-zinc-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((p) => (
            <motion.div 
              key={p.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ y: -8 }}
              onClick={() => setSelectedProduct(p)}
              className="bg-zinc-900/40 border border-zinc-800/50 rounded-[2rem] overflow-hidden group cursor-pointer hover:border-orange-500/30 transition-all duration-500 flex flex-col h-full"
            >
              <div className="aspect-[4/3] relative overflow-hidden">
                <img 
                  src={p.image} 
                  alt={p.nome} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
                {p.promocao && (
                  <div className="absolute top-4 left-4 bg-orange-500 text-white text-xs font-black px-3 py-1.5 rounded-full shadow-lg">
                    {p.promocao.tipo === "percentual" ? `${p.promocao.valor}% OFF` : `R$ ${p.promocao.valor} OFF`}
                  </div>
                )}
                <button 
                  onClick={(e) => toggleFavorite(e, p.id)}
                  className="absolute top-4 right-4 w-10 h-10 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center hover:bg-black/60 transition-colors z-10"
                >
                  <Heart className={`w-5 h-5 ${favorites.includes(p.id) ? 'fill-red-500 text-red-500' : 'text-white'}`} />
                </button>
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                  <span className="text-white font-bold text-sm">Ver Detalhes</span>
                </div>
              </div>
              <div className="p-6 space-y-3">
                <div className="flex justify-between items-start">
                  <h3 className="font-bold text-lg leading-tight">{p.nome}</h3>
                </div>
                <p className="text-zinc-500 text-sm line-clamp-2 leading-relaxed">{p.description}</p>
                <div className="flex items-center justify-between pt-2">
                  <div className="flex flex-col">
                    {p.promocao && (
                      <span className="text-xs text-zinc-600 line-through">R$ {p.preco.toFixed(2)}</span>
                    )}
                    <span className="text-orange-500 font-black text-xl">
                      R$ {(p.promocao 
                        ? (p.promocao.tipo === "percentual" ? p.preco * (1 - p.promocao.valor/100) : p.preco - p.promocao.valor) 
                        : p.preco).toFixed(2)}
                    </span>
                  </div>
                  <div 
                    onClick={(e) => handleQuickAdd(e, p)}
                    className="w-10 h-10 bg-zinc-800 rounded-xl flex items-center justify-center group-hover:bg-orange-500 transition-colors cursor-pointer"
                  >
                    <Plus className="w-5 h-5 group-hover:text-white" />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </main>

      {/* Product Detail Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <ProductModal 
            product={selectedProduct} 
            onClose={() => setSelectedProduct(null)} 
          />
        )}
      </AnimatePresence>

      {/* Cart Sidebar */}
      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[50]"
            />
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              className="fixed right-0 top-0 bottom-0 w-full sm:max-w-md bg-[#0A0A0A] border-l border-zinc-800 z-[60] flex flex-col"
            >
              <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  {checkoutStep === "checkout" && (
                    <button 
                      onClick={() => setCheckoutStep("cart")}
                      className="p-2 hover:bg-zinc-900 rounded-full transition-colors"
                    >
                      <ArrowLeft className="w-5 h-5" />
                    </button>
                  )}
                  <h2 className="text-2xl font-bold">
                    {checkoutStep === "cart" ? "Seu Carrinho" : "Finalizar Pedido"}
                  </h2>
                  {cart.length > 0 && checkoutStep === "cart" && (
                    <button 
                      onClick={() => setIsConfirmingClear(true)}
                      className="text-xs text-zinc-500 hover:text-red-500 transition-colors uppercase tracking-widest font-bold"
                    >
                      Limpar
                    </button>
                  )}
                </div>
                <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-zinc-900 rounded-full transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {checkoutStep === "cart" ? (
                  cart.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-zinc-500 space-y-6">
                      <ShoppingBag className="w-16 h-16 opacity-20" />
                      <div className="text-center">
                        <p className="font-bold">Seu carrinho está vazio</p>
                        <p className="text-sm">Adicione itens para começar</p>
                      </div>
                      {lastOrder && (
                        <button 
                          onClick={handleRepeatOrder}
                          className="flex items-center gap-2 text-orange-500 font-bold hover:text-orange-400 transition-colors"
                        >
                          <Tag className="w-4 h-4" />
                          Repetir último pedido
                        </button>
                      )}
                    </div>
                  ) : (
                    <>
                      {lastOrder && (
                        <button 
                          onClick={handleRepeatOrder}
                          className="w-full flex items-center justify-center gap-2 py-3 bg-orange-500/10 text-orange-500 rounded-2xl font-bold text-sm hover:bg-orange-500/20 transition-all border border-orange-500/20 mb-6"
                        >
                          <Tag className="w-4 h-4" />
                          Repetir último pedido
                        </button>
                      )}
                      <div className="space-y-6">
                        {cart.map((item) => (
                          <div key={item.cartId} className="flex gap-4 items-start">
                            <img src={item.image} className="w-20 h-20 rounded-2xl object-cover" alt={item.nome} />
                            <div className="flex-1 space-y-1">
                              <h4 className="font-bold leading-tight">{item.nome}</h4>
                              {item.saboresSelecionados && item.saboresSelecionados.length > 0 && (
                                <p className="text-xs text-zinc-500">Sabores: {item.saboresSelecionados.map(s => s.nome).join(", ")}</p>
                              )}
                              {item.adicionaisSelecionados && item.adicionaisSelecionados.length > 0 && (
                                <p className="text-xs text-zinc-500">Extras: {item.adicionaisSelecionados.map(a => a.nome).join(", ")}</p>
                              )}
                              {item.observacao && (
                                <p className="text-xs italic text-zinc-600">"{item.observacao}"</p>
                              )}
                              <div className="flex items-center justify-between mt-2">
                                <span className="text-orange-500 font-bold">R$ {(item.precoFinal * item.quantidade).toFixed(2)}</span>
                                <div className="flex items-center bg-zinc-900 rounded-lg p-1">
                                  <button onClick={() => updateQuantity(item.cartId, -1)} className="p-2 hover:text-orange-500"><Minus className="w-4 h-4" /></button>
                                  <span className="w-8 text-center text-sm font-bold">{item.quantidade}</span>
                                  <button onClick={() => updateQuantity(item.cartId, 1)} className="p-2 hover:text-orange-500"><Plus className="w-4 h-4" /></button>
                                </div>
                              </div>
                            </div>
                            <button 
                              onClick={() => removeItem(item.cartId)}
                              className="p-1 text-zinc-700 hover:text-red-500 transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>

                      <div className="pt-6 border-t border-zinc-800 space-y-4">
                        <h4 className="font-bold text-sm uppercase tracking-widest text-zinc-500">Cupom de Desconto</h4>
                        {appliedCoupon ? (
                          <div className="bg-green-500/10 border border-green-500/30 p-4 rounded-2xl flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <Tag className="w-5 h-5 text-green-500" />
                              <div>
                                <p className="font-bold text-green-500">{appliedCoupon.code}</p>
                                <p className="text-xs text-green-500/70">{appliedCoupon.discount}% de desconto aplicado</p>
                              </div>
                            </div>
                            <button 
                              onClick={() => setAppliedCoupon(null)}
                              className="text-zinc-500 hover:text-white transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex gap-2">
                            <input 
                              type="text" 
                              placeholder="Código do cupom"
                              value={coupon}
                              onChange={(e) => setCoupon(e.target.value)}
                              className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-orange-500"
                            />
                            <button 
                              onClick={handleApplyCoupon}
                              className="bg-zinc-800 hover:bg-zinc-700 px-4 py-2 rounded-xl text-sm font-bold transition-colors"
                            >
                              Aplicar
                            </button>
                          </div>
                        )}
                      </div>
                    </>
                  )
                ) : (
                  <div className="space-y-8">
                    <div className="space-y-4">
                      <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        Endereço de Entrega
                      </h3>
                      <div className="grid grid-cols-4 gap-3">
                        <div className="col-span-3">
                          <input 
                            type="text" 
                            placeholder="Rua / Avenida"
                            value={address.street}
                            onChange={(e) => setAddress({...address, street: e.target.value})}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-base focus:outline-none focus:border-orange-500"
                          />
                        </div>
                        <div className="col-span-1">
                          <input 
                            type="text" 
                            placeholder="Nº"
                            value={address.number}
                            onChange={(e) => setAddress({...address, number: e.target.value})}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-base focus:outline-none focus:border-orange-500"
                          />
                        </div>
                        <div className="col-span-2">
                          <input 
                            type="text" 
                            placeholder="Bairro"
                            value={address.neighborhood}
                            onChange={(e) => setAddress({...address, neighborhood: e.target.value})}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-base focus:outline-none focus:border-orange-500"
                          />
                        </div>
                        <div className="col-span-2">
                          <input 
                            type="text" 
                            placeholder="Complemento"
                            value={address.complement}
                            onChange={(e) => setAddress({...address, complement: e.target.value})}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-base focus:outline-none focus:border-orange-500"
                          />
                        </div>
                        <div className="col-span-4">
                          <input 
                            type="text" 
                            placeholder="Ponto de Referência"
                            value={address.reference}
                            onChange={(e) => setAddress({...address, reference: e.target.value})}
                            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-base focus:outline-none focus:border-orange-500"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
                        <Truck className="w-4 h-4" />
                        Forma de Pagamento
                      </h3>
                      <div className="grid grid-cols-3 gap-2">
                        {["Pix", "Dinheiro", "Cartão"].map(method => (
                          <button
                            key={method}
                            onClick={() => setPaymentMethod(method)}
                            className={`py-3 rounded-xl border font-bold text-sm transition-all ${
                              paymentMethod === method 
                                ? 'bg-orange-500 border-orange-500 text-white' 
                                : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:border-zinc-700'
                            }`}
                          >
                            {method}
                          </button>
                        ))}
                      </div>

                      {paymentMethod === "Dinheiro" && (
                        <motion.div 
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="space-y-4"
                        >
                          <p className="text-xs font-bold text-zinc-500">Precisa de troco?</p>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => {
                                setNeedsChange(false);
                                setChangeValue("");
                              }}
                              className={`py-2 rounded-xl border font-bold text-sm transition-all ${
                                needsChange === false 
                                  ? 'bg-zinc-800 border-zinc-700 text-white' 
                                  : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                              }`}
                            >
                              Não
                            </button>
                            <button
                              onClick={() => setNeedsChange(true)}
                              className={`py-2 rounded-xl border font-bold text-sm transition-all ${
                                needsChange === true 
                                  ? 'bg-zinc-800 border-zinc-700 text-white' 
                                  : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                              }`}
                            >
                              Sim
                            </button>
                          </div>
                          
                          {needsChange === true && (
                            <motion.div
                              initial={{ opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                            >
                              <input 
                                type="text" 
                                placeholder="Troco para quanto? (Ex: 100)"
                                value={changeValue}
                                onChange={(e) => setChangeValue(e.target.value)}
                                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-base focus:outline-none focus:border-orange-500"
                              />
                            </motion.div>
                          )}
                        </motion.div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="p-6 border-t border-zinc-800 space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-zinc-500">
                    <span>Subtotal</span>
                    <span>R$ {total.toFixed(2)}</span>
                  </div>
                  {appliedCoupon && (
                    <div className="flex justify-between text-sm text-green-500">
                      <span>Desconto ({appliedCoupon.discount}%)</span>
                      <span>- R$ {(total * appliedCoupon.discount / 100).toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm text-zinc-400">
                    <span>Taxa de Entrega ({mockDistance.toFixed(1)} km)</span>
                    <span>R$ {deliveryFee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-lg">
                    <span className="text-zinc-400">Total</span>
                    <span className="font-bold text-2xl">R$ {finalTotal.toFixed(2)}</span>
                  </div>
                </div>

                {isOutsideRadius && (
                  <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-2xl flex items-center gap-3 text-red-500 mb-4">
                    <MapPin className="w-5 h-5" />
                    <span className="font-bold text-sm">Fora da área de entrega ({settings.raioEntrega}km)</span>
                  </div>
                )}

                {/* Simulation Slider for PRD 06 Testing */}
                <div className="bg-zinc-800/50 p-4 rounded-2xl space-y-2 mb-4">
                  <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                    <span>Simular Distância</span>
                    <span>{mockDistance.toFixed(1)} km</span>
                  </div>
                  <input 
                    type="range" 
                    min="0.5" 
                    max="15" 
                    step="0.5"
                    value={mockDistance}
                    onChange={(e) => setMockDistance(parseFloat(e.target.value))}
                    className="w-full accent-orange-500"
                  />
                </div>

                <div className="flex flex-col gap-3">
                  {checkoutStep === "cart" ? (
                    <button 
                      disabled={cart.length === 0 || !settings.aberto}
                      onClick={() => setCheckoutStep("checkout")}
                      className={`w-full py-5 font-bold rounded-2xl transition-all text-lg flex items-center justify-center gap-2 ${
                        settings.aberto 
                          ? 'bg-orange-500 text-white hover:bg-orange-600 shadow-lg shadow-orange-500/20' 
                          : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                      } disabled:opacity-50`}
                    >
                      {settings.aberto ? 'Finalizar Pedido' : 'Loja Fechada'}
                    </button>
                  ) : (
                    <button 
                      disabled={!address.street || !address.number || !address.neighborhood || !paymentMethod || (paymentMethod === "Dinheiro" && needsChange === null) || (needsChange === true && !changeValue) || isSubmitting || isOutsideRadius}
                      onClick={handleFinalizeOrder}
                      className="w-full py-5 bg-green-500 text-white font-bold rounded-2xl hover:bg-green-600 shadow-lg shadow-green-500/20 transition-all text-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? (
                        <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          <ShoppingCart className="w-5 h-5" />
                          {isOutsideRadius ? 'Fora do Raio' : 'Enviar Pedido via WhatsApp'}
                        </>
                      )}
                    </button>
                  )}
                  <button 
                    onClick={() => setIsCartOpen(false)}
                    className="w-full py-4 bg-zinc-900 text-zinc-400 font-bold rounded-2xl hover:bg-zinc-800 transition-all border border-zinc-800"
                  >
                    Continuar Comprando
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Confirmation Dialog */}
      <AnimatePresence>
        {isConfirmingClear && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-md z-[70] flex items-center justify-center p-6"
            >
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-zinc-900 border border-zinc-800 p-8 rounded-3xl max-w-sm w-full text-center space-y-6"
              >
                <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto">
                  <ShoppingBag className="w-8 h-8 text-red-500" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold">Limpar Carrinho?</h3>
                  <p className="text-zinc-400 text-sm">Isso removerá todos os itens que você adicionou. Esta ação não pode ser desfeita.</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => setIsConfirmingClear(false)}
                    className="py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 transition-colors font-bold"
                  >
                    Cancelar
                  </button>
                  <button 
                    onClick={() => {
                      clearCart();
                      setIsConfirmingClear(false);
                    }}
                    className="py-3 rounded-xl bg-red-500 hover:bg-red-600 transition-colors font-bold"
                  >
                    Limpar Tudo
                  </button>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      {/* Floating Cart Bar */}
      <AnimatePresence>
        {!isCartOpen && (
          <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-0 left-0 right-0 z-40 p-4 md:bottom-6 md:left-auto md:right-12 md:w-96 md:p-0"
          >
            <button 
              onClick={() => setIsCartOpen(true)}
              className={`w-full p-4 md:p-5 rounded-2xl md:rounded-3xl shadow-2xl flex items-center justify-between group transition-all ${
                cart.length > 0 
                  ? 'bg-orange-500 text-white hover:bg-orange-600 shadow-orange-500/30' 
                  : 'bg-zinc-900 text-zinc-400 border border-zinc-800 hover:bg-zinc-800 shadow-black/50'
              }`}
            >
              <div className="flex items-center gap-3 md:gap-4">
                <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform ${
                  cart.length > 0 ? 'bg-white/20' : 'bg-zinc-800'
                }`}>
                  <ShoppingCart className={`w-5 h-5 md:w-6 md:h-6 ${cart.length > 0 ? 'text-white' : 'text-zinc-500'}`} />
                </div>
                <div className="text-left">
                  <p className="text-[10px] md:text-xs font-bold uppercase tracking-widest opacity-80">
                    {cart.length > 0 ? 'Ver Carrinho' : 'Carrinho Vazio'}
                  </p>
                  <p className="text-sm md:text-lg font-black">
                    {cart.reduce((acc, item) => acc + item.quantidade, 0)} Itens
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] md:text-xs font-bold uppercase tracking-widest opacity-80">Total</p>
                <p className={`text-sm md:text-lg font-black ${cart.length > 0 ? 'text-white' : 'text-zinc-500'}`}>
                  R$ {total.toFixed(2)}
                </p>
              </div>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Order Status Tracker */}
      <AnimatePresence>
        {isOrderSuccess && currentOrderStatus && (
          <motion.div 
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed bottom-24 left-4 right-4 z-[100]"
          >
            <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-[2.5rem] shadow-2xl space-y-6">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-orange-500/10 rounded-2xl flex items-center justify-center text-orange-500">
                    <Truck className="w-7 h-7" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-white">Seu pedido está a caminho!</h4>
                    <p className="text-xs text-zinc-500 uppercase tracking-widest font-bold">Pedido #{Math.floor(Math.random() * 10000)}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsOrderSuccess(false)}
                  className="w-10 h-10 bg-zinc-800 rounded-xl flex items-center justify-center text-zinc-500 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Progress Bar */}
              <div className="relative h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: "0%" }}
                  animate={{ 
                    width: currentOrderStatus === "novo" ? "20%" : 
                           currentOrderStatus === "aceito" ? "40%" : 
                           currentOrderStatus === "preparo" ? "60%" : 
                           currentOrderStatus === "entrega" ? "80%" : "100%" 
                  }}
                  className="absolute inset-0 bg-orange-500"
                />
              </div>

              <div className="grid grid-cols-5 gap-2">
                {[
                  { id: "novo", label: "Novo", icon: ShoppingBag },
                  { id: "aceito", label: "Aceito", icon: CheckCircle2 },
                  { id: "preparo", label: "Preparo", icon: Clock },
                  { id: "entrega", label: "Rota", icon: Truck },
                  { id: "concluido", label: "Fim", icon: Star }
                ].map((step, idx) => {
                  const statuses = ["novo", "aceito", "preparo", "entrega", "concluido"];
                  const currentIndex = statuses.indexOf(currentOrderStatus || "");
                  const isActive = currentOrderStatus === step.id;
                  const isPast = currentIndex >= idx;
                  
                  return (
                    <div key={step.id} className="flex flex-col items-center gap-2">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-500 ${
                        isActive ? 'bg-orange-500 text-white scale-110 shadow-lg shadow-orange-500/20' : 
                        isPast ? 'bg-orange-500/20 text-orange-500' : 'bg-zinc-800 text-zinc-600'
                      }`}>
                        <step.icon className="w-5 h-5" />
                      </div>
                      <span className={`text-[10px] font-bold uppercase tracking-tighter ${
                        isActive ? 'text-orange-500' : isPast ? 'text-zinc-400' : 'text-zinc-600'
                      }`}>
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 flex gap-3">
                <button 
                  onClick={() => {
                    const message = `Olá! Gostaria de saber o status do meu pedido #${Math.floor(Math.random() * 10000)}.`;
                    window.open(`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(message)}`, "_blank");
                  }}
                  className="flex-1 bg-[#25D366] hover:bg-[#128C7E] text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all"
                >
                  <ShoppingCart className="w-5 h-5" />
                  WhatsApp
                </button>
                {currentOrderStatus === "concluido" && (
                  <button 
                    onClick={() => setIsOrderSuccess(false)}
                    className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 rounded-2xl transition-all"
                  >
                    Avaliar Pedido
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
