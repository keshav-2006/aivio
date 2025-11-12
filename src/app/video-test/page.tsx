'use client'
import VideoRecordingTest from "@/components/VideoRecordingTest";
import ProtectedRoute from '@/components/ProtectedRoute';

export default function VideoTestPage() {
  return (
    <ProtectedRoute>
      <VideoRecordingTest />
    </ProtectedRoute>
  );
}
