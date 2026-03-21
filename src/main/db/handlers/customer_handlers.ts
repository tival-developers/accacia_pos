import db from '../index';
import { ipcMain } from 'electron';
import { createCustomerModel } from '../models/customers';
import { handleResponse } from '../../../shared/types/constants'
import type { Customer } from '../../../shared/types/user';


export function registerCustomerHandlers() {
  // 1. CREATE / UPDATE
  ipcMain.handle('customers:save', async (_, customerData: Partial<Customer>) => {
    return handleResponse(async () => {
      const customer = createCustomerModel(customerData);
      return await db.put(customer);
    });
  });

  // 2. READ (Single)
  ipcMain.handle('customers:get', async (_, id: string) => {
    return handleResponse(async () => {
      return await db.get<Customer>(id);
    });
  });

  // 3. READ (Filtered List)
  ipcMain.handle('customers:list', async (_, filters: { searchTerm?: string } = {}) => {
    return handleResponse(async () => {
      const selector: Record<string, unknown> = {
        type: 'customer',
        'metadata.isDeleted': false
      };

      if (filters.searchTerm) {
        selector.$or = [
          { fullName: { $regex: `(?i)${filters.searchTerm}` } }
        ];
      }

      const result = await (db as any).find({ selector });
      return result.docs as Customer[];
    });
  });

  
 
}