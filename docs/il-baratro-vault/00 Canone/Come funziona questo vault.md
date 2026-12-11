---
tipo: guida
---
# Come funziona questo vault

Questo vault è il **database della sceneggiatura** di *Il Baratro*. Si apre con Obsidian (File → Apri cartella come vault). Le regole sotto servono a una cosa sola: se cambi un fatto in un punto, tutto il resto torna.

## La regola d'oro: ogni fatto vive in una nota sola

- Chi è un personaggio, come parla, cosa vuole: solo nella sua nota nella cartella `02 Personaggi`. I capitoli lo richiamano con `[[Nessa Tagliacorda]]`, non lo ridescrivono.
- Cos'è uno strato: solo nella sua nota in `01 Strati`.
- Le regole del mondo e le decisioni di fondo: solo nel [[Canone]].
- Ogni segno (la bandierina che una scelta lascia): solo nel [[Registro dei segni]].

Se una scena ha bisogno di un fatto, **linka la nota** che lo contiene. Se il fatto cambia, si cambia lì.

## Le proprietà in cima alle note

Ogni nota inizia con un blocco di proprietà (frontmatter). Lo script di controllo le legge.

| Tipo di nota | Proprietà |
| --- | --- |
| capitolo | `tipo: capitolo`, `id: c06`, `strato: "[[06 Le Discenderie]]"` ecc., `atto`, `movimento`, `versioni`, `segni_creati: [..]`, `segni_letti: [..]`, `personaggi: [..]`, `stato: bozza / rivisto / approvato` |
| personaggio | `tipo: personaggio`, `ruolo`, `fazione`, `prima_apparizione: c02`, `destini: [..]` |
| segno | elencati nel [[Registro dei segni]] come righe di tabella |
| finale | `tipo: finale`, `richiede: [segni]`, `esclude: [segni]` |
| evento | `tipo: evento`, `strato`, `segni_letti`, `segni_creati` |

## Come si scrivono le scene

Il formato è in [[Formato delle scene]]. Ogni scena ha un ID unico (`c06_rito`). Le scelte dicono dove portano (`→ c06_dopo`) e quali segni creano (`+segno: eclisse_sopravvissuti`) o leggono (`?segno: nessa_traditrice`).

## Il controllo di coerenza

Dalla cartella del vault, lancia:

```
python3 verifica.py
```

Scrive [[Rapporto di coerenza]] in `99 Log`. Segnala:

- link a note che non esistono;
- segni usati ma non registrati, segni creati e mai letti, segni letti ma mai creati;
- scene che portano a ID inesistenti, ID duplicati;
- capitoli senza apertura, chiusura o boss dichiarato;
- personaggi che compaiono dopo il capitolo in cui muoiono in tutti i loro destini;
- finali irraggiungibili (richiedono segni che nessuno crea).

Regola di lavoro: **dopo ogni modifica, rilancia il controllo**. Un rapporto pulito vuol dire che la storia torna.

## Il log di continuità

Ogni scena approvata chiude con un blocco `LOG` (3–4 righe). Il [[Log di continuità]] li raccoglie in ordine. Prima di scrivere una scena nuova si rileggono gli ultimi LOG.
