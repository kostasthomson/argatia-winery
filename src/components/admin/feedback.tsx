"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

interface ConfirmOptions {
  title: string;
  body: string;
  action: string;
  cancel?: string;
  danger?: boolean;
}

interface Feedback {
  toast: (text: string, kind?: "ok" | "bad") => void;
  /** Resolves true when the owner presses the action button. */
  confirm: (o: ConfirmOptions) => Promise<boolean>;
  /** Mark the open form as having unsaved changes. */
  setDirty: (dirty: boolean) => void;
}

const Context = createContext<Feedback | null>(null);

export function useFeedback(): Feedback {
  const value = useContext(Context);
  if (!value) throw new Error("useFeedback must be used inside <FeedbackProvider>");
  return value;
}

const LEAVE: ConfirmOptions = {
  title: "Έχετε αλλαγές που δεν αποθηκεύτηκαν",
  body: "Αν φύγετε από τη σελίδα, οι αλλαγές θα χαθούν.",
  action: "Φύγετε χωρίς αποθήκευση",
  cancel: "Μείνετε εδώ",
  danger: true,
};

/** Toasts, confirmation dialog and the "unsaved changes" guard for the whole panel. */
export default function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const answer = useRef<(ok: boolean) => void>(() => {});
  const dirty = useRef(false);
  const [question, setQuestion] = useState<ConfirmOptions | null>(null);
  const [toasts, setToasts] = useState<{ id: number; text: string; kind: "ok" | "bad" }[]>([]);

  const toast = useCallback<Feedback["toast"]>((text, kind = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === "bad" ? 8000 : 4500);
  }, []);

  const confirm = useCallback<Feedback["confirm"]>((o) => {
    setQuestion(o);
    dialogRef.current?.showModal();
    return new Promise((resolve) => {
      answer.current = resolve;
    });
  }, []);

  const setDirty = useCallback((value: boolean) => {
    dirty.current = value;
  }, []);

  // Closing the tab: the browser's own prompt. Links inside the panel: ours.
  useEffect(() => {
    const onUnload = (e: BeforeUnloadEvent) => {
      if (dirty.current) e.preventDefault();
    };
    const onClick = async (e: MouseEvent) => {
      if (!dirty.current || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const link = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank" || link.getAttribute("href")?.startsWith("#")) return;
      // Before next/link sees the click
      e.preventDefault();
      e.stopPropagation();
      if (await confirm(LEAVE)) {
        dirty.current = false;
        router.push(link.pathname + link.search);
      }
    };
    window.addEventListener("beforeunload", onUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [confirm, router]);

  const close = (ok: boolean) => {
    answer.current(ok);
    answer.current = () => {};
    dialogRef.current?.close();
  };

  return (
    <Context.Provider value={{ toast, confirm, setDirty }}>
      {children}
      <dialog ref={dialogRef} className="adm-dialog" aria-labelledby="adm-dialog-title" onClose={() => close(false)}>
        <h2 id="adm-dialog-title">{question?.title}</h2>
        <p className="mt-2 text-[var(--a-soft)]">{question?.body}</p>
        <div className="flex flex-wrap justify-end gap-2 mt-6">
          <button type="button" className="adm-btn" onClick={() => close(false)}>
            {question?.cancel ?? "Ακύρωση"}
          </button>
          <button
            type="button"
            className={`adm-btn ${question?.danger ? "solid-danger" : "primary"}`}
            onClick={() => close(true)}
          >
            {question?.action}
          </button>
        </div>
      </dialog>
      <div className="adm-toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <p key={t.id} className={`adm-toast ${t.kind === "bad" ? "bad" : ""}`}>{t.text}</p>
        ))}
      </div>
    </Context.Provider>
  );
}
