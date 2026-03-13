import * as log4js from 'log4js';
import * as path from 'path';

log4js.configure({
  appenders: {
    app: {
      type: 'dateFile',
      filename: path.join(process.cwd(), 'logs', 'app.log'),
      pattern: 'yyyy-MM-dd',
      alwaysIncludePattern: true,
      compress: true,
      numBackups: 14,
    },
  },
  categories: {
    default: { appenders: ['app'], level: 'info' },
  },
});

export const logger = log4js.getLogger('default');