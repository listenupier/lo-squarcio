this.SQ_STORIA2={
 "capitoli": [
  {
   "id": "c7",
   "atto": 4,
   "strato": 3,
   "titolo": "Respirare",
   "sinossi": "La nebbia si respira a fatica. Su un Grigio morto trovate le lettere di Adelasia Cassone.",
   "apertura": "c7_nebbia",
   "stanze": 5,
   "chiave": [
    {
     "dopo": 2,
     "scena": "c7_grigio"
    },
    {
     "dopo": 4,
     "scena": "c7_polmoni"
    }
   ],
   "boss": null,
   "chiusura": "c7_zattera",
   "missione": "q5"
  },
  {
   "id": "c8",
   "atto": 4,
   "strato": 3,
   "titolo": "Il Leviatano",
   "sinossi": "Adelasia scende di persona con le sue guardie e offre un patto.",
   "apertura": "c8_scia",
   "stanze": 5,
   "chiave": [
    {
     "dopo": 2,
     "scena": "c8_guardia"
    },
    {
     "dopo": 4,
     "scena": "c8_nido"
    }
   ],
   "boss": "leviatano",
   "chiusura": "c8_spoglie",
   "missione": null
  },
  {
   "id": "c9",
   "atto": 5,
   "strato": 4,
   "titolo": "Le campane",
   "sinossi": "Nella città del Primo Popolo trovate Giobatta, vivo, e la sua confessione.",
   "apertura": "c9_campane",
   "stanze": 5,
   "chiave": [
    {
     "dopo": 2,
     "scena": "c9_pozzo"
    },
    {
     "dopo": 4,
     "scena": "c9_bruno"
    }
   ],
   "boss": null,
   "chiusura": "c9_scelta",
   "missione": null
  },
  {
   "id": "c10",
   "atto": 5,
   "strato": 4,
   "titolo": "Il Campanaro",
   "sinossi": "L'ultimo automa del Primo Popolo vi dice la verità sul coro e sulle campane.",
   "apertura": "c10_sala",
   "stanze": 5,
   "chiave": [
    {
     "dopo": 2,
     "scena": "c10_coristi"
    },
    {
     "dopo": 4,
     "scena": "c10_ledger"
    }
   ],
   "boss": "campanaro",
   "chiusura": "c10_scelta",
   "missione": "q6"
  },
  {
   "id": "c11",
   "atto": 6,
   "strato": 5,
   "titolo": "Ciò che chiama",
   "sinossi": "Il coro parla con le voci dei morti. Adelasia arriva per prendersi il Fondo.",
   "apertura": "c11_fondo",
   "stanze": 5,
   "chiave": [
    {
     "dopo": 2,
     "scena": "c11_nomi"
    },
    {
     "dopo": 4,
     "scena": "c11_orsola"
    }
   ],
   "boss": null,
   "chiusura": "c11_ultima_voce",
   "missione": null
  },
  {
   "id": "c12",
   "atto": 6,
   "strato": 5,
   "titolo": "Baratro",
   "sinossi": "Davanti al coro. Il finale dipende da ciò che avete scelto.",
   "apertura": "c12_porta",
   "stanze": 5,
   "chiave": [
    {
     "dopo": 2,
     "scena": "c12_nome"
    },
    {
     "dopo": 4,
     "scena": "c12_addii"
    }
   ],
   "boss": "chiamante",
   "chiusura": "c12_chiamante_parla",
   "missione": "q7"
  }
 ],
 "scene": [
  {
   "id": "c7_nebbia",
   "titolo": "Respirare",
   "testo": "La corda entra nella nebbia e sparisce. Respirate acqua tiepida e grassa, che sa di rame. Ogni boccata lascia sulla lingua un velo che non va giù. Sotto di voi qualcosa si muove con calma, tirando la nebbia a sé. Le lanterne fanno aloni larghi un braccio e nient'altro.",
   "vis": "nebbia",
   "scelte": [
    {
     "t": "Respirate piano, contando i sorsi",
     "prova": {
      "stat": "MEN",
      "cd": 14
     },
     "ok": {
      "testo": "Trovate il ritmo. I polmoni smettono di bruciare.",
      "xp": 20,
      "vai": "c7_maschera"
     },
     "ko": {
      "testo": "Tossite sangue e fili di muco verdi. Resta un sapore di sale.",
      "hp": -4,
      "vai": "c7_maschera"
     }
    },
    {
     "t": "Legatevi stracci sulla bocca",
     "ok": {
      "testo": "Il panno si impregna e pesa. Respirate meno, ma più pulito.",
      "eco": 1,
      "vai": "c7_maschera"
     }
    },
    {
     "t": "Lasciate che Gnese conti",
     "req": {
      "segno": "nessa_con_voi"
     },
     "ok": {
      "testo": "Gnese conta i nodi sottovoce. Il ritmo vi tiene in piedi. «Uno, due, tre.»",
      "xp": 20,
      "png": {
       "id": "nessa",
       "rel": 1
      },
      "vai": "c7_maschera"
     }
    }
   ]
  },
  {
   "id": "c7_maschera",
   "titolo": "La branchia",
   "testo": "Un pescatore morto pende da un gancio. Al posto delle guance ha due branchie rosse, cucite con filo di tendine. Si aprono e si chiudono. Nella nebbia il cadavere respira meglio di voi. Dietro l'orecchio c'è un bottone d'osso: la maschera si stacca.",
   "vis": "maschera",
   "scelte": [
    {
     "t": "Staccate la maschera e indossatela",
     "prova": {
      "stat": "AGI",
      "cd": 14
     },
     "ok": {
      "testo": "La branchia vi si attacca alla pelle. Respirate. Sentite un battito che non è vostro.",
      "oggetto": "maschera_branchia",
      "eco": 1,
      "vai": "c7_voci"
     },
     "ko": {
      "testo": "La branchia morde. Tre denti piccoli nella guancia. La maschera è vostra lo stesso.",
      "hp": -5,
      "oggetto": "maschera_branchia",
      "vai": "c7_voci"
     }
    },
    {
     "t": "Lasciate il morto appeso",
     "ok": {
      "testo": "Vi allontanate. Dietro di voi il gancio cigola. Il petto brucia ancora.",
      "hp": -4,
      "vai": "c7_voci"
     }
    },
    {
     "t": "Chiudete le branchie con le bende",
     "req": {
      "gilda": "corda"
     },
     "ok": {
      "testo": "Date pace al cadavere. Il filo di tendine si scioglie tra le dita.",
      "xp": 30,
      "oggetto": "bende",
      "vai": "c7_voci"
     }
    }
   ]
  },
  {
   "id": "c7_voci",
   "titolo": "La voce nella nebbia",
   "testo": "Dalla nebbia viene una voce di donna. Chiama un nome. Poi un altro. Poi il vostro. Intorno ai piedi la nebbia si stringe in nodi tiepidi. Una mano di fumo vi sfiora il polso e lascia tre dita bagnate.",
   "vis": "occhio",
   "scelte": [
    {
     "t": "Rispondete alla voce",
     "prova": {
      "stat": "MEN",
      "cd": 15
     },
     "ok": {
      "testo": "Dite il vostro nome. La voce ride e tace. Non ha più fame.",
      "xp": 30,
      "vai": "continua"
     },
     "ko": {
      "testo": "La voce impara il vostro nome. Vi esce di bocca una frase non vostra.",
      "eco": 2,
      "vai": "continua"
     }
    },
    {
     "t": "Tappatevi le orecchie e andate",
     "ok": {
      "testo": "Camminate a testa bassa. Nessuno vi segue, ma la voce resta nella lingua.",
      "eco": 1,
      "vai": "continua"
     }
    },
    {
     "t": "Parlate la sua lingua morta",
     "req": {
      "razza": "ombrita"
     },
     "ok": {
      "testo": "L'Eco vi sfiora appena. La voce vi lascia passare e vi affida un nome d'uomo.",
      "xp": 40,
      "vai": "continua"
     }
    }
   ]
  },
  {
   "id": "c7_grigio",
   "titolo": "Il Grigio morto",
   "testo": "Un Grigio morto, steso sul bordo di una zattera. Il mantello ha ancora il filo grigio della Cordata. Le dita sono lumite fino al gomito, grosse come candele. Nella tasca c'è un pacchetto di lettere con il sigillo della Mano Cinerea.",
   "vis": "ossa",
   "scelte": [
    {
     "t": "Prendete le lettere",
     "ok": {
      "testo": "Il sigillo è di cera nera, già screpolata. Il morto vi guarda con un occhio solo.",
      "xp": 20,
      "vai": "c7_lettere"
     }
    },
    {
     "t": "Spezzate le dita, prendete la lumite",
     "ok": {
      "testo": "Le dita si rompono come candele. Le lettere cadono fuori dalla tasca.",
      "lumite": 70,
      "eco": 1,
      "vai": "c7_lettere"
     }
    },
    {
     "t": "Riconoscete la scrittura sul sigillo",
     "req": {
      "gilda": "mano"
     },
     "ok": {
      "testo": "Carta buona, calligrafia gentile. È di Adelasia Cassone. Lo sapete dal tè versato sul bordo.",
      "xp": 30,
      "vai": "c7_lettere"
     }
    }
   ]
  },
  {
   "id": "c7_lettere",
   "titolo": "Le lettere di Adelasia",
   "testo": "Tre lettere, stessa mano. «Cari, lasciate che la corda ceda al nodo basso. Se i Grigi muoiono, il Consiglio piangerà con me.» Parlano di Taglio, di punti giusti dove far cadere la gente, di morti che pagano. Un'impronta di tè sporca l'angolo.",
   "vis": "lettera",
   "scelte": [
    {
     "t": "Mandate le lettere a Orlo",
     "ok": {
      "testo": "Un piccione di corda parte nella nebbia. Orlo saprà. Adelasia saprà che sapete.",
      "segno": "orsola_smascherata",
      "png": {
       "id": "orsola",
       "rel": -1
      },
      "xp": 30,
      "vai": "continua"
     }
    },
    {
     "t": "Tenetele come prova",
     "ok": {
      "testo": "Le chiudete in un cilindro cerato. Le userete davanti al Consiglio, quando conterà.",
      "segno": "prova_orsola",
      "xp": 30,
      "vai": "continua"
     }
    },
    {
     "t": "Leggetele a Gnese, poi tenetele",
     "req": {
      "segno": "nessa_con_voi"
     },
     "ok": {
      "testo": "Gnese le legge due volte. «Mio padre le aveva viste.» Stringe la corda fino a farsi male.",
      "segno": "prova_orsola",
      "png": {
       "id": "nessa",
       "rel": 1
      },
      "vai": "continua"
     }
    }
   ]
  },
  {
   "id": "c7_polmoni",
   "titolo": "Due bocche",
   "testo": "Un Grigio vivo siede sulla zattera. Dalle costole gli escono lame di lumite blu. Ha una seconda bocca sotto il mento, che parla più forte della prima e ripete i nomi dei suoi morti. La bocca di sopra dice: «Finitemi.»",
   "vis": "acqua",
   "scelte": [
    {
     "t": "Finitelo con un colpo",
     "prova": {
      "stat": "FOR",
      "cd": 14
     },
     "ok": {
      "testo": "Un colpo netto. La seconda bocca continua a parlare ancora un po'.",
      "xp": 30,
      "eco": 1,
      "vai": "c7_ultimo"
     },
     "ko": {
      "testo": "Sbagliate il colpo. Urla con due voci.",
      "hp": -6,
      "vai": "c7_ultimo"
     }
    },
    {
     "t": "Ascoltate i nomi della seconda bocca",
     "ok": {
      "testo": "Quaranta nomi. Tra loro, uno dei vostri. Poi la bocca si chiude da sola.",
      "eco": 2,
      "xp": 40,
      "vai": "c7_ultimo"
     }
    },
    {
     "t": "Accompagnatelo con l'Ultimo Nodo",
     "req": {
      "gilda": "corda"
     },
     "ok": {
      "testo": "Gli tenete la mano finché la lumite non gli chiude la gola. Muore in silenzio.",
      "eco": -1,
      "xp": 40,
      "vai": "c7_ultimo"
     }
    }
   ]
  },
  {
   "id": "c7_ultimo",
   "titolo": "Alvise nella nebbia",
   "testo": "Alvise Mezzaluce emerge dalla nebbia con le ali bagnate. Ha perso metà della Cordata. Guarda il morto, poi voi. «Non l'ho ucciso io. Non questa volta, cari.» Imita la voce di Adelasia e non ride.",
   "vis": "lanterna",
   "scelte": [
    {
     "t": "Chiedetegli cosa sa di Adelasia",
     "prova": {
      "stat": "MEN",
      "cd": 14
     },
     "ok": {
      "testo": "Alvise parla a bassa voce. Pagava lei. Pagava sempre lei. Cinque Grigi mandati avanti senza corda.",
      "xp": 30,
      "vai": "continua"
     },
     "ko": {
      "testo": "Alvise mente bene. Vi porta in un banco di nebbia sporca.",
      "hp": -4,
      "vai": "continua"
     }
    },
    {
     "t": "Ignoratelo e proseguite",
     "ok": {
      "testo": "Alvise non vi segue. Sentite le sue ali battere forte, poi più piano.",
      "vai": "continua"
     }
    },
    {
     "t": "Dividete l'aria della fiala con lui",
     "req": {
      "segno": "ivo_amico"
     },
     "ok": {
      "testo": "Alvise beve tre sorsi e annuisce. «Mi ricorderò, cari.»",
      "png": {
       "id": "ivo",
       "rel": 1
      },
      "xp": 20,
      "vai": "continua"
     }
    }
   ]
  },
  {
   "id": "c7_zattera",
   "titolo": "La zattera di ossa",
   "testo": "Una zattera di ossa con un fuoco acceso, impossibile in quest'aria. Sul fuoco brucia lumite verde. Qualcuno ha lasciato pane secco. Il calore vi apre i polmoni. Per un'ora nessuno parla.",
   "vis": "fuoco",
   "scelte": [
    {
     "t": "Mangiate e riposate",
     "ok": {
      "testo": "Il pane sa di polvere. Dormite a turni.",
      "hp": 8,
      "eco": -1,
      "vai": "c7_porto"
     }
    },
    {
     "t": "Montate la guardia",
     "ok": {
      "testo": "Non succede niente. Il niente stanca.",
      "xp": 20,
      "hp": 4,
      "vai": "c7_porto"
     }
    },
    {
     "t": "Ascoltate Gnese parlare del padre",
     "req": {
      "segno": "nessa_con_voi"
     },
     "ok": {
      "testo": "Gnese racconta una canzone di corda che le cantava Giobatta. S'interrompe a metà.",
      "png": {
       "id": "nessa",
       "rel": 1
      },
      "hp": 4,
      "vai": "c7_porto"
     }
    }
   ]
  },
  {
   "id": "c7_porto",
   "titolo": "Il molo",
   "testo": "Il Mare di Nebbia ha una riva: un molo di pali neri. Più avanti una scala scende verso una luce arancione. Dietro di voi la nebbia si richiude con un rumore di bocca.",
   "vis": "nebbia",
   "scelte": [
    {
     "t": "Scendete la scala",
     "ok": {
      "testo": "Cento gradini scivolosi. In fondo, aria che si può bere.",
      "xp": 40,
      "vai": "fine_capitolo"
     }
    },
    {
     "t": "Contate i vostri e ripartite",
     "ok": {
      "testo": "Siete quelli di prima. Per ora.",
      "xp": 20,
      "vai": "fine_capitolo"
     }
    },
    {
     "t": "Aspettate la risposta di Orlo",
     "req": {
      "segno": "orsola_smascherata"
     },
     "ok": {
      "testo": "Il piccione non torna. Torna una lettera: Adelasia è «preoccupata per voi». Il sigillo è fresco.",
      "xp": 30,
      "eco": 1,
      "vai": "fine_capitolo"
     }
    }
   ]
  },
  {
   "id": "c8_scia",
   "titolo": "Ponte di vertebre",
   "testo": "Il molo finisce in un ponte di vertebre. Sotto, la nebbia si piega: una corrente lenta, lunga quanto una strada. Ogni dieci respiri sentite un colpo sordo. Le assi sono rigate di denti grandi come panche.",
   "vis": "ossa",
   "scelte": [
    {
     "t": "Attraversate il ponte di corsa",
     "prova": {
      "stat": "AGI",
      "cd": 14
     },
     "ok": {
      "testo": "Tre passi tra un colpo e l'altro. Arrivate dall'altra parte.",
      "xp": 20,
      "vai": "c8_campo"
     },
     "ko": {
      "testo": "Un osso cede. Cadete di tre metri sulla schiena.",
      "hp": -4,
      "vai": "c8_campo"
     }
    },
    {
     "t": "Cercate un altro passaggio",
     "ok": {
      "testo": "Allungate la strada di un'ora. Nessuna ferita.",
      "eco": 1,
      "vai": "c8_campo"
     }
    },
    {
     "t": "Leggete la corrente come una mappa",
     "req": {
      "gilda": "cartografi"
     },
     "ok": {
      "testo": "La corrente ha un ciclo. Passate nel vuoto tra due colpi.",
      "xp": 40,
      "vai": "c8_campo"
     }
    }
   ]
  },
  {
   "id": "c8_campo",
   "titolo": "Il tè",
   "testo": "Su una piattaforma tirata con le corde c'è un tavolino apparecchiato. Fuma una teiera. Quattro guardie in piastre grigie, con la maschera di branchia. Adelasia Cassone versa il tè in tazze sottili. «Cari, finalmente. Sedetevi.»",
   "vis": "consiglio",
   "scelte": [
    {
     "t": "Sedete e bevete il tè",
     "ok": {
      "testo": "Dopo tre sorsi la lingua si intorpidisce. Lei vi guarda finché non finite.",
      "hp": -4,
      "xp": 20,
      "vai": "c8_patto"
     }
    },
    {
     "t": "Restate in piedi",
     "ok": {
      "testo": "Adelasia sorride. Una guardia posa la mano sull'elsa.",
      "vai": "c8_patto"
     }
    },
    {
     "t": "Mostrate le sue lettere",
     "req": {
      "segno": "prova_orsola"
     },
     "ok": {
      "testo": "Il sorriso si ferma un secondo. «Cari, quanta fretta.»",
      "png": {
       "id": "orsola",
       "rel": -1
      },
      "xp": 30,
      "vai": "c8_patto"
     }
    }
   ]
  },
  {
   "id": "c8_patto",
   "titolo": "Il patto",
   "testo": "«Il Fondo è mio, cari. Voi non intralciate. Il coro si sveglia piano, io tengo i nomi, voi tenete la lumite. Nessuno dei vostri andrà più al Taglio.» Spinge una tazza verso il più vicino. «Dite di sì.»",
   "vis": "moneta",
   "scelte": [
    {
     "t": "Accettate il patto",
     "ok": {
      "testo": "Adelasia stringe la mano di ognuno. Ha le dita tiepide. «Bravi, cari.»",
      "segno": "patto_orsola",
      "png": {
       "id": "orsola",
       "rel": 1
      },
      "lumite": 80,
      "vai": "continua"
     }
    },
    {
     "t": "Rifiutate il patto",
     "ok": {
      "testo": "Ribaltate il tavolino. La teiera rotola nel vuoto. Una guardia vi apre il braccio.",
      "segno": "contro_orsola",
      "png": {
       "id": "orsola",
       "rel": -1
      },
      "hp": -6,
      "vai": "continua"
     }
    },
    {
     "t": "Fingete di accettare",
     "prova": {
      "stat": "MEN",
      "cd": 16
     },
     "ok": {
      "testo": "Annuite e sorridete. Lei vi crede, o finge di crederci.",
      "segno": "doppio_gioco",
      "lumite": 40,
      "vai": "continua"
     },
     "ko": {
      "testo": "Adelasia vi legge in faccia. «Cari. Che peccato.» Una guardia vi colpisce.",
      "segno": "contro_orsola",
      "hp": -8,
      "vai": "continua"
     }
    }
   ]
  },
  {
   "id": "c8_guardia",
   "titolo": "La guardia che soffoca",
   "testo": "Una guardia di Adelasia vi segue da dieci passi. La branchia sulla guancia si gonfia, rossa. Cade in ginocchio e vi mostra un tappo di sughero. «Ordini. Dovrei uccidervi. Aiutatemi.»",
   "vis": "maschera",
   "scelte": [
    {
     "t": "Strappate la branchia",
     "prova": {
      "stat": "FOR",
      "cd": 14
     },
     "ok": {
      "testo": "Viene via con un pezzo di guancia. Vive, e vi guarda con odio e gratitudine.",
      "xp": 30,
      "vai": "continua"
     },
     "ko": {
      "testo": "Il sangue gli riempie la gola. Muore tra le vostre mani.",
      "eco": 1,
      "vai": "continua"
     }
    },
    {
     "t": "Lasciatelo soffocare",
     "ok": {
      "testo": "Muore in un minuto. Nessuno gli chiude gli occhi.",
      "lumite": 30,
      "eco": 1,
      "vai": "continua"
     }
    },
    {
     "t": "Date la fiala d'aria",
     "req": {
      "oggetto": "fiala_aria"
     },
     "ok": {
      "testo": "Beve a lunghi sorsi. «Non vi ho visti», dice, e si alza.",
      "png": {
       "id": "orsola",
       "rel": -1
      },
      "xp": 40,
      "vai": "continua"
     }
    }
   ]
  },
  {
   "id": "c8_nido",
   "titolo": "Le uova",
   "testo": "Nella nebbia galleggiano uova grandi come botti. Dentro ognuna c'è un pesce senza squame con due occhi umani. Le guardie di Adelasia le aprono a colpi d'ascia. «Per la lumite», dice una. Dal guscio colano fili d'oro.",
   "vis": "uovo",
   "scelte": [
    {
     "t": "Aiutate a romperle",
     "ok": {
      "testo": "Il guscio cede. Il liquido è caldo. Raccogliete in fretta.",
      "lumite": 90,
      "eco": 1,
      "vai": "c8_tana"
     }
    },
    {
     "t": "Fermate le guardie",
     "prova": {
      "stat": "FOR",
      "cd": 15
     },
     "ok": {
      "testo": "Vi mettete in mezzo. Un'ascia vi sfiora la spalla.",
      "png": {
       "id": "orsola",
       "rel": -1
      },
      "xp": 40,
      "vai": "c8_tana"
     },
     "ko": {
      "testo": "Le guardie vi spingono a terra e vanno avanti.",
      "hp": -6,
      "vai": "c8_tana"
     }
    },
    {
     "t": "Spaccate le uova a mani nude",
     "req": {
      "razza": "gravano"
     },
     "ok": {
      "testo": "La pelle di pietra regge. Un'uovo dopo l'altro.",
      "lumite": 60,
      "xp": 20,
      "vai": "c8_tana"
     }
    }
   ]
  },
  {
   "id": "c8_spoglie",
   "titolo": "Il liquido",
   "testo": "Il Leviatano si affloscia. Dalla ferita sgorga lumite liquida, azzurra e calda. Dentro galleggiano sagome: facce, mani, un cappello da marinaio. Adelasia ordina di riempire i barili. Non guarda le facce.",
   "vis": "lumite",
   "scelte": [
    {
     "t": "Riempite un barile per voi",
     "ok": {
      "testo": "Il barile pesa. Qualcosa dentro batte contro il legno.",
      "lumite": 100,
      "eco": 1,
      "vai": "c8_discesa"
     }
    },
    {
     "t": "Impedite che li raccolgano",
     "prova": {
      "stat": "FOR",
      "cd": 15
     },
     "ok": {
      "testo": "Rovesciate due barili. Le guardie non vi toccano. Adelasia prende nota.",
      "png": {
       "id": "orsola",
       "rel": -1
      },
      "xp": 40,
      "vai": "c8_discesa"
     },
     "ko": {
      "testo": "Una guardia vi stende. Si prende i barili.",
      "hp": -8,
      "vai": "c8_discesa"
     }
    },
    {
     "t": "Dividete la parte con Adelasia",
     "req": {
      "segno": "patto_orsola"
     },
     "ok": {
      "testo": "Adelasia prende metà e vi lascia il resto. «Vedete, cari? Si può.»",
      "lumite": 120,
      "png": {
       "id": "orsola",
       "rel": 1
      },
      "vai": "c8_discesa"
     }
    }
   ]
  },
  {
   "id": "c8_discesa",
   "titolo": "La luce in fondo",
   "testo": "Adelasia alza la tazza. Dietro di lei la nebbia finisce in una parete nera. In basso brillano luci verdi, regolari. Campane, lontano. Cinque secondi, e poi ancora. «La città, cari. Dopo di voi.»",
   "vis": "campana",
   "scelte": [
    {
     "t": "Scendete davanti a lei",
     "ok": {
      "testo": "Sentite il suo passo dietro di voi, leggero.",
      "xp": 30,
      "vai": "fine_capitolo"
     }
    },
    {
     "t": "Fatela passare per prima",
     "ok": {
      "testo": "Adelasia scende ridendo. «Che gente diffidente.»",
      "xp": 20,
      "hp": 4,
      "vai": "fine_capitolo"
     }
    },
    {
     "t": "Tagliate la corda dietro la guardia",
     "req": {
      "segno": "contro_orsola"
     },
     "ok": {
      "testo": "L'ultima guardia cade con la corda. Non urla. Adelasia non si volta.",
      "png": {
       "id": "orsola",
       "rel": -1
      },
      "eco": 1,
      "vai": "fine_capitolo"
     }
    }
   ]
  },
  {
   "id": "c8_tana",
   "titolo": "Il ventre di nebbia",
   "testo": "Il Leviatano dorme in una cavità di nebbia ferma. Respira piano: ogni respiro è un vento tiepido sulla faccia. Ha cicatrici di arpioni in fila, vecchie, da prima di Orlo. Una guardia inciampa su un osso. Il rumore corre lungo il corpo.",
   "vis": "nebbia",
   "scelte": [
    {
     "t": "Colpite per primi",
     "prova": {
      "stat": "FOR",
      "cd": 14
     },
     "ok": {
      "testo": "Il primo colpo entra fino all'elsa. La bestia apre un occhio grande come una porta.",
      "xp": 30,
      "vai": "continua"
     },
     "ko": {
      "testo": "Il colpo rimbalza. L'occhio si apre e vi trova.",
      "hp": -6,
      "vai": "continua"
     }
    },
    {
     "t": "Aspettate che si volti",
     "ok": {
      "testo": "La bestia si gira. Vi vede lo stesso.",
      "eco": 1,
      "vai": "continua"
     }
    },
    {
     "t": "Cantate piano la canzone di Gnese",
     "req": {
      "segno": "nessa_con_voi"
     },
     "ok": {
      "testo": "Il Leviatano chiude l'occhio. Dura poco.",
      "xp": 30,
      "png": {
       "id": "nessa",
       "rel": 1
      },
      "vai": "continua"
     }
    }
   ]
  },
  {
   "id": "c9_campane",
   "titolo": "Le campane",
   "testo": "La scala sbuca su una piazza di bronzo. Case a cupola, vuote. Su ogni tetto una campana, e tutte suonano senza che nessuno le tocchi. Ogni colpo vi fa vibrare i denti. Sotto la lingua sentite un sapore di metallo e di sangue.",
   "vis": "campana",
   "scelte": [
    {
     "t": "Coprite le orecchie e avanzate",
     "ok": {
      "testo": "Il suono entra lo stesso, dalle ossa. Camminate in ginocchio per un tratto.",
      "hp": -4,
      "vai": "c9_strada"
     }
    },
    {
     "t": "Cercate il ritmo e seguitelo",
     "prova": {
      "stat": "MEN",
      "cd": 15
     },
     "ok": {
      "testo": "Cinque colpi, pausa, cinque. Se sapete dove cade il silenzio, ci passate.",
      "xp": 30,
      "vai": "c9_strada"
     },
     "ko": {
      "testo": "Sbagliate il tempo. Un colpo vi apre il naso.",
      "hp": -5,
      "eco": 1,
      "vai": "c9_strada"
     }
    },
    {
     "t": "Salite sui tetti con le ali",
     "req": {
      "razza": "falenide"
     },
     "ok": {
      "testo": "Dall'alto le campane sono migliaia. Una sola è rotta.",
      "xp": 40,
      "vai": "c9_strada"
     }
    }
   ]
  },
  {
   "id": "c9_strada",
   "titolo": "La via delle teche",
   "testo": "Lungo la via ci sono nicchie di vetro nero. In ognuna una figura alta e magra, ferma, con le mani aperte. Sembrano di cera. Sono di lumite, e dentro, a fondo, si vedono ancora le ossa.",
   "vis": "ossa",
   "scelte": [
    {
     "t": "Rompete una teca",
     "ok": {
      "testo": "Il vetro non si rompe. Si sfalda in lumite. Dentro non c'è più nessuno.",
      "lumite": 60,
      "eco": 1,
      "vai": "c9_campanile"
     }
    },
    {
     "t": "Leggete le incisioni",
     "ok": {
      "testo": "Dicono una cosa sola, ripetuta: «Scendemmo. Non risalimmo.»",
      "xp": 30,
      "eco": 1,
      "vai": "c9_campanile"
     }
    },
    {
     "t": "Chiudete gli occhi alle figure",
     "req": {
      "gilda": "corda"
     },
     "ok": {
      "testo": "Le mani sono fredde. Una si muove sotto la vostra.",
      "xp": 40,
      "eco": 1,
      "vai": "c9_campanile"
     }
    }
   ]
  },
  {
   "id": "c9_campanile",
   "titolo": "Il campanile",
   "testo": "Un campanile storto. Dentro si sale per una rampa di gradini larghi, fatti per gambe lunghe. Al centro pende un battaglio di bronzo grande come un uomo. Qualcuno lo ha fermato con una corda. La corda è nuova.",
   "vis": "torre",
   "scelte": [
    {
     "t": "Salite a guardare",
     "ok": {
      "testo": "Dal terrazzo vedete la città intera. In mezzo, una cupola con un fuoco azzurro.",
      "xp": 20,
      "vai": "continua"
     }
    },
    {
     "t": "Tagliate la corda nuova",
     "ok": {
      "testo": "Il battaglio oscilla. Il colpo vi spazza dalla scala.",
      "hp": -6,
      "xp": 20,
      "vai": "continua"
     }
    },
    {
     "t": "Riconoscete il nodo",
     "req": {
      "gilda": "lanterna"
     },
     "ok": {
      "testo": "È un nodo da Lanterna di Ferro. Chi l'ha fatto sapeva cosa faceva.",
      "xp": 40,
      "vai": "continua"
     }
    }
   ]
  },
  {
   "id": "c9_pozzo",
   "titolo": "Il pozzo che parla",
   "testo": "Nella piazza c'è un pozzo. Dal fondo una voce d'uomo dice un nome. «Gnese.» Poi: «Scusa.» Poi: «Scusa, scusa.» Dal bordo pende una corda marcia, appena tagliata.",
   "vis": "pozzo",
   "scelte": [
    {
     "t": "Calatevi nel pozzo",
     "prova": {
      "stat": "AGI",
      "cd": 14
     },
     "ok": {
      "testo": "La voce si ferma. Sotto, una nicchia con una lanterna spenta, ancora calda.",
      "xp": 30,
      "vai": "c9_ombre"
     },
     "ko": {
      "testo": "La corda cede. Cadete tra le ossa.",
      "hp": -6,
      "vai": "c9_ombre"
     }
    },
    {
     "t": "Gettate una lanterna",
     "ok": {
      "testo": "Sul fondo si illuminano mille occhi di cristallo. La voce ride con le bocche dei morti.",
      "eco": 2,
      "vai": "c9_ombre"
     }
    },
    {
     "t": "Lasciate rispondere Gnese",
     "req": {
      "segno": "nessa_con_voi"
     },
     "ok": {
      "testo": "«Papà?» Il pozzo tace. Poi risponde con la voce di lui, piano: «Sono qui. Sono qui.»",
      "png": {
       "id": "nessa",
       "rel": 1
      },
      "eco": 1,
      "vai": "c9_ombre"
     }
    }
   ]
  },
  {
   "id": "c9_ombre",
   "titolo": "Le ombre di bronzo",
   "testo": "Statue di bronzo, in fila, ai lati di un portico. Hanno mani lunghe e facce senza bocca. Quando passate, le teste girano in sincrono. Una si china. Sul petto di bronzo hanno inciso: «Silenzio».",
   "vis": "porta",
   "scelte": [
    {
     "t": "Passate in fila, senza fiatare",
     "prova": {
      "stat": "AGI",
      "cd": 15
     },
     "ok": {
      "testo": "Le statue non si muovono più. Una vi segue con lo sguardo fino alla porta.",
      "xp": 20,
      "vai": "continua"
     },
     "ko": {
      "testo": "Un piede cade sul bronzo. Tutte le teste si girano. Vi colpisce un'eco.",
      "hp": -5,
      "eco": 1,
      "vai": "continua"
     }
    },
    {
     "t": "Spaccate una statua",
     "ok": {
      "testo": "Il bronzo suona. Le campane rispondono. Il petto vi trema.",
      "lumite": 50,
      "hp": -4,
      "vai": "continua"
     }
    },
    {
     "t": "Parlate loro in lingua morta",
     "req": {
      "razza": "ombrita"
     },
     "ok": {
      "testo": "La statua si inchina e scosta il braccio. Vi indica una porta.",
      "xp": 40,
      "vai": "continua"
     }
    }
   ]
  },
  {
   "id": "c9_bruno",
   "titolo": "Giobatta Cima",
   "testo": "Un uomo siede tra due campane rotte. Mezza faccia è lumite chiara, trasparente. Il braccio destro è un solo cristallo. Alza l'occhio buono. «Ho sentito le campane cambiare. Scusate. Siete venuti per me.» Poi un'altra voce, da un altro uomo, dice: «Capo.»",
   "vis": "volto",
   "scelte": [
    {
     "t": "Rendetegli il volto strappato",
     "req": {
      "segno": "volto_bruno"
     },
     "ok": {
      "testo": "Giobatta lo prende con la mano buona. Lo tiene un attimo. Lo ripone nella giacca. «Non è più mio.»",
      "png": {
       "id": "bruno",
       "rel": 1
      },
      "xp": 30,
      "vai": "c9_confessione"
     }
    },
    {
     "t": "Parlategli del Tessitore",
     "ok": {
      "testo": "«Allora è stato lui a tenere caldo il mio volto.» Giobatta ride, poi tossisce cristallo.",
      "xp": 30,
      "vai": "c9_confessione"
     }
    },
    {
     "t": "Chiedetegli chi è",
     "ok": {
      "testo": "«Giobatta.» Poi: «Giobatta.» Poi una terza voce: «Siete di Orlo?» Lui chiude l'occhio.",
      "xp": 20,
      "vai": "c9_confessione"
     }
    }
   ]
  },
  {
   "id": "c9_confessione",
   "titolo": "Confessione",
   "testo": "«Ho tagliato la corda. Sopra di me c'erano ventidue uomini. Portavo il coro con me, nel fianco. Se salivo, Orlo moriva in una notte.» Le voci dei ventidue ripetono le sue frasi, sfasate. «Scusate. Scusate. Scusate. Scusate.»",
   "vis": "specchio",
   "scelte": [
    {
     "t": "Ascoltate le voci dei ventidue",
     "ok": {
      "testo": "Ognuna dice un nome e un anno. Una è di vostro padre, o di qualcuno uguale.",
      "eco": 2,
      "xp": 40,
      "vai": "continua"
     }
    },
    {
     "t": "Dite che lo perdonate",
     "ok": {
      "testo": "Giobatta inclina la testa. «Non serve.» Le voci tacciono per un respiro.",
      "png": {
       "id": "bruno",
       "rel": 1
      },
      "xp": 20,
      "vai": "continua"
     }
    },
    {
     "t": "Lasciate che Gnese lo abbracci",
     "req": {
      "segno": "nessa_con_voi"
     },
     "ok": {
      "testo": "Gnese lo stringe. Il braccio di cristallo le apre la schiena. Non lo lascia.",
      "png": {
       "id": "nessa",
       "rel": 1
      },
      "hp": -4,
      "xp": 30,
      "vai": "continua"
     }
    }
   ]
  },
  {
   "id": "c9_scelta",
   "titolo": "Portarlo su",
   "testo": "Giobatta non cammina: la lumite gli cresce nel fianco e ogni passo apre una bocca nuova. Se lo portate su, il coro lo segue. Se lo lasciate, resta tra le campane con ventidue voci che ripetono che è colpa sua.",
   "vis": "corda",
   "scelte": [
    {
     "t": "Legatelo e portatelo con voi",
     "ok": {
      "testo": "Lo legate. Pesa come tre uomini. Le campane suonano più forte a ogni passo.",
      "segno": "bruno_salvo",
      "png": {
       "id": "bruno",
       "rel": 1
      },
      "hp": -6,
      "eco": 1,
      "vai": "c9_dopo"
     }
    },
    {
     "t": "Lasciate Giobatta tra le campane",
     "ok": {
      "testo": "Gli lasciate acqua e una lanterna. Lui non chiede nulla. Le voci ricominciano appena girate le spalle.",
      "segno": "bruno_lasciato",
      "png": {
       "id": "bruno",
       "rel": -1
      },
      "vai": "c9_dopo"
     }
    },
    {
     "t": "Tagliate la lumite dal fianco",
     "req": {
      "gilda": "corda"
     },
     "prova": {
      "stat": "MEN",
      "cd": 16
     },
     "ok": {
      "testo": "La lama apre una bocca nel fianco. Giobatta ride, poi smette. Resta una corda e un mantello.",
      "segno": "bruno_salvo",
      "png": {
       "id": "bruno",
       "rel": 1
      },
      "xp": 50,
      "vai": "c9_dopo"
     },
     "ko": {
      "testo": "Il taglio apre troppo. Giobatta muore in tre respiri, con tre voci diverse.",
      "segno": "bruno_lasciato",
      "png": {
       "id": "bruno",
       "rel": -1
      },
      "eco": 2,
      "vai": "c9_dopo"
     }
    }
   ]
  },
  {
   "id": "c9_dopo",
   "titolo": "Dopo",
   "testo": "La piazza resta alle vostre spalle. Le campane si fermano un colpo, poi riprendono. Nessuno parla. In lontananza un portone enorme, aperto, con dentro una luce fredda.",
   "vis": "lanterna",
   "scelte": [
    {
     "t": "Contate chi resta",
     "ok": {
      "testo": "Siete meno di quelli che speravate. Lo sapevate.",
      "xp": 30,
      "vai": "fine_capitolo"
     }
    },
    {
     "t": "Lasciate la piazza",
     "ok": {
      "testo": "Camminate più in fretta di quanto vorreste.",
      "hp": 4,
      "vai": "fine_capitolo"
     }
    },
    {
     "t": "Date a Giobatta la corda corta",
     "req": {
      "segno": "bruno_salvo"
     },
     "ok": {
      "testo": "Giobatta la stringe al polso buono. «Così non mi perdo.»",
      "png": {
       "id": "bruno",
       "rel": 1
      },
      "vai": "fine_capitolo"
     }
    }
   ]
  },
  {
   "id": "c10_sala",
   "titolo": "La sala del battaglio",
   "testo": "Dentro la cupola, una sala tonda. Al centro un telaio di bronzo con mille corde; ogni corda scende a una campana. Un automa alto il doppio di un uomo le tocca una a una. Non ha faccia, solo due fessure. Gli ingranaggi cantano a tempo.",
   "vis": "campana",
   "scelte": [
    {
     "t": "Guardate l'automa lavorare",
     "ok": {
      "testo": "Suona per un'ora senza fermarsi. Si ferma. «Non ho finito», dice.",
      "xp": 20,
      "vai": "c10_fresco"
     }
    },
    {
     "t": "Cercate i comandi",
     "ok": {
      "testo": "Una leva di osso, incisa. Il bronzo è freddo. Non la toccate.",
      "xp": 20,
      "vai": "c10_fresco"
     }
    },
    {
     "t": "Parlate all'automa in lingua morta",
     "req": {
      "razza": "ombrita"
     },
     "ok": {
      "testo": "Si volta con un cigolio. Risponde con una frase gentile. Poi con un ordine.",
      "xp": 40,
      "vai": "c10_fresco"
     }
    }
   ]
  },
  {
   "id": "c10_fresco",
   "titolo": "Gli affreschi",
   "testo": "Sulle pareti, affreschi di gente alta e magra che scende una scala a spirale, mano nella mano. Ogni pannello è più scuro. Nell'ultimo i corpi sono cristalli verdi, in cerchio, con la bocca aperta.",
   "vis": "mappa",
   "scelte": [
    {
     "t": "Leggete le didascalie",
     "ok": {
      "testo": "Non sono didascalie: sono nomi. Contano fino a diecimila, e si fermano a metà.",
      "xp": 30,
      "eco": 1,
      "vai": "continua"
     }
    },
    {
     "t": "Toccate l'ultimo pannello",
     "ok": {
      "testo": "È tiepido. Sentite un canto lontano, e il battito di qualcuno.",
      "eco": 1,
      "vai": "continua"
     }
    },
    {
     "t": "Ricostruite la scala dal disegno",
     "req": {
      "gilda": "cartografi"
     },
     "ok": {
      "testo": "Vedete la scala vera: sei giorni di discesa, senza corda.",
      "xp": 40,
      "vai": "continua"
     }
    }
   ]
  },
  {
   "id": "c10_coristi",
   "titolo": "I vecchi Coristi",
   "testo": "Tre figure di cristallo siedono contro il muro, con le mani sulle ginocchia. Non respirano. Aprono la bocca insieme, e dentro la gola brilla qualcosa di verde. Cantano un solo accordo, lunghissimo. Dal pavimento sale una vibrazione ai piedi.",
   "vis": "coro",
   "scelte": [
    {
     "t": "Ascoltate fino alla fine",
     "prova": {
      "stat": "MEN",
      "cd": 15
     },
     "ok": {
      "testo": "L'accordo si spegne. Dentro di voi resta una parola: «Dormire».",
      "eco": 2,
      "xp": 40,
      "vai": "continua"
     },
     "ko": {
      "testo": "La nota vi apre le orecchie. Un filo di sangue vi scende dal collo.",
      "hp": -5,
      "eco": 1,
      "vai": "continua"
     }
    },
    {
     "t": "Rompete la gola a uno di loro",
     "ok": {
      "testo": "Il cristallo si spacca. Dentro c'è carne e un filo di voce.",
      "lumite": 80,
      "eco": 1,
      "vai": "continua"
     }
    },
    {
     "t": "Cantate l'accordo con loro",
     "req": {
      "razza": "gravano"
     },
     "ok": {
      "testo": "Gli ingranaggi rallentano. Per un attimo la città tace.",
      "xp": 40,
      "vai": "continua"
     }
    }
   ]
  },
  {
   "id": "c10_ledger",
   "titolo": "Il libro dei conti",
   "testo": "Nell'archivio c'è un libro di conti scritto da mani di Orlo, in inchiostro fresco. Ogni riga: un nome, una data, una cifra in lumite. Dal Taglio vengono tre barili a settimana. Il Consiglio firma per ogni condannato. L'ultima firma è di Adelasia Cassone.",
   "vis": "lettera",
   "scelte": [
    {
     "t": "Strappate le pagine",
     "ok": {
      "testo": "Le pagine del Taglio. Le piegate. Pesano più di quanto dovrebbero.",
      "segno": "prova_orsola",
      "xp": 30,
      "vai": "c10_spiegazione"
     }
    },
    {
     "t": "Cercate i vostri nomi",
     "ok": {
      "testo": "Ci siete tutti. Ognuno con una cifra accanto. La vostra è alta.",
      "eco": 2,
      "xp": 40,
      "vai": "c10_spiegazione"
     }
    },
    {
     "t": "Leggete a voce alta i nomi",
     "req": {
      "gilda": "mano"
     },
     "ok": {
      "testo": "Mettete in fila quaranta nomi. Il battaglio si ferma un colpo.",
      "xp": 30,
      "eco": 1,
      "vai": "c10_spiegazione"
     }
    }
   ]
  },
  {
   "id": "c10_spiegazione",
   "titolo": "Ciò che dice l'automa",
   "testo": "«Il Primo Popolo scese. Si lasciò cristallizzare. Il coro sono loro. Le campane li tenevano addormentati. La lumite è quello che resta di chi muore laggiù. Io suono. Non ho finito.» Il Campanaro si volta verso di voi. Le fessure sono rosse. «Se non suono, gli altri si svegliano.»",
   "vis": "occhio",
   "scelte": [
    {
     "t": "Chiedete cosa fa il coro",
     "ok": {
      "testo": "«Ha fame», dice. «Chiama. Vuole qualcuno intero.» Le fessure si stringono.",
      "xp": 30,
      "eco": 1,
      "vai": "continua"
     }
    },
    {
     "t": "Chiedetegli di smettere di suonare",
     "ok": {
      "testo": "L'automa si irrigidisce. «Il ritmo è rotto. Se smetto, il coro resta libero.»",
      "xp": 20,
      "vai": "continua"
     }
    },
    {
     "t": "Raccontategli delle campane da sole",
     "req": {
      "segno": "ascoltato_coro"
     },
     "ok": {
      "testo": "«Le ho fermate io, un tempo. Poi è partito un colpo che non ho dato.» Si china, fa un rumore umido.",
      "xp": 30,
      "vai": "continua"
     }
    }
   ]
  },
  {
   "id": "c10_scelta",
   "titolo": "Il battaglio",
   "testo": "Il Campanaro cade in ginocchio. Gli ingranaggi si fermano. Davanti a voi, il telaio con mille corde e una leva d'osso. A destra un cesto con corde nuove; a sinistra le forbici da cordaio, lasciate da chi suonava prima.",
   "vis": "campana",
   "scelte": [
    {
     "t": "Zittite le campane",
     "ok": {
      "testo": "Tagliate le corde una a una. A ogni taglio, un silenzio più profondo. L'Eco smette di salire.",
      "segno": "campane_zitte",
      "eco": -2,
      "xp": 50,
      "vai": "c10_dopo"
     }
    },
    {
     "t": "Riparate le campane",
     "prova": {
      "stat": "MEN",
      "cd": 16
     },
     "ok": {
      "testo": "Annodate le corde col sudore e con le mani. Il Campanaro ricomincia. Il ritmo torna.",
      "segno": "campane_riparate",
      "hp": -4,
      "xp": 50,
      "vai": "c10_dopo"
     },
     "ko": {
      "testo": "Sbagliate un nodo. Il ritmo parte storto. Il Campanaro urla con la voce di un uomo.",
      "segno": "campane_riparate",
      "hp": -6,
      "eco": 1,
      "vai": "c10_dopo"
     }
    },
    {
     "t": "Chiedete al Campanaro di scegliere",
     "ok": {
      "testo": "L'automa suona un colpo. Poi un altro, storto. Vi guarda. «Non so più cosa sia giusto.»",
      "xp": 30,
      "eco": 1,
      "vai": "c10_dopo"
     }
    }
   ]
  },
  {
   "id": "c10_dopo",
   "titolo": "Il silenzio e il suono",
   "testo": "Dal portone enorme in fondo sale una scala senza fine. Il pavimento sotto i piedi è caldo. La lumite nei muri pulsa. Qualcuno, laggiù, canta il vostro nome e quello di chi non c'è più.",
   "vis": "lumite",
   "scelte": [
    {
     "t": "Raccogliete il battaglio",
     "ok": {
      "testo": "Il battaglio è tiepido, pieno di nomi. Lo mettete nello zaino.",
      "oggetto": "battaglio",
      "xp": 30,
      "vai": "fine_capitolo"
     }
    },
    {
     "t": "Scendete la scala",
     "ok": {
      "testo": "Cento, duecento gradini. Il canto si fa più vicino.",
      "xp": 20,
      "vai": "fine_capitolo"
     }
    },
    {
     "t": "Chiamate Gnese per contare i gradini",
     "req": {
      "segno": "nessa_con_voi"
     },
     "ok": {
      "testo": "«Uno, due, tre…» Arriva a trecento prima di tacere.",
      "png": {
       "id": "nessa",
       "rel": 1
      },
      "hp": 4,
      "vai": "fine_capitolo"
     }
    }
   ]
  },
  {
   "id": "c11_fondo",
   "titolo": "Il letto di lumite",
   "testo": "La scala finisce. Il Fondo non ha pavimento: è un letto di lumite alto fino alle ginocchia, e dentro ci sono i corpi. Teste, mani, un cappello da marinaio, una scarpa di bambino vuota. Ogni passo scricchiola. La luce viene dai morti, non da fuori.",
   "vis": "lumite",
   "scelte": [
    {
     "t": "Camminate sui corpi",
     "ok": {
      "testo": "Il cristallo regge. Sotto la suola qualcuno si lamenta con la voce di un vecchio.",
      "eco": 1,
      "xp": 20,
      "vai": "c11_voci"
     }
    },
    {
     "t": "Cercate un sentiero tra le mani",
     "prova": {
      "stat": "AGI",
      "cd": 15
     },
     "ok": {
      "testo": "Seguite le dita come un sentiero. Una vi afferra la caviglia.",
      "xp": 30,
      "vai": "c11_voci"
     },
     "ko": {
      "testo": "Una mano di cristallo vi stringe la caviglia e la incrina.",
      "hp": -5,
      "vai": "c11_voci"
     }
    },
    {
     "t": "Volate basso sul letto di lumite",
     "req": {
      "razza": "falenide"
     },
     "ok": {
      "testo": "Le ali sfiorano i volti. Qualcuno vi sorride, a occhi chiusi.",
      "xp": 30,
      "eco": 1,
      "vai": "c11_voci"
     }
    }
   ]
  },
  {
   "id": "c11_voci",
   "titolo": "Le voci",
   "testo": "I morti parlano, uno per volta, con le voci di chi avete perso. La madre di uno di voi chiede se ha mangiato. Un compagno ripete l'ultima battuta, la stessa, uguale. Una voce di donna dice: «Gnese». E poi: «Gnese. Gnese. Gnese.»",
   "vis": "coro",
   "scelte": [
    {
     "t": "Rispondete a una voce",
     "prova": {
      "stat": "MEN",
      "cd": 15
     },
     "ok": {
      "testo": "Dite una parola. La voce si ferma. Un'altra comincia, più giovane.",
      "xp": 30,
      "vai": "c11_perdite"
     },
     "ko": {
      "testo": "La voce vi imita, parola per parola. Vi scappa un nome non vostro.",
      "eco": 2,
      "vai": "c11_perdite"
     }
    },
    {
     "t": "Parlate sopra, forte",
     "ok": {
      "testo": "Cantate una canzone da bettola. Le voci tacciono, offese.",
      "xp": 20,
      "eco": 1,
      "vai": "c11_perdite"
     }
    },
    {
     "t": "Ascoltate Giobatta chiedere perdono",
     "req": {
      "segno": "bruno_lasciato"
     },
     "ok": {
      "testo": "Dentro la lumite c'è la sua voce. Chiede scusa a ognuno di voi, per nome.",
      "eco": 2,
      "png": {
       "id": "bruno",
       "rel": -1
      },
      "vai": "c11_perdite"
     }
    }
   ]
  },
  {
   "id": "c11_perdite",
   "titolo": "Chi non c'è più",
   "testo": "La lumite vi restituisce a ognuno la faccia di chi è morto per voi. Dietro una, un compagno che ha smesso di respirare da giorni. Sul bordo, qualcuno trema. Qualcuno si è fermato a guardare: se si avvicina, la lumite lo prende.",
   "vis": "specchio",
   "scelte": [
    {
     "t": "Trattenete chi trema",
     "prova": {
      "stat": "FOR",
      "cd": 15
     },
     "ok": {
      "testo": "Lo afferrate per la cintura. La lumite gli sale fino al gomito prima di cedere.",
      "xp": 30,
      "vai": "continua"
     },
     "ko": {
      "testo": "Non fate in tempo. La lumite gli sale dal polso alla spalla. Urla senza voce.",
      "hp": -8,
      "eco": 2,
      "vai": "continua"
     }
    },
    {
     "t": "Legate Giobatta al palo",
     "req": {
      "segno": "bruno_salvo"
     },
     "prova": {
      "stat": "FOR",
      "cd": 15
     },
     "ok": {
      "testo": "Il coro lo chiama. Lui si contorce e piange.",
      "xp": 30,
      "vai": "continua"
     },
     "ko": {
      "testo": "Giobatta si apre. Dal petto escono ventidue voci. Muore guardandovi.",
      "png": {
       "id": "bruno",
       "rel": -1
      },
      "hp": -6,
      "eco": 2,
      "vai": "continua"
     }
    },
    {
     "t": "Andate avanti senza voltarvi",
     "ok": {
      "testo": "Non vi voltate. La lumite si chiude dietro di voi con un rumore di denti.",
      "eco": 1,
      "vai": "continua"
     }
    }
   ]
  },
  {
   "id": "c11_nomi",
   "titolo": "I nomi incisi",
   "testo": "Su un muro di lumite chiara leggete i vostri nomi, nitidi, in una grafia da cancelleria. Accanto a ciascuno, un secondo nome: un parente caduto al Taglio, un amico perso, un padre. Vi hanno chiamato loro. È sangue.",
   "vis": "lumite",
   "scelte": [
    {
     "t": "Toccate il vostro nome",
     "prova": {
      "stat": "MEN",
      "cd": 14
     },
     "ok": {
      "testo": "Il cristallo è caldo. Sentite la voce di chi lo ha inciso. Poi smette.",
      "xp": 30,
      "eco": 1,
      "vai": "c11_famiglie"
     },
     "ko": {
      "testo": "Il nome vi punge il polpastrello. Una scheggia entra.",
      "hp": -4,
      "eco": 1,
      "vai": "c11_famiglie"
     }
    },
    {
     "t": "Grattate via il vostro nome",
     "ok": {
      "testo": "La lumite si ricompone. Il nome torna più profondo.",
      "eco": 1,
      "vai": "c11_famiglie"
     }
    },
    {
     "t": "Riconoscete un nome che avete scritto voi",
     "req": {
      "gilda": "lame"
     },
     "ok": {
      "testo": "Un contratto, una taglia, una firma vostra. Il nome sotto il vostro è di un uomo che avete venduto.",
      "eco": 2,
      "xp": 40,
      "vai": "c11_famiglie"
     }
    }
   ]
  },
  {
   "id": "c11_famiglie",
   "titolo": "Il parente",
   "testo": "Un uomo di cristallo, seduto, con la faccia verde. Apre la bocca. Ha la voce di vostro padre, o quella di qualcuno che gli somiglia. «Dormi adesso. Basta scendere.» Il petto non si muove. La bocca resta aperta.",
   "vis": "volto",
   "scelte": [
    {
     "t": "Rispondetegli",
     "ok": {
      "testo": "Dite che siete stanchi. La voce ride piano. «Anch'io.»",
      "xp": 30,
      "eco": 1,
      "vai": "continua"
     }
    },
    {
     "t": "Chiudetegli la bocca",
     "ok": {
      "testo": "Il cristallo si stacca in una scheggia. Dentro, un filo di saliva ancora tiepida.",
      "eco": 1,
      "hp": -4,
      "vai": "continua"
     }
    },
    {
     "t": "Accompagnatelo con l'Ultimo Nodo",
     "req": {
      "gilda": "corda"
     },
     "ok": {
      "testo": "Gli tenete la mano finché la voce non si spegne. Qualcosa, lì sotto, vi ringrazia.",
      "eco": -1,
      "xp": 40,
      "vai": "continua"
     }
    }
   ]
  },
  {
   "id": "c11_orsola",
   "titolo": "Adelasia arriva",
   "testo": "Adelasia scende l'ultima rampa con quattro guardie. Il vestito è pulito. «Cari, che luogo. Ho aspettato quarant'anni di lavoro per arrivare qui.» Lascia cadere una tazza. Si rompe sul cristallo senza rumore. «Il coro è mio.»",
   "vis": "consiglio",
   "scelte": [
    {
     "t": "Ascoltate cosa vuole",
     "ok": {
      "testo": "«Voi chiamate, io parlo. Il coro mi dice i nomi, io decido chi paga.» Sorride. «Al solito.»",
      "xp": 20,
      "vai": "c11_orsola_scelta"
     }
    },
    {
     "t": "Puntate l'arma su Adelasia",
     "ok": {
      "testo": "Le guardie alzano le asce. Adelasia alza una mano: «Aspettate.»",
      "png": {
       "id": "orsola",
       "rel": -1
      },
      "vai": "c11_orsola_scelta"
     }
    },
    {
     "t": "Ricordatele il patto",
     "req": {
      "segno": "patto_orsola"
     },
     "ok": {
      "testo": "«Lo ricordo, cari. Non ricordo di aver detto che fosse per sempre.»",
      "xp": 20,
      "vai": "c11_orsola_scelta"
     }
    }
   ]
  },
  {
   "id": "c11_orsola_scelta",
   "titolo": "Chi resta",
   "testo": "Adelasia alza la mano. Il coro risponde con un lamento. Le guardie cadono in ginocchio: la lumite cresce loro dalle ginocchia e dai gomiti. «Cari. Aiutatemi.» Per la prima volta non sorride.",
   "vis": "consiglio",
   "scelte": [
    {
     "t": "Combattete le guardie di Adelasia",
     "ok": {
      "testo": "Le guardie sono ancora capaci di uccidere. Dopo di loro, Adelasia resta sola.",
      "segno": "orsola_caduta",
      "togliSegno": "patto_orsola",
      "mostro": "guardiano",
      "png": {
       "id": "orsola",
       "rel": -1
      },
      "vai": "continua"
     }
    },
    {
     "t": "Lasciatela al coro",
     "ok": {
      "testo": "La lumite sale. Adelasia dice «Cari» ancora due volte. Poi la bocca si riempie e smette.",
      "segno": "orsola_caduta",
      "togliSegno": "patto_orsola",
      "eco": 1,
      "xp": 40,
      "vai": "continua"
     }
    },
    {
     "t": "Restate al suo fianco",
     "req": {
      "segno": "patto_orsola"
     },
     "ok": {
      "testo": "Adelasia vi prende la mano. Le dita sono fredde ora. «Bravi, cari.»",
      "png": {
       "id": "orsola",
       "rel": 1
      },
      "lumite": 100,
      "eco": 2,
      "vai": "continua"
     }
    }
   ]
  },
  {
   "id": "c11_ultima_voce",
   "titolo": "La voce",
   "testo": "Dopo, il silenzio. Poi dal fondo, una voce che conoscete tutti. Dice un nome, poi un altro, poi il vostro. «Scendete interi. Vi abbiamo aspettato.» La lumite si apre come una porta. Dall'apertura viene un calore di pane e di carne.",
   "vis": "coro",
   "scelte": [
    {
     "t": "Guardate dentro",
     "ok": {
      "testo": "Vedete una sala con un solo muro: un muro di facce. Tutte aprono gli occhi.",
      "xp": 30,
      "eco": 1,
      "vai": "c11_soglia"
     }
    },
    {
     "t": "Rispondete al vostro nome",
     "ok": {
      "testo": "Dite: «Siamo qui.» Dal fondo, centomila voci sospirano.",
      "xp": 20,
      "eco": 1,
      "vai": "c11_soglia"
     }
    },
    {
     "t": "Chiamate Gnese per nome",
     "req": {
      "segno": "nessa_con_voi"
     },
     "ok": {
      "testo": "Gnese vi guarda. Il padre, dentro il muro, dice: «Figlia». Lei non risponde.",
      "png": {
       "id": "nessa",
       "rel": -1
      },
      "eco": 1,
      "vai": "c11_soglia"
     }
    }
   ]
  },
  {
   "id": "c11_soglia",
   "titolo": "La soglia",
   "testo": "Dalla soglia scendono scalini a gradoni, di cristallo. Sulle pareti, nomi incisi a mano, fino in fondo. Il cuore del Fondo batte più forte a ogni passo. Siete in pochi. Fate un nodo alla corda e lo contate.",
   "vis": "porta",
   "scelte": [
    {
     "t": "Riposate prima di entrare",
     "ok": {
      "testo": "Dormite un'ora. Le voci entrano nel sonno e ne escono. Non è riposo, ma non è niente.",
      "hp": 8,
      "eco": 1,
      "vai": "fine_capitolo"
     }
    },
    {
     "t": "Entrate subito",
     "ok": {
      "testo": "I gradini sono caldi. Entrate a testa alta.",
      "xp": 30,
      "vai": "fine_capitolo"
     }
    },
    {
     "t": "Chiudete gli occhi a chi è caduto",
     "req": {
      "gilda": "corda"
     },
     "ok": {
      "testo": "Un gesto di rispetto. Le voci nel cristallo si fermano un respiro.",
      "eco": -1,
      "xp": 30,
      "vai": "fine_capitolo"
     }
    }
   ]
  },
  {
   "id": "c12_porta",
   "titolo": "La porta del coro",
   "testo": "La porta è una bocca. Ai lati, denti di lumite, lunghi come braccia. Dall'interno viene un respiro regolare, a ondate. L'aria pesa. Ogni nome inciso alle pareti brilla appena quando lo guardate.",
   "vis": "porta",
   "scelte": [
    {
     "t": "Passate tra i denti",
     "prova": {
      "stat": "AGI",
      "cd": 15
     },
     "ok": {
      "testo": "Le punte vi sfiorano le spalle. Un dente si chiude, piano, e vi lascia andare.",
      "xp": 20,
      "vai": "c12_corridoio"
     },
     "ko": {
      "testo": "Un dente vi apre il fianco. Il cristallo ne assaggia il sangue.",
      "hp": -6,
      "vai": "c12_corridoio"
     }
    },
    {
     "t": "Spezzate un dente",
     "ok": {
      "testo": "Si rompe con un suono di campana. Dentro è cavo e pieno di voci.",
      "lumite": 80,
      "eco": 1,
      "vai": "c12_corridoio"
     }
    },
    {
     "t": "Leggete i nomi sulla porta",
     "req": {
      "gilda": "mano"
     },
     "ok": {
      "testo": "Sono quelli di tutti i condannati al Taglio, in ordine. L'ultimo è fresco.",
      "xp": 30,
      "eco": 1,
      "vai": "c12_corridoio"
     }
    }
   ]
  },
  {
   "id": "c12_corridoio",
   "titolo": "Il corridoio dei volti",
   "testo": "Un lungo corridoio. Ai lati, facce in rilievo con gli occhi aperti. Seguono il vostro passo. Quando vi voltate, le bocche sono diverse da prima. Qualcuna sorride. Qualcuna ha ancora la lingua.",
   "vis": "occhio",
   "scelte": [
    {
     "t": "Guardate dritto davanti",
     "ok": {
      "testo": "Camminate con gli occhi fissi. Sentite le bocche aprirsi dietro di voi.",
      "xp": 20,
      "eco": 1,
      "vai": "continua"
     }
    },
    {
     "t": "Contate le facce",
     "prova": {
      "stat": "MEN",
      "cd": 15
     },
     "ok": {
      "testo": "Sono duecentodieci. La duecentoundicesima ha il volto di uno di voi.",
      "eco": 2,
      "xp": 40,
      "vai": "continua"
     },
     "ko": {
      "testo": "Contate male. Una faccia si stacca e vi bacia la tempia.",
      "hp": -4,
      "eco": 2,
      "vai": "continua"
     }
    },
    {
     "t": "Chiudete gli occhi ai volti",
     "req": {
      "gilda": "corda"
     },
     "ok": {
      "testo": "Una a una, le palpebre scendono. Il corridoio si fa silenzioso.",
      "xp": 30,
      "eco": -1,
      "vai": "continua"
     }
    }
   ]
  },
  {
   "id": "c12_nome",
   "titolo": "Il nome fra gli altri",
   "testo": "Davanti al coro, la parete è piena di nomi. Tra questi c'è il vostro, quello di tutti voi, e uno spazio libero, liscio, fatto per un nome in più. La lumite ha un odore di pane caldo. Qualcosa, lì, aspetta di essere scritto.",
   "vis": "lumite",
   "scelte": [
    {
     "t": "Incidete il vostro nome",
     "ok": {
      "testo": "La punta lascia una riga nitida. Per un attimo vi sembra di essere già lì.",
      "oggetto": "nome_fondo",
      "eco": 2,
      "xp": 40,
      "vai": "continua"
     }
    },
    {
     "t": "Lasciate lo spazio vuoto",
     "ok": {
      "testo": "Non toccate niente. Il muro sembra deluso.",
      "xp": 20,
      "vai": "continua"
     }
    },
    {
     "t": "Cercate il nome del padre di Gnese",
     "req": {
      "segno": "nessa_con_voi"
     },
     "ok": {
      "testo": "Giobatta Cima è scritto due volte. Una, ancora in rilievo.",
      "xp": 30,
      "png": {
       "id": "nessa",
       "rel": 1
      },
      "vai": "continua"
     }
    }
   ]
  },
  {
   "id": "c12_addii",
   "titolo": "Un fuoco prima della fine",
   "testo": "Accendete un fuoco con le ultime schegge. Fa caldo, per un'ora. Qualcuno racconta una storia. Qualcuno non la finisce. Le voci del coro si abbassano, come per ascoltare.",
   "vis": "fuoco",
   "scelte": [
    {
     "t": "Dividete il pane",
     "ok": {
      "testo": "Non c'è pane. Dividete quello che resta di tutto il resto. È abbastanza.",
      "hp": 8,
      "eco": -1,
      "vai": "continua"
     }
    },
    {
     "t": "Scrivete una lettera per Orlo",
     "ok": {
      "testo": "La lasciate sul fuoco. Brucia con una fiamma verde.",
      "xp": 30,
      "vai": "continua"
     }
    },
    {
     "t": "Cantate la canzone di Gnese",
     "req": {
      "segno": "nessa_con_voi"
     },
     "ok": {
      "testo": "Gnese canta con voi. La voce le si spezza alla terza strofa.",
      "png": {
       "id": "nessa",
       "rel": 1
      },
      "hp": 6,
      "eco": -1,
      "vai": "continua"
     }
    }
   ]
  },
  {
   "id": "c12_chiamante_parla",
   "titolo": "Il coro apre gli occhi",
   "testo": "Il Chiamante cade. La massa di carne e cristallo si apre come un petto. Dentro, a migliaia, i morti vi guardano. Una voce sola, fatta di tante: «Siete interi. Scegliete.» Le campane suonano all'unisono, per la prima volta in quarant'anni.",
   "vis": "coro",
   "scelte": [
    {
     "t": "Chiedete chi siete",
     "ok": {
      "testo": "«Siamo quelli che non sono saliti. Siamo il motivo per cui Orlo brilla.»",
      "xp": 30,
      "eco": 1,
      "vai": "c12_bivio"
     }
    },
    {
     "t": "Chiedete cosa volete",
     "ok": {
      "testo": "«Dormire, essere liberi, o essere mangiati: scegliete voi.»",
      "xp": 30,
      "vai": "c12_bivio"
     }
    },
    {
     "t": "Chiedete di Giobatta",
     "req": {
      "segno": "bruno_salvo"
     },
     "ok": {
      "testo": "Una voce tra le migliaia risponde: «Scusa». Poi tace.",
      "xp": 30,
      "png": {
       "id": "bruno",
       "rel": 1
      },
      "vai": "c12_bivio"
     }
    }
   ]
  },
  {
   "id": "c12_bivio",
   "titolo": "Prima di scegliere",
   "testo": "Siete davanti al coro. Dietro, la scala dei nomi. Davanti, il muro di facce. Nessuno vi spinge. La lumite è calda sotto i piedi. Uno di voi ha già le dita contro il cristallo.",
   "vis": "corda",
   "scelte": [
    {
     "t": "Consegnate il Fondo a Adelasia",
     "req": {
      "segno": "patto_orsola"
     },
     "ok": {
      "testo": "Adelasia sorride, la bocca nera di cristallo. «Bravi, cari.» Dietro di lei il coro le si piega.",
      "vai": "la_signora_1"
     }
    },
    {
     "t": "Avvicinatevi al coro",
     "ok": {
      "testo": "Fate un passo. Il muro risponde con un battito.",
      "xp": 20,
      "vai": "c12_scelta"
     }
    },
    {
     "t": "Ritirate la mano",
     "ok": {
      "testo": "Fate un passo indietro. Il coro non vi segue. Aspetta.",
      "eco": 1,
      "vai": "c12_scelta"
     }
    }
   ]
  },
  {
   "id": "c12_scelta",
   "titolo": "Baratro",
   "testo": "Il coro tace. Il muro di facce, i nomi che brillano, il vostro, lo spazio vuoto. Tutti hanno il fiato in gola. Uno di voi dovrà parlare per tutti.",
   "vis": "coro",
   "scelte": [
    {
     "t": "Cantate la ninnananna alle campane",
     "req": {
      "segno": "campane_riparate"
     },
     "ok": {
      "testo": "Le campane tornano a battere piano. Il coro chiude gli occhi.",
      "vai": "il_sonno_1",
      "segno": "scelta_sonno"
     }
    },
    {
     "t": "Entrate nel coro, uno di voi",
     "ok": {
      "testo": "Uno di voi fa un passo. Il muro lo accoglie.",
      "vai": "il_cuore_1",
      "segno": "scelta_cuore"
     }
    },
    {
     "t": "Guardate il coro negli occhi",
     "ok": {
      "testo": "Il coro vi guarda. Le facce aspettano ancora.",
      "vai": "c12_scelta2"
     }
    }
   ]
  },
  {
   "id": "c12_scelta2",
   "titolo": "Ultima scelta",
   "testo": "Gli occhi del coro sono migliaia, e hanno tutti la stessa attesa. Un'ultima volta il battito, poi il silenzio. Avete le mani aperte. Il nome libero brilla sul muro.",
   "vis": "occhio",
   "scelte": [
    {
     "t": "Spezzate le corde delle campane",
     "req": {
      "segno": "campane_zitte"
     },
     "ok": {
      "testo": "Il silenzio cade. Il coro si sveglia del tutto.",
      "vai": "il_coro_1",
      "segno": "scelta_coro"
     }
    },
    {
     "t": "Offritevi al coro",
     "ok": {
      "testo": "Uno di voi si fa avanti. Gli altri lo guardano andare.",
      "vai": "il_cuore_1",
      "segno": "scelta_cuore"
     }
    },
    {
     "t": "Lasciate che scelga il coro",
     "ok": {
      "testo": "Il coro sceglie. Prende chi è già più vuoto di tutti.",
      "vai": "il_cuore_1",
      "hp": -8,
      "segno": "scelta_cuore"
     }
    }
   ]
  },
  {
   "id": "il_sonno_1",
   "titolo": "La ninnananna",
   "testo": "Le campane suonano un ritmo lento. Il coro ascolta. Servono voci vive che gli dicano di dormire: poche, ma vere. Chiunque tra voi ha perso qualcuno laggiù può dare il tono. La lumite vibra sotto le suole.",
   "vis": "campana",
   "scelte": [
    {
     "t": "Lasciate cantare Giobatta",
     "req": {
      "segno": "bruno_salvo"
     },
     "ok": {
      "testo": "Giobatta canta con ventidue voci. Il coro ascolta e chiude gli occhi, una faccia dopo l'altra.",
      "png": {
       "id": "bruno",
       "rel": 1
      },
      "xp": 60,
      "vai": "il_sonno_2"
     }
    },
    {
     "t": "Cantate voi, da soli",
     "prova": {
      "stat": "MEN",
      "cd": 17
     },
     "ok": {
      "testo": "La voce vi si spezza. Cantate finché sanguina la gola.",
      "hp": -10,
      "eco": 2,
      "vai": "il_sonno_2"
     },
     "ko": {
      "testo": "Il tono è sbagliato. Un'ondata di voci vi fa sanguinare le orecchie.",
      "hp": -12,
      "eco": 3,
      "vai": "il_sonno_2"
     }
    },
    {
     "t": "Intrecciate le corde alle campane",
     "prova": {
      "stat": "AGI",
      "cd": 16
     },
     "ok": {
      "testo": "Le corde nuove reggono. Il ritmo si stabilizza.",
      "hp": -4,
      "xp": 40,
      "vai": "il_sonno_2"
     },
     "ko": {
      "testo": "Una corda cede. Vi taglia il palmo fino all'osso.",
      "hp": -8,
      "vai": "il_sonno_2"
     }
    }
   ]
  },
  {
   "id": "il_sonno_2",
   "titolo": "Il coro dorme",
   "testo": "Le facce chiudono gli occhi, una a una. Il battito rallenta. L'Eco smette di salire. Nessuno applaude. Dalla lumite sale un fiato tiepido, poi più freddo, poi niente. Il muro è un muro.",
   "vis": "coro",
   "scelte": [
    {
     "t": "Contate i vivi",
     "ok": {
      "testo": "Siete quelli che avete portato giù. E quelli che avete portato fuori.",
      "xp": 40,
      "vai": "il_sonno_3"
     }
    },
    {
     "t": "Fate un nodo alla corda",
     "ok": {
      "testo": "Una corda nuova, un nodo nuovo. Gnese lo conta.",
      "xp": 30,
      "png": {
       "id": "nessa",
       "rel": 1
      },
      "vai": "il_sonno_3"
     }
    },
    {
     "t": "Toccate il muro",
     "ok": {
      "testo": "Il cristallo è freddo. Sotto, i volti non respirano più.",
      "eco": -2,
      "xp": 20,
      "vai": "il_sonno_3"
     }
    }
   ]
  },
  {
   "id": "il_sonno_3",
   "titolo": "Risalita",
   "testo": "Risalite per le scale senza fine. A Orlo vi accolgono come eroi. Nessuno chiede della lumite. Voi sapete di cosa è fatta ogni lampada. Il Consiglio manda i debitori giù, anche domani. Ogni sera una luce nuova si accende in qualche finestra.",
   "vis": "lanterna",
   "scelte": [
    {
     "t": "Tacete",
     "ok": {
      "testo": "Non dite niente. Le lampade restano accese. Voi non le guardate.",
      "xp": 60,
      "lumite": 100,
      "vai": "c12_ponte"
     }
    },
    {
     "t": "Dite tutto al Consiglio",
     "ok": {
      "testo": "Parlate in piazza. Metà vi crede. L'altra metà chiude la finestra.",
      "xp": 60,
      "vai": "c12_ponte"
     }
    }
   ]
  },
  {
   "id": "il_coro_1",
   "titolo": "Il silenzio",
   "testo": "Le campane tacciono per sempre. Il coro apre gli occhi. Il muro si stacca dalla parete, un fiotto di carne e cristallo. Il Fondo vi attraversa, tiepido. I vostri denti cadono. Ne crescono altri, storti, di lumite chiara.",
   "vis": "coro",
   "scelte": [
    {
     "t": "Lasciatevi attraversare",
     "ok": {
      "testo": "Il coro vi passa dentro. Per un attimo parlate con tutte le voci.",
      "eco": 3,
      "xp": 60,
      "vai": "il_coro_2"
     }
    },
    {
     "t": "Resistete con tutto il corpo",
     "prova": {
      "stat": "MEN",
      "cd": 18
     },
     "ok": {
      "testo": "Il corpo regge. La mente no.",
      "hp": -10,
      "eco": 2,
      "vai": "il_coro_2"
     },
     "ko": {
      "testo": "Il coro vi apre la bocca. Dentro, un'altra bocca. Dice un nome.",
      "hp": -12,
      "eco": 3,
      "vai": "il_coro_2"
     }
    },
    {
     "t": "Fuggite verso la scala",
     "ok": {
      "testo": "Correte verso i gradini. Dietro di voi, il coro vi segue lento.",
      "hp": -4,
      "xp": 30,
      "vai": "il_coro_2"
     }
    }
   ]
  },
  {
   "id": "il_coro_2",
   "titolo": "Il coro sale",
   "testo": "Il coro sale lungo la scala dei nomi, un fiume lento di cristallo e facce. A ogni gradino dice una cosa: «Siamo pronti». La lumite brilla nei muri di Orlo prima che arriviate. Il bronzo delle campane suona da solo, ovunque.",
   "vis": "lumite",
   "scelte": [
    {
     "t": "Salite con il coro",
     "ok": {
      "testo": "Camminate in mezzo a loro. Nessuno vi sfiora. Siete loro.",
      "eco": 2,
      "xp": 40,
      "vai": "il_coro_3"
     }
    },
    {
     "t": "Salite davanti al coro",
     "ok": {
      "testo": "Correte. Le lampade di Orlo si spengono una a una.",
      "xp": 40,
      "vai": "il_coro_3"
     }
    },
    {
     "t": "Salite dietro il coro",
     "ok": {
      "testo": "Siete gli ultimi. Raccogliete chi cade.",
      "xp": 30,
      "eco": -1,
      "vai": "il_coro_3"
     }
    }
   ]
  },
  {
   "id": "il_coro_3",
   "titolo": "La notte di Orlo",
   "testo": "Orlo cade in una notte. I pali di ferro cantano e si spezzano. Le lampade diventano facce. La gente scappa, o resta. Chi resta parla con la voce del coro. Voi non siete più del tutto umani, e nemmeno loro.",
   "vis": "fuoco",
   "scelte": [
    {
     "t": "Camminate tra le macerie",
     "ok": {
      "testo": "Siete vivi. Siete cambiati. La città brilla di volti.",
      "xp": 60,
      "vai": "c12_ponte"
     }
    },
    {
     "t": "Restate con il coro",
     "ok": {
      "testo": "Il coro vi accoglie. Per la prima volta nessuno ha più fame.",
      "xp": 60,
      "vai": "c12_ponte"
     }
    }
   ]
  },
  {
   "id": "la_signora_1",
   "titolo": "Il Fondo nelle sue mani",
   "testo": "Adelasia posa la mano sul muro. Il coro le risponde. «Bravi, cari. Avete fatto il vostro dovere.» Le guardie vi legano i polsi con corda nuova. Il tè fuma su un tavolino di cristallo. «Restate. Ho bisogno di voi.»",
   "vis": "consiglio",
   "scelte": [
    {
     "t": "Accettate il ruolo",
     "ok": {
      "testo": "Adelasia sorride. Vi mette in mano la lista dei condannati.",
      "xp": 40,
      "lumite": 120,
      "png": {
       "id": "orsola",
       "rel": 1
      },
      "vai": "la_signora_2"
     }
    },
    {
     "t": "Rifiutate e tentate di fuggire",
     "prova": {
      "stat": "AGI",
      "cd": 18
     },
     "ok": {
      "testo": "Le guardie vi riprendono prima del primo gradino.",
      "hp": -10,
      "xp": 20,
      "vai": "la_signora_2"
     },
     "ko": {
      "testo": "Vi riprendono al terzo gradino. Una vi rompe una mano.",
      "hp": -12,
      "vai": "la_signora_2"
     }
    },
    {
     "t": "Fingete di essere d'accordo",
     "ok": {
      "testo": "Adelasia vi guarda a lungo. «Cari, vi credo.» Non vi credo.",
      "xp": 30,
      "vai": "la_signora_2"
     }
    }
   ]
  },
  {
   "id": "la_signora_2",
   "titolo": "La lista",
   "testo": "La lista è lunga. Ogni nome è un debitore, un ladro, un nemico del Consiglio. Voi decidete chi scende. Nessuno, tra le vostre mani, ha una faccia. Adelasia vi versa il tè e non chiede niente.",
   "vis": "lettera",
   "scelte": [
    {
     "t": "Scrivete il primo nome",
     "ok": {
      "testo": "Un nome di un uomo che conoscete. La penna non trema.",
      "xp": 40,
      "eco": 2,
      "vai": "la_signora_3"
     }
    },
    {
     "t": "Strappate la lista",
     "ok": {
      "testo": "Adelasia la rimette in ordine con calma. «Cari, quanto tempo sprecato.»",
      "hp": -4,
      "xp": 20,
      "vai": "la_signora_3"
     }
    },
    {
     "t": "Nominate Adelasia",
     "ok": {
      "testo": "Scrivete il suo nome. Le guardie la guardano. Poi guardano voi.",
      "xp": 40,
      "eco": 1,
      "png": {
       "id": "orsola",
       "rel": -1
      },
      "vai": "la_signora_3"
     }
    }
   ]
  },
  {
   "id": "la_signora_3",
   "titolo": "Orlo ricca",
   "testo": "Orlo è ricca e muta. Nessuno sa. Le lampade brillano, i barili arrivano pieni. Voi siete i carnefici del Consiglio: scegliete chi va al Taglio e chi resta. Adelasia vi guarda dal balcone, con la tazza in mano.",
   "vis": "moneta",
   "scelte": [
    {
     "t": "Vi abituate",
     "ok": {
      "testo": "Il tempo passa. Il nome sulla lista non pesa più.",
      "xp": 60,
      "lumite": 120,
      "vai": "c12_ponte"
     }
    },
    {
     "t": "Vi tenete l'ultima corda",
     "ok": {
      "testo": "Un giorno taglierete anche questa. Non ora.",
      "xp": 60,
      "vai": "c12_ponte"
     }
    }
   ]
  },
  {
   "id": "il_cuore_1",
   "titolo": "Il passo",
   "testo": "Uno di voi si fa avanti. Il muro si apre senza resistenza. Dentro è caldo come una cucina. Gli occhi delle facce non lo lasciano. «Siete interi», dicono. «Restate.» Gli altri guardano, e nessuno lo ferma.",
   "vis": "porta",
   "scelte": [
    {
     "t": "Lasciatelo andare",
     "ok": {
      "testo": "Le mani si sciolgono. Entra nel muro con un passo solo.",
      "xp": 50,
      "eco": 1,
      "vai": "il_cuore_2"
     }
    },
    {
     "t": "Gli tenete la mano fino all'ultimo",
     "ok": {
      "testo": "Gli tenete la mano finché il cristallo non sale al polso e la separa.",
      "hp": -6,
      "xp": 50,
      "png": {
       "id": "nessa",
       "rel": 1
      },
      "vai": "il_cuore_2"
     }
    },
    {
     "t": "Offritevi voi al suo posto",
     "ok": {
      "testo": "Spingete via chi doveva entrare. Entrate voi.",
      "xp": 60,
      "eco": 2,
      "vai": "il_cuore_2"
     }
    }
   ]
  },
  {
   "id": "il_cuore_2",
   "titolo": "Il cuore",
   "testo": "La lumite chiude i bordi. Il coro respira insieme per la prima volta. Il Taglio finisce. La lumite smette di crescere. Dal muro si sente un cuore battere: uno solo. Un nome si incide in basso, chiaro, nel cristallo.",
   "vis": "coro",
   "scelte": [
    {
     "t": "Leggete il nome inciso",
     "ok": {
      "testo": "È il nome di chi è entrato. Resterà lì per sempre.",
      "xp": 40,
      "eco": 1,
      "vai": "il_cuore_3"
     }
    },
    {
     "t": "Ascoltate il cuore",
     "ok": {
      "testo": "Batte con un ritmo che riconoscete. Batte piano.",
      "eco": -1,
      "xp": 30,
      "vai": "il_cuore_3"
     }
    },
    {
     "t": "Chiudete gli occhi",
     "ok": {
      "testo": "Aspettate un battito. Poi un altro. Poi vi voltate.",
      "xp": 30,
      "vai": "il_cuore_3"
     }
    }
   ]
  },
  {
   "id": "il_cuore_3",
   "titolo": "Orlo si affama",
   "testo": "Risalite. Orlo non lo sa ancora, ma le lampade si spengono. Il Taglio non serve più. Le lumiere durano una stagione. Poi ci sarà il freddo, la fame. Un nome resta inciso nella lumite per sempre. Non è il vostro.",
   "vis": "lanterna",
   "scelte": [
    {
     "t": "Dite a Orlo la verità",
     "ok": {
      "testo": "Parlate. Non vi credono. Poi le lampade si spengono.",
      "xp": 60,
      "vai": "c12_ponte"
     }
    },
    {
     "t": "Tenete il silenzio",
     "ok": {
      "testo": "Lasciate che Orlo scopra da solo. Voi avete pagato.",
      "xp": 60,
      "vai": "c12_ponte"
     }
    }
   ]
  }
 ],
 "finali": [
  {
   "id": "il_sonno",
   "titolo": "Il Sonno",
   "req": {
    "segni": [
     "campane_riparate"
    ]
   },
   "scene": [
    "il_sonno_1",
    "il_sonno_2",
    "il_sonno_3"
   ]
  },
  {
   "id": "il_coro_libero",
   "titolo": "Il Coro Libero",
   "req": {
    "segni": [
     "campane_zitte",
     "ascoltato_coro"
    ]
   },
   "scene": [
    "il_coro_1",
    "il_coro_2",
    "il_coro_3"
   ]
  },
  {
   "id": "la_signora_del_fondo",
   "titolo": "La Signora del Fondo",
   "req": {
    "segni": [
     "patto_orsola"
    ]
   },
   "scene": [
    "la_signora_1",
    "la_signora_2",
    "la_signora_3"
   ]
  },
  {
   "id": "il_cuore",
   "titolo": "Il Cuore",
   "scene": [
    "il_cuore_1",
    "il_cuore_2",
    "il_cuore_3"
   ]
  }
 ]
};
