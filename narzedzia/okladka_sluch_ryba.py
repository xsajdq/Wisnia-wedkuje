# RN04: duży okoń na okładkę (wycięty z karty modelu) i tła bez małego okonia zza tytułu
import cv2, numpy as np
A = 'atlas3d/'
k = cv2.imread(A + 'out/karta_karta_ryba_okon.png')[145:545, 235:1145]
m = np.zeros((k.shape[0] + 2, k.shape[1] + 2), np.uint8)
cv2.floodFill(k.copy(), m, (2, 2), 0, (6,) * 3, (6,) * 3, 4 | cv2.FLOODFILL_MASK_ONLY | (255 << 8))
a = cv2.erode(255 - m[1:-1, 1:-1], np.ones((2, 2), np.uint8)); a = cv2.GaussianBlur(a, (3, 3), 0)
n, l, s, _ = cv2.connectedComponentsWithStats((a > 127).astype(np.uint8)); g = 1 + s[1:, 4].argmax(); a[l != g] = np.minimum(a[l != g], 90 * (cv2.dilate((l == g).astype(np.uint8), np.ones((3, 3)))[l != g]))
w = k.astype(float) * .9 + np.array([150, 140, 50]) * .1   # lekka barwa wody
cv2.imwrite(A + 'okladka_sluch_okon.png', np.dstack([w.clip(0, 255), a]).astype(np.uint8))
for f, (x0, y0, x1, y1) in [('tlo', (300, 1355, 615, 1500)), ('tlo_poz', (1655, 1530, 2005, 1690))]:
    b = cv2.imread(f'{A}okladka_sluch_{f}.png'); q = np.zeros(b.shape[:2], np.uint8); q[y0:y1, x0:x1] = 255
    cv2.imwrite(f'{A}okladka_sluch_{f}_czyste.png', cv2.inpaint(b, q, 7, cv2.INPAINT_TELEA))
