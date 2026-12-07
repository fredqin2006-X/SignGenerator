// 开发用截图工具：用无头 Chrome 打开开发服务器页面并截图，同时收集控制台错误。
// Usage: node scripts/dev/screenshot.mjs <jobs.json>
// 截图和 jobs 文件建议放在 .shots/（已 gitignore）。Chrome 路径可用环境变量 CHROME_PATH 覆盖。
// jobs.json: { base, outDir, jobs: [{ name, path, width?, height?, waitFor?, script?, storage? , delay? }] }
// Launches headless Chrome with remote debugging, runs each job in one tab, writes PNGs.
import { spawn } from 'node:child_process'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'

const config = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const CHROME = process.env.CHROME_PATH
  ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const port = 9333 + Math.floor(Math.random() * 300)
mkdirSync(config.outDir, { recursive: true })
const chrome = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars',
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${config.outDir}/profile-cdp`, 'about:blank',
], { stdio: 'ignore' })

const sleep = ms => new Promise(r => setTimeout(r, ms))
let wsUrl
for (let i = 0; i < 50 && !wsUrl; i++) {
  await sleep(200)
  try {
    const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()
    wsUrl = list.find(t => t.type === 'page')?.webSocketDebuggerUrl
  } catch {
    // Chrome 还没准备好，继续等待
  }
}
if (!wsUrl) { console.error('no chrome'); chrome.kill(); process.exit(1) }

const ws = new WebSocket(wsUrl)
await new Promise(r => ws.addEventListener('open', r))
let seq = 0
const pending = new Map()
const consoleLines = []
ws.addEventListener('message', (ev) => {
  const msg = JSON.parse(ev.data)
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id)
    pending.delete(msg.id)
    if (msg.error) { reject(new Error(JSON.stringify(msg.error))) } else { resolve(msg.result) }
  } else if (msg.method === 'Runtime.exceptionThrown') {
    consoleLines.push('EXCEPTION ' + (msg.params.exceptionDetails?.exception?.description || msg.params.exceptionDetails?.text))
  } else if (msg.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(msg.params.type)) {
    consoleLines.push(msg.params.type + ' ' + msg.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 300))
  }
})
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++seq
  pending.set(id, { resolve, reject })
  ws.send(JSON.stringify({ id, method, params }))
})
const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text)
  return r.result.value
}
await send('Page.enable')
await send('Runtime.enable')

let first = true
for (const job of config.jobs) {
  const width = job.width ?? 1600
  const height = job.height ?? 900
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: job.scale ?? 1, mobile: width < 700 })
  if (first && config.storage !== undefined) {
    await send('Page.navigate', { url: config.base + '/' })
    await sleep(1500)
    await evaluate(`localStorage.clear(); ${config.storage ? `localStorage.setItem('expressway-sign-generator:workspace', ${JSON.stringify(config.storage)})` : ''}`)
  }
  first = false
  consoleLines.length = 0
  await send('Page.navigate', { url: config.base + job.path })
  const waitFor = job.waitFor ?? 'main svg[role=img]'
  let ok = false
  for (let i = 0; i < (job.timeoutSteps ?? 150); i++) {
    await sleep(200)
    try { ok = await evaluate(`!!document.querySelector(${JSON.stringify(waitFor)})`) } catch { ok = false }
    if (ok) break
  }
  await sleep(job.delay ?? 600)
  let scriptResult
  if (job.script) {
    try { scriptResult = await evaluate(job.script) } catch (e) { scriptResult = 'SCRIPT ERROR ' + e.message }
    await sleep(job.afterDelay ?? 500)
  }
  if (job.noShot !== true) {
    const shot = await send('Page.captureScreenshot', { format: 'png' })
    writeFileSync(`${config.outDir}/${job.name}.png`, Buffer.from(shot.data, 'base64'))
  }
  console.log(JSON.stringify({ name: job.name, ok, result: scriptResult, console: consoleLines.slice(0, 8) }))
}
ws.close()
chrome.kill()
process.exit(0)
