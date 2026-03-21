import { useState, useEffect } from 'react'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card' // (Using shadcn/ui components for styling)
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Alert, AlertTitle } from '@/components/ui/alert'
import { toast } from 'sonner'

// Type definitions to match Electron's response
interface Printer {
  name: string
  isDefault: boolean
  options: any // Extra details on some platforms
}

export default function PrinterSettingsPage() {
  const [printers, setPrinters] = useState<Printer[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Selected configuration state
  const [selectedPrinterName, setSelectedPrinterName] = useState<string>('')
  const [selectedWidthPx, setSelectedWidthPx] = useState<string>('219px') // Default 58mm

  /**
   * Loads the list of available system printers.
   */
  const loadPrinters = async () => {
    setIsLoading(true)
    try {

      const availablePrinters = await window.api.printers.getAll()
      setPrinters(availablePrinters)

      // If no printer is selected, default to the system default printer
      if (!selectedPrinterName && availablePrinters.length > 0) {
        const defaultPrinter = availablePrinters.find(
          (p: Printer) => p.isDefault
        )
        if (defaultPrinter) {
          setSelectedPrinterName(defaultPrinter.name)
        } else {
          // Fallback to the first printer if no system default is found
          setSelectedPrinterName(availablePrinters[0].name)
        }
      }
    } catch (error) {
      console.error('Failed to load printers:', error)
    } finally {
      setIsLoading(false)
    }
  }

  // Load printers on component mount
  useEffect(() => {
    loadPrinters()
  }, [])

  /**
   * Saves the selected printer configuration.
   */
  const handleSaveSettings = async () => {
    if (!selectedPrinterName) {
      toast.error('Please select a printer.')
      return
    }

    try {

      await window.api.printers.saveSettings({
        printerName: selectedPrinterName,
        width: selectedWidthPx,
      })
      toast.success('Printer settings saved!')
    } catch (error: any) {
      toast.error(`Failed to save: ${error.message}`)
    }
  }

  /**
   * Executes a test print.
   */
const handleTestPrint = async () => {
  if (!selectedPrinterName) {
    toast.error('Select a printer first.')
    return
  }

  try {
    toast.info('Sending test page...')

    const result = await window.api.printers.printTest({
      printerName: selectedPrinterName,
      width: selectedWidthPx,
    })

    if (result.success) {
      toast.success('Test page printed!')
    } else {
      toast.error(`Test print failed: ${result.error}`)
    }
  } catch (error) {
    console.error('Test print process failed:', error)
  }
}

  return (
    <div className=' bg-slate-50 p-4'>
      {/* Main container matching the image card (styling using shadcn/ui and Tailwind).
        Reference image: image_0.png
      */}
      <Card className='w-full shadow-lg border-slate-100 rounded-2xl'>
        <CardHeader>
          <CardTitle className='text-xl font-bold text-slate-900'>
            Printer Settings
          </CardTitle>
          {/* Metadata information shown in the reference image */}

        </CardHeader>

        <CardContent className='space-y-6'>
          {/* AVAILABLE PRINTERS SECTION */}
          <fieldset className='border border-slate-100 rounded-xl p-4'>
            <legend className='text-sm font-semibold text-slate-800 px-2 ml-2'>
              Available Printers
            </legend>
            {isLoading ? (
              <p className='text-sm italic text-slate-500'>
                Loading printers...
              </p>
            ) : printers.length === 0 ? (
              <p className='text-sm text-amber-600'>
                No printers detected. Click Refresh.
              </p>
            ) : (
              <RadioGroup
                value={selectedPrinterName}
                onValueChange={setSelectedPrinterName}
                className='space-y-2.5'
              >
                {printers.map((printer) => (
                  <div
                    key={printer.name}
                    className='flex items-center space-x-3 p-1 rounded-md hover:bg-slate-50'
                  >
                    <RadioGroupItem value={printer.name} id={printer.name} />
                    <Label
                      htmlFor={printer.name}
                      className='text-sm font-medium text-slate-800 flex items-center justify-between flex-1 cursor-pointer'
                    >
                      <span>{printer.name}</span>
                      {printer.isDefault && (
                        <span className='text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full'>
                          System Default
                        </span>
                      )}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            )}
          </fieldset>

          {/* PAGE WIDTH SECTION */}
          <fieldset className='border border-slate-100 rounded-xl p-4'>
            <legend className='text-sm font-semibold text-slate-800 px-2 ml-2'>
              Page Width
            </legend>
            {/* Matches the specific pixel mappings from the reference image */}
            <RadioGroup
              value={selectedWidthPx}
              onValueChange={setSelectedWidthPx}
              className='grid grid-cols-2 gap-x-6 gap-y-3'
            >
              <div className='flex items-center space-x-3'>
                <RadioGroupItem value='215px' id='w-57' />
                <Label htmlFor='w-57' className='text-sm text-slate-700'>
                  57mm (215px)
                </Label>
              </div>
              <div className='flex items-center space-x-3'>
                <RadioGroupItem value='219px' id='w-58' />
                <Label htmlFor='w-58' className='text-sm text-slate-700'>
                  58mm (219px)
                </Label>
              </div>
              <div className='flex items-center space-x-3'>
                <RadioGroupItem value='287px' id='w-76' />
                <Label htmlFor='w-76' className='text-sm text-slate-700'>
                  76mm (287px)
                </Label>
              </div>
              <div className='flex items-center space-x-3'>
                <RadioGroupItem value='295px' id='w-78' />
                <Label htmlFor='w-78' className='text-sm text-slate-700'>
                  78mm (295px)
                </Label>
              </div>
              <div className='flex items-center space-x-3'>
                <RadioGroupItem value='302px' id='w-80' />
                <Label htmlFor='w-80' className='text-sm text-slate-700'>
                  80mm (302px)
                </Label>
              </div>
            </RadioGroup>
          </fieldset>

          {/* ACTION BUTTONS */}
          <div className='flex gap-4 pt-2'>
            <Button
              onClick={handleTestPrint}
              className='bg-indigo-600 hover:bg-indigo-700 rounded-xl font-medium flex-1'
            >
              Print Test
            </Button>
            <Button
              onClick={loadPrinters}
              variant='secondary'
              className='bg-slate-100 text-slate-800 hover:bg-slate-200 rounded-xl flex-1'
            >
              Refresh Printers
            </Button>
            <Button
              onClick={handleSaveSettings}
              className='bg-emerald-600 hover:bg-emerald-700 rounded-xl font-medium flex-1'
            >
              Save Settings
            </Button>
          </div>

          <Alert
            variant='default'
            className='bg-slate-50 border border-slate-100 text-sm mt-4 p-3 rounded-xl'
          >
            <AlertTitle className='font-medium text-slate-800'>
              {printers.length} printer(s) loaded.
            </AlertTitle>
          </Alert>
        </CardContent>
      </Card>
    </div>
  )
}
