/**
 * ZegoCloud Stream Task Cleanup Utility
 * Handles cleanup of Zego stream tasks when browser tab is closed or page is unloaded
 */

/**
 * Stop Zego stream task using fetch with keepalive (reliable during page unload)
 * Uses GET request with query parameters for simplicity
 */
export function stopZegoStreamTaskBeacon(taskId: string): boolean {
  if (!taskId || typeof taskId !== 'string') {
    console.warn('⚠️ [ZEGO-CLEANUP] Invalid taskId for cleanup:', taskId);
    return false;
  }

  try {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
    const url = `${backendUrl}/api/zego/stop-stream-task-beacon?taskId=${encodeURIComponent(taskId)}`;
    
    // Use fetch with keepalive for reliable delivery during page unload
    // This is more reliable than sendBeacon for GET requests with query params
    fetch(url, {
      method: 'GET',
      keepalive: true, // Ensures request completes even if page unloads
      credentials: 'omit' // Don't send cookies for cleanup requests
    }).catch(error => {
      console.error('❌ [ZEGO-CLEANUP] Error in fetch cleanup:', error);
    });
    
    console.log('✅ [ZEGO-CLEANUP] Stream task stop request sent (keepalive):', taskId);
    return true;
  } catch (error) {
    console.error('❌ [ZEGO-CLEANUP] Error in cleanup:', error);
    return false;
  }
}


/**
 * Stop Zego stream task by interview session ID
 */
export function stopZegoStreamTaskByInterviewId(interviewSessionId: string): boolean {
  if (!interviewSessionId || typeof interviewSessionId !== 'string') {
    console.warn('⚠️ [ZEGO-CLEANUP] Invalid interviewSessionId:', interviewSessionId);
    return false;
  }

  try {
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';
    const url = `${backendUrl}/api/zego/stop-stream-task-by-interview-id-beacon?interviewSessionId=${encodeURIComponent(interviewSessionId)}`;
    
    // Use fetch with keepalive for reliable delivery during page unload
    fetch(url, {
      method: 'GET',
      keepalive: true, // Ensures request completes even if page unloads
      credentials: 'omit' // Don't send cookies for cleanup requests
    }).catch(error => {
      console.error('❌ [ZEGO-CLEANUP] Error in fetch cleanup by interview ID:', error);
    });
    
    console.log('✅ [ZEGO-CLEANUP] Stream task stop request sent (keepalive, by interview ID):', interviewSessionId);
    return true;
  } catch (error) {
    console.error('❌ [ZEGO-CLEANUP] Error in cleanup by interview ID:', error);
    return false;
  }
}

/**
 * Cleanup Zego stream task from localStorage
 */
export function cleanupZegoStreamTask(): void {
  try {
    // Get task ID from localStorage
    const taskId = typeof window !== 'undefined' 
      ? localStorage.getItem('zego_digital_human_task_id')
      : null;
    
    // Get interview session ID from localStorage
    const interviewSessionId = typeof window !== 'undefined'
      ? (localStorage.getItem('interview_session_id') || localStorage.getItem('interview_id'))
      : null;

    if (taskId) {
      console.log('🛑 [ZEGO-CLEANUP] Stopping stream task on page unload:', taskId);
      stopZegoStreamTaskBeacon(taskId);
    } else if (interviewSessionId) {
      console.log('🛑 [ZEGO-CLEANUP] Stopping stream task by interview ID on page unload:', interviewSessionId);
      stopZegoStreamTaskByInterviewId(interviewSessionId);
    } else {
      console.log('⚠️ [ZEGO-CLEANUP] No task ID or interview session ID found in localStorage');
    }
  } catch (error) {
    console.error('❌ [ZEGO-CLEANUP] Error in cleanup:', error);
  }
}

/**
 * Setup cleanup handlers for page unload and visibility change
 */
export function setupZegoCleanupHandlers(): () => void {
  if (typeof window === 'undefined') {
    return () => {}; // No-op on server
  }

  const handleBeforeUnload = (event: BeforeUnloadEvent) => {
    console.log('🚨 [ZEGO-CLEANUP] Page unloading - cleaning up Zego stream task...');
    cleanupZegoStreamTask();
    
    // Note: Modern browsers ignore custom messages in beforeunload
    // We still call cleanup but don't show a confirmation dialog
  };

  const handleVisibilityChange = () => {
    if (document.visibilityState === 'hidden') {
      console.log('👁️ [ZEGO-CLEANUP] Page hidden - may clean up if inactive for too long...');
      // Optional: Could add timeout-based cleanup here
      // For now, we only cleanup on actual unload
    }
  };

  const handlePageHide = (event: PageTransitionEvent) => {
    // Page is being hidden (navigated away or tab closed)
    console.log('👋 [ZEGO-CLEANUP] Page hiding - cleaning up Zego stream task...');
    cleanupZegoStreamTask();
  };

  // Add event listeners
  window.addEventListener('beforeunload', handleBeforeUnload);
  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('pagehide', handlePageHide);

  // Return cleanup function
  return () => {
    window.removeEventListener('beforeunload', handleBeforeUnload);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    window.removeEventListener('pagehide', handlePageHide);
  };
}

