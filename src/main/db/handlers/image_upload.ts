
import { ipcMain } from 'electron'
import db from '..'

export function setupImageHandlers() {

  ipcMain.handle(
    'images:upload',
    async (_, productId, base64Data, mimeType) => {
      try {

        console.log('---------------- IMAGE UPLOAD START ----------------')
        console.log('Product ID:', productId)
        console.log('Mime Type:', mimeType)
        console.log('Base64 length:', base64Data?.length)

        if (!base64Data) {
          console.error('❌ No base64 data received')
          return { success: false, error: 'No image data provided' }
        }

        // Convert base64 → buffer
        const imageData = Buffer.from(base64Data, 'base64')
        console.log('Buffer created. Size:', imageData.length)

        // Fetch product
        const product = await db.get(productId)

        console.log('Product found:')
        console.log({
          id: product._id,
          rev: product._rev,
          hasAttachments: !!product._attachments
        })

        // Save attachment
        const result = await db.putAttachment(
          productId,
          'cover.jpg',
          product._rev,
          imageData,
          mimeType
        )

        console.log('Attachment saved successfully')
        console.log('New revision:', result.rev)

        // Fetch again to confirm attachment exists
        const updatedDoc = await db.get(productId)

        console.log('Updated document attachments:')
        console.log(updatedDoc._attachments)

        console.log('---------------- IMAGE UPLOAD END ----------------')

        return { success: true }

      } catch (error) {
        console.error('❌ IMAGE UPLOAD FAILED')
        console.error(error)
        return { success: false, error }
      }
    }
  )

  ipcMain.handle('products:get-image', async (_, productId: string) => {
    try {

      console.log(`--- Debugging Product: ${productId} ---`)

      const doc = await db.get(productId)

      if (doc._attachments) {
        console.log('Attachments found:', Object.keys(doc._attachments))
        console.log('cover.jpg metadata:', doc._attachments['cover.jpg'])
      } else {
        console.log('❌ No attachments found on this document.')
      }

      console.log('Attempting to fetch attachment...')

      const blob = await db.getAttachment(productId, 'cover.jpg')

      console.log('Attachment retrieved successfully')

      console.log('------------------------------------------')

      return (blob as Buffer).toString('base64')

    } catch (e: any) {

      if (e.status === 404) {
        console.warn(`Product ${productId} or attachment 'cover.jpg' not found.`)
      } else {
        console.error('Database Error:', e)
      }

      return null
    }
  })

  ipcMain.handle('products:remove-image', async (_, productId: string) => {
    try {

      console.log('------ REMOVE IMAGE ------')
      console.log('Product ID:', productId)

      const product = await db.get(productId)

      console.log('Current attachments:', product._attachments)

      await db.removeAttachment(productId, 'cover.jpg', product._rev)

      console.log('Attachment removed successfully')

      return { success: true }

    } catch (error) {
      console.error('Failed to remove image:', error)
      return { success: false, error }
    }
  })
}