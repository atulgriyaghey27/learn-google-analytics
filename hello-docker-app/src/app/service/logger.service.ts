import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

const LOG_API_URL = 'http://localhost:3000/logs';
export type LogLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';

@Injectable({
  providedIn: 'root'
})
export class LoggerService {

  private isOverridden = false;

  constructor(private http: HttpClient) {
    this.overrideConsole();
  }

  private overrideConsole() {
    if (this.isOverridden) return;

    this.isOverridden = true;

    const originalLog = console.log.bind(console);
    const originalError = console.error.bind(console);
    const originalWarn = console.warn.bind(console);
    const originalInfo = console.info.bind(console);

    console.log = (...args: any[]) => {
      originalLog(...args);
      this.sendToServerSafe('INFO', args);
    };

    console.error = (...args: any[]) => {
      originalError(...args);
      this.sendToServerSafe('ERROR', args);
    };

    console.warn = (...args: any[]) => {
      originalWarn(...args);
      this.sendToServerSafe('WARN', args);
    };

    console.info = (...args: any[]) => {
      originalInfo(...args);
      this.sendToServerSafe('INFO', args);
    };
  }

  private sendToServerSafe(level: LogLevel, args: any[]) {
    try {
      const message = args
        .map(a => (typeof a === 'string' ? a : JSON.stringify(a)))
        .join(' ');
      this.sendToServer(level, message);
    } catch (e) {
      console.warn('Logging failed:', e);
    }
  }

  private sendToServer(level: LogLevel, message: string, extra?: any) {
    const payload = {
      level,
      message,
      extra,
      timestamp: new Date().toISOString()
    };
    this.http.post(LOG_API_URL, payload).subscribe({
      next: () => {},
      error: () => {}
    });
  }
}
