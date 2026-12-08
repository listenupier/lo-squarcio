#!/usr/bin/env python3
"""
Generatore con ripresa per gli asset di «Baratro» (repo listenupier/lo-squarcio, branch arte).
- Legge la chiave SOLO da os.environ["GEMINI_API_KEY"].
- Salta automaticamente i file già presenti in art/.
- Registra errori e rifiuti in art/genera.log senza fermare il batch.
- Converte in .webp qualità 82 e aggiorna art/prompts.json.
"""
import json, os, sys, time
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ART_DIR = ROOT / "art"
LOG_FILE = ART_DIR / "genera.log"
PROMPTS_FILE = ART_DIR / "prompts.json"
STYLE_ANCHOR = ART_DIR / "00_stile.webp"

STYLE_BASE = (
    "Gritty dark-fantasy soulslike oil-on-canvas painting matching the style reference: "
    "moody chiaroscuro lighting, weathered iron, scarred leather, damp stone, oxidized bronze, "
    "dried-blood crimson (#a3141c) accents, expressive painterly brushwork, raw tragic atmosphere "
    "(NOT anime, NOT 3D plastic CGI, NOT overly ornate baroque filigree). "
    "No readable text, no letters, no watermark, no frame."
)

LIGHT_BY_STRATUM = {
    1: "Daylight / twilight clarity, crisp natural shadows, coastal haze.",
    2: "Daylight / overcast clarity, merchant stone shadows, sharp contrast.",
    3: "Diffused misty light, damp emerald-grey foliage fog, soft edges.",
    4: "Thick choking fog, muted slate-grey midtones, dim silhouettes.",
    5: "Lantern-lit darkness, warm amber light only from visible lanterns, heavy dark shadows.",
    6: "Lantern-lit mine gloom, harsh warm pools of light against deep charcoal stone.",
    7: "Rare pale cyan-green lumite (#cfe8d8) light patches in oppressive darkness.",
    8: "Rare pale lumite (#cfe8d8) reflections on black water, flooded cavern darkness.",
    9: "Single harsh light source per scene, faces half-buried in pitch shadow.",
    10: "Single dim light source per scene, stark half-shadowed silhouettes.",
    11: "Near-total abyssal pitch darkness, pale lumite (#cfe8d8) glow only, crimson on wounds/eyes.",
    12: "Total hadal abyssal black, bioluminescent pale lumite (#cfe8d8) veins only, crimson eyes/wounds.",
}

STRATI = [
    (1, "La Calata", "port built on the sheer edge of a bottomless chasm, cranes, docks, hanging ropes"),
    (2, "Il Fondaco", "foreign merchant warehouses and customs halls carved into cliffside"),
    (3, "I Broli", "walled subterranean orchards growing downward inside the chasm"),
    (4, "Il Caigo", "dense blinding fog, rope lifelines vanishing into mist"),
    (5, "Lo Stormo", "submerged bell towers and colossal bronze bells hanging over the abyss"),
    (6, "Le Discenderie", "steep mine ramps, rusted iron rails, derelict ore carts"),
    (7, "La Sordina", "enforced silent stone halls, muffled acoustic architecture, hanging cloth"),
    (8, "Il Ribasso", "low flooded subterranean galleries, stagnant black water"),
    (9, "L'Ergastolo", "prison cells carved straight into dark bedrock, iron stocks and chains"),
    (10, "La Matricola", "endless stone registry vaults covered in carved tally numbers, no names"),
    (11, "Il Kaiadas", "the bone-strewn pit where convicts are cast down into the dark"),
    (12, "Il Baratro", "the bottomless abyssal floor, near-total darkness with faint lumite veins"),
]

RAZZE = [
    ("calatini", 1, "port human, weathered leather hat, frayed ropes around neck"),
    ("camalli", 1, "massive-shouldered dock porter, curved back, iron cargo hooks"),
    ("fondachieri", 2, "foreign merchant in rich worn travelling robes, wax seals stitched to chest"),
    ("dragomanni", 2, "interpreter with half-stitched lips, expressive scarred hands"),
    ("brolanti", 3, "orchard-dweller with bark-like skin, crooked smile, dead leaves in tangled hair"),
    ("innestati", 3, "humanoid with living branches grafted into flesh, pale flesh-blossoms on shoulders"),
    ("caighi", 4, "fog-dweller with weak milky pale eyes, thick climbing rope tied to waist"),
    ("falenidi", 4, "slender deathly pale moth-folk, feathery antennae, dusty wings folded like cloak"),
    ("campanati", 5, "bell-shaped bronze-fused cranium, iron clapper hanging in place of tongue"),
    ("stormiti", 5, "hollow-boned trembling figure with black crow feathers stitched into shoulders"),
    ("cavatori", 6, "short stocky subterranean miner, huge calloused hands, narrowed squinting eyes"),
    ("mulattieri", 6, "half-human half-pack-beast with a heavy wooden yoke fused into shoulders"),
    ("sordinati", 7, "ears plugged with melted wax, mouth sewn shut with dark thread"),
    ("tacenti", 7, "no mouth at all, only a smooth pale scar, communicating with raised fingers"),
    ("ribassini", 8, "wet glistening pale skin, open gill slits on neck, webbed hands"),
    ("pantanari", 8, "encrusted in cracked dried cave mud, eyes barely gleaming in the dark"),
    ("ergastolani", 9, "covered in dark prison condemnation tattoos, hollow dead stare"),
    ("ceppati", 9, "heavy iron stocks and chains fused directly into bone and wrists"),
    ("matricolati", 10, "anonymous blank face, tally marks and cuts carved into skin"),
    ("cifrati", 10, "body covered in dense tattooed ledger lines, staring parchment-pale eyes"),
    ("gettati", 11, "badly reset broken bones and crooked limbs, fallen and climbed back up"),
    ("ossuti", 11, "emaciated skeletal figure with taut translucent skin, eyeless sockets"),
    ("tumari", 12, "ancient towering elongated humanoid, nearly featureless pale face, faint lumite glow through skin"),
    ("uruli", 12, "pitch-black abyssal silhouette never seen in full light, only two pinpoint glowing eyes"),
]

CLASSI = [
    "cerusico", "laudese", "campanaro", "cordaio", "smoccolatore", "cavatore",
    "fondachiere", "scorticatore", "confessore", "cucitore", "lumitaro", "esattore",
]

MOSTRI = [
    ("topo_sentina", 1, "bilge rat the size of a hound, overgrown teeth, wet matted fur"),
    ("impiccato_gassa", 1, "elite hanged dock-convict swinging from a frayed bowline noose, still alive"),
    ("pesatore_falso", 2, "corrupt customs weighmaster fused to rusted iron balance scales"),
    ("sigillo_vivo", 2, "crawling mass of molten crimson sealing wax and stamped iron rings"),
    ("potatore_senza_testa", 3, "headless orchard pruner swinging rusted shears, branches sprouting from neck"),
    ("madre_brolo", 3, "elite towering upside-down root-woman with hollow eye-filled bark womb"),
    ("barcaiolo_cieco", 4, "blind ferryman giant with glowing lantern lure hanging from forehead"),
    ("medusa_caigo", 4, "translucent floating fog jellyfish with pale human hands hanging from tentacles"),
    ("caigo_che_cammina", 4, "elite towering humanoid shape condensed out of thick choking fog and ropes"),
    ("battaglio_vivo", 5, "grotesque living bronze bell clapper crawling on broken iron chains"),
    ("campanaro", 5, "elite hunchbacked giant swinging a bell clapper mace, ruined bell-tower on back"),
    ("mulo_cava", 6, "blind subterranean pack-beast fused to rusted mining harness"),
    ("carrello_senza_guida", 6, "possessed rusted ore cart overflowing with fused bones and lumite"),
    ("il_muto", 7, "tall gaunt figure with stitched mouth and oversized twitching ears"),
    ("sordinato", 7, "elite wax-sealed acoustic predator with gaping silent chest cavity"),
    ("annegato_ribasso", 8, "bloated drowned convict pouring black water from mouth"),
    ("scimmia_radice", 8, "eyeless pale cave ape with elongated root-like grasping limbs"),
    ("ergastolano", 9, "feral chained prisoner swinging broken iron shackles"),
    ("guardiano_ceppi", 9, "towering iron-caged jailer automaton dragging heavy stocks"),
    ("matricolato", 10, "faceless pale humanoid covered in carved tally scars"),
    ("scrivano_matricola", 10, "elite multi-armed blind scribe etching flesh with iron styluses"),
    ("il_gettato", 11, "twisted survivor with shattered bent limbs crawling out of the pit"),
    ("ossario_strisciante", 11, "giant centipede of fused human skeletons and skulls"),
    ("voce_staccata", 12, "translucent screaming echo-figure smeared across pitch darkness"),
    ("l_appello", 12, "final boss: vast abyssal silhouette of thousands of whispering mouths and lumite veins"),
]


def log(msg: str) -> None:
    ART_DIR.mkdir(parents=True, exist_ok=True)
    line = f"[{time.strftime('%Y-%m-%d %H:%M:%S')}] {msg}"
    print(line)
    with LOG_FILE.open("a", encoding="utf-8") as f:
        f.write(line + "\n")


def build_jobs():
    jobs = []
    jobs.append(("sfondo_citta", "9:16", (1080, 1920),
                 f"Vertical environment, NO characters: grim Rim port city on the chasm edge at dusk, cranes, gallows, ropes. Darker lower third. {STYLE_BASE}"))
    for s, name, desc in STRATI:
        jobs.append((f"sfondo_{s:02d}", "9:16", (1080, 1920),
                     f"Vertical environment, NO characters: Stratum {s} ({name}), {desc}. {LIGHT_BY_STRATUM[s]} Darker lower third for UI. {STYLE_BASE}"))
    for rid, s, desc in RAZZE:
        for suffix, gender in [("", "male"), ("_f", "female")]:
            jobs.append((f"pg_{rid}{suffix}", "1:1", (1024, 1024),
                         f"Bust portrait of a {gender} {rid}: {desc}. Centered with headroom for circular crop. {LIGHT_BY_STRATUM[s]} {STYLE_BASE}"))
    for cid in CLASSI:
        jobs.append((f"em_{cid}", "1:1", (512, 512),
                     f"Stark guild wax-seal / iron stamp emblem for dark-fantasy class '{cid}', bold black and dried-blood crimson (#a3141c) symbol isolated on flat pure black background for alpha cutout. No text, no letters."))
    for mid, s, desc in MOSTRI:
        jobs.append((f"m_{mid}", "4:5", (1024, 1280),
                     f"Full-body dark-fantasy abyssal monster ({mid}): {desc}. Centered, menacing pose, plain dark background. {LIGHT_BY_STRATUM[s]} {STYLE_BASE}"))
    return jobs


def main():
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        log("ERRORE: variabile d'ambiente GEMINI_API_KEY non impostata.")
        sys.exit(1)

    from google import genai
    from google.genai import types

    client = genai.Client(api_key=api_key)
    model = os.environ.get("GEMINI_IMAGE_MODEL", "gemini-3.1-flash-image-preview")
    jobs = build_jobs()
    prompts = json.loads(PROMPTS_FILE.read_text(encoding="utf-8")) if PROMPTS_FILE.exists() else {}
    ref_img = Image.open(STYLE_ANCHOR) if STYLE_ANCHOR.exists() else None

    for name, ratio, size, prompt in jobs:
        out = ART_DIR / f"{name}.webp"
        if out.exists():
            continue
        try:
            contents = [ref_img, prompt] if ref_img and not name.startswith("em_") else [prompt]
            resp = client.models.generate_content(
                model=model,
                contents=contents,
                config=types.GenerateContentConfig(
                    response_modalities=["IMAGE"],
                    image_config=types.ImageConfig(aspect_ratio=ratio),
                ),
            )
            saved = False
            for part in resp.candidates[0].content.parts:
                if getattr(part, "inline_data", None):
                    from io import BytesIO
                    im = Image.open(BytesIO(part.inline_data.data)).resize(size, Image.LANCZOS)
                    im.save(out, "WEBP", quality=82)
                    prompts[name] = prompt
                    PROMPTS_FILE.write_text(json.dumps(prompts, indent=2, ensure_ascii=False), encoding="utf-8")
                    log(f"OK {name}.webp")
                    saved = True
                    break
            if not saved:
                log(f"RIFIUTO/VUOTO {name}: nessuna immagine nella risposta")
        except Exception as e:
            log(f"ERRORE {name}: {e}")


if __name__ == "__main__":
    main()
