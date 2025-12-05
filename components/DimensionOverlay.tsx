import React from 'react';
import { Dimension } from '../types';

interface DimensionOverlayProps {
  dimensions: Dimension[];
}

export const DimensionOverlay: React.FC<DimensionOverlayProps> = ({ dimensions }) => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {dimensions.map((dim) => {
        const isVert = dim.type === 'vertical';
        const isDiag = dim.type === 'diagonal';

        // Diagonal Logic
        if (isDiag) {
          const rot = dim.rotation || 0;
          // Container rotates from origin
          const containerStyle: React.CSSProperties = {
            position: 'absolute',
            left: `${dim.x}%`,
            top: `${dim.y}%`,
            width: `${dim.length}%`,
            height: '0px',
            transformOrigin: '0 0',
            transform: `rotate(${rot}deg)`,
          };

          const lineStyle: React.CSSProperties = {
            position: 'absolute',
            top: '-1px', // Center on axis
            left: '0',
            width: '100%',
            height: '2px',
            backgroundColor: '#4A3B32',
          };

          const capStyle: React.CSSProperties = {
            position: 'absolute',
            top: '0',
            width: '2px',
            height: '10px',
            backgroundColor: '#4A3B32',
            transform: 'translate(-50%, -50%)',
          };

          // Label positioned at center, offset upwards
          const labelStyle: React.CSSProperties = {
            position: 'absolute',
            left: '50%',
            top: '0',
            transform: 'translate(-50%, -100%) translateY(-6px)', // Above the line
            color: '#4A3B32',
            fontWeight: 600,
            fontSize: '14px',
            backgroundColor: 'rgba(253, 251, 247, 0.9)',
            padding: '2px 6px',
            borderRadius: '4px',
            whiteSpace: 'nowrap',
            zIndex: 10,
          };

          return (
            <div key={dim.id} style={containerStyle}>
              <div style={lineStyle} />
              <div style={{ ...capStyle, left: '0' }} />
              <div style={{ ...capStyle, left: '100%' }} />
              <div style={labelStyle}>{dim.label}</div>
            </div>
          );
        }
        
        // Existing Logic for Vertical/Horizontal
        
        // Calculate styles for positioning
        const lineStyle: React.CSSProperties = {
          position: 'absolute',
          backgroundColor: '#4A3B32', // Dark wood color
          left: `${dim.x}%`,
          top: `${dim.y}%`,
          width: isVert ? '2px' : `${dim.length}%`,
          height: isVert ? `${dim.length}%` : '2px',
          transform: isVert ? 'translate(-50%, 0)' : 'translate(0, -50%)',
        };

        // Arrow caps
        const startCapStyle: React.CSSProperties = {
          position: 'absolute',
          width: isVert ? '10px' : '2px',
          height: isVert ? '2px' : '10px',
          backgroundColor: '#4A3B32',
          left: isVert ? '50%' : '0',
          top: isVert ? '0' : '50%',
          transform: 'translate(-50%, -50%)',
        };

        const endCapStyle: React.CSSProperties = {
            position: 'absolute',
            width: isVert ? '10px' : '2px',
            height: isVert ? '2px' : '10px',
            backgroundColor: '#4A3B32',
            left: isVert ? '50%' : '100%',
            top: isVert ? '100%' : '50%',
            transform: 'translate(-50%, -50%)',
          };

        // Text label positioning
        const labelStyle: React.CSSProperties = {
          position: 'absolute',
          left: isVert ? `calc(${dim.x}% - 12px)` : `${dim.x + (dim.length / 2)}%`,
          top: isVert ? `${dim.y + (dim.length / 2)}%` : `calc(${dim.y}% + 12px)`,
          transform: isVert ? 'translate(-100%, -50%)' : 'translate(-50%, 0)',
          color: '#4A3B32',
          fontWeight: 600,
          fontSize: '14px',
          backgroundColor: 'rgba(253, 251, 247, 0.8)', // Semi-transparent cream
          padding: '2px 6px',
          borderRadius: '4px',
          whiteSpace: 'nowrap',
          zIndex: 10,
        };

        return (
          <div key={dim.id}>
            <div style={lineStyle}>
                <div style={startCapStyle} />
                <div style={endCapStyle} />
            </div>
            <div style={labelStyle}>{dim.label}</div>
          </div>
        );
      })}
    </div>
  );
};