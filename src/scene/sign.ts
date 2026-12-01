import * as THREE from 'three'

/** Biển gỗ khắc tên làng treo giữa cổng, chữ vẽ trực tiếp lên canvas. */
export function makeSignTexture(): THREE.CanvasTexture {
  const w = 1024
  const h = 256
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!

  const grad = ctx.createLinearGradient(0, 0, 0, h)
  grad.addColorStop(0, '#6b4524')
  grad.addColorStop(0.5, '#8a5c30')
  grad.addColorStop(1, '#5d3b1e')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)

  // Vân gỗ chạy ngang tấm biển
  ctx.globalAlpha = 0.16
  for (let i = 0; i < 90; i++) {
    const y = (i / 90) * h + Math.sin(i * 7.3) * 3
    ctx.strokeStyle = i % 2 ? '#3d2614' : '#b98a55'
    ctx.lineWidth = 1 + Math.abs(Math.sin(i * 2.1)) * 1.6
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.bezierCurveTo(w * 0.33, y + 7, w * 0.66, y - 7, w, y)
    ctx.stroke()
  }
  ctx.globalAlpha = 1

  ctx.strokeStyle = '#d8b068'
  ctx.lineWidth = 7
  ctx.strokeRect(16, 16, w - 32, h - 32)

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#f3dca4'
  ctx.font = 'bold 104px "Segoe UI", system-ui, sans-serif'
  ctx.shadowColor = 'rgba(0,0,0,0.55)'
  ctx.shadowOffsetY = 4
  ctx.shadowBlur = 6
  ctx.fillText('LÀNG RAU TRÀ QUẾ', w / 2, h * 0.42)
  ctx.shadowBlur = 0
  ctx.shadowOffsetY = 0
  ctx.font = '40px "Segoe UI", system-ui, sans-serif'
  ctx.fillStyle = '#d9bd84'
  ctx.fillText('HỘI AN · QUẢNG NAM', w / 2, h * 0.76)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
