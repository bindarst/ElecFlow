import { useEffect, useRef } from 'react';
import { fabric } from 'fabric';
import { ElectricalElement, Tool } from '../types';
import { useEditorStore } from '../store/editor';
import { useProjectStore } from '../store/project';

export const useEditor = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvasRef = useRef<fabric.Canvas | null>(null);
  
  const { 
    selectedTool, 
    selectedLayer, 
    zoom, 
    pan, 
    gridSize, 
    showGrid, 
    snapToGrid,
    setZoom,
    setPan 
  } = useEditorStore();
  
  const { elements, addElement, updateElement, selectedElement, setSelectedElement } = useProjectStore();

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = new fabric.Canvas(canvasRef.current, {
      width: window.innerWidth - 300,
      height: window.innerHeight,
      backgroundColor: '#ffffff',
      selection: true,
    });

    fabricCanvasRef.current = canvas;

    canvas.on('mouse:wheel', (opt) => {
      const delta = opt.e.deltaY;
      const newZoom = zoom - delta * 0.001;
      setZoom(newZoom);
    });

    canvas.on('mouse:down', (opt) => {
      if (selectedTool !== 'select') {
        const pointer = canvas.getPointer(opt.e);
        const x = snapToGrid 
          ? Math.round(pointer.x / gridSize) * gridSize
          : pointer.x;
        const y = snapToGrid
          ? Math.round(pointer.y / gridSize) * gridSize
          : pointer.y;
        
        handleToolAction(x, y);
      }
    });

    drawGrid();

    const handleResize = () => {
      canvas.setDimensions({
        width: window.innerWidth - 300,
        height: window.innerHeight,
      });
      drawGrid();
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      canvas.dispose();
    };
  }, []);

  useEffect(() => {
    if (fabricCanvasRef.current) {
      fabricCanvasRef.current.setZoom(zoom);
      fabricCanvasRef.current.setViewportTransform([zoom, 0, pan.x, pan.y, 0, 0]);
    }
  }, [zoom, pan]);

  useEffect(() => {
    drawGrid();
  }, [gridSize, showGrid]);

  useEffect(() => {
    renderElements();
  }, [elements]);

  const drawGrid = () => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    const gridObjects = canvas.getObjects().filter(obj => obj.data?.type === 'grid');
    gridObjects.forEach(obj => canvas.remove(obj));

    if (!showGrid) return;

    const { width, height } = canvas;
    const gridLines: any[] = [];

    for (let x = 0; x <= width; x += gridSize) {
      gridLines.push(
        new fabric.Line([x, 0, x, height], {
          stroke: '#e0e0e0',
          strokeWidth: 1,
          selectable: false,
          data: { type: 'grid' },
        })
      );
    }

    for (let y = 0; y <= height; y += gridSize) {
      gridLines.push(
        new fabric.Line([0, y, width, y], {
          stroke: '#e0e0e0',
          strokeWidth: 1,
          selectable: false,
          data: { type: 'grid' },
        })
      );
    }

    canvas.add(...gridLines);
    canvas.sendToBack(gridLines);
  };

  const renderElements = () => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    canvas.getObjects().forEach((obj) => {
      if (obj.data?.type !== 'grid') {
        canvas.remove(obj);
      }
    });

    const visibleElements = elements.filter(el => el.is_visible);
    
    visibleElements.forEach((element) => {
      if (element.element_type === 'socket') {
        const socketObj = createSocketElement(element);
        canvas.add(socketObj);
      } else if (element.element_type === 'lighting') {
        const lightObj = createLightElement(element);
        canvas.add(lightObj);
      } else if (element.element_type === 'command') {
        const switchObj = createSwitchElement(element);
        canvas.add(switchObj);
      }
    });

    canvas.requestRenderAll();
  };

  const createSocketElement = (element: ElectricalElement) => {
    const group = new fabric.Group([
      new fabric.Circle({
        radius: 15,
        fill: '#ffffff',
        stroke: '#000000',
        strokeWidth: 2,
      }),
      new fabric.Rect({
        width: 6,
        height: 6,
        fill: '#000000',
        left: 12,
        top: 12,
      }),
    ], {
      left: element.position_x,
      top: element.position_y,
      angle: element.rotation,
      data: { elementId: element.id, type: 'electrical' },
      selectable: selectedTool === 'select',
    });

    return group;
  };

  const createLightElement = (element: ElectricalElement) => {
    const circle = new fabric.Circle({
      radius: 12,
      fill: '#ffffff',
      stroke: '#000000',
      strokeWidth: 2,
      left: element.position_x,
      top: element.position_y,
      data: { elementId: element.id, type: 'electrical' },
      selectable: selectedTool === 'select',
    });

    const line = new fabric.Line([0, 0, 0, -12], {
      stroke: '#000000',
      strokeWidth: 2,
      left: element.position_x,
      top: element.position_y - 12,
      selectable: false,
      data: { type: 'electrical' },
    });

    return new fabric.Group([circle, line], {
      left: element.position_x,
      top: element.position_y,
      angle: element.rotation,
      data: { elementId: element.id, type: 'electrical' },
      selectable: selectedTool === 'select',
    });
  };

  const createSwitchElement = (element: ElectricalElement) => {
    const rect = new fabric.Rect({
      width: 20,
      height: 12,
      fill: '#ffffff',
      stroke: '#000000',
      strokeWidth: 2,
      left: element.position_x,
      top: element.position_y,
      data: { elementId: element.id, type: 'electrical' },
      selectable: selectedTool === 'select',
    });

    const circle = new fabric.Circle({
      radius: 2,
      fill: '#000000',
      left: element.position_x + 18,
      top: element.position_y + 4,
      selectable: false,
      data: { type: 'electrical' },
    });

    return new fabric.Group([rect, circle], {
      left: element.position_x,
      top: element.position_y,
      angle: element.rotation,
      data: { elementId: element.id, type: 'electrical' },
      selectable: selectedTool === 'select',
    });
  };

  const handleToolAction = (x: number, y: number) => {
    if (selectedTool === 'socket') {
      const newElement: Partial<ElectricalElement> = {
        project_id: 0,
        element_type: 'socket',
        sub_type: '16A',
        name: 'Prise 16A',
        description: 'Nouvelle prise',
        position_x: x,
        position_y: y,
        height: 1.3,
        rotation: 0,
        specifications: { ip_rating: 'IP20', color: 'white' },
        electrical_properties: { current: 16, voltage: 230 },
        power_rating: 3680,
        current_rating: 16,
        voltage: 230,
        layer: selectedLayer,
        is_visible: true,
        is_locked: false,
        created_at: new Date().toISOString(),
      };
      addElement(newElement as ElectricalElement);
    } else if (selectedTool === 'lighting') {
      const newElement: Partial<ElectricalElement> = {
        project_id: 0,
        element_type: 'lighting',
        sub_type: 'LED',
        name: 'Spot LED',
        description: 'Nouvel éclairage',
        position_x: x,
        position_y: y,
        height: 2.5,
        rotation: 0,
        specifications: { color_temp: '3000K', beam_angle: 60 },
        electrical_properties: { power: 9, voltage: 230 },
        power_rating: 9,
        current_rating: 9 / 230,
        voltage: 230,
        layer: selectedLayer,
        is_visible: true,
        is_locked: false,
        created_at: new Date().toISOString(),
      };
      addElement(newElement as ElectricalElement);
    }
  };

  const handleElementSelection = (e: fabric.IEvent) => {
    const selected = e.selected?.[0];
    if (selected?.data?.elementId) {
      const element = elements.find(el => el.id === selected.data.elementId);
      setSelectedElement(element || null);
    }
  };

  return { canvasRef };
};
