# pip install numpy opencv-python  |  python guldasta.py
import numpy as np, cv2

W, H, FPS, SEC = 720, 1280, 30, 12
rng = np.random.default_rng(7)
P, C = [], []                                    # nuqtalar va ranglar (RGB)

def add(p, c):
    p = p.reshape(-1, 3)
    c = np.asarray(c, float)
    c = np.broadcast_to(c.reshape(-1, 3), p.shape) * rng.uniform(.93, 1.07, (len(p), 1))
    P.append(p); C.append(c)

def mix(a, b, t):
    return np.array(a) + (np.array(b) - np.array(a)) * np.clip(t, 0, 1)[..., None]

def frame(axis):                                 # gul yo'nalishi uchun lokal o'qlar (x, y=o'q, z)
    y = axis / np.linalg.norm(axis)
    x = np.cross(y, [0, 0, 1.]); x /= np.linalg.norm(x)
    return np.stack([x, y, np.cross(x, y)])

def tulip(c, axis, s, dark, light):
    F = frame(axis)
    u = np.linspace(0, 1, 70)[:, None]; v = np.linspace(-1, 1, 55)[None, :]
    for k in range(6):
        inner = k % 2
        a = k * np.pi / 3 + v * .72 * np.sin(np.pi * u * .85 + .25)
        r = s * (.62 - .08 * inner) * np.sin(np.pi * u * .78) ** .7
        h = s * (1.25 * u - .12 * v**2 * u)
        local = np.stack([r * np.cos(a), h + 0 * a, r * np.sin(a)], -1)
        tone = u + .0 * v - .25 * np.abs(v) * (1 - u) + .12 * v**8
        add(local @ F + c, mix(dark, light, tone))

def daisy(c, axis, s):
    F = frame(axis)
    u = np.linspace(.12, 1, 45)[:, None]; v = np.linspace(-1, 1, 17)[None, :]
    for k in range(22):
        a = k * 2 * np.pi / 22 + rng.uniform(-.05, .05)
        w = v * s * .13 * np.sin(np.pi * u ** .8)
        r = s * u + 0 * v
        x = r * np.cos(a) - w * np.sin(a); z = r * np.sin(a) + w * np.cos(a)
        h = s * (.16 * np.sin(np.pi * u) + .03 * (k % 2)) + .02 * v**2
        add(np.stack([x, h, z], -1) @ F + c, mix((214, 206, 190), (255, 253, 246), u * 1.5 + 0 * v))
    q = rng.random(2500); a = rng.random(2500) * 2 * np.pi
    r = s * .25 * np.sqrt(q)
    dome = np.stack([r * np.cos(a), s * .2 * (1 - q) + .02, r * np.sin(a)], -1)
    add(dome @ F + c, mix((255, 205, 40), (205, 125, 10), q))

def leaf(c, axis, s):
    F = frame(axis)
    u = np.linspace(0, 1, 70)[:, None]; v = np.linspace(-1, 1, 35)[None, :]
    w = v * s * .2 * np.sin(np.pi * u ** .7)
    local = np.stack([w, s * u + 0 * v, .3 * s * u**2 + .5 * np.abs(w)], -1)
    vein = np.exp(-(v / .08) ** 2)
    add(local @ F + c, mix((28, 78, 48), (112, 160, 90), u * .6 + .5 * vein))

def paper(r0, r1, y0, y1, col, gap):
    u = np.linspace(0, 1, 300)[:, None]; a = np.linspace(0, 2 * np.pi, 800)[None, :]
    pleat = np.sin(a * 22)
    r = r0 + (r1 - r0) * u**.9 + .035 * pleat * u
    front = np.maximum(np.sin(a), 0)             # old tomoni pastroq ochiladi
    y = y0 + (y1 - y0) * u + u**5 * (.12 * np.sin(a * 7)) - gap * front * u**3
    p = np.stack([r * np.cos(a), y, r * np.sin(a)], -1)
    add(p, np.array(col) * (.72 + .16 * pleat + .2 * u)[..., None] * np.ones((1, 800, 1)))

def ribbon():
    col = (190, 160, 225)
    t = np.linspace(0, 2 * np.pi, 600)[:, None]; w = np.linspace(-1, 1, 30)[None, :]
    add(np.stack([.31 * np.cos(t) + 0 * w, -1.25 + .07 * w + 0 * t, .31 * np.sin(t) + 0 * w], -1), col)
    for s in (-1, 1):
        add(np.stack([s * .42 * np.sin(t / 2) + 0 * w,
                      -1.25 + .17 * np.sin(t) + .07 * w * np.sin(t / 2),
                      .36 + .06 * np.sin(t / 2) + 0 * w], -1), col)
        q = np.linspace(0, 1, 200)[:, None]
        add(np.stack([s * (.05 + .28 * q) + .06 * w, -1.3 - .6 * q + 0 * w, .37 + .1 * q + 0 * w], -1), col)

# --- kompozitsiya ---
HUB = np.array([0, -.35, 0])
N = 46
for i in range(N):                               # gullar gumbaz bo'ylab spiralda
    y = 1 - (i + .5) / N * .8
    a = i * 2.39996
    d = np.array([np.sqrt(1 - y*y) * np.cos(a), y, np.sqrt(1 - y*y) * np.sin(a)])
    pos = HUB + d * np.array([1.35, 1.3, 1.25])
    if i % 3 == 1:
        daisy(pos, d + [0, .25, .25], .3)
    else:
        pal = [((150, 20, 55), (250, 90, 120)), ((225, 95, 40), (255, 200, 110)),
               ((140, 70, 170), (235, 180, 240)), ((215, 80, 130), (255, 215, 225))]
        tulip(pos - d * .18, d + [0, .5, 0], .36, *pal[i % 4])
    leaf(HUB + d * .55, d + rng.uniform(-.25, .25, 3), .85)
paper(.27, 1.45, -1.3, .25, (232, 205, 170), .6)
paper(.26, 1.25, -1.3, .35, (250, 240, 225), .7)
paper(.3, .5, -1.3, -2.15, (220, 192, 158), 0)
ribbon()

P = np.concatenate(P).astype(np.float32); C = np.concatenate(C).clip(0, 255).astype(np.uint8)
n = len(P)
start = rng.normal(0, 1, (n, 3)).astype(np.float32) * [.9, .9, .9] + [-5, 1.5, 0]
delay = (np.clip((P[:, 1] + 2.2) / 4, 0, 1) * .45 + rng.random(n) * .15).astype(np.float32)

def project(p, yaw, zoom):
    c, s = np.cos(yaw), np.sin(yaw)
    x = p[:, 0] * c + p[:, 2] * s
    z = -p[:, 0] * s + p[:, 2] * c
    y = p[:, 1] * .97 - z * .243                 # biroz tepadan qarash
    z = z * .97 + p[:, 1] * .243
    f = 1500 * zoom / (7 - z)
    return (W / 2 + x * f).astype(np.int32), (H * .48 - (y + .05) * f).astype(np.int32), z

def butterfly(img, t):
    x = W * (.5 + .36 * np.sin(t * .9)); y = H * (.17 + .05 * np.sin(t * 2.1))
    flap = .25 + .75 * abs(np.sin(t * 11))
    for s in (-1, 1):
        for dx, dy, rx, ry, ang in ((24, -12, 27, 18, -30), (17, 16, 17, 13, 35)):
            cv2.ellipse(img, (int(x + s * dx * flap), int(y + dy)), (max(1, int(rx * flap)), ry),
                        s * ang, 0, 360, (40, 150, 255), -1, cv2.LINE_AA)
    cv2.line(img, (int(x), int(y - 16)), (int(x), int(y + 20)), (25, 25, 45), 4, cv2.LINE_AA)

out = cv2.VideoWriter("guldasta.mp4", cv2.VideoWriter_fourcc(*"mp4v"), FPS, (W, H))
for i in range(FPS * SEC):
    t = i / FPS
    k = np.clip((t / 4.5 - delay) / .4, 0, 1)[:, None]
    k = k * k * (3 - 2 * k)                      # silliq harakat
    p = start + (P - start) * k
    p[:, 1] += (np.sin(k[:, 0] * np.pi) * .5)    # yoy bo'ylab uchib keladi
    zoom = 1 + .8 * np.sin(np.pi * np.clip((t - 5.5) / 4.5, 0, 1)) ** 2
    x, y, z = project(p, .5 * np.sin((t - 4) * .5), zoom)
    order = np.argsort(z)                        # uzoqdan yaqinga
    x, y, col = x[order], y[order], C[order]
    img = np.zeros((H, W, 3), np.uint8)
    size = 3 if zoom > 1.35 else 2
    for dx in range(size):
        for dy in range(size):
            m = (x >= 0) & (x < W - dx) & (y >= 0) & (y < H - dy)
            img[y[m] + dy, x[m] + dx] = col[m]
    butterfly(img, t)
    out.write(img[:, :, ::-1])
out.release()
