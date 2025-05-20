
'use client';

import { cn } from '@/lib/utils';
import { useSidebar } from '@/components/ui/sidebar';
import React, { useCallback, useEffect, useState, useRef } from 'react';

interface DraggableVerticalHandleProps {
  onResize: (newWidth: number) => void;
  currentSidebarWidth: number; // Used to position the handle
}

const HANDLE_WIDTH = 8; // Width of the draggable area in pixels

export function DraggableVerticalHandle({ onResize, currentSidebarWidth }: DraggableVerticalHandleProps) {
  const { state: sidebarVisualState, isMobile } = useSidebar();
  const [isDragging, setIsDragging] = useState(false);
  const initialMouseX = useRef(0);
  const initialSidebarWidthOnDragStart = useRef(0);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return; // Only left clicks
    e.preventDefault();
    setIsDragging(true);
    initialMouseX.current = e.clientX;
    initialSidebarWidthOnDragStart.current = currentSidebarWidth;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, [currentSidebarWidth]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    const deltaX = e.clientX - initialMouseX.current;
    const newWidth = initialSidebarWidthOnDragStart.current + deltaX;
    onResize(newWidth);
  }, [isDragging, onResize]);

  const handleMouseUp = useCallback(() => {
    if (!isDragging) return;
    setIsDragging(false);
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  }, [isDragging]);

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      // Ensure cursor and userSelect are reset if component unmounts while dragging
      if (document.body.style.cursor === 'col-resize') {
        document.body.style.cursor = '';
      }
      if (document.body.style.userSelect === 'none') {
        document.body.style.userSelect = '';
      }
    };
  }, [isDragging, handleMouseMove, handleMouseUp]);

  if (sidebarVisualState === 'collapsed' || isMobile) {
    return null;
  }

  return (
    <div
      onMouseDown={handleMouseDown}
      className={cn(
        'fixed top-0 h-full z-20 flex items-center justify-center group',
        'hover:bg-border/80 transition-colors duration-150' // Show hover effect on the wider handle area
      )}
      style={{
        left: `${currentSidebarWidth - (HANDLE_WIDTH / 2)}px`, // Center the handle area on the sidebar edge
        width: `${HANDLE_WIDTH}px`,
        cursor: 'col-resize',
      }}
      title="Resize sidebar"
    >
      {/* Optional: Visual indicator for the handle line itself */}
      <div className="w-px h-full bg-border group-hover:bg-ring" />
    </div>
  );
}
