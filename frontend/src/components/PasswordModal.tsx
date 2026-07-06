import { useState } from "react";
import type { FormEvent } from "react";
import { useAuth } from "../hooks/AuthContext";

type Props = { onClose: () => void; onSuccess: (message: string) => void; onError: (message: string) => void };

export function PasswordModal({ onClose, onSuccess, onError }: Props) {
  const { updatePassword } = useAuth();
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (novaSenha !== confirmarSenha) {
      onError("As senhas digitadas não conferem.");
      return;
    }
    try {
      await updatePassword(novaSenha, confirmarSenha);
      onSuccess("Senha alterada com sucesso.");
      onClose();
    } catch (error) {
      onError(error instanceof Error ? error.message : "Falha ao alterar senha.");
    }
  }

  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-ink/40 p-4">
      <form onSubmit={submit} className="w-full max-w-md rounded-lg border border-ink/10 bg-paper p-5 shadow-xl">
        <h2 className="text-lg font-semibold">Alterar senha</h2>
        <label className="field">
          Nova senha
          <input type="password" value={novaSenha} onChange={(e) => setNovaSenha(e.target.value)} required minLength={4} />
        </label>
        <label className="field">
          Confirmar nova senha
          <input type="password" value={confirmarSenha} onChange={(e) => setConfirmarSenha(e.target.value)} required minLength={4} />
        </label>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="button secondary" onClick={onClose}>
            Cancelar
          </button>
          <button className="button">Salvar</button>
        </div>
      </form>
    </div>
  );
}
