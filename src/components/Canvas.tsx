import { useRef, useEffect, useMemo } from 'react'
import { Plus } from 'lucide-react'
import Card from './Card'
import Connection from './Connection'
import ControlPanel from './ControlPanel'
import { useCanvas } from '@/hooks/useCanvas'

export default function Canvas() {
  const canvasRef = useRef<HTMLDivElement>(null)
  const isSelecting = useRef(false)
  const selectionStart = useRef({ x: 0, y: 0 })
  const {
    state,
    setState,
    isConnecting,
    connectionStartId,
    createCard,
    updateCard,
    updateCardWithSnap,
    deleteCard,
    startConnection,
    finishConnection,
    cancelConnection,
    deleteConnection,
    zoomIn,
    zoomOut,
    resetView,
    // startPan,
    movePan,
    stopPan,
    handleWheel,
    updateCanvasName,
    getCanvasData,
    loadCanvasData,
    startSelection,
    updateSelection,
    finishSelection,
    clearSelection,
    selectCard,
    moveSelectedCards
  } = useCanvas()

  const isEmpty = useMemo(() => {
    return state.cards.length === 0 && state.connections.length === 0
  }, [state.cards, state.connections])

  // Criar card no clique duplo
  const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Só cria quando o duplo clique ocorre na área vazia do canvas
    if (e.target !== e.currentTarget) return
    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect()
    const x = (e.clientX - rect.left - state.panX) / state.zoom
    const y = (e.clientY - rect.top - state.panY) / state.zoom
    createCard(x, y)
  }

  // Handlers para seleção múltipla
  const handleCanvasPointerDown = (e: React.PointerEvent) => {
    // Só iniciar seleção se clicar na área vazia do canvas
    if (e.target !== e.currentTarget) return

    console.log('Canvas pointer down - target:', e.target, 'currentTarget:', e.currentTarget)

    // Se não estiver conectando, iniciar seleção
    if (!isConnecting) {
      const rect = canvasRef.current?.getBoundingClientRect()
      if (rect) {
        const x = (e.clientX - rect.left - state.panX) / state.zoom
        const y = (e.clientY - rect.top - state.panY) / state.zoom

        console.log('Starting selection at:', { x, y, clientX: e.clientX, clientY: e.clientY, rect })

        isSelecting.current = true
        selectionStart.current = { x, y }
        startSelection(x, y)
        e.currentTarget.setPointerCapture(e.pointerId)
      }
    } else {
      // Se estiver conectando, cancelar conexão
      cancelConnection()
    }
  }

  const handleCanvasPointerMove = (e: React.PointerEvent) => {
    if (isSelecting.current) {
      const rect = canvasRef.current?.getBoundingClientRect()
      if (rect) {
        const x = (e.clientX - rect.left - state.panX) / state.zoom
        const y = (e.clientY - rect.top - state.panY) / state.zoom
        updateSelection(x, y)
      }
    } else {
      // Pan normal
      movePan(e)
    }
  }

  // const handleCanvasPointerUp = (e: React.PointerEvent) => {
  const handleCanvasPointerUp = () => {
    if (isSelecting.current) {
      finishSelection()
      isSelecting.current = false
    } else {
      stopPan()
    }
  }

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Só limpar seleção ao clicar na área vazia do canvas
    if (e.target === e.currentTarget) {
      clearSelection()
    }
  }

  const createCanvas = () => {
    setState(prev => ({
      ...prev,
      cards: [],
      connections: [],
      zoom: 1,
      panX: 0,
      panY: 0,
      name: 'Novo Canvas',
      selectedCardIds: [],
      selectionBox: null,
      isSelecting: false
    }))
  }

  // Integração com YJS (opcional - para colaboração em tempo real)
  useEffect(() => {
    // Aqui você pode integrar com YJS se desejar manter a funcionalidade colaborativa
    // Por enquanto, vamos focar na funcionalidade local
  }, [])

  // Mover cards selecionados com teclado
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      console.log('Key pressed:', e.key, 'selectedCardIds length:', state.selectedCardIds.length)

      if (state.selectedCardIds.length === 0) {
        console.log('No cards selected, ignoring key press')
        return
      }

      const step = e.shiftKey ? 20 : 5 // Shift = movimento maior
      console.log('Moving with step:', step, 'key:', e.key)

      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault()
          console.log('Moving up')
          moveSelectedCards(0, -step)
          break
        case 'ArrowDown':
          e.preventDefault()
          console.log('Moving down')
          moveSelectedCards(0, step)
          break
        case 'ArrowLeft':
          e.preventDefault()
          console.log('Moving left')
          moveSelectedCards(-step, 0)
          break
        case 'ArrowRight':
          e.preventDefault()
          console.log('Moving right')
          moveSelectedCards(step, 0)
          break
        case 'Escape':
          console.log('Clearing selection')
          clearSelection()
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [state.selectedCardIds, moveSelectedCards, clearSelection])

  return (
    <div className="relative h-[calc(100dvh-48px)] w-full overflow-hidden border bg-black">
      {/* Background com grid */}
      <div
        className="absolute inset-0 z-0 bg-[radial-gradient(#d1d1d1_1px,transparent_1px)] [background-size:20px_20px] bg-white size-[1000vw] rounded-lg"
        style={{
          transform: `translate(${state.panX}px, ${state.panY}px) scale(${state.zoom})`,
          transformOrigin: '0 0'
        }}
      />

      {/* Canvas principal */}
      <div
        ref={canvasRef}
        className="absolute inset-0 cursor-default z-10 border size-[1000vw]"
        onDoubleClick={handleDoubleClick}
        onClick={handleCanvasClick}
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        onWheel={handleWheel}
        style={{
          transform: `translate(${state.panX}px, ${state.panY}px) scale(${state.zoom})`,
          transformOrigin: '0 0',
          cursor: state.isSelecting ? 'crosshair' : 'default'
        }}
      >
        {/* Cards */}
        {state.cards.map((card) => (
          <Card
            key={card.id}
            card={card}
            onUpdate={updateCard}
            onUpdateWithSnap={updateCardWithSnap}
            onDelete={deleteCard}
            onConnect={isConnecting ? finishConnection : startConnection}
            isConnecting={isConnecting}
            connectionStartId={connectionStartId || undefined}
            onSelect={selectCard}
            isSelected={card.isSelected || false}
            selectedCardIds={state.selectedCardIds}
          />
        ))}

        {/* Conexões */}
        {state.connections.map((connection) => {
          const fromCard = state.cards.find(c => c.id === connection.fromCardId)
          const toCard = state.cards.find(c => c.id === connection.toCardId)

          if (!fromCard || !toCard) return null

          return (
            <Connection
              key={connection.id}
              connection={connection}
              fromCard={fromCard}
              toCard={toCard}
              onDelete={deleteConnection}
            />
          )
        })}

        {/* Caixa de seleção */}
        {state.selectionBox && (
          <div
            className="absolute border border-blue-500 pointer-events-none"
            style={{
              left: Math.min(state.selectionBox.startX, state.selectionBox.endX),
              top: Math.min(state.selectionBox.startY, state.selectionBox.endY),
              width: Math.abs(state.selectionBox.endX - state.selectionBox.startX),
              height: Math.abs(state.selectionBox.endY - state.selectionBox.startY),
              backgroundColor: 'rgba(59, 130, 246, 0.1)',
              transform: `translate(${state.panX}px, ${state.panY}px) scale(${state.zoom})`,
              transformOrigin: '0 0',
              zIndex: 30
            }}
          />
        )}

        {/* Indicador de conexão ativa */}
        {isConnecting && connectionStartId && (
          <div className="fixed inset-0 pointer-events-none z-40">
            <div className="absolute text-sm bg-blue-600 text-white px-2 py-1 rounded">
              Clique em outro card para conectar
            </div>
          </div>
        )}
      </div>

      {/* Painel de controle */}
      <ControlPanel
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onResetView={resetView}
        onSave={() => { }} // Implementado no ControlPanel
        canvasName={state.name}
        onCanvasNameChange={updateCanvasName}
        currentCanvasData={getCanvasData()}
        onLoadCanvas={loadCanvasData}
      />

      {/* Botão de adicionar card */}
      <div className="absolute left-3 top-3 z-10 flex gap-2">
        <button
          onClick={() => {
            const rect = canvasRef.current?.getBoundingClientRect()
            if (rect) {
              const x = (rect.width / 2 - state.panX) / state.zoom
              const y = (rect.height / 2 - state.panY) / state.zoom
              createCard(x, y)
            }
          }}
          className="group flex items-center px-4 py-2 gap-1 rounded-lg font-bold border-2 border-indigo-600  text-indigo-600 shadow-lg hover:bg-indigo-700 hover:text-white transition-all cursor-pointer"
        >
          <Plus className="size-0 rotate-180 group-hover:size-4 group-hover:rotate-0 transition-all" />
          Adicionar Card
        </button>
        {!isEmpty && (
          <button
            onClick={createCanvas}
            className="group flex items-center px-4 py-2 gap-1 rounded-lg font-bold border-2 border-indigo-600  text-indigo-600 shadow-lg hover:bg-indigo-700 hover:text-white transition-all cursor-pointer"
          >
            <Plus className="size-0 rotate-180 group-hover:size-4 group-hover:rotate-0 transition-all" />
            Novo canvas
          </button>
        )}
      </div>

      {/* Informações de zoom e pan */}
      <div className="absolute bottom-3 left-3 z-10 bg-white bg-opacity-90 rounded-lg px-3 py-2 text-sm">
        <div>Zoom: {Math.round(state.zoom * 100)}%</div>
        <div>Pan: ({Math.round(state.panX)}, {Math.round(state.panY)})</div>
      </div>

      {/* Instruções */}
      <div className="absolute bottom-3 right-3 z-10 bg-white bg-opacity-90 rounded-lg px-3 py-2 text-sm max-w-xs">
        <div className="font-medium mb-1">Instruções:</div>
        <div>• Duplo clique para criar card</div>
        <div>• Alt + arrastar para mover canvas</div>
        <div>• Ctrl + roda para zoom</div>
        <div>• Clique em "Conectar" para criar setas</div>
      </div>
    </div>
  )
}