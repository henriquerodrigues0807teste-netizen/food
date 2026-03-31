import { createContext, useContext, useState, ReactNode } from "react";
import { toast } from "sonner";

export type ProductType = "normal" | "pizza" | "adicionais";

export interface Addon {
  id: number;
  nome: string;
  preco: number;
}

export interface Sabor {
  nome: string;
  preco: number;
}

export interface Product {
  id: number;
  nome: string;
  preco: number;
  image: string;
  description: string;
  categoria: string;
  tipo: ProductType;
  promocao?: {
    tipo: "percentual" | "fixo";
    valor: number;
  };
  sabores?: string[]; // Deprecated, use opcoesSabores
  opcoesSabores?: Sabor[];
  opcoesAdicionais?: Addon[];
}

export interface CartItem extends Product {
  cartId: string;
  saboresSelecionados?: Sabor[];
  adicionaisSelecionados?: Addon[];
  observacao?: string;
  quantidade: number;
  precoFinal: number;
}

interface CartContextType {
  cart: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (cartId: string) => void;
  updateQuantity: (cartId: string, delta: number) => void;
  clearCart: () => void;
  total: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);

  const addItem = (item: CartItem) => {
    setCart((prev) => [...prev, item]);
    toast.success(`${item.nome} adicionado ao carrinho!`, {
      description: `Quantidade: ${item.quantidade}`,
      duration: 2000,
    });
  };

  const removeItem = (cartId: string) => {
    const item = cart.find(i => i.cartId === cartId);
    setCart((prev) => prev.filter((item) => item.cartId !== cartId));
    if (item) {
      toast.info(`${item.nome} removido do carrinho.`);
    }
  };

  const updateQuantity = (cartId: string, delta: number) => {
    setCart((prev) =>
      prev.map((item) =>
        item.cartId === cartId
          ? { ...item, quantidade: Math.max(1, item.quantidade + delta) }
          : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    toast.info("Carrinho limpo.");
  };

  const total = cart.reduce((acc, item) => acc + item.precoFinal * item.quantidade, 0);

  return (
    <CartContext.Provider value={{ cart, addItem, removeItem, updateQuantity, clearCart, total }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
};
