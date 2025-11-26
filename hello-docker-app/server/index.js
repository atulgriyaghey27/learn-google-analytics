// tutorial-angular/server/index.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());                 // allow Angular (4200) to call this API
app.use(express.json());




// === 1. Log directory & retention setup ===
const LOG_RETENTION_DAYS = 30;

// logs will be stored in: <backend-root>/server/client-logs
const logsDir = path.join(__dirname, 'client-logs');

// Ensure logs directory exists
if (!fs.existsSync(logsDir)) {
  console.log('Creating logs directory at', logsDir);
  fs.mkdirSync(logsDir, { recursive: true }); // recursive for nested dirs
}

// Helper: get today's log file path: YYYY-MM-DD.log
function getTodayLogFilePath() {
  const dateStr = new Date().toISOString().slice(0, 10); // "2025-11-21"
  return path.join(logsDir, `${dateStr}.log`);
}

// Helper: delete log files older than LOG_RETENTION_DAYS
function cleanupOldLogs() {
  fs.readdir(logsDir, (err, files) => {
    if (err) {
      console.error('Failed to read logs directory:', err);
      return;
    }

    const now = new Date();
    const cutoffTime = now.getTime() - LOG_RETENTION_DAYS * 24 * 60 * 60 * 1000;

    files
      .filter((file) => file.endsWith('.log'))
      .forEach((file) => {
        const base = path.basename(file, '.log'); // "2025-11-21"
        const parts = base.split('-');
        if (parts.length !== 3) return; // not in YYYY-MM-DD format, skip

        const [year, month, day] = parts.map((n) => parseInt(n, 10));
        const fileDate = new Date(year, month - 1, day);

        if (!isNaN(fileDate.getTime()) && fileDate.getTime() < cutoffTime) {
          const fullPath = path.join(logsDir, file);
          fs.unlink(fullPath, (err) => {
            if (err) {
              console.error('Failed to delete old log file:', fullPath, err);
            } else {
              console.log('Deleted old log file:', fullPath);
            }
          });
        }
      });
  });
}

cleanupOldLogs();       // Optional: cleanup immediately at startup
scheduleMidnightCleanup(); // schedule daily cleanup at midnight

function scheduleMidnightCleanup() {
  // Current time
  const now = new Date();

  // Next midnight
  const nextMidnight = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,   // tomorrow
    0, 0, 0, 0           // 12:00 AM
  );

  const msUntilMidnight = nextMidnight - now;

  console.log(
    `Cleanup scheduled in ${(msUntilMidnight / 1000 / 60).toFixed(2)} minutes (at midnight)`
  );

  // Run cleanup at next midnight
  setTimeout(() => {
    cleanupOldLogs(); // run once at midnight

    // After that, run every 24 hours exactly
    setInterval(cleanupOldLogs, 24 * 60 * 60 * 1000);
  }, msUntilMidnight);
}

// === 2. POST /logs endpoint ===
app.post('/logs', (req, res) => {
  const { level, message, extra, timestamp } = req.body;

  const logLine =
    `[${timestamp}] [${level}] ${message}` + 
    (extra ? ` | extra: ${JSON.stringify(extra)}` : '') +
    '\n';

  const logFilePath = getTodayLogFilePath();

  fs.appendFile(logFilePath, logLine, (err) => {
    if (err) {
      console.error('Failed to write log file:', err);
      return res
        .status(500)
        .json({ status: 'error', error: 'Failed to write log' });
    }

    console.log(logLine.trim()); // also log to backend console
    res.json({ status: 'ok' });
  });
});





// Simple test route
app.get('/api/hello', (req, res) => {
  res.json({ message: 'Hello from Node + Express API 👋' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
