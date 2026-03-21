import { ipcMain } from 'electron';
import nodeMachineId from 'node-machine-id';
const { machineIdSync } = nodeMachineId;
import Store from 'electron-store';

const store = new Store();
const API_URL = 'https://license-manager-gules.vercel.app/api/activate-application';
export function registerLicensingHandlers() {
ipcMain.handle('activate-license', async (event, licenseKey: string) => {
  try {
    const machineId = machineIdSync();

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ licenseKey, machineId }),
    });

    const data = await response.json();

    if (data.success) {
      // Store the license info locally for lifetime access
      store.set('license', {
        key: licenseKey,
        businessName: data.businessName,
        activated: true
      });
      return { success: true, businessName: data.businessName };
    } else {
      return { success: false, error: data.error };
    }
  } catch (error) {
    return { success: false, error: 'Connection to license server failed.' };
  }
});

// Helper to check status on startup
ipcMain.handle('get-license-status', () => {
  return store.get('license') || { activated: false };
});
}