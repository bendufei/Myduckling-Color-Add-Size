import React, { useState } from 'react';
import { Dimension, EditorTab } from '../types';
import { Button } from './Button';

interface ToolsPanelProps {
  activeTab: EditorTab;
  setActiveTab: (tab: EditorTab) => void;
  dimensions: Dimension[];
  setDimensions: React.Dispatch<React.SetStateAction<Dimension[]>>;
  onAiEdit: (prompt: string) => Promise<void>;
  isProcessing: boolean;
  onResetImage: () => void;
}

export const ToolsPanel: React.FC<ToolsPanelProps> = ({
  activeTab,
  setActiveTab,
  dimensions,
  setDimensions,
  onAiEdit,
  isProcessing,
  onResetImage
}) => {
  const [prompt, setPrompt] = useState('');
  
  // Shadow controls
  const [shadowDirection, setShadowDirection] = useState('bottom-right');
  const [shadowLength, setShadowLength] = useState(50);
  const [shadowIntensity, setShadowIntensity] = useState(50);

  const handleAddDimension = (type: 'vertical' | 'horizontal' | 'diagonal') => {
    const newDim: Dimension = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      label: '0cm',
      x: 50,
      y: 50,
      length: 20,
      rotation: type === 'diagonal' ? -45 : 0
    };
    setDimensions([...dimensions, newDim]);
  };

  const updateDimension = (id: string, updates: Partial<Dimension>) => {
    setDimensions(dimensions.map(d => d.id === id ? { ...d, ...updates } : d));
  };

  const removeDimension = (id: string) => {
    setDimensions(dimensions.filter(d => d.id !== id));
  };

  const handleGenerate = async () => {
    // Construct the prompt with shadow details if user didn't explicitly forbid it
    // We append the shadow instructions to the user's prompt or the default context
    
    let lengthDesc = 'medium length';
    if (shadowLength < 30) lengthDesc = 'short and subtle';
    else if (shadowLength > 70) lengthDesc = 'long and dramatic';

    let intensityDesc = 'natural';
    if (shadowIntensity < 30) intensityDesc = 'soft and faint';
    else if (shadowIntensity > 70) intensityDesc = 'dark and high-contrast';

    const shadowInstruction = ` Ensure the product casts a ${lengthDesc}, ${intensityDesc} shadow towards the ${shadowDirection.replace('-', ' ')}.`;
    
    const finalPrompt = (prompt.trim() || "Improve the product image.") + shadowInstruction;
    
    await onAiEdit(finalPrompt);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-wood/20 h-full flex flex-col overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-wood/10">
        <button
          onClick={() => setActiveTab(EditorTab.AI_EDIT)}
          className={`flex-1 py-4 text-sm font-medium transition-colors ${
            activeTab === EditorTab.AI_EDIT
              ? 'bg-wood/5 text-wood border-b-2 border-wood'
              : 'text-gray-500 hover:text-wood hover:bg-wood/5'
          }`}
        >
          ✨ AI Studio
        </button>
        <button
          onClick={() => setActiveTab(EditorTab.DIMENSIONS)}
          className={`flex-1 py-4 text-sm font-medium transition-colors ${
            activeTab === EditorTab.DIMENSIONS
              ? 'bg-wood/5 text-wood border-b-2 border-wood'
              : 'text-gray-500 hover:text-wood hover:bg-wood/5'
          }`}
        >
          📏 Dimensions
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === EditorTab.AI_EDIT && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Prompt
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe changes (e.g. 'Add a plant next to it', 'Make the lighting warmer')..."
                className="w-full h-24 p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-wood/20 focus:border-wood outline-none resize-none text-sm"
              />
            </div>

            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 space-y-4">
              <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Shadow Settings</h3>
              
              {/* Direction */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Direction</label>
                <select 
                  value={shadowDirection}
                  onChange={(e) => setShadowDirection(e.target.value)}
                  className="w-full text-sm p-2 border border-gray-200 rounded-md focus:border-wood outline-none bg-white"
                >
                  <option value="bottom-right">Bottom Right (↘)</option>
                  <option value="bottom-left">Bottom Left (↙)</option>
                  <option value="directly-below">Directly Below (↓)</option>
                  <option value="left">Left (←)</option>
                  <option value="right">Right (→)</option>
                </select>
              </div>

              {/* Length */}
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-xs font-medium text-gray-600">Length</label>
                  <span className="text-xs text-gray-400">{shadowLength}%</span>
                </div>
                <input 
                  type="range" min="0" max="100" 
                  value={shadowLength}
                  onChange={(e) => setShadowLength(Number(e.target.value))}
                  className="w-full accent-wood h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                  <span>Short</span>
                  <span>Long</span>
                </div>
              </div>

              {/* Intensity */}
              <div>
                <div className="flex justify-between mb-1">
                  <label className="text-xs font-medium text-gray-600">Depth (Darkness)</label>
                  <span className="text-xs text-gray-400">{shadowIntensity}%</span>
                </div>
                <input 
                  type="range" min="0" max="100" 
                  value={shadowIntensity}
                  onChange={(e) => setShadowIntensity(Number(e.target.value))}
                  className="w-full accent-wood h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                  <span>Soft</span>
                  <span>Dark</span>
                </div>
              </div>
            </div>
            
            <Button 
              onClick={handleGenerate} 
              isLoading={isProcessing}
              className="w-full"
            >
              Generate
            </Button>

            <div className="pt-6 border-t border-gray-100">
               <button onClick={onResetImage} className="text-xs text-gray-400 hover:text-red-500 underline">
                 Reset to original image
               </button>
            </div>
          </div>
        )}

        {activeTab === EditorTab.DIMENSIONS && (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-2">
              <Button 
                variant="secondary" 
                onClick={() => handleAddDimension('vertical')}
                className="text-xs px-2"
              >
                + Vertical
              </Button>
              <Button 
                variant="secondary" 
                onClick={() => handleAddDimension('horizontal')}
                className="text-xs px-2"
              >
                + Horiz
              </Button>
              <Button 
                variant="secondary" 
                onClick={() => handleAddDimension('diagonal')}
                className="text-xs px-2"
              >
                + Diag
              </Button>
            </div>

            <div className="space-y-4">
              {dimensions.length === 0 && (
                <div className="text-center py-8 text-gray-400 text-sm italic">
                  No dimensions added yet.
                </div>
              )}
              
              {dimensions.map((dim, idx) => (
                <div key={dim.id} className="bg-gray-50 p-3 rounded-lg border border-gray-100 relative group">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-semibold text-gray-500 uppercase">
                      {dim.type} #{idx + 1}
                    </span>
                    <button 
                      onClick={() => removeDimension(dim.id)}
                      className="text-gray-400 hover:text-red-500"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] text-gray-400 uppercase font-bold mb-1">Label</label>
                      <input 
                        type="text" 
                        value={dim.label}
                        onChange={(e) => updateDimension(dim.id, { label: e.target.value })}
                        className="w-full text-sm px-2 py-1 border border-gray-200 rounded focus:border-wood outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] text-gray-400 uppercase font-bold mb-1">Pos X ({dim.x}%)</label>
                        <input 
                          type="range" min="0" max="100" 
                          value={dim.x}
                          onChange={(e) => updateDimension(dim.id, { x: Number(e.target.value) })}
                          className="w-full accent-wood h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-gray-400 uppercase font-bold mb-1">Pos Y ({dim.y}%)</label>
                        <input 
                          type="range" min="0" max="100" 
                          value={dim.y}
                          onChange={(e) => updateDimension(dim.id, { y: Number(e.target.value) })}
                          className="w-full accent-wood h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] text-gray-400 uppercase font-bold mb-1">Length ({dim.length}%)</label>
                      <input 
                        type="range" min="5" max="100" 
                        value={dim.length}
                        onChange={(e) => updateDimension(dim.id, { length: Number(e.target.value) })}
                        className="w-full accent-wood h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>

                    {dim.type === 'diagonal' && (
                      <div>
                        <label className="block text-[10px] text-gray-400 uppercase font-bold mb-1">Rotation ({dim.rotation || 0}°)</label>
                        <input 
                          type="range" min="0" max="360" 
                          value={dim.rotation || 0}
                          onChange={(e) => updateDimension(dim.id, { rotation: Number(e.target.value) })}
                          className="w-full accent-wood h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};