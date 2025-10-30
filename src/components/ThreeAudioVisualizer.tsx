"use client";
import React, { useEffect, useRef, useState } from "react";

interface ThreeAudioVisualizerProps {
  analyser?: AnalyserNode | null;
}

// 3D Circular Ring Visualizer with depth, lighting, and modern effects
const ThreeAudioVisualizer: React.FC<ThreeAudioVisualizerProps> = ({ analyser }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const [isReady, setIsReady] = useState(false);
  const rotationRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resizeCanvas = () => {
      const container = canvas.parentElement;
      if (container) {
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
      }
    };

    resizeCanvas();
    setIsReady(true);

    // Data array for audio analysis
    const dataArray = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;
    let animationFrameId: number;

    // Helper function to draw 3D ring with lighting
    const draw3DRing = (
      x: number,
      y: number,
      radius: number,
      thickness: number,
      color: string,
      opacity: number,
      intensity: number,
      rotation: number
    ) => {
      if (radius < 0.5 || thickness < 1) return;

      // 3D perspective: offset rings slightly for depth
      const perspectiveOffset = Math.sin(rotation + Math.PI / 4) * 2;
      
      // Calculate 3D lighting position (top-left light source)
      const lightAngle = Math.PI / 4; // 45 degrees
      const lightIntensity = 0.7;
      
      // Draw multiple layers for 3D depth effect
      const numLayers = 3;
      for (let layer = 0; layer < numLayers; layer++) {
        const layerOffset = layer * 0.8;
        const layerRadius = radius + layerOffset;
        const layerThickness = thickness * (1 - layer * 0.15);
        
        if (layerRadius < 1) continue;

        // Calculate lighting based on angle
        let gradient: CanvasGradient;
        const innerRadius = Math.max(0.1, layerRadius - layerThickness / 2);
        const outerRadius = Math.max(innerRadius + 0.1, layerRadius + layerThickness / 2);

        if (innerRadius > 0 && outerRadius > innerRadius) {
          // Create angular gradient for 3D lighting effect
          const angleGradient = ctx.createLinearGradient(
            x - layerRadius * Math.cos(lightAngle),
            y - layerRadius * Math.sin(lightAngle),
            x + layerRadius * Math.cos(lightAngle),
            y + layerRadius * Math.sin(lightAngle)
          );

          // Extract HSLA values and create gradient colors
          const highlightOpacity = Math.min(1, opacity * (0.9 + lightIntensity * intensity));
          const midOpacity = Math.min(1, opacity * (0.6 + intensity * 0.2));
          const shadowOpacity = Math.min(1, opacity * (0.3 + intensity * 0.1));
          
          // Parse color and apply different opacities
          const colorMatch = color.match(/hsla?\((\d+),\s*(\d+)%,\s*(\d+)%,\s*[\d.]*\)/);
          if (colorMatch) {
            const [, h, s, l] = colorMatch;
            angleGradient.addColorStop(0, `hsla(${h}, ${s}%, ${Math.min(100, parseInt(l) + 10)}%, ${highlightOpacity})`);
            angleGradient.addColorStop(0.3, `hsla(${h}, ${s}%, ${l}%, ${midOpacity})`);
            angleGradient.addColorStop(0.7, `hsla(${h}, ${s}%, ${l}%, ${midOpacity})`);
            angleGradient.addColorStop(1, `hsla(${h}, ${s}%, ${Math.max(0, parseInt(l) - 15)}%, ${shadowOpacity})`);
          } else {
            angleGradient.addColorStop(0, color);
            angleGradient.addColorStop(1, color);
          }

          ctx.strokeStyle = angleGradient;
          ctx.lineWidth = layerThickness;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          
          // Draw with slight rotation for depth
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(rotation * 0.1);
          ctx.beginPath();
          ctx.arc(0, 0, layerRadius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Add outer glow for 3D effect
      if (intensity > 0.2) {
        const glowRadius = Math.max(0.1, radius);
        const glowOuterRadius = Math.max(glowRadius + 0.1, radius + thickness * 3);

        if (glowRadius > 0 && glowOuterRadius > glowRadius) {
          const glowGradient = ctx.createRadialGradient(x, y, glowRadius, x, y, glowOuterRadius);
          // Parse color for glow
          const colorMatch = color.match(/hsla?\((\d+),\s*(\d+)%,\s*(\d+)%,\s*[\d.]*\)/);
          if (colorMatch) {
            const [, h, s, l] = colorMatch;
            glowGradient.addColorStop(0, `hsla(${h}, ${s}%, ${l}%, ${intensity * 0.15})`);
            glowGradient.addColorStop(0.5, `hsla(${h}, ${s}%, ${l}%, ${intensity * 0.08})`);
            glowGradient.addColorStop(1, `hsla(${h}, ${s}%, ${l}%, 0)`);
          }

          ctx.fillStyle = glowGradient;
          ctx.save();
          ctx.translate(x, y);
          ctx.beginPath();
          ctx.arc(0, 0, glowOuterRadius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    };

    const draw = () => {
      if (!ctx || !canvas) return;

      // Update rotation for 3D effect
      rotationRef.current += 0.005;

      // Clear canvas with subtle fade for trails
      ctx.fillStyle = 'rgba(240, 248, 255, 0.15)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Alternative: clear completely
      // ctx.clearRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const maxRadius = Math.min(canvas.width, canvas.height) / 2;

      // Get audio amplitude
      let amplitude = 0;
      if (analyser && dataArray) {
        analyser.getByteFrequencyData(dataArray);
        
        // Calculate average amplitude with frequency weighting
        let sum = 0;
        let weightedSum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          const value = dataArray[i] / 255;
          sum += value;
          // Weight higher frequencies more (treble response)
          weightedSum += value * (1 + i / dataArray.length * 0.5);
        }
        amplitude = (sum / dataArray.length) * 0.7 + (weightedSum / dataArray.length) * 0.3;
        amplitude = Math.min(1, amplitude * 2.5); // Amplify for visibility
      } else {
        // Fallback: gentle pulsing when no audio
        amplitude = 0.15 + Math.sin(Date.now() / 800) * 0.08;
      }

      // Draw multiple concentric 3D rings
      const numRings = 6;
      const baseRadius = maxRadius * 0.15;
      const maxExpansion = maxRadius * 0.85;

      for (let ringIndex = 0; ringIndex < numRings; ringIndex++) {
        // Calculate radius with offset for each ring (staggered expansion)
        const ringOffset = (ringIndex / numRings) * 0.25;
        const adjustedAmplitude = Math.max(0, amplitude - ringOffset);
        const currentRadius = Math.max(1, baseRadius + (maxExpansion - baseRadius) * adjustedAmplitude);

        if (currentRadius < 1) continue;

        // Ring properties with 3D depth variation
        const ringThickness = Math.max(2, 6 - (ringIndex * 0.4));
        const opacity = 1 - (ringIndex * 0.12);
        
        // Dynamic color based on amplitude and ring position
        const hue = 200 + (amplitude * 30) + (ringIndex * 8); // Blue to cyan range
        const saturation = 80 + (adjustedAmplitude * 20);
        const lightness = 55 + (adjustedAmplitude * 25);
        
        const ringColor = `hsla(${hue}, ${saturation}%, ${lightness}%, ${opacity})`;
        
        // Add slight Z-offset for depth
        const zOffset = Math.sin(rotationRef.current + ringIndex) * 3;
        const ringY = centerY + zOffset;

        // Draw 3D ring with lighting
        draw3DRing(
          centerX,
          ringY,
          currentRadius,
          ringThickness,
          ringColor,
          opacity,
          adjustedAmplitude,
          rotationRef.current + ringIndex
        );
      }

      // Draw 3D center core with pulsing effect
      const centerSize = Math.max(3, 10 + (amplitude * 20));
      const centerHue = 200 + (amplitude * 40);
      
      // Core glow layers for 3D effect
      for (let i = 3; i >= 0; i--) {
        const coreSize = centerSize * (0.3 + i * 0.25);
        const coreOpacity = (amplitude * (1 - i * 0.2)) * 0.8;
        
        if (coreSize > 0.1) {
          const coreGradient = ctx.createRadialGradient(
            centerX, centerY, 0,
            centerX, centerY, coreSize
          );
          
          const brightColor = `hsla(${centerHue}, 90%, ${65 + amplitude * 20}%, ${coreOpacity})`;
          const dimColor = `hsla(${centerHue}, 70%, 50%, ${coreOpacity * 0.3})`;
          
          coreGradient.addColorStop(0, brightColor);
          coreGradient.addColorStop(0.7, dimColor);
          coreGradient.addColorStop(1, `hsla(${centerHue}, 50%, 40%, 0)`);
          
          ctx.fillStyle = coreGradient;
          ctx.beginPath();
          ctx.arc(centerX, centerY, coreSize, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Add sparkle particles for extra cool factor
      if (amplitude > 0.3) {
        const numSparkles = Math.floor(amplitude * 8);
        ctx.save();
        for (let i = 0; i < numSparkles; i++) {
          const sparkleAngle = (rotationRef.current * 2 + i * (Math.PI * 2 / numSparkles)) % (Math.PI * 2);
          const sparkleDistance = (baseRadius + (maxExpansion - baseRadius) * amplitude) * (0.7 + Math.random() * 0.3);
          const sparkleX = centerX + Math.cos(sparkleAngle) * sparkleDistance;
          const sparkleY = centerY + Math.sin(sparkleAngle) * sparkleDistance;
          
          // Draw sparkle
          ctx.fillStyle = `hsla(${200 + amplitude * 30}, 100%, 90%, ${amplitude * 0.8})`;
          ctx.beginPath();
          ctx.arc(sparkleX, sparkleY, 2, 0, Math.PI * 2);
          ctx.fill();
          
          // Add cross lines for star effect
          ctx.strokeStyle = `hsla(${200 + amplitude * 30}, 100%, 95%, ${amplitude * 0.6})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(sparkleX - 4, sparkleY);
          ctx.lineTo(sparkleX + 4, sparkleY);
          ctx.moveTo(sparkleX, sparkleY - 4);
          ctx.lineTo(sparkleX, sparkleY + 4);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Continue animation
      animationFrameId = requestAnimationFrame(draw);
    };

    // Start animation
    draw();

    // Handle window resize
    window.addEventListener("resize", resizeCanvas);

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
      }
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [analyser]);

  return (
    <div 
      className="w-full h-full relative flex items-center justify-center overflow-hidden"
      style={{ 
        background: 'radial-gradient(ellipse at center, rgba(8, 20, 40, 0.95) 0%, rgba(15, 35, 65, 0.98) 50%, rgba(8, 20, 40, 1) 100%)'
      }}
    >
      <canvas 
        ref={canvasRef} 
        className="w-full h-full"
        style={{ display: isReady ? 'block' : 'none' }}
      />
      {!isReady && (
        <div className="absolute inset-0 flex items-center justify-center text-gray-300">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            <p className="text-sm">Loading 3D visualizer...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ThreeAudioVisualizer;