import db from '..'
import { ipcMain } from 'electron'
import { handleResponse } from '../../../shared/types/constants'
import type { Expense } from '../../../shared/types/expenses'
import { createExpenseModel } from '../models/expenses'

export function registerExpenseHandlers() {
  ipcMain.handle('expenses:save', async (_, data) => {
    console.log('📥 RECEIVED FROM FRONTEND:', JSON.stringify(data, null, 2))
    return handleResponse(async () => {
      const expense = createExpenseModel(data)

      return await db.put(expense)
    })
  })

  ipcMain.handle('expenses:list', async (_, filters = {}) => {
    return handleResponse(async () => {
      const { searchTerm, startDate, endDate } = filters
  
      const selector: Record<string, any> = {
        type: 'expense',
      };
  
      // 1. Handle Archival Status
      selector['metadata.isDeleted'] = { $ne: true };
  
      // 2. Handle Date Range
      if (startDate && endDate) {
        selector.date = { $gte: startDate, $lte: endDate };
      }
  
      // 3. Search Logic
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        selector.$or = [
          { title: { $regex: new RegExp(term, 'i') } },
          { category: { $regex: new RegExp(term, 'i') } }
        ];
      }
         
      // FIX: Changed db.get(id) to db.find({ selector })
      const result = await db.find({ selector });
      
      // Ensure result.docs exists before sorting
      const docs = result.docs as Expense[];
  
      // 4. Sort in JavaScript (Safe from 500 errors)
      const sortedDocs = docs.sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );
  
      return sortedDocs;
    });
  });

  ipcMain.handle('expenses:delete', async (_, id) => {
    return handleResponse(async () => {
      const doc = await db.get<Expense>(id)
        return await db.remove(doc);
     
    });
   } )
}
