import { Navigate, Route, Routes } from "react-router-dom";
import { useState } from "react";
import { Layout } from "./components/Layout";
import { Modal } from "./components/Modal";
import { PasswordModal } from "./components/PasswordModal";
import { PrivateRoute } from "./components/PrivateRoute";
import { LoginPage, RegisterPage } from "./pages/AuthPages";
import { AdminPage, AgendaPage, CustomersPage, DashboardPage, MessagesPage, PetsPage } from "./pages/AppPages";

export default function App() {
  const [modal, setModal] = useState<{ title: string; message: string } | null>(null);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const onError = (message: string) => setModal({ title: "Atenção", message });
  const onSuccess = (message: string) => setModal({ title: "Tudo certo", message });

  return (
    <>
      <Routes>
        <Route path="/login" element={<LoginPage onError={onError} onSuccess={onSuccess} />} />
        <Route path="/register" element={<RegisterPage onError={onError} onSuccess={onSuccess} />} />
        <Route element={<PrivateRoute />}>
          <Route element={<Layout onPassword={() => setPasswordOpen(true)} />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/admin" element={<AdminPage onError={onError} onSuccess={onSuccess} />} />
            <Route path="/clientes" element={<CustomersPage onError={onError} onSuccess={onSuccess} />} />
            <Route path="/pets" element={<PetsPage onError={onError} onSuccess={onSuccess} />} />
            <Route path="/agenda" element={<AgendaPage onError={onError} onSuccess={onSuccess} />} />
            <Route path="/mensagens" element={<MessagesPage onError={onError} onSuccess={onSuccess} />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Route>
      </Routes>
      {modal && <Modal title={modal.title} message={modal.message} onClose={() => setModal(null)} />}
      {passwordOpen && <PasswordModal onClose={() => setPasswordOpen(false)} onError={onError} onSuccess={onSuccess} />}
    </>
  );
}
