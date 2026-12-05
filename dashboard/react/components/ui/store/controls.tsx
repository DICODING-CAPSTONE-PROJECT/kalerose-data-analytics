import { useEffect, useRef, type ReactNode } from "react";

export function Modal({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  return <dialog ref={dialog} className="panel guide-dialog store-modal" aria-label={title} onCancel={event => { event.preventDefault(); close(); }}>
    <h2>{title}</h2>
    {children}
    <button type="button" className="text-button mt-3" onClick={close}>Tutup</button>
  </dialog>;
}

export function Status({ message, error }: { message?: string; error?: string }) {
  return <>
    {message && <p role="status">{message}</p>}
    {error && <p role="alert" className="store-error">{error}</p>}
  </>;
}

export const problem = (error: unknown) => error instanceof Error ? error.message : "Tindakan belum selesai. Coba lagi.";
