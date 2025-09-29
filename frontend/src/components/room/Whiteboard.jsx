import React, { useRef, useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import Button from '../ui/Button';

const Whiteboard = ({ isActive = false, className = '' }) => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#ffffff');
  const [brushSize, setBrushSize] = useState(2);
  const [tool, setTool] = useState('pen'); // pen, eraser, line, rectangle, circle
  const [startPos, setStartPos] = useState(null);

  const colors = [
    '#ffffff', '#ff0000', '#00ff00', '#0000ff', '#ffff00',
    '#ff00ff', '#00ffff', '#ffa500', '#800080', '#ffc0cb'
  ];

  const brushSizes = [1, 2, 4, 6, 8, 12];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

      // Set initial background
      ctx.fillStyle = '#1a1a2e';
      ctx.fillRect(0, 0, rect.width, rect.height);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    return () => window.removeEventListener('resize', resizeCanvas);
  }, []);

  const startDrawing = useCallback((e) => {
    if (!isActive) return;
    setIsDrawing(true);
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setStartPos({ x, y });

    const ctx = canvas.getContext('2d');
    if (tool === 'pen' || tool === 'eraser') {
      ctx.beginPath();
      ctx.moveTo(x, y);
    }
  }, [isActive, tool]);

  const draw = useCallback((e) => {
    if (!isDrawing || !isActive || !startPos) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (tool === 'pen' || tool === 'eraser') {
      ctx.lineTo(x, y);
      ctx.strokeStyle = tool === 'eraser' ? '#1a1a2e' : color;
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
  }, [isDrawing, color, brushSize, tool, isActive, startPos]);

  const stopDrawing = useCallback((e) => {
    if (!isDrawing || !isActive || !startPos) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const endX = e.clientX - rect.left;
    const endY = e.clientY - rect.top;

    if (tool === 'line') {
      ctx.beginPath();
      ctx.moveTo(startPos.x, startPos.y);
      ctx.lineTo(endX, endY);
      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize;
      ctx.stroke();
    } else if (tool === 'rectangle') {
      const width = endX - startPos.x;
      const height = endY - startPos.y;
      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize;
      ctx.strokeRect(startPos.x, startPos.y, width, height);
    } else if (tool === 'circle') {
      const radius = Math.sqrt(Math.pow(endX - startPos.x, 2) + Math.pow(endY - startPos.y, 2));
      ctx.beginPath();
      ctx.arc(startPos.x, startPos.y, radius, 0, 2 * Math.PI);
      ctx.strokeStyle = color;
      ctx.lineWidth = brushSize;
      ctx.stroke();
    }

    setIsDrawing(false);
    setStartPos(null);
  }, [isDrawing, isActive, startPos, tool, color, brushSize]);

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();

    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, rect.width, rect.height);
  }, []);

  if (!isActive) {
    return (
      <motion.div
        className={`flex items-center justify-center h-full bg-gradient-to-br from-cinema-slate/20 to-cinema-black/40 backdrop-blur-xl border border-cinema-silver/10 rounded-2xl ${className}`}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        <div className="text-center space-y-4">
          <motion.div
            className="w-16 h-16 bg-gradient-to-br from-cinema-purple to-cinema-blue rounded-2xl flex items-center justify-center mx-auto shadow-cinema-purple"
            whileHover={{ rotate: [0, -10, 10, 0] }}
            transition={{ duration: 0.5 }}
          >
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </motion.div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-cinema-silver">Whiteboard</h3>
            <p className="text-cinema-silver/70">Enable whiteboard in room settings to start drawing</p>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className={`flex flex-col h-full bg-gradient-to-br from-cinema-slate/20 to-cinema-black/40 backdrop-blur-xl border border-cinema-silver/10 rounded-2xl ${className}`}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Toolbar */}
      <motion.div
        className="flex items-center justify-between p-4 border-b border-cinema-silver/20"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="flex items-center space-x-4">
          {/* Tool Selection */}
          <div className="flex items-center space-x-2">
            <Button
              variant={tool === 'pen' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setTool('pen')}
              className="px-3 py-2"
            >
              ✏️ Pen
            </Button>
            <Button
              variant={tool === 'eraser' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setTool('eraser')}
              className="px-3 py-2"
            >
              🧽 Eraser
            </Button>
            <Button
              variant={tool === 'line' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setTool('line')}
              className="px-3 py-2"
            >
              📏 Line
            </Button>
            <Button
              variant={tool === 'rectangle' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setTool('rectangle')}
              className="px-3 py-2"
            >
              □ Rectangle
            </Button>
            <Button
              variant={tool === 'circle' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setTool('circle')}
              className="px-3 py-2"
            >
              ⭕ Circle
            </Button>
          </div>

          {/* Color Palette */}
          <div className="flex items-center space-x-2">
            <span className="text-sm text-cinema-silver/70">Color:</span>
            <div className="flex space-x-1">
              {colors.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-6 h-6 rounded-full border-2 transition-all ${
                    color === c
                      ? 'border-cinema-gold scale-110'
                      : 'border-cinema-silver/30 hover:border-cinema-silver/60'
                  }`}
                  style={{ backgroundColor: c }}
                  title={c}
                />
              ))}
            </div>
          </div>

          {/* Brush Size */}
          <div className="flex items-center space-x-2">
            <span className="text-sm text-cinema-silver/70">Size:</span>
            <div className="flex space-x-1">
              {brushSizes.map((size) => (
                <button
                  key={size}
                  onClick={() => setBrushSize(size)}
                  className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs transition-all ${
                    brushSize === size
                      ? 'border-cinema-gold bg-cinema-gold/20 scale-110'
                      : 'border-cinema-silver/30 hover:border-cinema-silver/60'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={clearCanvas}
          className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30"
        >
          🗑️ Clear
        </Button>
      </motion.div>

      {/* Canvas */}
      <motion.div
        className="flex-1 relative overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full cursor-crosshair"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={() => {
            if (isDrawing) {
              stopDrawing({ clientX: 0, clientY: 0 });
            }
          }}
          style={{ touchAction: 'none' }}
        />

        {/* Drawing Instructions */}
        <motion.div
          className="absolute bottom-4 left-4 text-sm text-cinema-silver/60 bg-cinema-black/60 px-3 py-2 rounded-lg backdrop-blur-sm max-w-xs"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <div className="font-semibold mb-1">Drawing Tools:</div>
          <div className="text-xs space-y-1">
            <div>• Pen & Eraser: Click and drag to draw</div>
            <div>• Line/Rectangle/Circle: Click start, drag to end</div>
            <div>• Use toolbar to change tools and colors</div>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default Whiteboard;