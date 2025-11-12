'use client'
export const dynamic = 'force-dynamic'
import React from "react";
import InterviewReport from "@/components/InterviewReport";
import ProtectedRoute from "@/components/ProtectedRoute";

const InterviewReport1 = () => {
  return (
    <ProtectedRoute>
      <div>
          <InterviewReport />
      </div>
    </ProtectedRoute>
  );
}   

export default InterviewReport1;