#!/usr/bin/env node
// Uika fork: publish a signed Uika Mobile APK to RainS3 (uika-mobile/). The desktop's download QR and the phone's
// updater read index.html / latest.json there. latest.json goes up last, so readers never see a half release.
//   node scripts/uika/publish-rains3.mjs <apk>          upload APK, page, icon, then latest.json
//   node scripts/uika/publish-rains3.mjs --page            re-upload only the download page and icon
//   node scripts/uika/publish-rains3.mjs --is-unpublished  print "true" when uika-app-version.json is newer than the live manifest
// Keys: UIKA_S3_ACCESS_KEY + UIKA_S3_SECRET_KEY, or UIKA_S3_CREDENTIALS = path to {"accessKeyId","secretAccessKey"}.
import crypto from 'node:crypto'
import fs from 'node:fs'
import https from 'node:https'
import os from 'node:os'
import path from 'node:path'

const RAINS3 = {
  endpoint: 'https://cn-nb1.rains3.com',
  bucket: 'uika-agent',
  region: 'us-east-1',
  publicUrl: 'https://uika-agent.cn-nb1.rains3.com'
}
const PREFIX = 'uika-mobile/'
const scriptDir = import.meta.dirname
const mobileRoot = path.resolve(scriptDir, '../..')
const { expo } = JSON.parse(fs.readFileSync(path.join(mobileRoot, 'uika-app-version.json'), 'utf8'))
const version = expo.version
const versionCode = expo.android.versionCode

const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex')
const hmac = (key, data) => crypto.createHmac('sha256', key).update(data).digest()
const encodeKey = (value, keepSlash = true) =>
  encodeURIComponent(value)
    .replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)
    .replace(keepSlash ? /%2F/g : /$^/, '/')
const publicUrl = (key) => `${RAINS3.publicUrl}/${encodeKey(key)}`

function compareVersions(left, right) {
  const a = left.split('.').map(Number)
  const b = right.split('.').map(Number)
  for (let i = 0; i < 3; i += 1) {
    if (a[i] !== b[i]) {
      return a[i] - b[i]
    }
  }
  return 0
}

function loadKeys() {
  let accessKeyId = process.env.UIKA_S3_ACCESS_KEY
  let secretAccessKey = process.env.UIKA_S3_SECRET_KEY
  const file = process.env.UIKA_S3_CREDENTIALS
  if ((!accessKeyId || !secretAccessKey) && file && fs.existsSync(file)) {
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'))
    accessKeyId ||= parsed.accessKeyId
    secretAccessKey ||= parsed.secretAccessKey
  }
  if (!accessKeyId || !secretAccessKey) {
    throw new Error(
      'No RainS3 keys: set UIKA_S3_ACCESS_KEY / UIKA_S3_SECRET_KEY (or UIKA_S3_CREDENTIALS)'
    )
  }
  return { accessKeyId, secretAccessKey }
}

function fileSha256(file) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256')
    fs.createReadStream(file)
      .on('data', (chunk) => hash.update(chunk))
      .on('end', () => resolve(hash.digest('hex')))
      .on('error', reject)
  })
}

async function putFile(keys, file, key, { contentType, cacheControl }) {
  const url = new URL(RAINS3.endpoint)
  const canonicalPath = `/${encodeKey(RAINS3.bucket, false)}/${encodeKey(key)}`
  const amzDate = new Date().toISOString().replace(/[:-]|\.\d{3}/g, '')
  const day = amzDate.slice(0, 8)
  const payloadHash = await fileSha256(file)
  const headers = {
    'cache-control': cacheControl,
    'content-length': String(fs.statSync(file).size),
    'content-type': contentType,
    host: url.host,
    'x-amz-content-sha256': payloadHash,
    'x-amz-date': amzDate
  }
  const names = Object.keys(headers).sort()
  const canonicalHeaders = names.map((name) => `${name}:${headers[name]}\n`).join('')
  const signedHeaders = names.join(';')
  const canonicalRequest = [
    'PUT',
    canonicalPath,
    '',
    canonicalHeaders,
    signedHeaders,
    payloadHash
  ].join('\n')
  const scope = `${day}/${RAINS3.region}/s3/aws4_request`
  const stringToSign = ['AWS4-HMAC-SHA256', amzDate, scope, sha256(canonicalRequest)].join('\n')
  const signingKey = hmac(
    hmac(hmac(hmac(`AWS4${keys.secretAccessKey}`, day), RAINS3.region), 's3'),
    'aws4_request'
  )
  const signature = crypto.createHmac('sha256', signingKey).update(stringToSign).digest('hex')
  const authorization = `AWS4-HMAC-SHA256 Credential=${keys.accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`
  const response = await new Promise((resolve, reject) => {
    const request = https.request(
      {
        method: 'PUT',
        hostname: url.hostname,
        port: url.port || 443,
        path: canonicalPath,
        headers: { ...headers, authorization }
      },
      (res) => {
        const chunks = []
        res.on('data', (chunk) => chunks.push(chunk))
        res.on('end', () =>
          resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString('utf8') })
        )
      }
    )
    request.on('error', reject)
    request.setTimeout(30 * 60 * 1000, () => request.destroy(new Error('RainS3 request timed out')))
    fs.createReadStream(file).on('error', reject).pipe(request)
  })
  if (response.status !== 200) {
    throw new Error(`Upload ${key} failed: HTTP ${response.status} ${response.body.slice(0, 300)}`)
  }
  console.log(`uploaded ${publicUrl(key)}`)
}

async function liveVersion() {
  const reply = await fetch(`${publicUrl(`${PREFIX}latest.json`)}?t=${Date.now()}`, {
    cache: 'no-store'
  })
  if (reply.status === 404 || reply.status === 403) {
    return null
  }
  if (!reply.ok) {
    throw new Error(`latest.json HTTP ${reply.status}`)
  }
  return (await reply.json()).version
}

async function publishPage(keys) {
  await putFile(keys, path.join(scriptDir, 'download-page.html'), `${PREFIX}index.html`, {
    contentType: 'text/html; charset=utf-8',
    cacheControl: 'public, max-age=300'
  })
  await putFile(keys, path.join(mobileRoot, 'assets/uika/icon.png'), `${PREFIX}uika-icon.png`, {
    contentType: 'image/png',
    cacheControl: 'public, max-age=86400'
  })
}

async function publish(apk) {
  const keys = loadKeys()
  const apkKey = `${PREFIX}uika-mobile-${version}.apk`
  await putFile(keys, apk, apkKey, {
    contentType: 'application/vnd.android.package-archive',
    cacheControl: 'public, max-age=31536000, immutable'
  })
  await publishPage(keys)
  const manifest = {
    version,
    versionCode,
    apk: publicUrl(apkKey),
    sha256: await fileSha256(apk),
    size: fs.statSync(apk).size,
    publishedAt: new Date().toISOString()
  }
  const manifestFile = path.join(
    fs.mkdtempSync(path.join(os.tmpdir(), 'uika-mobile-')),
    'latest.json'
  )
  fs.writeFileSync(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`)
  await putFile(keys, manifestFile, `${PREFIX}latest.json`, {
    contentType: 'application/json; charset=utf-8',
    cacheControl: 'no-cache'
  })
  console.log(JSON.stringify(manifest, null, 2))
}

// No process.exit after fetch: Node 24.1 on Windows asserts when exiting with a fetch handle still closing.
const arg = process.argv[2]
if (arg === '--is-unpublished') {
  const live = await liveVersion()
  console.log(live === null || compareVersions(version, live) > 0 ? 'true' : 'false')
} else if (arg === '--page') {
  await publishPage(loadKeys())
} else if (arg && fs.existsSync(arg)) {
  await publish(arg)
} else {
  console.error('usage: publish-rains3.mjs <apk> | --page | --is-unpublished')
  process.exitCode = 2
}
