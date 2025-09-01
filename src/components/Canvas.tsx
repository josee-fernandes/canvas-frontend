import { useRef, useEffect, useMemo } from 'react'
import { Plus } from 'lucide-react'
import Card from './Card'
import Connection from './Connection'
import ControlPanel from './ControlPanel'
import { useCanvas } from '@/hooks/useCanvas'
type Props = { yc?: any }

export default function Canvas({ yc }: Props) {
  const canvasRef = useRef<HTMLDivElement>(null)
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
    startPan,
    movePan,
    stopPan,
    handleWheel,
    updateCanvasName,
    getCanvasData,
    isPanning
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

  // Cancelar conexão ao clicar fora
  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Só cancela ao clicar na área vazia do canvas
    if (e.target !== e.currentTarget) return
    if (isConnecting) {
      cancelConnection()
    }
  }

  const createCanvas = () => {
    setState({
      cards: [],
      connections: [],
      zoom: 1,
      panX: 0,
      panY: 0,
      name: 'Novo Canvas'
    })
  }

  // Integração com YJS (opcional - para colaboração em tempo real)
  useEffect(() => {
    // Aqui você pode integrar com YJS se desejar manter a funcionalidade colaborativa
    // Por enquanto, vamos focar na funcionalidade local
  }, [yc])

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
        onPointerDown={startPan}
        onPointerMove={movePan}
        onPointerUp={stopPan}
        onWheel={handleWheel}
        style={{
          transform: `translate(${state.panX}px, ${state.panY}px) scale(${state.zoom})`,
          transformOrigin: '0 0',
          cursor: isPanning.current ? 'grabbing' : 'default'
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
            connectionStartId={connectionStartId}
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
        setState={setState}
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