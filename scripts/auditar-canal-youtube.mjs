import fs from 'node:fs';
import path from 'node:path';

const required = ['YT_CLIENT_ID', 'YT_CLIENT_SECRET', 'YT_REFRESH_TOKEN'];
for (const key of required) {
  if (!String(process.env[key] ?? '').trim()) throw new Error('Falta la variable ' + key + '.');
}
const days = Math.max(7, Math.min(180, Number(process.env.AUDIT_DAYS || 90)));
const endDate = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
const startDate = new Date(Date.parse(endDate + 'T00:00:00Z') - (days - 1) * 86400000).toISOString().slice(0, 10);
const outputPath = process.env.OUT_FILE || 'auditoria-salida/youtube-analytics.json';

const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
  method: 'POST',
  headers: {'Content-Type': 'application/x-www-form-urlencoded'},
  body: new URLSearchParams({
    client_id: process.env.YT_CLIENT_ID.trim(),
    client_secret: process.env.YT_CLIENT_SECRET.trim(),
    refresh_token: process.env.YT_REFRESH_TOKEN.trim(),
    grant_type: 'refresh_token',
  }),
  signal: AbortSignal.timeout(30000),
});
if (!tokenResponse.ok) throw new Error('OAuth ' + tokenResponse.status + ': ' + (await tokenResponse.text()).slice(0, 400));
const token = (await tokenResponse.json()).access_token;
if (!token) throw new Error('OAuth no devolvió access_token.');
const headers = {Authorization: 'Bearer ' + token};

async function getJson(url) {
  const response = await fetch(url, {headers, signal: AbortSignal.timeout(45000)});
  const body = await response.text();
  if (!response.ok) throw new Error('HTTP ' + response.status + ': ' + body.slice(0, 500));
  return JSON.parse(body);
}

async function analytics(name, params) {
  const url = new URL('https://youtubeanalytics.googleapis.com/v2/reports');
  url.search = new URLSearchParams({ids: 'channel==MINE', startDate, endDate, ...params}).toString();
  try {
    const json = await getJson(url);
    const columns = (json.columnHeaders || []).map((item) => item.name);
    const rows = (json.rows || []).map((row) =>
      Object.fromEntries(columns.map((column, index) => [column, row[index]]))
    );
    return {name, status: 'ok', columns, rows};
  } catch (error) {
    return {name, status: 'error', error: String(error.message || error).slice(0, 700), rows: []};
  }
}

let channel;
try {
  const json = await getJson('https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&mine=true');
  const item = json.items?.[0];
  channel = item ? {
    status: 'ok', id: item.id, title: item.snippet?.title || null,
    subscribers: item.statistics?.hiddenSubscriberCount ? null : Number(item.statistics?.subscriberCount || 0),
    videos: Number(item.statistics?.videoCount || 0),
    publicViews: Number(item.statistics?.viewCount || 0),
    hiddenSubscriberCount: Boolean(item.statistics?.hiddenSubscriberCount),
  } : {status: 'error', error: 'La cuenta OAuth no devolvió un canal.'};
} catch (error) {
  channel = {status: 'error', error: String(error.message || error).slice(0, 700)};
}

const metrics = 'views,engagedViews,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,likes,comments,shares,subscribersGained,subscribersLost';
const reports = await Promise.all([
  analytics('channel_summary', {metrics}),
  analytics('top_videos', {
    dimensions: 'video,creatorContentType', metrics, sort: '-views', maxResults: '200',
  }),
  analytics('traffic_sources', {
    dimensions: 'insightTrafficSourceType,creatorContentType',
    metrics: 'views,engagedViews,estimatedMinutesWatched',
  }),
  analytics('daily_content_type', {
    dimensions: 'day,creatorContentType',
    metrics: 'views,engagedViews,estimatedMinutesWatched',
  }),
]);

const top = reports.find((report) => report.name === 'top_videos');
const ids = [...new Set((top?.rows || []).map((row) => String(row.video || '')).filter(Boolean))].slice(0, 200);
let videoMetadata = {status: 'skipped', rows: []};
if (ids.length) {
  try {
    const responses = [];
    for (let offset = 0; offset < ids.length; offset += 50) {
      const url = new URL('https://www.googleapis.com/youtube/v3/videos');
      url.search = new URLSearchParams({part: 'snippet,statistics', id: ids.slice(offset, offset + 50).join(',')}).toString();
      responses.push(await getJson(url));
    }
    const analyticsById = new Map((top?.rows || []).map((row) => [String(row.video), row]));
    videoMetadata = {
      status: 'ok',
      rows: responses.flatMap((response) => response.items || []).map((item) => {
        const a = analyticsById.get(item.id) || {};
        return {
          videoId: item.id, title: item.snippet?.title || null,
          publishedAt: item.snippet?.publishedAt || null,
          creatorContentType: a.creatorContentType || null,
          publicViews: Number(item.statistics?.viewCount || 0),
          engagedViews: Number(a.engagedViews || 0),
          averageViewDurationSeconds: Number(a.averageViewDuration || 0),
          averageViewPercentage: Number(a.averageViewPercentage || 0),
          estimatedMinutesWatched: Number(a.estimatedMinutesWatched || 0),
          likes: Number(a.likes || 0), comments: Number(a.comments || 0),
          shares: Number(a.shares || 0),
          subscribersGained: Number(a.subscribersGained || 0),
          subscribersLost: Number(a.subscribersLost || 0),
        };
      }).sort((a, b) => b.engagedViews - a.engagedViews),
    };
  } catch (error) {
    videoMetadata = {status: 'error', error: String(error.message || error).slice(0, 700), rows: []};
  }
}

// Retention requires a separate API report for each video ID.
const recentShorts = (videoMetadata.rows || [])
  .filter((item) => item.creatorContentType === 'SHORTS' && item.publishedAt)
  .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
  .slice(0, 30);
let retentionIndex = 0;
const retention = [];
async function retentionWorker() {
  while (retentionIndex < recentShorts.length) {
    const item = recentShorts[retentionIndex++];
    const report = await analytics('retention_' + item.videoId, {
      dimensions: 'elapsedVideoTimeRatio',
      metrics: 'audienceWatchRatio,relativeRetentionPerformance,startedWatching,stoppedWatching,totalSegmentImpressions',
      filters: 'video==' + item.videoId,
    });
    retention.push({
      videoId: item.videoId, title: item.title, publishedAt: item.publishedAt,
      status: report.status, error: report.error || null,
      columns: report.columns || [], rows: report.rows || [],
    });
  }
}
await Promise.all(Array.from({length: Math.min(3, recentShorts.length)}, () => retentionWorker()));
retention.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));

const result = {
  generatedAt: new Date().toISOString(),
  dateRange: {startDate, endDate, days},
  readOnly: true, channel, reports, videoMetadata,
  recentShortRetention: {
    attempted: recentShorts.length,
    succeeded: retention.filter((item) => item.status === 'ok').length,
    reports: retention,
  },
  missingFromApi: [
    'Shown in feed y How many chose to view / Stayed to watch: revisar directamente en YouTube Studio; no se sustituyen por views.',
    'Las curvas de retención se consultan por ID y se limitan a los 30 Shorts más recientes disponibles en el informe de top videos.',
  ],
  metricNotes: [
    'engagedViews cuenta reproducciones más allá del primer fotograma o iniciadas mediante clic/toque; no equivale a las views públicas.',
    'Los informes pueden estar incompletos o tardar en actualizarse; cada fallo queda registrado por separado.',
    'El token OAuth necesita youtube.readonly y yt-analytics.readonly, además de acceso a las APIs correspondientes.',
  ],
};
fs.mkdirSync(path.dirname(outputPath), {recursive: true});
fs.writeFileSync(outputPath, JSON.stringify(result, null, 2) + '\n');
console.log('Auditoría solo lectura: ' + outputPath);
console.log('Periodo: ' + startDate + ' a ' + endDate + '; informes: ' +
  reports.filter((item) => item.status === 'ok').length + '/' + reports.length +
  '; retención: ' + result.recentShortRetention.succeeded + '/' + result.recentShortRetention.attempted);
for (const report of reports) {
  console.log(report.name + ': ' + report.status +
    (report.status === 'ok' ? ' (' + report.rows.length + ' filas)' : ' — ' + report.error));
}
