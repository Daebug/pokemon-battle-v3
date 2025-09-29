import React from 'react'

const Loading = ({ size = 'medium', text = 'Loading...' }) => {
  // Set spinner size based on prop
  const spinnerSize = {
    small: 'h-6 w-6',
    medium: 'h-12 w-12',
    large: 'h-16 w-16',
  }[size] || 'h-12 w-12'

  return (
    <div className="flex flex-col items-center justify-center py-6">
      <div className={`animate-spin rounded-full border-t-2 border-b-2 border-red-500 ${spinnerSize}`}></div>
      {text && <p className="mt-4 text-gray-600">{text}</p>}
    </div>
  )
}

export default Loading