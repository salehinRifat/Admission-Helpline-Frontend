import React from 'react'

const Input = React.forwardRef(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-sky-200 bg-white ${className || ''}`}
    {...props}
  />
))

Input.displayName = 'Input'
export default Input
