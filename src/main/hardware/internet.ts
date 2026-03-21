// main/index.ts or main/connectivity.ts
import { net } from 'electron';

export async function checkInternet(): Promise<boolean> {
  return new Promise((resolve) => {
    const request = net.request({
      method: 'HEAD',
      url: 'https://www.google.com',
      redirect: 'manual',
    });

    request.on('response', () => {
      resolve(true);
    });

    request.on('error', () => {
      resolve(false);
    });

    request.end();
  });
}