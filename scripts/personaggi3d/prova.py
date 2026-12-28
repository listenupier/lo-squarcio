"""foglio di prova dei corpi nudi di pelle grigia: python3 prova.py uscita.jpg [razza_m razza_f ...]"""
import sys, numpy as np, cv2
sys.path.insert(0, __file__.rsplit('/', 1)[0])
import umano as U, corpi as C
nomi = sys.argv[2:] or [f'{r}_{s}' for r in C.RAZZE for s in 'mf']
F = np.array([[a[0] for a in f] for f, g in zip(U.base()[2], U.base()[3]) if g == 'body']); T = np.r_[F[:, :3], F[:, [0, 2, 3]]]
L = np.array([.35, .55, .75]); L /= np.linalg.norm(L); H = 460
def disegna(P, az, ya, yb, H, W):
    c, s = np.cos(az), np.sin(az); X = P[:, 0] * c - P[:, 2] * s; Z = P[:, 0] * s + P[:, 2] * c; k = H / (yb - ya); p = np.c_[W / 2 + X * k, (yb - P[:, 1]) * k]
    n = np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-9; nn = np.c_[n[:, 0] * c - n[:, 2] * s, n[:, 1], n[:, 0] * s + n[:, 2] * c]
    im = np.full((H, W, 3), 60, np.uint8); z = Z[T].mean(1)
    for i in np.argsort(z):
        if nn[i, 2] > 0: q = int(70 + 170 * max(0, nn[i] @ L)); cv2.fillConvexPoly(im, (p[T[i]] * 16).astype(int), (q * .85, q * .92, q), cv2.LINE_4, 4)
    return im
R = []
for n in nomi:
    P, info = C.fai(*n.rsplit('_', 1)); k = info['alto_casella'] / 1.35
    Q = P * k; Q[:, 1] += .5 * k - .5; a = disegna(Q, 0, -.52, .53, H, 330); b = disegna(P, .5, .28, .53, H, 330)
    im = np.vstack([a, b]); cv2.putText(im, n, (5, 18), 0, .6, (255, 255, 255), 1); R.append(im)
cv2.imwrite(sys.argv[1], np.hstack(R))
