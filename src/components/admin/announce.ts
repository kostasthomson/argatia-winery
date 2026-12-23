import { refreshSite } from "@/lib/content-admin";

/** After a save: tell the owner whether the public site already shows it. */
export async function announce(toast: (text: string) => void, done: string, visible = true) {
  if (!visible) return toast(`${done} Είναι κρυφό, δεν φαίνεται στον ιστότοπο.`);
  toast((await refreshSite()) ? `${done} Ο ιστότοπος ενημερώθηκε.` : `${done} Θα φανεί στον ιστότοπο σε λίγα λεπτά.`);
}
