import { useAuth } from "../context/AuthContext";
import { LogIn, User, Store, Bike, ArrowLeft } from "lucide-react";
import { motion } from "motion/react";
import { useNavigate, useParams, Link } from "react-router-dom";

export default function Login() {
  const { slug } = useParams<{ slug: string }>();
  const { login } = useAuth();
  const navigate = useNavigate();

  const roles = [
    { id: "cliente", label: "Cliente", icon: User, color: "bg-orange-500" },
    { id: "vendedor", label: "Vendedor", icon: Store, color: "bg-blue-500" },
    { id: "entregador", label: "Entregador", icon: Bike, color: "bg-green-500" },
  ] as const;

  const handleLogin = (role: typeof roles[number]) => {
    login(role.id);
    if (role.id === "entregador") {
      navigate(`/delivery/${slug}`);
    } else {
      navigate(`/${slug}/${role.id}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex flex-col items-center justify-center p-6">
      <Link 
        to={`/${slug}`}
        className="absolute top-8 left-8 flex items-center gap-2 text-zinc-500 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        <span className="font-bold">Voltar para Loja</span>
      </Link>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md space-y-8"
      >
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-orange-500 mb-4">
            <LogIn className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight">Bem-vindo ao Foodi</h1>
          <p className="text-zinc-400">Escolha seu perfil para continuar</p>
        </div>

        <div className="grid gap-4">
          {roles.map((role) => (
            <button
              key={role.id}
              onClick={() => handleLogin(role)}
              className="group relative flex items-center p-4 rounded-2xl bg-zinc-900/50 border border-zinc-800 hover:border-orange-500/50 transition-all duration-300 overflow-hidden"
            >
              <div className={`w-12 h-12 rounded-xl ${role.color} flex items-center justify-center mr-4 group-hover:scale-110 transition-transform`}>
                <role.icon className="w-6 h-6 text-white" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-lg">{role.label}</p>
                <p className="text-xs text-zinc-500 uppercase tracking-widest">Acessar Painel</p>
              </div>
              <div className="absolute right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="w-8 h-8 rounded-full bg-orange-500/10 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-orange-500" />
                </div>
              </div>
            </button>
          ))}
        </div>

        <p className="text-center text-zinc-500 text-sm">
          Ao entrar, você concorda com nossos <span className="text-orange-500">Termos de Uso</span>
        </p>
      </motion.div>
    </div>
  );
}
