import { createContext, useContext, useState, ReactNode } from "react";
import { Product, CartItem } from "./CartContext";

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  status: "novo" | "aceito" | "preparo" | "pronto" | "entrega" | "concluido" | "cancelado";
  data: string;
  cliente: {
    nome: string;
    endereco?: string | {
      street: string;
      number: string;
      neighborhood: string;
      complement?: string;
      reference?: string;
    };
    telefone?: string;
    pagamento?: string;
  };
  entregadorId?: string;
  distancia?: number; // km
  valorEntrega?: number;
  agendadoPara?: string; // ISO string
}

export interface DeliveryDriver {
  id: string;
  nome: string;
  tipo: "rotativo" | "fixo";
  status: "online" | "offline";
  pedidosAtuais: string[]; // IDs dos pedidos
  historicoPedidos: string[];
  horarioTrabalho: {
    inicio: string; // "08:00"
    fim: string; // "22:00"
    dias: number[]; // [0, 1, 2, 3, 4, 5, 6] (dom-sab)
  };
  limitePedidos: number;
}

interface StoreSettings {
  nome: string;
  descricao: string;
  categoria: string;
  corPrincipal: string;
  logo: string;
  banner: string;
  horario: string;
  aberto: boolean;
  taxaEntrega: number;
  raioEntrega: number;
  tipoTaxa: "fixa" | "dinamica";
  valorTaxa: number;
  tipoEntregador: "fixo" | "rotativo";
  tempoPreparo: string;
  aceitaRetirada: boolean;
  whatsapp: string;
}

export interface Promotion {
  id: string;
  nome: string;
  tipo: "percentual" | "fixo" | "combo";
  valor: number;
  ativa: boolean;
  horarioInicio?: string;
  horarioFim?: string;
  produtosIds?: number[];
}

export interface Store {
  id: string;
  slug: string;
  settings: StoreSettings;
  products: Product[];
  orders: Order[];
  promocoes: Promotion[];
  entregadores: DeliveryDriver[];
}

interface StoreContextType {
  stores: Store[];
  getStoreBySlug: (slug: string) => Store | undefined;
  updateStoreSettings: (slug: string, newSettings: Partial<StoreSettings>) => void;
  addOrderToStore: (slug: string, order: Omit<Order, "id" | "data" | "status">) => void;
  updateOrderStatus: (slug: string, orderId: string, status: Order["status"]) => void;
  addProductToStore: (slug: string, product: Omit<Product, "id">) => void;
  updateProductInStore: (slug: string, productId: number, product: Partial<Product>) => void;
  deleteProductFromStore: (slug: string, productId: number) => void;
  toggleStoreStatus: (slug: string) => void;
  addPromotionToStore: (slug: string, promotion: Omit<Promotion, "id">) => void;
  updatePromotionInStore: (slug: string, promoId: string, updatedPromo: Partial<Promotion>) => void;
  deletePromotionFromStore: (slug: string, promoId: string) => void;
  // Delivery Driver functions
  addDriverToStore: (slug: string, driver: Omit<DeliveryDriver, "id" | "pedidosAtuais" | "historicoPedidos">) => void;
  updateDriverStatus: (slug: string, driverId: string, status: DeliveryDriver["status"]) => void;
  assignOrderToDriver: (slug: string, orderId: string, driverId: string) => void;
  completeDelivery: (slug: string, orderId: string, driverId: string) => void;
}

const initialProducts: Product[] = [
  { 
    id: 1, 
    nome: "Classic Cheeseburger", 
    preco: 25, 
    image: "https://picsum.photos/seed/burger1/400/300",
    description: "Hambúrguer artesanal de 180g, queijo cheddar derretido, alface, tomate e molho especial no pão brioche.",
    categoria: "Burgers",
    tipo: "adicionais",
    promocao: { tipo: "percentual", valor: 10 },
    opcoesAdicionais: [
      { id: 101, nome: "Bacon Crocante", preco: 5 },
      { id: 102, nome: "Ovo Frito", preco: 3 },
      { id: 103, nome: "Queijo Extra", preco: 4 }
    ]
  },
  { 
    id: 2, 
    nome: "Pizza Artesanal", 
    preco: 45, 
    image: "https://picsum.photos/seed/pizza1/400/300",
    description: "Nossa famosa pizza de fermentação natural. Escolha até 2 sabores.",
    categoria: "Pizza",
    tipo: "pizza",
    sabores: ["Calabresa", "Margherita", "Portuguesa", "Quatro Queijos", "Frango com Catupiry", "Pepperoni"]
  },
  { 
    id: 3, 
    nome: "Combo Família", 
    preco: 85, 
    image: "https://picsum.photos/seed/combo1/400/300",
    description: "2 Burgers + Batata Grande + Coca 1.5L. O melhor custo benefício.",
    categoria: "Combos",
    tipo: "normal",
    promocao: { tipo: "fixo", valor: 15 }
  },
  { 
    id: 4, 
    nome: "Coca-Cola 350ml", 
    preco: 6, 
    image: "https://picsum.photos/seed/coke/400/300",
    description: "Lata gelada.",
    categoria: "Bebidas",
    tipo: "normal"
  }
];

const initialStores: Store[] = [
  {
    id: "1",
    slug: "foodi-gourmet",
    settings: {
      nome: "Foodi Gourmet",
      descricao: "O melhor da culinária artesanal na sua porta.",
      categoria: "Hambúrgueres & Pizzas",
      corPrincipal: "#F97316",
      logo: "https://picsum.photos/seed/foodilogo/200/200",
      banner: "https://picsum.photos/seed/foodibanner/1200/400",
      horario: "18:00 - 23:00",
      aberto: true,
      taxaEntrega: 7.00,
      raioEntrega: 10,
      tipoTaxa: "fixa",
      valorTaxa: 7.00,
      tipoEntregador: "rotativo",
      tempoPreparo: "30-45 min",
      aceitaRetirada: true,
      whatsapp: "5511999999999",
    },
    products: initialProducts,
    orders: [],
    promocoes: [
      {
        id: "p1",
        nome: "Desconto de Inauguração",
        tipo: "percentual",
        valor: 10,
        ativa: true,
        horarioInicio: "18:00",
        horarioFim: "23:59"
      }
    ],
    entregadores: [],
  },
  {
    id: "2",
    slug: "sushi-master",
    settings: {
      nome: "Sushi Master",
      descricao: "O autêntico sabor do Japão.",
      categoria: "Japonesa",
      corPrincipal: "#EF4444",
      logo: "https://picsum.photos/seed/sushilogo/200/200",
      banner: "https://picsum.photos/seed/sushibanner/1200/400",
      horario: "11:00 - 22:00",
      aberto: true,
      taxaEntrega: 8.00,
      raioEntrega: 8,
      tipoTaxa: "dinamica",
      valorTaxa: 2.50,
      tipoEntregador: "rotativo",
      tempoPreparo: "40-60 min",
      aceitaRetirada: false,
      whatsapp: "5511999999999",
    },
    products: [
      {
        id: 5,
        nome: "Combo Sushi 20 Peças",
        preco: 65,
        image: "https://picsum.photos/seed/sushi1/400/300",
        description: "Mix de sushis variados: salmão, atum e califórnia.",
        categoria: "Combos",
        tipo: "normal"
      }
    ],
    orders: [],
    promocoes: [],
    entregadores: [],
  },
  {
    id: "3",
    slug: "pasta-casa",
    settings: {
      nome: "Pasta Casa",
      descricao: "Massas frescas feitas com amor.",
      categoria: "Italiana",
      corPrincipal: "#10B981",
      logo: "https://picsum.photos/seed/pastalogo/200/200",
      banner: "https://picsum.photos/seed/pastabanner/1200/400",
      horario: "12:00 - 21:00",
      aberto: true,
      taxaEntrega: 6.00,
      raioEntrega: 12,
      tipoTaxa: "fixa",
      valorTaxa: 6.00,
      tipoEntregador: "fixo",
      tempoPreparo: "35-50 min",
      aceitaRetirada: true,
      whatsapp: "5511999999999",
    },
    products: [
      {
        id: 6,
        nome: "Lasanha Bolonhesa",
        preco: 38,
        image: "https://picsum.photos/seed/pasta1/400/300",
        description: "Lasanha clássica com molho artesanal e muito queijo.",
        categoria: "Massas",
        tipo: "normal"
      }
    ],
    orders: [],
    promocoes: [],
    entregadores: [],
  },
  {
    id: "4",
    slug: "burger-house",
    settings: {
      nome: "Burger House",
      descricao: "Hambúrgueres suculentos e pizzas artesanais.",
      categoria: "Hambúrgueres & Pizzas",
      corPrincipal: "#F59E0B",
      logo: "https://picsum.photos/seed/burgerhouse/200/200",
      banner: "https://picsum.photos/seed/burgerbanner/1200/400",
      horario: "18:00 - 23:30",
      aberto: true,
      taxaEntrega: 5.00,
      raioEntrega: 5,
      tipoTaxa: "dinamica",
      valorTaxa: 2.00,
      tipoEntregador: "fixo",
      tempoPreparo: "25-40 min",
      aceitaRetirada: true,
      whatsapp: "5511999999999",
    },
    products: [
      {
        id: 10,
        nome: "Hambúrguer Clássico",
        preco: 20,
        image: "https://picsum.photos/seed/classic/400/300",
        description: "Hambúrguer de 150g, alface, tomate e molho especial.",
        categoria: "Burgers",
        tipo: "adicionais",
        promocao: { tipo: "percentual", valor: 10 },
        opcoesAdicionais: [
          { id: 201, nome: "Queijo Extra", preco: 5 },
          { id: 202, nome: "Bacon", preco: 7 }
        ]
      },
      {
        id: 11,
        nome: "Pizza Grande",
        preco: 0,
        image: "https://picsum.photos/seed/pizza-house/400/300",
        description: "Escolha dois sabores para sua pizza meio a meio.",
        categoria: "Pizzas",
        tipo: "pizza",
        opcoesSabores: [
          { nome: "Calabresa", preco: 50 },
          { nome: "Frango", preco: 60 },
          { nome: "Margherita", preco: 45 },
          { nome: "Portuguesa", preco: 55 }
        ]
      }
    ],
    orders: [
      {
        id: "ORDER-1",
        items: [],
        total: 50,
        status: "novo",
        data: new Date().toISOString(),
        cliente: { nome: "Maria", endereco: "Rua das Flores, 123", telefone: "11999999999" },
        distancia: 5,
        valorEntrega: 10
      },
      {
        id: "ORDER-2",
        items: [],
        total: 75,
        status: "novo",
        data: new Date().toISOString(),
        cliente: { nome: "José", endereco: "Av. Principal, 456", telefone: "11888888888" },
        distancia: 2.5,
        valorEntrega: 5,
        agendadoPara: new Date(Date.now() + 3600000).toISOString() // 1 hour from now
      }
    ],
    promocoes: [],
    entregadores: [
      {
        id: "DRIVER-1",
        nome: "João",
        tipo: "rotativo",
        status: "online",
        pedidosAtuais: [],
        historicoPedidos: [],
        horarioTrabalho: { inicio: "08:00", fim: "22:00", dias: [0, 1, 2, 3, 4, 5, 6] },
        limitePedidos: 3
      },
      {
        id: "DRIVER-2",
        nome: "Carlos",
        tipo: "fixo",
        status: "online",
        pedidosAtuais: [],
        historicoPedidos: [],
        horarioTrabalho: { inicio: "10:00", fim: "20:00", dias: [1, 2, 3, 4, 5] },
        limitePedidos: 1
      }
    ]
  }
];

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [stores, setStores] = useState<Store[]>(initialStores);

  const getStoreBySlug = (slug: string) => stores.find(s => s.slug === slug);

  const updateStoreSettings = (slug: string, newSettings: Partial<StoreSettings>) => {
    setStores(prev => prev.map(s => 
      s.slug === slug ? { ...s, settings: { ...s.settings, ...newSettings } } : s
    ));
  };

  const addOrderToStore = (slug: string, orderData: Omit<Order, "id" | "data" | "status">) => {
    // Validation: Block empty cart or invalid price
    if (!orderData.items || orderData.items.length === 0) {
      console.error("Tentativa de criar pedido com carrinho vazio.");
      return;
    }
    if (orderData.total <= 0) {
      console.error("Tentativa de criar pedido com valor inválido.");
      return;
    }

    const newOrder: Order = {
      ...orderData,
      id: Math.random().toString(36).substr(2, 9).toUpperCase(),
      data: new Date().toISOString(),
      status: "novo",
    };
    setStores(prev => prev.map(s => {
      if (s.slug !== slug) return s;

      // If store is closed, block order (extra safety)
      if (!s.settings.aberto) {
        console.error("Tentativa de criar pedido em loja fechada.");
        return s;
      }

      // Radius check (extra safety)
      if (orderData.distancia && orderData.distancia > s.settings.raioEntrega) {
        console.error("Tentativa de criar pedido fora do raio de entrega.");
        return s;
      }

      return { ...s, orders: [newOrder, ...s.orders] };
    }));
  };

  const updateOrderStatus = (slug: string, orderId: string, newStatus: Order["status"]) => {
    setStores(prev => prev.map(s => {
      if (s.slug !== slug) return s;

      const order = s.orders.find(o => o.id === orderId);
      if (!order) return s;

      // Strict status transition logic
      const currentStatus = order.status;
      const validTransitions: Record<Order["status"], Order["status"][]> = {
        "novo": ["aceito", "cancelado"],
        "aceito": ["preparo", "cancelado"],
        "preparo": ["pronto", "cancelado"],
        "pronto": ["entrega", "cancelado"],
        "entrega": ["concluido", "cancelado"],
        "concluido": [],
        "cancelado": []
      };

      if (!validTransitions[currentStatus].includes(newStatus)) {
        console.error(`Transição de status inválida: ${currentStatus} -> ${newStatus}`);
        return s;
      }

      return { 
        ...s, 
        orders: s.orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o) 
      };
    }));
  };

  const addProductToStore = (slug: string, product: Omit<Product, "id">) => {
    const newProduct: Product = {
      ...product,
      id: Math.floor(Math.random() * 1000000),
    };
    setStores(prev => prev.map(s => 
      s.slug === slug ? { ...s, products: [...s.products, newProduct] } : s
    ));
  };

  const updateProductInStore = (slug: string, productId: number, updatedProduct: Partial<Product>) => {
    setStores(prev => prev.map(s => 
      s.slug === slug ? { ...s, products: s.products.map(p => p.id === productId ? { ...p, ...updatedProduct } : p) } : s
    ));
  };

  const deleteProductFromStore = (slug: string, productId: number) => {
    setStores(prev => prev.map(s => 
      s.slug === slug ? { ...s, products: s.products.filter(p => p.id !== productId) } : s
    ));
  };

  const toggleStoreStatus = (slug: string) => {
    setStores(prev => prev.map(s => 
      s.slug === slug ? { ...s, settings: { ...s.settings, aberto: !s.settings.aberto } } : s
    ));
  };

  const addPromotionToStore = (slug: string, promotion: Omit<Promotion, "id">) => {
    const newPromo: Promotion = {
      ...promotion,
      id: Math.random().toString(36).substr(2, 9).toUpperCase(),
    };
    setStores(prev => prev.map(s => 
      s.slug === slug ? { ...s, promocoes: [...s.promocoes, newPromo] } : s
    ));
  };

  const updatePromotionInStore = (slug: string, promoId: string, updatedPromo: Partial<Promotion>) => {
    setStores(prev => prev.map(s => 
      s.slug === slug ? { ...s, promocoes: s.promocoes.map(p => p.id === promoId ? { ...p, ...updatedPromo } : p) } : s
    ));
  };

  const deletePromotionFromStore = (slug: string, promoId: string) => {
    setStores(prev => prev.map(s => 
      s.slug === slug ? { ...s, promocoes: s.promocoes.filter(p => p.id !== promoId) } : s
    ));
  };

  const addDriverToStore = (slug: string, driver: Omit<DeliveryDriver, "id" | "pedidosAtuais" | "historicoPedidos">) => {
    const newDriver: DeliveryDriver = {
      ...driver,
      id: Math.random().toString(36).substr(2, 9).toUpperCase(),
      pedidosAtuais: [],
      historicoPedidos: [],
    };
    setStores(prev => prev.map(s => 
      s.slug === slug ? { ...s, entregadores: [...s.entregadores, newDriver] } : s
    ));
  };

  const updateDriverStatus = (slug: string, driverId: string, status: DeliveryDriver["status"]) => {
    setStores(prev => prev.map(s => 
      s.slug === slug ? { ...s, entregadores: s.entregadores.map(d => d.id === driverId ? { ...d, status } : d) } : s
    ));
  };

  const assignOrderToDriver = (slug: string, orderId: string, driverId: string) => {
    setStores(prev => prev.map(s => {
      if (s.slug !== slug) return s;
      
      const order = s.orders.find(o => o.id === orderId);
      const driver = s.entregadores.find(d => d.id === driverId);

      // Validation: Order must be 'pronto' and not already assigned
      if (!order || order.status !== "pronto" || order.entregadorId) {
        console.error("Pedido não está pronto ou já possui entregador.");
        return s;
      }

      // Validation: Driver must be online and within limits
      if (!driver || driver.status === "offline" || driver.pedidosAtuais.length >= driver.limitePedidos) {
        console.error("Entregador indisponível ou atingiu o limite de pedidos.");
        return s;
      }

      return {
        ...s,
        orders: s.orders.map(o => o.id === orderId ? { ...o, status: "entrega", entregadorId: driverId } : o),
        entregadores: s.entregadores.map(d => d.id === driverId ? { ...d, pedidosAtuais: [...d.pedidosAtuais, orderId] } : d)
      };
    }));
  };

  const completeDelivery = (slug: string, orderId: string, driverId: string) => {
    setStores(prev => prev.map(s => {
      if (s.slug !== slug) return s;
      
      const order = s.orders.find(o => o.id === orderId);
      if (!order || order.status !== "entrega") {
        console.error("Pedido não está em rota de entrega.");
        return s;
      }

      return {
        ...s,
        orders: s.orders.map(o => o.id === orderId ? { ...o, status: "concluido" } : o),
        entregadores: s.entregadores.map(d => d.id === driverId ? { 
          ...d, 
          pedidosAtuais: d.pedidosAtuais.filter(id => id !== orderId),
          historicoPedidos: [...d.historicoPedidos, orderId]
        } : d)
      };
    }));
  };

  return (
    <StoreContext.Provider value={{ 
      stores,
      getStoreBySlug,
      updateStoreSettings,
      addOrderToStore,
      updateOrderStatus,
      addProductToStore,
      updateProductInStore,
      deleteProductFromStore,
      toggleStoreStatus,
      addPromotionToStore,
      updatePromotionInStore,
      deletePromotionFromStore,
      addDriverToStore,
      updateDriverStatus,
      assignOrderToDriver,
      completeDelivery
    }}>
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used within StoreProvider");
  return context;
};
