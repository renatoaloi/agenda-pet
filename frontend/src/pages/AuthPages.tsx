import { useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { PawPrint } from "lucide-react";
import { useAuth } from "../hooks/AuthContext";
import { apiRequest } from "../services/api";

type Props = { onError: (message: string) => void; onSuccess: (message: string) => void };

export function LoginPage({ onError }: Props) {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    try {
      const current = await login(email.trim(), password.trim());
      navigate(current.role === "lojista" ? "/admin" : "/dashboard");
    } catch (error) {
      onError(error instanceof Error ? error.message : "Falha ao entrar.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell title="Entrar na AgendaPet">
      <form onSubmit={submit} className="space-y-4">
        <label className="field">Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label className="field">Senha<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        <button className="button w-full" disabled={loading}>{loading ? "Entrando..." : "Entrar"}</button>
        <p className="text-center text-sm text-ink/65">Novo por aqui? <Link className="link" to="/register">Criar cadastro</Link></p>
      </form>
    </AuthShell>
  );
}

export function RegisterPage({ onError, onSuccess }: Props) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ nome: "", email: "", password: "", cpf: "", telefone: "", endereco: "" });

  function setField(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    try {
      await apiRequest("/auth/register", { method: "POST", body: JSON.stringify(form) });
      onSuccess("Cadastro criado. Entre com seu email e senha.");
      navigate("/login");
    } catch (error) {
      onError(error instanceof Error ? error.message : "Falha ao cadastrar.");
    }
  }

  return (
    <AuthShell title="Criar cadastro">
      <form onSubmit={submit} className="grid gap-3">
        <label className="field">Nome<input value={form.nome} onChange={(e) => setField("nome", e.target.value)} required /></label>
        <label className="field">Email<input type="email" value={form.email} onChange={(e) => setField("email", e.target.value)} required /></label>
        <label className="field">CPF<input value={form.cpf} onChange={(e) => setField("cpf", e.target.value)} required /></label>
        <label className="field">Telefone<input value={form.telefone} onChange={(e) => setField("telefone", e.target.value)} required /></label>
        <label className="field">Endereço<input value={form.endereco} onChange={(e) => setField("endereco", e.target.value)} required /></label>
        <label className="field">Senha<input type="password" value={form.password} onChange={(e) => setField("password", e.target.value)} required minLength={4} /></label>
        <button className="button">Cadastrar</button>
        <Link className="link text-center text-sm" to="/login">Voltar para login</Link>
      </form>
    </AuthShell>
  );
}

function AuthShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="grid min-h-screen place-items-center bg-paper p-4">
      <section className="w-full max-w-md rounded-lg border border-ink/10 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-lg bg-moss text-white"><PawPrint /></div>
          <div>
            <h1 className="text-2xl font-bold text-ink">{title}</h1>
            <p className="text-sm text-ink/60">Transporte pet com cuidado e organização.</p>
          </div>
        </div>
        {children}
      </section>
    </main>
  );
}
