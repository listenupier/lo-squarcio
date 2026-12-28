// Per gli script di prova: crea un personaggio dalla schermata vera e scende (o si siede), come farebbe chi gioca.
// `scelte` è un elenco di data-u da toccare prima del nome, per esempio ['classe5e:mago','razza5e:elfo'].
module.exports = async function creaPersonaggio(p, nome = 'Borin', scelte = ['razza5e:nano', 'classe5e:guerriero']) {
  await p.waitForSelector('[data-u="nuovo_pg"]', { state: 'attached' });
  await p.evaluate(([nome, scelte]) => {
    const tocca = (u) => { const b = document.querySelector(`[data-u="${u}"]`); if (!b) throw Error('manca ' + u); b.click(); };
    tocca('nuovo_pg');
    for (const u of scelte) { const passo = { razza5e: 0, genere: 0, classe5e: 1, veste: 2, look: 2, bg: 3, seme: 3, dono: 4 }[u.split(':')[0]]; if (passo != null) tocca('passo5e:' + passo); tocca(u); }
    tocca('passo5e:6');
    document.querySelector('#pn').value = nome;
    (document.querySelector('[data-u="crea:solo"]') || document.querySelector('[data-u="crea"]')).click();
  }, [nome, scelte]);
};
