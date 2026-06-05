/**
 * Structured logger using Winston.
 * Responsibility: Provide centralized, structured logging for the framework.
 * Supports console + file transports. Log level driven by environment config.
 */

import winston from 'winston';

const { combine, timestamp, printf, colorize, errors } = winston.format;

/**
 * Custom log format: [timestamp] [level] [context] message
 */
const logFormat = printf(({ level, message, timestamp: ts, context, ...meta }) => {
  const ctx = context ? ` [${context as string}]` : '';
  const metaStr = Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta)}` : '';
  return `[${ts as string}] [${level}]${ctx} ${message as string}${metaStr}`;
});

/**
 * Creates a Winston logger instance.
 * @param level - Log level (debug, info, warn, error)
 */
function createLogger(level: string = 'info'): winston.Logger {
  return winston.createLogger({
    level,
    format: combine(
      errors({ stack: true }),
      timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
      logFormat
    ),
    transports: [
      new winston.transports.Console({
        format: combine(
          colorize({ all: true }),
          timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
          logFormat
        ),
      }),
      new winston.transports.File({
        filename: 'logs/test-execution.log',
        maxsize: 10 * 1024 * 1024, // 10MB
        maxFiles: 5,
        format: combine(
          timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
          logFormat
        ),
      }),
      new winston.transports.File({
        filename: 'logs/errors.log',
        level: 'error',
        maxsize: 10 * 1024 * 1024,
        maxFiles: 3,
      }),
    ],
    exitOnError: false,
  });
}

/**
 * Logger class — provides contextual logging.
 * Each module creates its own Logger instance with a context name.
 */
export class Logger {
  private readonly winstonLogger: winston.Logger;
  private readonly context: string;

  constructor(context: string, level?: string) {
    this.context = context;
    this.winstonLogger = createLogger(level ?? process.env['LOG_LEVEL'] ?? 'info');
  }

  info(message: string, meta?: Record<string, unknown>): void {
    this.winstonLogger.info(message, { context: this.context, ...meta });
  }

  debug(message: string, meta?: Record<string, unknown>): void {
    this.winstonLogger.debug(message, { context: this.context, ...meta });
  }

  warn(message: string, meta?: Record<string, unknown>): void {
    this.winstonLogger.warn(message, { context: this.context, ...meta });
  }

  error(message: string, meta?: Record<string, unknown>): void {
    this.winstonLogger.error(message, { context: this.context, ...meta });
  }

  /**
   * Logs HTTP request details at debug level.
   */
  logRequest(method: string, url: string, options?: Record<string, unknown>): void {
    this.debug(`→ ${method} ${url}`, options);
  }

  /**
   * Logs HTTP response details at debug level.
   */
  logResponse(method: string, url: string, status: number, durationMs: number): void {
    this.debug(`← ${method} ${url} [${status}] (${durationMs}ms)`);
  }
}
