import { X } from "lucide-react";

type ModalProps = {
  title: string;
  message: string;
  onClose: () => void;
};

export function Modal({ title, message, onClose }: ModalProps) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4">
      <div className="w-full max-w-md rounded-lg border border-ink/10 bg-paper p-5 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-ink">{title}</h2>
          <button className="icon-button" onClick={onClose} aria-label="Fechar">
            <X size={18} />
          </button>
        </div>
        <p className="text-sm leading-6 text-ink/75">{message}</p>
      </div>
    </div>
  );
}
