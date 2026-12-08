import { Dialog } from '../ui/Dialog'
import { DemoNotice } from '../ui/Misc'
import { EnquiryForm } from './EnquiryForm'
import type { EnquiryPrefill } from '../../context/EnquiryContext'
import { requestTypes } from '../../data/taxonomy'
import { siteConfig } from '../../config/site'

export default function EnquiryModal({ open, prefill, onClose }: { open: boolean; prefill: EnquiryPrefill; onClose: () => void }) {
  const type = requestTypes.find((r) => r.value === (prefill.requestType ?? 'general'))
  return (
    <Dialog open={open} onClose={onClose} title={type?.label ?? 'Enquiry'} description="Tell us about your project — every field helps us respond precisely." closeLabel="Close enquiry form">
      <div className="px-5 py-6 sm:px-7">
        {siteConfig.demoMode && (
          <DemoNotice className="mb-6 border-l-2 border-terracotta pl-3">
            Demonstration mode: no backend is connected, so enquiries are saved only in your browser and are not sent to the company.
          </DemoNotice>
        )}
        <EnquiryForm prefill={prefill} onDone={onClose} compact={false} />
      </div>
    </Dialog>
  )
}
