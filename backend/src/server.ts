import { config } from './config';
import { initDb } from './db';
import { createApp } from './app';

const app = createApp();

const DELAY_MS = 2000;
const MAX_RETRIES = 10;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const start = async () => {
  let attempts = 0;
  while (attempts < MAX_RETRIES) {
    try {
      await initDb();
      app.listen(config.port, () => {
        console.log(`API listening on port ${config.port}`);
      });
      return;
    } catch (error) {
      attempts += 1;
      const message = error instanceof Error ? error.message : 'Unknown error';
      console.error(`Failed to start server (attempt ${attempts}/${MAX_RETRIES})`, message);
      if (attempts >= MAX_RETRIES) {
        console.error('Max retries reached, exiting.');
        process.exit(1);
      }
      await sleep(DELAY_MS);
    }
  }
};

start();
