const fs = require('fs');
const path = require('path');
const os = require('os');

let logsDir = null;
try {
  const preferredDir = path.join(__dirname, '..', 'logs');
  fs.mkdirSync(preferredDir, { recursive: true });
  logsDir = preferredDir;
} catch {
  try {
    const fallbackDir = path.join(os.tmpdir(), 'gta-homecare-logs');
    fs.mkdirSync(fallbackDir, { recursive: true });
    logsDir = fallbackDir;
  } catch {
    logsDir = null; // filesystem is fully read-only (serverless) - console logging only
  }
}

const errorLogFile = logsDir ? path.join(logsDir, 'error.log') : null;
const combinedLogFile = logsDir ? path.join(logsDir, 'combined.log') : null;

function write(file, line) {
  if (!file) return;
  fs.appendFile(file, line + '\n', () => {});
}

function info(message) {
  const line = `[${new Date().toISOString()}] INFO: ${message}`;
  console.log(line);
  write(combinedLogFile, line);
}

function error(message, err) {
  const details = err?.stack || err?.message || err || '';
  const line = `[${new Date().toISOString()}] ERROR: ${message}${details ? ' - ' + details : ''}`;
  console.error(line);
  write(errorLogFile, line);
  write(combinedLogFile, line);
}

module.exports = { info, error };
