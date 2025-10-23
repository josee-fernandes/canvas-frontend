import { useState } from 'react'
import { ZoomIn, ZoomOut, RotateCcw, Save, Download, Upload, Trash2 } from 'lucide-react'
import type { CanvasData } from '@/types/canvas'
import { CanvasStorage } from '@/lib/storage'

interface ControlPanelProps {
  onZoomIn: () => void
  onZoomOut: () => void
  onResetView: () => void
  onSave: () => void
  canvasName: string
  onCanvasNameChange: (name: string) => void
  currentCanvasData: CanvasData
  onLoadCanvas: (data: CanvasData) => void
}

export default function ControlPanel({
  onZoomIn,
  onZoomOut,
  onResetView,
  onSave,
  canvasName,
  onCanvasNameChange,
  currentCanvasData,
  onLoadCanvas
}: ControlPanelProps) {
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [showLoadDialog, setShowLoadDialog] = useState(false)
  const [saveName, setSaveName] = useState(canvasName)
  const [savedCanvases, setSavedCanvases] = useState<string[]>([])

  const handleSave = () => {
    if (saveName.trim()) {
      const canvasData: CanvasData = {
        ...currentCanvasData,
        name: saveName.trim()
      }
      CanvasStorage.saveCanvas(canvasData)
      onCanvasNameChange(saveName.trim())
      setShowSaveDialog(false)
      setSaveName(saveName.trim())
    }
  }

  const handleLoad = (name: string) => {
    const loaded = CanvasStorage.loadCanvas(name)

    if (loaded) {
      setShowLoadDialog(false)
      onLoadCanvas(loaded)
    }
  }

  const handleDelete = (name: string) => {
    if (confirm(`Tem certeza que deseja deletar o canvas "${name}"?`)) {
      CanvasStorage.deleteCanvas(name)
      setSavedCanvases(prev => prev.filter(n => n !== name))
    }
  }

  const openSaveDialog = () => {
    setSaveName(canvasName)
    setShowSaveDialog(true)
  }

  const openLoadDialog = () => {
    setSavedCanvases(CanvasStorage.listSavedCanvases())
    setShowLoadDialog(true)
  }

  return (
    <div className="absolute top-3 right-3 z-50 flex flex-col gap-2">
      {/* Controles de zoom e view */}
      <div className="flex gap-1 bg-white rounded-lg shadow-lg p-1">
        <button
          onClick={onZoomIn}
          className="p-2 hover:bg-gray-100 rounded"
          title="Zoom In"
        >
          <ZoomIn size={20} />
        </button>
        <button
          onClick={onZoomOut}
          className="p-2 hover:bg-gray-100 rounded"
          title="Zoom Out"
        >
          <ZoomOut size={20} />
        </button>
        <button
          onClick={onResetView}
          className="p-2 hover:bg-gray-100 rounded"
          title="Resetar View"
        >
          <RotateCcw size={20} />
        </button>
      </div>

      {/* Controles de arquivo */}
      <div className="flex gap-1 bg-white rounded-lg shadow-lg p-1">
        <button
          onClick={openSaveDialog}
          className="p-2 hover:bg-gray-100 rounded"
          title="Salvar Canvas"
        >
          <Save size={20} />
        </button>
        <button
          onClick={openLoadDialog}
          className="p-2 hover:bg-gray-100 rounded"
          title="Carregar Canvas"
        >
          <Upload size={20} />
        </button>
      </div>

      {/* Nome do canvas atual */}
      <div className="bg-white rounded-lg shadow-lg p-2">
        <input
          type="text"
          value={canvasName}
          onChange={(e) => onCanvasNameChange(e.target.value)}
          className="text-sm font-medium text-center w-full border-none outline-none"
          placeholder="Nome do Canvas"
        />
      </div>

      {/* Diálogo de Salvar */}
      {showSaveDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-medium mb-4">Salvar Canvas</h3>
            <input
              type="text"
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded mb-4"
              placeholder="Nome do canvas"
              autoFocus
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setShowSaveDialog(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancelar
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                disabled={!saveName.trim()}
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Diálogo de Carregar */}
      {showLoadDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-medium mb-4">Carregar Canvas</h3>
            {savedCanvases.length === 0 ? (
              <p className="text-gray-500 text-center py-4">Nenhum canvas salvo encontrado</p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {savedCanvases.map((name) => (
                  <div key={name} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                    <span className="text-sm">{name}</span>
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleLoad(name)}
                        className="p-1 text-blue-600 hover:text-blue-800"
                        title="Carregar"
                      >
                        <Download size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(name)}
                        className="p-1 text-red-600 hover:text-red-800"
                        title="Deletar"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="flex justify-end mt-4">
              <button
                onClick={() => setShowLoadDialog(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
} 