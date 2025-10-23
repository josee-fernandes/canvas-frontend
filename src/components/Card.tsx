import { useRef, useState } from 'react'
import type { Card as CardType } from '@/types/canvas'
import { Settings, X } from 'lucide-react'

interface CardProps {
  card: CardType
  onUpdate: (updatedCard: CardType) => void
  onUpdateWithSnap: (updatedCard: CardType) => void
  onDelete: (id: string) => void
  onConnect: (cardId: string, isStart: boolean) => void
  isConnecting: boolean
  connectionStartId?: string
  onSelect: (cardId: string, addToSelection: boolean) => void
  isSelected: boolean
  selectedCardIds: string[]
}

const defaultColors = [
  '#ef4444', '#f59e0b', '#10b981', '#3b82f6',
  '#a855f7', '#14b8a6', '#f97316', '#06b6d4',
  '#8b5cf6', '#ec4899', '#84cc16', '#22c55e'
]

export default function Card({
  card,
  onUpdate,
  onUpdateWithSnap,
  onDelete,
  onConnect,
  isConnecting,
  connectionStartId,
  onSelect,
  isSelected,
  selectedCardIds
}: CardProps) {
  // const [isEditing, setIsEditing] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })

  const cardRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLDivElement>(null)

  // Debug: verificar se isSelected está chegando
  console.log(`Card ${card.id} isSelected:`, isSelected, 'selectedCardIds:', selectedCardIds)

  const handlePointerDown = (e: React.PointerEvent) => {
    // Não iniciar drag durante fluxo de conexão
    if (isConnecting) return

    // Se há múltiplos cards selecionados, não permitir drag individual
    if (selectedCardIds.length > 1 && selectedCardIds.includes(card.id)) {
      return
    }

    if (e.target === cardRef.current) {
      setIsDragging(true)
      setDragOffset({
        x: e.clientX - card.x,
        y: e.clientY - card.y
      })
      e.currentTarget.setPointerCapture(e.pointerId)
    }
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    if (isDragging) {
      const newX = e.clientX - dragOffset.x
      const newY = e.clientY - dragOffset.y
      onUpdateWithSnap({ ...card, x: newX, y: newY })
    }
  }

  const handlePointerUp = () => {
    setIsDragging(false)
  }

  const handleTextChange = () => {
    if (textRef.current) {
      onUpdate({ ...card, text: textRef.current.innerText })
    }
  }

  const handleColorChange = (property: keyof CardType, value: string | number) => {
    onUpdate({ ...card, [property]: value })
  }

  const handleSizeChange = (property: 'width' | 'height', value: number) => {
    onUpdate({ ...card, [property]: Math.max(100, value) })
  }

  const handleConnect = () => {
    if (isConnecting && connectionStartId !== card.id) {
      onConnect(card.id, false)
    } else if (!isConnecting) {
      onConnect(card.id, true)
    }

  }

  const isConnectionTarget = isConnecting && connectionStartId !== card.id

  return (
    <div
      ref={cardRef}
      className={`absolute select-none shadow-lg ${isConnectionTarget ? 'ring-2 ring-blue-500 ring-opacity-50' : ''} ${isSelected ? 'ring-2 ring-blue-500 ring-opacity-75' : ''
        }`}
      style={{
        left: card.x,
        top: card.y,
        width: card.width,
        height: card.height,
        backgroundColor: card.backgroundColor,
        border: `2px solid ${isSelected ? '#3B82F6' : card.borderColor}`,
        borderRadius: card.borderRadius,
        transform: `scale(${isDragging ? 1.05 : 1})`,
        zIndex: isDragging ? 1000 : 1
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(card.id, e.shiftKey || e.ctrlKey || e.metaKey)
        // Se estamos em fluxo de conexão e este card é diferente do inicial, finaliza conexão
        if (isConnecting && connectionStartId !== card.id) {
          onConnect(card.id, false)
        }
      }}
    >
      {/* Header com controles */}
      <div className="flex items-center justify-between p-2 border-b border-gray-300 bg-white bg-opacity-20">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-1 hover:bg-white hover:bg-opacity-30 rounded"
          >
            <Settings size={16} />
          </button>
          <button
            onClick={handleConnect}
            className={`px-2 py-1 text-xs rounded ${isConnecting && connectionStartId === card.id
              ? 'bg-blue-500 text-white'
              : 'bg-gray-200 hover:bg-gray-300'
              }`}
          >
            {isConnecting && connectionStartId === card.id ? 'Cancelar' : 'Conectar'}
          </button>
        </div>
        <button
          onClick={() => onDelete(card.id)}
          className="p-1 hover:bg-red-500 hover:text-white rounded"
        >
          <X size={16} />
        </button>
      </div>

      {/* Conteúdo do card */}
      <div className="p-3 flex-1">
        <div
          ref={textRef}
          contentEditable
          suppressContentEditableWarning
          className="outline-none min-h-[60px]"
          style={{
            color: '#000000',
            fontSize: card.fontSize,
            lineHeight: 1.4
          }}
          onBlur={handleTextChange}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              textRef.current?.blur()
            }
          }}
        >
          {card.text}
        </div>
      </div>

      {/* Painel de configurações */}
      {showSettings && (
        <div className="absolute top-full left-0 mt-2 p-4 bg-white border border-gray-300 rounded-lg shadow-lg z-50 min-w-[300px]">
          <h3 className="font-medium mb-3">Configurações do Card</h3>

          {/* Cores */}
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1">Cor do Texto</label>
              <div className="flex flex-wrap gap-2">
                {defaultColors.map(color => (
                  <button
                    key={color}
                    onClick={() => handleColorChange('borderColor', color)}
                    className={`w-6 h-6 rounded border-2 ${card.borderColor === color ? 'border-gray-800' : 'border-gray-300'
                      }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Cor de Fundo</label>
              <div className="flex flex-wrap gap-2">
                {defaultColors.map(color => (
                  <button
                    key={color}
                    onClick={() => handleColorChange('backgroundColor', color)}
                    className={`w-6 h-6 rounded border-2 ${card.backgroundColor === color ? 'border-gray-800' : 'border-gray-300'
                      }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Cor da Borda</label>
              <div className="flex flex-wrap gap-2">
                {defaultColors.map(color => (
                  <button
                    key={color}
                    onClick={() => handleColorChange('borderColor', color)}
                    className={`w-6 h-6 rounded border-2 ${card.borderColor === color ? 'border-gray-800' : 'border-gray-300'
                      }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Tamanhos */}
          <div className="grid grid-cols-2 gap-3 mt-3">
            <div>
              <label className="block text-sm font-medium mb-1">Largura</label>
              <input
                type="number"
                value={card.width}
                onChange={(e) => handleSizeChange('width', parseInt(e.target.value) || 100)}
                className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                min="100"
                max="800"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Altura</label>
              <input
                type="number"
                value={card.height}
                onChange={(e) => handleSizeChange('height', parseInt(e.target.value) || 100)}
                className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                min="100"
                max="600"
              />
            </div>
          </div>

          {/* Outras propriedades */}
          <div className="grid grid-cols-2 gap-3 mt-3">
            <div>
              <label className="block text-sm font-medium mb-1">Tamanho da Fonte</label>
              <input
                type="number"
                value={card.fontSize}
                onChange={(e) => handleColorChange('fontSize', parseInt(e.target.value) || 14)}
                className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                min="10"
                max="32"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Borda Arredondada</label>
              <input
                type="number"
                value={card.borderRadius}
                onChange={(e) => handleColorChange('borderRadius', parseInt(e.target.value) || 8)}
                className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                min="0"
                max="50"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
} 