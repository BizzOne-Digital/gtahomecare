const fs = require('fs');
const path = require('path');

const logsDir = path.join(__dirname, '..', 'logs');
if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });

const errorLogFile = path.join(logsDir, 'error.log');
const combinedLogFile = path.join(logsDir, 'combined.log');

function write(file, line) {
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
