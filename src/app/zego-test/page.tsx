import ZegoVideoCall from '@/components/ZegoVideoCall';
import ZegoSignatureTest from '@/components/ZegoSignatureTest';

export default function ZegoTestPage() {
  return (
    <div className="min-h-screen bg-gray-50 space-y-8">
      {/* Existing Video Call Section - UNCHANGED */}
      <ZegoVideoCall />
      
      {/* New Signature Generation Section */}
      <div className="p-6">
        <ZegoSignatureTest />
      </div>
    </div>
  );
}
