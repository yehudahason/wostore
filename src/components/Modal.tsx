import { useLayoutEffect, useRef, type ReactNode } from 'react';

export function Modal({ open, onDismiss, labelId, className, children }: {
  open: boolean; onDismiss: () => void; labelId: string; className?: string; children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  // Synchronize the native dialog before paint, so route focus can move to
  // the new page after the modal has stopped making the background inert.
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return <dialog ref={ref} aria-labelledby={labelId} className={className}
    onCancel={event => { event.preventDefault(); onDismiss(); }}
    onClick={event => {
      if (event.target !== event.currentTarget) return;
      const r = event.currentTarget.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) onDismiss();
    }}>
    {children}
  </dialog>;
}
