import Ractive from "ractive/runtime.mjs";
import template from "./app.ractive";
import "./style.css";
import {
  textures,
  defaults,
  fresh,
  valid,
  normalize,
  parse,
  saveStudy,
  offset,
  describe,
  exportText,
  type Data,
  type Settings,
} from "./model";
let data = fresh(),
  message = "";
try {
  const raw = localStorage.getItem("trama:1");
  if (raw) {
    const saved = parse(raw);
    if (saved) data = saved;
    else message = "O arquivo salvo não pôde ser lido. Abrimos uma nova mesa.";
  }
} catch {
  message = "Armazenamento indisponível. Os estudos ficam apenas nesta visita.";
}
class Workbench extends Ractive {
  commit(next: Data) {
    this.set("data", next);
    try {
      localStorage.setItem("trama:1", JSON.stringify(next));
    } catch {
      this.set(
        "message",
        "Não foi possível guardar neste navegador. Exporte seus estudos.",
      );
    }
  }
  pick(id: string) {
    if (textures.some((t) => t.id === id)) this.set("settings.texture", id);
  }
  open(modal: string) {
    this.set("modal", modal).then(() =>
      this.find<HTMLDialogElement>("#panel")!.showModal(),
    );
  }
  close() {
    this.find<HTMLDialogElement>("#panel")?.close();
    this.set("modal", "");
  }
  motion() {
    this.commit({ ...this.get("data"), quiet: !this.get("data.quiet") });
  }
  restoreDesk() {
    this.set({ settings: defaults(), exploded: false, note: "" });
  }
  save() {
    const settings = normalize(this.get("settings") as Settings);
    if (!valid(settings)) {
      this.set(
        "message",
        "Um ajuste saiu dos limites. Restaure a mesa e tente de novo.",
      );
      return;
    }
    const next = saveStudy(this.get("data"), {
      id: "T-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
      at: Date.now(),
      settings: { ...settings },
      note: String(this.get("note")).trim().slice(0, 220),
    });
    this.commit(next);
    this.set({ note: "", message: "Estudo guardado no seu arquivo local." });
  }
  load(id: string) {
    const study = (this.get("data") as Data).studies.find((s) => s.id === id);
    if (study) {
      this.set({
        settings: { ...study.settings },
        exploded: false,
        note: study.note,
      });
      this.close();
      document
        .querySelector("#tools")
        ?.scrollIntoView({ block: "end", behavior: "instant" });
    }
  }
  removeStudy(id: string) {
    const data = this.get("data") as Data;
    this.commit({ ...data, studies: data.studies.filter((s) => s.id !== id) });
  }
  download() {
    const u = URL.createObjectURL(
      new Blob([exportText(this.get("data"))], {
        type: "text/plain;charset=utf-8",
      }),
    );
    const a = document.createElement("a");
    a.href = u;
    a.download = "trama-estudos.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(u), 1000);
  }
  replay() {
    if (
      this.get("data.quiet") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    this.findAll<HTMLElement>(".sample").forEach((e, i) => {
      e.getAnimations().forEach((a) => a.cancel());
      e.animate(
        [
          {
            opacity: 0,
            transform:
              "translate3d(0,180px,-400px) rotateY(85deg) rotateZ(-25deg)",
          },
          { opacity: 1, transform: getComputedStyle(e).transform },
        ],
        { duration: 1400, delay: i * 100, easing: "cubic-bezier(.16,1,.3,1)" },
      );
    });
  }
}
const workbench = new Workbench({
  target: document.querySelector("#app")!,
  template,
  data: {
    textures,
    panels: [0, 1, 2, 3],
    settings: defaults(),
    data,
    note: "",
    message,
    exploded: false,
    modal: "",
    base: import.meta.env.BASE_URL,
    offset,
    describe,
    textureName: (id: string) => textures.find((t) => t.id === id)?.name || "",
  },
  computed: {
    index() {
      return textures.findIndex((t) => t.id === this.get("settings.texture"));
    },
    active() {
      return textures.find((t) => t.id === this.get("settings.texture"));
    },
  },
});
function syncGeometry() {
  const s = normalize(workbench.get("settings") as Settings),
    index = textures.findIndex((t) => t.id === s.texture);
  const samples = document.querySelector<HTMLElement>(".samples")!;
  const values: Record<string, string> = {
    "--turn": s.turn + "deg",
    "--fold": s.fold + "deg",
    "--depth-fold": s.fold + "px",
    "--zoom": s.zoom + "%",
    "--light":
      s.light === "warm"
        ? "sepia(.32) saturate(.85)"
        : s.light === "cool"
          ? "hue-rotate(165deg) saturate(.3) brightness(1.06)"
          : "none",
  };
  for (const [key, value] of Object.entries(values))
    samples.style.setProperty(key, value);
  document.querySelectorAll<HTMLElement>(".sample").forEach((e, i) => {
    e.style.setProperty("--offset", String(offset(i, index)));
    e.style.setProperty("--depth", i === index ? "100px" : "-80px");
    e.querySelectorAll<HTMLElement>(".panel").forEach((panel, j) => {
      panel.style.setProperty("--i", String(j));
      panel.style.setProperty("--direction", j % 2 === 0 ? "1" : "-1");
    });
  });
}
let geometryPending = false;
workbench.on("update", () => {
  if (geometryPending) return;
  geometryPending = true;
  requestAnimationFrame(() => {
    geometryPending = false;
    syncGeometry();
  });
});
requestAnimationFrame(() => {
  syncGeometry();
  workbench.replay();
});
