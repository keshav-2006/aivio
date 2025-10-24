import ZegoCompleteFlowExample from '@/examples/zego-complete-flow-example';

export default function ZegoCompleteFlowPage() {
  return (
    <div>
      <ZegoCompleteFlowExample />
      
      {/* Include ZegoExpressEngine SDK */}
      <script 
        src="https://unpkg.com/zego-express-engine-webrtc@3.10.0/index.js"
        defer
      ></script>
    </div>
  );
}
