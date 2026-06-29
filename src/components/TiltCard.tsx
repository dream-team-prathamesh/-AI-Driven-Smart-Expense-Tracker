import React, { useState, useRef, MouseEvent } from 'react';

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glareOpacity?: number;
  onClick?: () => void;
  id?: string;
}

export const TiltCard: React.FC<TiltCardProps> = ({
  children,
  className = '',
  maxTilt = 12,
  glareOpacity = 0.12,
  onClick,
  id
}) => {
  const [coords, setCoords] = useState({ rotateX: 0, rotateY: 0, px: 0.5, py: 0.5 });
  const [isHovered, setIsHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Normalised position: 0 to 1
    const px = Math.max(0, Math.min(1, x / rect.width));
    const py = Math.max(0, Math.min(1, y / rect.height));

    // Calculate rotation angles
    const rotateX = (0.5 - py) * maxTilt * 2; // -maxTilt to +maxTilt
    const rotateY = (px - 0.5) * maxTilt * 2; // -maxTilt to +maxTilt

    setCoords({ rotateX, rotateY, px, py });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setCoords({ rotateX: 0, rotateY: 0, px: 0.5, py: 0.5 });
  };

  // Custom inline styles for 3D rotation
  const cardStyle: React.CSSProperties = {
    transform: isHovered
      ? `perspective(1000px) rotateX(${coords.rotateX}deg) rotateY(${coords.rotateY}deg) scale3d(1.03, 1.03, 1.03)`
      : 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
    transition: isHovered ? 'transform 0.05s ease-out' : 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
    transformStyle: 'preserve-3d',
    cursor: onClick ? 'pointer' : 'default',
  };

  // Glare overlay style
  const glareStyle: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
    opacity: isHovered ? glareOpacity : 0,
    background: `radial-gradient(circle at ${coords.px * 100}% ${coords.py * 100}%, rgba(255, 255, 255, 0.6) 0%, rgba(255, 255, 255, 0) 70%)`,
    mixBlendMode: 'overlay',
    transition: isHovered ? 'opacity 0.15s ease-out' : 'opacity 0.4s ease-in-out',
    borderRadius: 'inherit',
    zIndex: 10,
  };

  return (
    <div
      id={id}
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={cardStyle}
      className={`relative will-change-transform ${className}`}
    >
      {/* Dynamic glossy glare layer */}
      <div style={glareStyle} />
      
      {/* Content wrapper with perspective children depth if desired */}
      <div className="relative h-full w-full" style={{ transformStyle: 'preserve-3d' }}>
        {children}
      </div>
    </div>
  );
};
