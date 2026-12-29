# Capitolo 3 a stanze: il porto, la taverna, la notte

Segue `2026-12-29-capitolo-1-a-stanze-design.md`. Un posto solo, due momenti: prima lo si conosce in pace, poi lo si difende.

## Luoghi
1. `c03_porto` apre **La sera** (calmo), dopo il gioco della nave appesa. Aldric sul molo, poi Ilwen, poi Aldous, poi il frammento di lumite. Se si vuole: il magazzino delle reti, i nodi, la balla di stoffa, il peso dei sacchi.
2. `c03_notte` apre **La notte** (stessa pianta): Ilwen dorme e conta, e qualcosa nell'acqua conta con lei. Tenerla in piedi fino all'alba, poi il conto di Aldric.

## Motore
- Passo `proteggi` {giri}: `e.mancano` scende a ogni fine giro; a zero, con lei in piedi, lo scopo è fatto.
- `protetto` {id,nome,x,y,aspetto}: figura vera, dalla parte degli eroi, senza turno. Se cade (`e.giu` = 2) un eroe accanto la rialza con il gesto `solleva` (metà Vita). Dopo due giri a terra il luogo è perso.
- Voglia `caro`: il mostro cerca lei, e lo dichiara.
- `accorcia` (vie e `sapute`): toglie giri d'attesa, mai sotto uno. È il motivo per lasciare la sala e girare le stanze.
- Passo con `quiete:true`: i mostri se ne vanno, il luogo diventa calmo.
- `arrivi(n)`: quanti ne arrivano in tutto. Evento con `da` {x,y,nome,esce}: da dove entrano.
- Via con `se` {segno}: si vede solo se la storia ha lasciato quel segno.

## Campagna
- Una scena con `dentro` e un gioco di squadra si mostra finché il gioco non è finito, poi ha una scelta sola che apre il luogo (`c.soglia`). Le partite salvate prima non hanno `soglia`: finiscono com'erano.
