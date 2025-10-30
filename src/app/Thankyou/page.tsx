"use client"
import InterviewComplete from '@/components/Thankyou'
import React, { useEffect } from 'react'

const Page = () => {
  useEffect(() => {
    // Check if page has already been reloaded in this session
    const hasReloaded = sessionStorage.getItem('thankyou-reloaded')
    
    if (!hasReloaded) {
      // Mark as reloaded before reloading to prevent infinite loop
      sessionStorage.setItem('thankyou-reloaded', 'true')
      
      // Reload after 2 seconds, but only once per session
      const timer = setTimeout(() => {
        window.location.reload()
      }, 2000)
      
      return () => clearTimeout(timer)
    }
  }, [])

  return (
    <div>
        <InterviewComplete />
    </div>
  )
}

export default Page