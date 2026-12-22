"use client";

import { useEffect, useRef } from "react";
import { Button } from "./button";

/** "Are you sure?" sheet. Slides up from the bottom on phones, centered on laptops. */
export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={onCancel}
      className="m-0 mt-auto w-full max-w-none rounded-t-3xl border border-line bg-surface p-6 text-fg backdrop:bg-black/70 sm:m-auto sm:max-w-md sm:rounded-3xl"
    >
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="mt-2 text-muted">{body}</p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
        <Button variant="danger" className="sm:flex-1" onClick={onConfirm}>
          {confirmLabel}
        </Button>
        <Button variant="secondary" className="sm:flex-1" onClick={onCancel} autoFocus>
          Keep it
        </Button>
      </div>
    </dialog>
  );
}
