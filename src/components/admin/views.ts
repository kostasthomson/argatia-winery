import type { ItemView } from "@/components/admin/item-list";
import type { NewsEntry } from "@/lib/news-admin";
import type { NewsCategory } from "@/lib/constants";
import type { Experience } from "@/types/experience";
import type { TeamMember } from "@/types/team";
import type { Vineyard } from "@/types/vineyard";
import type { Wine } from "@/types/wine";

export const CATEGORY_LABELS: Record<NewsCategory, string> = {
  award: "Διάκριση",
  harvest: "Τρύγος",
  event: "Εκδήλωση",
  article: "Άρθρο",
};

const join = (...parts: (string | null | undefined | false)[]) => parts.filter(Boolean).join(" · ");
const missing = (checks: Record<string, unknown>) =>
  Object.entries(checks).filter(([, present]) => !present).map(([label]) => label);

export const newsView = (n: NewsEntry): ItemView => ({
  name: n.title_el,
  meta: join(
    new Date(n.date).toLocaleDateString("el-GR", { day: "numeric", month: "long", year: "numeric" }),
    CATEGORY_LABELS[n.category],
    n.author,
  ),
  image: n.imageUrl,
  missing: missing({ φωτογραφία: n.imageUrl, "αγγλικό κείμενο": n.title_en && n.content_en }),
});

export const wineView = (w: Wine): ItemView => ({
  name: w.name_el,
  meta: join(w.typeLabel_el, w.varieties_el.join(", "), w.vintage),
  image: w.image,
  contain: true,
  missing: missing({ "προφίλ γεύσης": w.profile, "αλκοόλ": w.abv, "αγγλικό κείμενο": w.answer_en }),
});

export const vineyardView = (v: Vineyard): ItemView => ({
  name: v.name_el,
  meta: join(v.location_el, `${v.elevationM} μ.`, v.varieties_el.join(", ")),
  image: v.photo,
  missing: missing({ φωτογραφία: v.photo, "θέση στον χάρτη": v.mapPoint, "αγγλικό κείμενο": v.description_en }),
});

export const experienceView = (e: Experience): ItemView => ({
  name: e.title_el,
  meta: join(e.duration_el ?? "Χωρίς διάρκεια", e.price ?? "Χωρίς τιμή"),
  missing: missing({ "αγγλικό κείμενο": e.title_en && e.text_en }),
});

export const teamView = (p: TeamMember): ItemView => ({
  name: p.name_el,
  meta: p.role_el,
  image: p.photo,
  missing: missing({ φωτογραφία: p.photo, "βιογραφικό": p.bio_el, "αγγλικό κείμενο": p.bio_en }),
});
