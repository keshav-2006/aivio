'use client'
import VideoLinguaGen from '@/components/ContentGeneration'
import ProtectedRoute from '@/components/ProtectedRoute'
import React from 'react'

const page = () => {
    return (
        <ProtectedRoute>
            <div>
                <VideoLinguaGen />
            </div>
        </ProtectedRoute>
    )
}

export default page