// Orthographic wireframe ridges, independent of the export surface.
function drawTerrain() {
  const canvas = document.getElementById('terrain')
  const ratio = Math.min(devicePixelRatio, 2)
  const w = innerWidth, h = innerHeight
  canvas.width = w * ratio
  canvas.height = h * ratio
  const ctx = canvas.getContext('2d')
  ctx.scale(ratio, ratio)
  const ink = ctx.createLinearGradient(0, 0, w, h * .6)
  ink.addColorStop(0, '#13ffdb')
  ink.addColorStop(.52, '#338bff')
  ink.addColorStop(1, '#c378ff')
  ctx.strokeStyle = ink
  ctx.lineWidth = .85
  for (let i = -36; i < 140; i++) {
    const z = i / 100
    ctx.beginPath()
    for (let x = 0; x <= w + 4; x += 4) {
      const t = x / w
      const wave = .14 * Math.sin(7*t + 4*z) + .09 * Math.cos(11*t - 6*z)
                 + .05 * Math.sin(15*t + 7*z)
      ctx.lineTo(x, h * (z + wave))
    }
    ctx.stroke()
  }
}
drawTerrain()
window.addEventListener('resize', drawTerrain)
