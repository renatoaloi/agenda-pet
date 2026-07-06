import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { apiRequest } from "../services/api";
import { useAuth } from "../hooks/AuthContext";

type Props = { onError: (message: string) => void; onSuccess: (message: string) => void };
type Customer = { id: string; nome: string; email: string; cpf: string; telefone: string; endereco: string };
type Pet = { id: string; customer_id: string; nome: string; peso: string; idade: string; tipo: string };
type Appointment = { id: string; customer_id: string; data_atendimento: string; status: string; pago: boolean; observacao?: string };
type Message = { id: string; appointment_id: string; texto: string; respondido: boolean; created_at: string };

const brDate = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" });

export function DashboardPage() {
  const { user } = useAuth();
  return (
    <section>
      <h1 className="page-title">Olá, {user?.nome}</h1>
      <div className="grid gap-4 md:grid-cols-3">
        <InfoCard title="Agenda" text="Acompanhe coletas, entregas e mensagens do seu transporte pet." />
        <InfoCard title="Pets" text="Mantenha peso, idade e tipo do pet atualizados para o atendimento." />
        <InfoCard title="Mensagens" text="Converse com o lojista sobre disponibilidade e status." />
      </div>
    </section>
  );
}

export function AdminPage({ onError }: Props) {
  const [items, setItems] = useState<Appointment[]>([]);
  useEffect(() => { apiRequest<Appointment[]>("/appointments").then(setItems).catch((e) => onError(e.message)); }, []);
  const open = items.filter((item) => item.status !== "Concluído" && item.status !== "Cancelado").length;
  return (
    <section>
      <h1 className="page-title">Painel do lojista</h1>
      <div className="grid gap-4 md:grid-cols-3">
        <InfoCard title="Agendamentos ativos" text={`${open} transporte(s) em andamento.`} />
        <InfoCard title="Filtros" text="Use a agenda para filtrar por status ou mensagens não lidas." />
        <InfoCard title="Admin inicial" text="Entre com admin@agendapet.com.br e senha 1234, depois altere a senha." />
      </div>
    </section>
  );
}

export function CustomersPage({ onError }: Props) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  useEffect(() => { apiRequest<Customer[]>("/customers").then(setCustomers).catch((e) => onError(e.message)); }, []);
  return (
    <section>
      <h1 className="page-title">Clientes</h1>
      <div className="grid gap-3">
        {customers.map((customer) => (
          <article className="item" key={customer.id}>
            <strong>{customer.nome}</strong>
            <span>{customer.email} · {customer.telefone}</span>
            <span>{customer.endereco}</span>
          </article>
        ))}
      </div>
    </section>
  );
}

export function PetsPage({ onError, onSuccess }: Props) {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [pets, setPets] = useState<Pet[]>([]);
  const [form, setForm] = useState({ nome: "", peso: "", idade: "", tipo: "Cachorro" });

  async function load() {
    setCustomer(await apiRequest<Customer>("/customers/me"));
    setPets(await apiRequest<Pet[]>("/pets"));
  }
  useEffect(() => { load().catch((e) => onError(e.message)); }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!customer) return;
    try {
      await apiRequest("/pets", { method: "POST", body: JSON.stringify({ ...form, customer_id: customer.id }) });
      setForm({ nome: "", peso: "", idade: "", tipo: "Cachorro" });
      onSuccess("Pet cadastrado.");
      await load();
    } catch (error) { onError(error instanceof Error ? error.message : "Falha ao salvar pet."); }
  }

  return (
    <section>
      <h1 className="page-title">Pets</h1>
      <form className="panel grid gap-3 md:grid-cols-5" onSubmit={submit}>
        <input placeholder="Nome" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} required />
        <input placeholder="Peso" value={form.peso} onChange={(e) => setForm({ ...form, peso: e.target.value })} required />
        <input placeholder="Idade" value={form.idade} onChange={(e) => setForm({ ...form, idade: e.target.value })} required />
        <select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })}><option>Cachorro</option><option>Gato</option><option>Coelho</option><option>Outro</option></select>
        <button className="button">Adicionar</button>
      </form>
      <div className="mt-5 grid gap-3 md:grid-cols-2">{pets.map((pet) => <article className="item" key={pet.id}><strong>{pet.nome}</strong><span>{pet.tipo} · {pet.peso} · {pet.idade}</span></article>)}</div>
    </section>
  );
}

export function AgendaPage({ onError, onSuccess }: Props) {
  const { user } = useAuth();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [items, setItems] = useState<Appointment[]>([]);
  const [status, setStatus] = useState("");
  const [unread, setUnread] = useState(false);
  const [form, setForm] = useState({ data_atendimento: "", observacao: "", mensagem: "" });

  const query = useMemo(() => `${status ? `?status=${encodeURIComponent(status)}` : ""}${status && unread ? "&" : !status && unread ? "?" : ""}${unread ? "unread=true" : ""}`, [status, unread]);

  async function load() {
    if (user?.role !== "lojista") setCustomer(await apiRequest<Customer>("/customers/me"));
    setItems(await apiRequest<Appointment[]>(`/appointments${query}`));
  }
  useEffect(() => { load().catch((e) => onError(e.message)); }, [query]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!customer) return;
    try {
      await apiRequest("/appointments", { method: "POST", body: JSON.stringify({ ...form, customer_id: customer.id, pago: false }) });
      setForm({ data_atendimento: "", observacao: "", mensagem: "" });
      onSuccess("Agendamento criado.");
      await load();
    } catch (error) { onError(error instanceof Error ? error.message : "Falha ao criar agendamento."); }
  }

  async function changeStatus(id: string, value: string) {
    try {
      await apiRequest(`/appointments/${id}`, { method: "PUT", body: JSON.stringify({ status: value }) });
      await load();
    } catch (error) { onError(error instanceof Error ? error.message : "Falha ao atualizar status."); }
  }

  return (
    <section>
      <h1 className="page-title">Agenda</h1>
      {user?.role !== "lojista" && (
        <form className="panel grid gap-3 md:grid-cols-4" onSubmit={submit}>
          <input type="datetime-local" value={form.data_atendimento} onChange={(e) => setForm({ ...form, data_atendimento: e.target.value })} required />
          <input placeholder="Observação" value={form.observacao} onChange={(e) => setForm({ ...form, observacao: e.target.value })} />
          <input placeholder="Mensagem inicial" value={form.mensagem} onChange={(e) => setForm({ ...form, mensagem: e.target.value })} />
          <button className="button">Agendar</button>
        </form>
      )}
      {user?.role === "lojista" && (
        <div className="panel mb-4 flex flex-wrap gap-3">
          <select value={status} onChange={(e) => setStatus(e.target.value)}><option value="">Todos</option><option>Novo</option><option>Verificando</option><option>Aguardando Coleta</option><option>Em Rota</option><option>Bloqueado</option><option>Cancelado</option><option>Concluído</option></select>
          <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={unread} onChange={(e) => setUnread(e.target.checked)} /> Mensagens não lidas</label>
        </div>
      )}
      <div className="mt-5 grid gap-3">
        {items.map((item) => (
          <article className="item" key={item.id}>
            <strong>{brDate.format(new Date(item.data_atendimento))}</strong>
            <span>Status: {item.status} · Pago: {item.pago ? "Sim" : "Não"}</span>
            {item.observacao && <span>{item.observacao}</span>}
            {user?.role === "lojista" && <select value={item.status} onChange={(e) => changeStatus(item.id, e.target.value)}><option>Novo</option><option>Verificando</option><option>Aguardando Coleta</option><option>Em Rota</option><option>Bloqueado</option><option>Cancelado</option><option>Concluído</option></select>}
          </article>
        ))}
      </div>
    </section>
  );
}

export function MessagesPage({ onError, onSuccess }: Props) {
  const [items, setItems] = useState<Message[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [form, setForm] = useState({ appointment_id: "", texto: "" });
  async function load() {
    const loadedAppointments = await apiRequest<Appointment[]>("/appointments");
    setAppointments(loadedAppointments);
    setItems(await apiRequest<Message[]>("/messages"));
    if (!form.appointment_id && loadedAppointments[0]) setForm((current) => ({ ...current, appointment_id: loadedAppointments[0].id }));
  }
  useEffect(() => { load().catch((e) => onError(e.message)); }, []);
  async function submit(event: FormEvent) {
    event.preventDefault();
    try {
      await apiRequest("/messages", { method: "POST", body: JSON.stringify(form) });
      setForm((current) => ({ ...current, texto: "" }));
      onSuccess("Mensagem enviada.");
      await load();
    } catch (error) { onError(error instanceof Error ? error.message : "Falha ao enviar mensagem."); }
  }
  return (
    <section>
      <h1 className="page-title">Mensagens</h1>
      <form className="panel grid gap-3 md:grid-cols-[1fr_2fr_auto]" onSubmit={submit}>
        <select value={form.appointment_id} onChange={(e) => setForm({ ...form, appointment_id: e.target.value })}>{appointments.map((item) => <option value={item.id} key={item.id}>{brDate.format(new Date(item.data_atendimento))}</option>)}</select>
        <input placeholder="Escreva uma mensagem" value={form.texto} onChange={(e) => setForm({ ...form, texto: e.target.value })} required />
        <button className="button">Enviar</button>
      </form>
      <div className="mt-5 grid gap-3">{items.map((message) => <article className="item" key={message.id}><strong>{message.respondido ? "Lojista" : "Cliente"}</strong><span>{message.texto}</span><small>{brDate.format(new Date(message.created_at))}</small></article>)}</div>
    </section>
  );
}

function InfoCard({ title, text }: { title: string; text: string }) {
  return <article className="rounded-lg border border-ink/10 bg-white p-5 shadow-sm"><h2 className="mb-2 font-semibold">{title}</h2><p className="text-sm leading-6 text-ink/70">{text}</p></article>;
}
