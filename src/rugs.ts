// 그림이 들어간 러그 (터프팅 러그·발매트).
// 무늬는 캔버스에 직접 그려서 3D 러그 윗면·2D 평면도·목록 그림에 똑같이 쓴다.
// 실이 뭉친 느낌이 나도록 가장자리를 살짝 흐리게 하고 점점이 얼룩을 더한다.
import * as THREE from 'three'

/** 러그 바깥 모양: 둥근 모서리 사각형 / 타원 / 한쪽 모서리만 크게 둥근 사각형 */
export type RugOutline = 'rect' | 'oval' | 'orb'

type Art = { outline: RugOutline; draw: (g: CanvasRenderingContext2D, W: number, H: number) => void }

const CREAM = '#f4efe3'

/** 둥근 막대 하나 */
function bar(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  g.fillStyle = color
  g.beginPath()
  g.roundRect(x, y, w, h, Math.min(w, h) * 0.28)
  g.fill()
}

/** 3줄 막대 무늬 (인블루·딥캐롯·그린티): 양 끝은 진한 색, 가운데는 밝은 색 */
const bars = (end: string, mid: string) => (g: CanvasRenderingContext2D, W: number, H: number) => {
  g.fillStyle = CREAM
  g.fillRect(0, 0, W, H)
  const cols = 10
  const rows = 3
  const padX = W * 0.025
  const padY = H * 0.05
  const gapX = W * 0.016
  const gapY = H * 0.05
  const bw = (W - padX * 2 - gapX * (cols - 1)) / cols
  const bh = (H - padY * 2 - gapY * (rows - 1)) / rows
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const end_ = c === 0 || c === cols - 1
      // 양 끝 막대는 조금 가늘다
      const w = end_ ? bw * 0.6 : bw
      const x = padX + c * (bw + gapX) + (c === 0 ? bw - w : 0)
      bar(g, x, padY + r * (bh + gapY), w, bh, end_ ? end : mid)
    }
}

/** 별 (가느다란 팔 n개) */
function star(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string, arms = 8) {
  g.strokeStyle = color
  g.lineCap = 'round'
  g.lineWidth = r * 0.42
  for (let i = 0; i < arms; i++) {
    const a = (i / arms) * Math.PI * 2 + 0.2
    g.beginPath()
    g.moveTo(cx, cy)
    g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r)
    g.stroke()
  }
}

function stella(g: CanvasRenderingContext2D, W: number, H: number) {
  g.fillStyle = CREAM
  g.fillRect(0, 0, W, H)
  const blue = '#79b2e6'
  const r = H * 0.13
  for (const [x, y] of [[0.17, 0.25], [0.5, 0.22], [0.83, 0.25], [0.2, 0.74], [0.52, 0.72]]) star(g, x * W, y * H, r, blue)
  // 작은 갈색 점
  g.fillStyle = '#6b4a2e'
  for (const [x, y] of [[0.34, 0.47], [0.67, 0.47]]) {
    g.beginPath()
    g.ellipse(x * W, y * H, H * 0.03, H * 0.04, 0, 0, Math.PI * 2)
    g.fill()
  }
  // 초승달
  g.fillStyle = blue
  g.beginPath()
  g.arc(0.82 * W, 0.72 * H, H * 0.15, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = CREAM
  g.beginPath()
  g.arc(0.82 * W + H * 0.08, 0.72 * H - H * 0.06, H * 0.14, 0, Math.PI * 2)
  g.fill()
}

function dearGreen(g: CanvasRenderingContext2D, W: number, H: number) {
  g.fillStyle = CREAM
  g.fillRect(0, 0, W, H)
  g.lineCap = 'round'
  // 세로 하늘색 줄
  g.strokeStyle = '#7aaee6'
  g.lineWidth = H * 0.022
  for (let i = 1; i <= 7; i++) {
    const x = (i / 8) * W
    g.beginPath()
    g.moveTo(x, H * 0.04)
    g.lineTo(x, H * 0.96)
    g.stroke()
  }
  // 가로 초록 줄 (살짝 굵게, 위에 겹친다)
  g.strokeStyle = '#2f8657'
  g.lineWidth = H * 0.03
  for (let i = 0; i < 6; i++) {
    const y = H * (0.08 + i * 0.168)
    g.beginPath()
    g.moveTo(W * 0.03, y)
    g.lineTo(W * 0.97, y)
    g.stroke()
  }
  // 오른쪽 아래 클로버
  const [cx, cy, s] = [W * 0.86, H * 0.76, H * 0.045]
  g.fillStyle = '#1f6b43'
  for (const [dx, dy] of [[0, -1], [-1, 0.3], [1, 0.3]]) {
    g.beginPath()
    g.arc(cx + dx * s, cy + dy * s, s * 0.85, 0, Math.PI * 2)
    g.fill()
  }
  g.fillRect(cx - s * 0.2, cy, s * 0.4, s * 1.8)
}

/** 흰 강아지가 스케이트보드를 타는 그림 */
function playGreen(g: CanvasRenderingContext2D, W: number, H: number) {
  g.fillStyle = '#2b8a4b'
  g.fillRect(0, 0, W, H)
  const white = '#f6f3ea'
  // 스케이트보드
  g.fillStyle = '#9fd3dd'
  g.beginPath()
  g.roundRect(W * 0.2, H * 0.68, W * 0.62, H * 0.07, H * 0.035)
  g.fill()
  g.fillStyle = '#2a2a2a'
  for (const x of [0.3, 0.72]) {
    g.beginPath()
    g.arc(W * x, H * 0.79, H * 0.045, 0, Math.PI * 2)
    g.fill()
  }
  // 몸통 (엎드린 모습)
  g.fillStyle = white
  g.beginPath()
  g.ellipse(W * 0.5, H * 0.56, W * 0.26, H * 0.12, 0, 0, Math.PI * 2)
  g.fill()
  // 앞다리·뒷다리 (앞뒤로 쭉 뻗음)
  g.beginPath()
  g.ellipse(W * 0.26, H * 0.62, W * 0.1, H * 0.045, -0.15, 0, Math.PI * 2)
  g.ellipse(W * 0.74, H * 0.62, W * 0.1, H * 0.045, 0.15, 0, Math.PI * 2)
  g.fill()
  // 꼬리
  g.beginPath()
  g.ellipse(W * 0.79, H * 0.47, W * 0.05, H * 0.03, -0.5, 0, Math.PI * 2)
  g.fill()
  // 머리
  g.beginPath()
  g.ellipse(W * 0.38, H * 0.36, W * 0.11, H * 0.14, 0, 0, Math.PI * 2)
  g.ellipse(W * 0.3, H * 0.41, W * 0.07, H * 0.07, 0, 0, Math.PI * 2) // 주둥이
  g.fill()
  // 검은 귀와 코, 눈
  g.fillStyle = '#1d1d1d'
  g.beginPath()
  g.ellipse(W * 0.44, H * 0.32, W * 0.05, H * 0.11, 0.5, 0, Math.PI * 2)
  g.fill()
  g.beginPath()
  g.arc(W * 0.24, H * 0.39, H * 0.022, 0, Math.PI * 2)
  g.arc(W * 0.36, H * 0.32, H * 0.016, 0, Math.PI * 2)
  g.fill()
}

/** 짙은 남색 바탕에 뛰는 흰 토끼 */
function bunnyBlack(g: CanvasRenderingContext2D, W: number, H: number) {
  g.fillStyle = '#141a29'
  g.fillRect(0, 0, W, H)
  g.fillStyle = '#f7f4ec'
  const e = (x: number, y: number, rx: number, ry: number, rot = 0) => {
    g.beginPath()
    g.ellipse(W * x, H * y, W * rx, H * ry, rot, 0, Math.PI * 2)
    g.fill()
  }
  e(0.52, 0.48, 0.2, 0.17, -0.15) // 몸통
  e(0.33, 0.34, 0.1, 0.13) // 머리
  e(0.43, 0.17, 0.12, 0.05, -0.35) // 귀 (뒤로 누움)
  e(0.4, 0.22, 0.1, 0.045, -0.15)
  e(0.32, 0.6, 0.1, 0.05, 0.6) // 앞다리
  e(0.7, 0.62, 0.13, 0.055, -0.3) // 뒷다리 (쭉 뻗음)
  e(0.73, 0.38, 0.04, 0.06) // 꼬리
  g.fillStyle = '#141a29'
  g.beginPath()
  g.arc(W * 0.3, H * 0.32, H * 0.016, 0, Math.PI * 2)
  g.arc(W * 0.27, H * 0.37, H * 0.012, 0, Math.PI * 2)
  g.fill()
}

/** 남색 타원에 노란 필기체 글씨 */
function vintageBlue(g: CanvasRenderingContext2D, W: number, H: number) {
  g.fillStyle = '#e9dca4'
  g.fillRect(0, 0, W, H)
  g.fillStyle = '#203d7c'
  g.beginPath()
  g.ellipse(W / 2, H / 2, W * 0.47, H * 0.45, 0, 0, Math.PI * 2)
  g.fill()
  g.strokeStyle = '#e9dca4'
  g.lineWidth = H * 0.012
  g.beginPath()
  g.ellipse(W / 2, H / 2, W * 0.43, H * 0.4, 0, 0, Math.PI * 2)
  g.stroke()
  g.fillStyle = '#f2e39a'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `italic 700 ${Math.round(H * 0.25)}px "Brush Script MT", "Snell Roundhand", Georgia, serif`
  g.save()
  g.translate(W / 2, H / 2)
  g.rotate(-0.06)
  g.fillText('Break', 0, -H * 0.13)
  g.fillText('The Rules', 0, H * 0.14)
  g.restore()
}

/** 빨강·흰색 세로 줄무늬 + 아래쪽 갈색·하늘색 칸 */
function berryRed(g: CanvasRenderingContext2D, W: number, H: number) {
  const n = 11
  const sw = W / n
  for (let i = 0; i < n; i++) {
    g.fillStyle = i % 2 === 0 ? '#c51f2e' : CREAM
    g.fillRect(i * sw, 0, sw + 1, H * 0.8)
    g.fillStyle = i % 2 === 0 ? '#5b3a2b' : '#86b2dc'
    g.fillRect(i * sw, H * 0.8, sw + 1, H * 0.2)
  }
}

/** 굵은 검은 테두리 + 크림 바탕 검은 세로줄 (왼쪽 위만 크게 둥글다) */
function orbBlack(g: CanvasRenderingContext2D, W: number, H: number) {
  g.fillStyle = '#161616'
  g.fillRect(0, 0, W, H)
  const b = H * 0.09
  g.fillStyle = CREAM
  g.beginPath()
  outlinePath(g, b, b, W - b * 2, H - b * 2, 'orb')
  g.fill()
  g.save()
  g.clip()
  g.strokeStyle = '#161616'
  g.lineWidth = W * 0.008
  for (let i = 1; i <= 14; i++) {
    const x = b + ((W - b * 2) * i) / 15
    g.beginPath()
    g.moveTo(x, 0)
    g.lineTo(x, H)
    g.stroke()
  }
  g.restore()
}

export const RUG_ARTS = {
  inBlue: { outline: 'rect', draw: bars('#5a3826', '#8db1d8') },
  deepCarrot: { outline: 'rect', draw: bars('#1d3a72', '#d8743a') },
  greenTea: { outline: 'rect', draw: bars('#5b2a22', '#b4d39e') },
  stellaBlue: { outline: 'rect', draw: stella },
  dearGreen: { outline: 'rect', draw: dearGreen },
  playGreen: { outline: 'rect', draw: playGreen },
  bunnyBlack: { outline: 'rect', draw: bunnyBlack },
  vintageBlue: { outline: 'oval', draw: vintageBlue },
  berryRed: { outline: 'rect', draw: berryRed },
  orbBlack: { outline: 'orb', draw: orbBlack },
} satisfies Record<string, Art>

export type RugArtId = keyof typeof RUG_ARTS

/** 러그 바깥 모양의 길 (x,y,w,h 상자 안) */
export function outlinePath(g: CanvasRenderingContext2D | THREE.Shape, x: number, y: number, w: number, h: number, outline: RugOutline) {
  if (outline === 'oval') {
    if (g instanceof THREE.Shape) g.absellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, Math.PI * 2, false, 0)
    else g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2)
    return
  }
  // 모서리 반지름: 보통은 살짝, orb는 왼쪽 위만 크게
  const s = Math.min(w, h)
  const [tl, tr, br, bl] = outline === 'orb' ? [s * 0.45, s * 0.04, s * 0.04, s * 0.04] : [s * 0.04, s * 0.04, s * 0.04, s * 0.04]
  g.moveTo(x + tl, y)
  g.lineTo(x + w - tr, y)
  g.quadraticCurveTo(x + w, y, x + w, y + tr)
  g.lineTo(x + w, y + h - br)
  g.quadraticCurveTo(x + w, y + h, x + w - br, y + h)
  g.lineTo(x + bl, y + h)
  g.quadraticCurveTo(x, y + h, x, y + h - bl)
  g.lineTo(x, y + tl)
  if (outline === 'orb') g.bezierCurveTo(x, y + tl * 0.45, x + tl * 0.45, y, x + tl, y)
  else g.quadraticCurveTo(x, y, x + tl, y)
}

/** 무늬 그림 (가로 W 픽셀, 비율은 러그 크기와 상관없이 1.6:1로 그리고 늘려 붙인다) */
const canvasCache = new Map<string, HTMLCanvasElement>()
export function rugCanvas(id: RugArtId): HTMLCanvasElement {
  let c = canvasCache.get(id)
  if (c) return c
  const W = 640
  const H = 400
  c = document.createElement('canvas')
  c.width = W
  c.height = H
  const g = c.getContext('2d')!
  const art: Art = RUG_ARTS[id]
  // 바깥 모양으로 잘라서 그린다 (모양 밖은 투명)
  g.save()
  g.beginPath()
  outlinePath(g, 0, 0, W, H, art.outline)
  g.clip()
  // 실 뭉치처럼 경계를 살짝 흐리게
  g.filter = 'blur(1.4px)'
  art.draw(g, W, H)
  g.restore()
  // 털 느낌: 점점이 밝고 어두운 얼룩
  const img = g.getImageData(0, 0, W, H)
  const d = img.data
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue
    const n = (rnd() - 0.5) * 26
    d[i] = Math.max(0, Math.min(255, d[i] + n))
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n))
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n))
  }
  g.putImageData(img, 0, 0)
  canvasCache.set(id, c)
  return c
}

/** 평면도용 그림 주소 */
const urlCache = new Map<string, string>()
export function rugDataUrl(id: RugArtId) {
  let u = urlCache.get(id)
  if (!u) urlCache.set(id, (u = rugCanvas(id).toDataURL('image/png')))
  return u
}

export const isRugArt = (id: string | undefined): id is RugArtId => !!id && id in RUG_ARTS

// 3D: 모양마다 크기 1짜리 판을 하나만 만들어 두고, 러그 크기에 맞춰 늘려서 쓴다
const geoCache = new Map<RugOutline, THREE.ExtrudeGeometry>()
function unitGeometry(outline: RugOutline) {
  let geo = geoCache.get(outline)
  if (!geo) {
    const shape = new THREE.Shape()
    outlinePath(shape, -0.5, -0.5, 1, 1, outline)
    geo = new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false, curveSegments: 24 })
    geoCache.set(outline, geo)
  }
  return geo
}

const matCache = new Map<string, THREE.Material[]>()
function materials(id: RugArtId) {
  let m = matCache.get(id)
  if (!m) {
    const tex = new THREE.CanvasTexture(rugCanvas(id))
    tex.colorSpace = THREE.SRGBColorSpace
    tex.offset.set(0.5, 0.5) // 판의 좌표(-0.5~0.5)를 그림(0~1)에 맞춘다
    tex.flipY = false // 판의 y가 작은 쪽 = 그림 윗부분 = 러그 뒤쪽
    tex.anisotropy = 4
    const top = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 })
    // 옆면: 그림 가장자리와 비슷한 색
    const side = new THREE.MeshStandardMaterial({ color: '#d8d2c4', roughness: 0.95 })
    m = [top, side]
    matCache.set(id, m)
  }
  return m
}

/**
 * 그림 러그 3D 물체 (바닥 중심이 0,0,0, 단위 m).
 * 판을 눕혀서(+90°) 그림 윗부분이 러그 뒤쪽(-z), 아랫부분이 앞쪽(+z)에 오게 한다.
 * 눕히면 두께 방향이 아래로 향하므로 러그 높이만큼 올려 둔다.
 */
export function rugMesh(id: RugArtId, widthM: number, depthM: number, heightM: number) {
  const mesh = new THREE.Mesh(unitGeometry(RUG_ARTS[id].outline), materials(id))
  mesh.rotation.x = Math.PI / 2
  mesh.position.y = heightM
  mesh.scale.set(widthM, depthM, heightM)
  mesh.receiveShadow = true
  return mesh
}
