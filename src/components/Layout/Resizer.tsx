import { useRef, useState, useEffect } from 'react';

interface ResizerProps {
  onDrag: (deltaX: number) => void;
  onDragStart?: () => void;
  onDragEnd?: () => void;
}

const Resizer = ({ onDrag, onDragStart, onDragEnd }: ResizerProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const resizerRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      onDrag(e.movementX);
    };
    
    const handleMouseUp = () => {
      if (isDragging) {
        setIsDragging(false);
        onDragEnd?.();
      }
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, onDrag, onDragEnd]);
  
  const handleMouseDown = () => {
    setIsDragging(true);
    onDragStart?.();
    // Prevent text selection during dragging
    document.body.style.userSelect = 'none';
  };
  
  const handleMouseUp = () => {
    document.body.style.userSelect = '';
  };
  
  return (
    <div
      ref={resizerRef}
      className={`w-1 bg-transparent hover:bg-gray-300 transition-colors cursor-col-resize flex items-center justify-center relative z-10 ${
        isDragging ? 'bg-[#10B981]' : ''
      }`}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
    >
      <div className={`w-0.5 h-8 rounded-full ${isDragging ? 'bg-white' : 'bg-gray-400'}`}></div>
    </div>
  );
};

export default Resizer;