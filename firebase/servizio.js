/* L'unico pezzo che conosce Firebase. Si compila con firebase/compila.sh in lib/firebase-conto.min.js. */
import { initializeApp } from 'firebase/app';
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver, connectAuthEmulator, GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator, doc, getDoc, getDocs, setDoc, updateDoc, collection, query, where, arrayUnion, arrayRemove, writeBatch, runTransaction } from 'firebase/firestore/lite';

export function apri(config, prova) {
  const app = initializeApp(config);
  const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver });
  const db = getFirestore(app);
  auth.languageCode = 'it';
  if (prova) { connectAuthEmulator(auth, `http://${prova.host}:${prova.auth}`, { disableWarnings: true }); connectFirestoreEmulator(db, prova.host, prova.firestore); }
  const chi = (u) => u && { uid: u.uid, email: u.email, nome: u.displayName || u.email };
  const negato = (e) => { if (e.code === 'permission-denied' || e.code === 'not-found') return null; throw e; };
  const P = (id) => doc(db, 'partite', id), S = (id) => doc(db, 'stati', id);
  const dati = (d) => (d && d.exists() ? d.data() : null);

  return {
    avvia: async () => { await auth.authStateReady(); return chi(auth.currentUser); },
    google: async () => chi((await signInWithPopup(auth, new GoogleAuthProvider())).user),
    email: async (m, p) => chi((await signInWithEmailAndPassword(auth, m, p)).user),
    registra: async (m, p) => chi((await createUserWithEmailAndPassword(auth, m, p)).user),
    scorda: (m) => sendPasswordResetEmail(auth, m),
    esci: () => signOut(auth),
    leggiProfilo: async (uid) => dati(await getDoc(doc(db, 'profili', uid))),
    scriviProfilo: (uid, p) => setDoc(doc(db, 'profili', uid), p),
    elenco: async (uid) => (await getDocs(query(collection(db, 'partite'), where('membri', 'array-contains', uid)))).docs.map((d) => ({ id: d.id, ...d.data() })),
    leggiScheda: async (id) => dati(await getDoc(P(id)).catch(negato)),
    leggiStato: async (id) => dati(await getDoc(S(id)).catch(negato))?.s || null,
    /* le regole non dicono se la partita manca o se è piena: in entrambi i casi false */
    siedi: (id, uid) => updateDoc(P(id), { membri: arrayUnion(uid) }).then(() => true, (e) => { negato(e); return false; }),
    scrivi: async (id, uid, scheda, s, nuova) => {
      const stato = { s, t: scheda.t };
      if (nuova) { const b = writeBatch(db); b.set(P(id), { ...scheda, membri: [uid] }); b.set(S(id), stato); await b.commit(); return 'ok'; }
      return runTransaction(db, async (tx) => {
        const r = dati(await tx.get(P(id)));
        if (r && r.rev > scheda.rev) return 'avanti';
        tx.update(P(id), scheda); tx.set(S(id), stato);
        return 'ok';
      });
    },
    togli: async (id, uid) => {
      const r = dati(await getDoc(P(id)).catch(negato));
      if (!r) return;
      if (r.membri.length > 1) return updateDoc(P(id), { membri: arrayRemove(uid) });
      const b = writeBatch(db); b.delete(S(id)); b.delete(P(id)); return b.commit();
    },
  };
}
