import React from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'

export const Dialog = ({ children, trigger }) => (
  <DialogPrimitive.Root>
    {trigger && <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>}
    <DialogPrimitive.Overlay className="fixed inset-0 bg-black/50" />
    <DialogPrimitive.Content className="fixed left-1/2 top-1/2 w-[90%] max-w-lg -translate-x-1/2 -translate-y-1/2 bg-white rounded-lg p-6 shadow-lg">
      {children}
      <DialogPrimitive.Close className="absolute top-3 right-3">Close</DialogPrimitive.Close>
    </DialogPrimitive.Content>
  </DialogPrimitive.Root>
)

export default Dialog
