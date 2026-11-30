import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const credentialPath = process.argv[2];
if (!credentialPath || !fs.existsSync(credentialPath)) {
  throw new Error('Uso: node scripts/token-youtube-analytics-readonly.mjs <ruta-client_secret.json>');
}
const credential = JSON.parse(fs.readFileSync(credentialPath, 'utf8'));
const client = credential.installed;
if (!client?.client_id || !client?.client_secret) {
  throw new Error('Se necesita el JSON OAuth de tipo Aplicación de escritorio.');
}

const state = Array.from(crypto.getRandomValues(new Uint8Array(24)), (n) => n.toString(16).padStart(2, '0')).join('');
const server = http.createServer();
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const redirect = 'http://127.0.0.1:' + server.address().port;
const scopes = [
  'https://www.googleapis.com/auth/youtube.readonly',
  'https://www.googleapis.com/auth/yt-analytics.readonly',
];
const authUrl = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
  client_id: client.client_id,
  redirect_uri: redirect,
  response_type: 'code',
  access_type: 'offline',
  prompt: 'consent',
  scope: scopes.join(' '),
  state,
}).toString();

function openBrowser(url) {
  const platform = process.platform;
  const command = platform === 'win32' ? 'cmd' : platform === 'darwin' ? 'open' : 'xdg-open';
  const args = platform === 'win32' ? ['/c', 'start', '', url] : [url];
  const child = spawn(command, args, {stdio: 'ignore', detached: true});
  child.on('error', () => console.log('Abre manualmente esta URL:\n' + url));
  child.unref();
}

console.log('Se abrirá Google. Selecciona la cuenta propietaria de @lo.que.no.sabias_do.');
console.log('Este token solicita únicamente youtube.readonly y yt-analytics.readonly.');
openBrowser(authUrl);

let code;
try {
  code = await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Tiempo de espera OAuth agotado.')), 300000);
    server.on('request', (request, response) => {
      const query = new URL(request.url, redirect).searchParams;
      if (!query.has('code') && !query.has('error')) {
        response.writeHead(404);
        response.end('No autorizado.');
        return;
      }
      if (query.get('state') !== state || query.has('error')) {
        response.writeHead(400);
        response.end('Autorización cancelada. Puedes cerrar esta pestaña.');
        clearTimeout(timeout);
        reject(new Error(query.get('error') || 'El estado OAuth no coincide.'));
        return;
      }
      response.writeHead(200, {'Content-Type': 'text/plain; charset=utf-8'});
      response.end('Autorización completada. Ya puedes cerrar esta pestaña.');
      clearTimeout(timeout);
      resolve(query.get('code'));
    });
  });
} finally {
  server.close();
}

const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
  method: 'POST',
  headers: {'Content-Type': 'application/x-www-form-urlencoded'},
  body: new URLSearchParams({
    code,
    client_id: client.client_id,
    client_secret: client.client_secret,
    redirect_uri: redirect,
    grant_type: 'authorization_code',
  }),
  signal: AbortSignal.timeout(30000),
});
const tokenBody = await tokenResponse.json();
if (!tokenResponse.ok || !tokenBody.refresh_token) {
  throw new Error('Google no entregó un refresh token. ' + String(tokenBody.error_description || tokenBody.error || '').slice(0, 300));
}

const desktop = path.join(os.homedir(), 'Desktop');
const oneDriveDesktop = path.join(os.homedir(), 'OneDrive', 'Desktop');
const outputDir = fs.existsSync(oneDriveDesktop) ? oneDriveDesktop : fs.existsSync(desktop) ? desktop : os.homedir();
const output = path.join(outputDir, 'YT_ANALYTICS_REFRESH_TOKEN_LQNS.txt');
fs.writeFileSync(output, tokenBody.refresh_token.trim() + '\n', {mode: 0o600});
try { fs.chmodSync(output, 0o600); } catch {}
console.log('Listo. Token de solo lectura guardado en: ' + output);
console.log('Crea el secreto YT_ANALYTICS_REFRESH_TOKEN_LQNS en GitHub y pega el contenido de ese archivo.');
console.log('No compartas el archivo ni lo subas al repositorio; bórralo después de guardar el secreto.');
