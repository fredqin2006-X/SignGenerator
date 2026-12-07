/** 把页面里的标志 SVG 节点序列化成独立的 SVG 文件内容。 */
export function serializeSvg(svg: SVGSVGElement) {
  const clone = svg.cloneNode(true) as SVGSVGElement
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
  // 页面里靠 CSS 撑满容器；导出时按 viewBox 给出固有尺寸，别的软件打开才有正确大小。
  const box = svg.viewBox.baseVal
  if (box && box.width > 0 && box.height > 0) {
    clone.setAttribute('width', String(box.width))
    clone.setAttribute('height', String(box.height))
  }
  clone.removeAttribute('class')
  clone.removeAttribute('style')
  return `<?xml version="1.0" encoding="UTF-8"?>\n${new XMLSerializer().serializeToString(clone)}`
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function svgBlob(svgText: string) {
  return new Blob([svgText], {
    type: 'image/svg+xml;charset=utf-8',
  })
}

/** 栅格化成 PNG，长边为 longSide 像素，透明背景。 */
export async function svgToPng(svgText: string, longSide: number) {
  const url = URL.createObjectURL(svgBlob(svgText))
  try {
    const image = new Image()
    image.decoding = 'async'
    image.src = url
    await image.decode()
    const ratio = image.naturalWidth / image.naturalHeight || 1
    const width = Math.round(ratio >= 1 ? longSide : longSide * ratio)
    const height = Math.round(ratio >= 1 ? longSide / ratio : longSide)
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')
    if (!context) {throw new Error('浏览器不支持 Canvas')}
    context.drawImage(image, 0, 0, width, height)
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG 生成失败')), 'image/png')
    })
  } finally {
    URL.revokeObjectURL(url)
  }
}

/** 文件名去掉 Windows/macOS 不允许的字符。 */
export function safeFilename(name: string) {
  // eslint-disable-next-line no-control-regex -- 控制字符同样不能出现在文件名里
  return name.replace(/[\\/:*?"<>|\u0000-\u001F]/g, '_').trim() || '标志'
}

/** 同名文件加序号，避免压缩包里互相覆盖。 */
export function uniqueNames(names: string[]) {
  const seen = new Map<string, number>()
  return names.map((name) => {
    const count = seen.get(name) ?? 0
    seen.set(name, count + 1)
    if (count === 0) {return name}
    const dot = name.lastIndexOf('.')
    return dot > 0 ? `${name.slice(0, dot)} (${count + 1})${name.slice(dot)}` : `${name} (${count + 1})`
  })
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) {c = c & 1 ? 0xEDB88320 ^ c >>> 1 : c >>> 1}
    table[n] = c >>> 0
  }
  return table
})()

function crc32(bytes: Uint8Array) {
  let crc = 0xFFFFFFFF
  for (const byte of bytes) {crc = CRC_TABLE[(crc ^ byte) & 0xFF] ^ crc >>> 8}
  return (crc ^ 0xFFFFFFFF) >>> 0
}

/**
 * 不压缩（store）的 ZIP，够打包 SVG 用，不必引入依赖。
 * 文件名按 UTF-8 写入并置通用标志位 11，Windows 资源管理器和 macOS 都能正确显示中文。
 */
export function createZip(files: Array<{ name: string; data: Uint8Array }>) {
  const encoder = new TextEncoder()
  const chunks: Uint8Array[] = []
  const central: Uint8Array[] = []
  let offset = 0
  const now = new Date()
  const time = now.getHours() << 11 | now.getMinutes() << 5 | Math.floor(now.getSeconds() / 2)
  const date = now.getFullYear() - 1980 << 9 | now.getMonth() + 1 << 5 | now.getDate()

  for (const file of files) {
    const name = encoder.encode(file.name)
    const crc = crc32(file.data)
    const local = new DataView(new ArrayBuffer(30))
    local.setUint32(0, 0x04034B50, true)
    local.setUint16(4, 20, true)
    local.setUint16(6, 0x0800, true)
    local.setUint16(8, 0, true)
    local.setUint16(10, time, true)
    local.setUint16(12, date, true)
    local.setUint32(14, crc, true)
    local.setUint32(18, file.data.length, true)
    local.setUint32(22, file.data.length, true)
    local.setUint16(26, name.length, true)
    local.setUint16(28, 0, true)
    chunks.push(new Uint8Array(local.buffer), name, file.data)

    const entry = new DataView(new ArrayBuffer(46))
    entry.setUint32(0, 0x02014B50, true)
    entry.setUint16(4, 20, true)
    entry.setUint16(6, 20, true)
    entry.setUint16(8, 0x0800, true)
    entry.setUint16(10, 0, true)
    entry.setUint16(12, time, true)
    entry.setUint16(14, date, true)
    entry.setUint32(16, crc, true)
    entry.setUint32(20, file.data.length, true)
    entry.setUint32(24, file.data.length, true)
    entry.setUint16(28, name.length, true)
    entry.setUint32(42, offset, true)
    central.push(new Uint8Array(entry.buffer), name)
    offset += 30 + name.length + file.data.length
  }

  const centralSize = central.reduce((sum, chunk) => sum + chunk.length, 0)
  const end = new DataView(new ArrayBuffer(22))
  end.setUint32(0, 0x06054B50, true)
  end.setUint16(8, files.length, true)
  end.setUint16(10, files.length, true)
  end.setUint32(12, centralSize, true)
  end.setUint32(16, offset, true)
  return new Blob([...chunks, ...central, new Uint8Array(end.buffer)] as BlobPart[], {
    type: 'application/zip',
  })
}
