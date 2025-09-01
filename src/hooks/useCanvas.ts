import { useState, useCallback, useRef, useEffect } from 'react'
import { v4 as uuidv4 } from 'uuid'
import type { Card, Connection, CanvasState, CanvasData } from '@/types/canvas'

const defaultColors = [
  '#ef4444', '#f59e0b', '#10b981', '#3b82f6',
  '#a855f7', '#14b8a6', '#f97316', '#06b6d4'
]

export function useCanvas() {
  const [state, setState] = useState<CanvasState>({
    cards: [],
    connections: [],
    zoom: 1,
    panX: 0,
    panY: 0,
    name: 'Novo Canvas'
  })

  const [isConnecting, setIsConnecting] = useState(false)
  const [connectionStartId, setConnectionStartId] = useState<string | undefined>()
  const isPanning = useRef(false)
  const lastPanPoint = useRef({ x: 0, y: 0 })

  // Configuração do grid
  const GRID_SIZE = 20 // Tamanho do grid em pixels

  // Função para snap to grid
  const snapToGrid = useCallback((x: number, y: number) => {
    return {
      x: Math.round(x / GRID_SIZE) * GRID_SIZE,
      y: Math.round(y / GRID_SIZE) * GRID_SIZE
    }
  }, [])

  // Criar novo card
  const createCard = useCallback((x: number, y: number) => {
    const snapped = snapToGrid(x - 100, y - 75) // Centralizar o card na posição do clique
    const newCard: Card = {
      id: uuidv4(),
      x: snapped.x,
      y: snapped.y,
      width: 200,
      height: 150,
      text: 'Novo Card',
      color: '#000000',
      backgroundColor: defaultColors[Math.floor(Math.random() * defaultColors.length)],
      borderColor: '#374151',
      fontSize: 14,
      borderRadius: 8
    }

    setState(prev => ({
      ...prev,
      cards: [...prev.cards, newCard]
    }))

    return newCard
  }, [snapToGrid])

  // Atualizar card
  const updateCard = useCallback((updatedCard: Card) => {
    setState(prev => ({
      ...prev,
      cards: prev.cards.map(card =>
        card.id === updatedCard.id ? updatedCard : card
      )
    }))
  }, [])

  // Atualizar card com snap to grid
  const updateCardWithSnap = useCallback((updatedCard: Card) => {
    const snapped = snapToGrid(updatedCard.x, updatedCard.y)
    const cardWithSnap = { ...updatedCard, x: snapped.x, y: snapped.y }

    setState(prev => ({
      ...prev,
      cards: prev.cards.map(card =>
        card.id === updatedCard.id ? cardWithSnap : card
      )
    }))
  }, [snapToGrid])

  // Deletar card
  const deleteCard = useCallback((cardId: string) => {
    setState(prev => ({
      ...prev,
      cards: prev.cards.filter(card => card.id !== cardId),
      connections: prev.connections.filter(conn =>
        conn.fromCardId !== cardId && conn.toCardId !== cardId
      )
    }))
  }, [])

  // Iniciar conexão
  const startConnection = useCallback((cardId: string) => {
    setIsConnecting(true)
    setConnectionStartId(cardId)
  }, [])

  // Finalizar conexão
  const finishConnection = useCallback((targetCardId: string) => {
    if (connectionStartId && connectionStartId !== targetCardId) {
      const newConnection: Connection = {
        id: uuidv4(),
        fromCardId: connectionStartId,
        toCardId: targetCardId,
        color: '#777777',
        thickness: 2,
        style: 'solid'
      }

      setState(prev => ({
        ...prev,
        connections: [...prev.connections, newConnection]
      }))
    }

    setIsConnecting(false)
    setConnectionStartId(undefined)
  }, [connectionStartId])

  // Cancelar conexão
  const cancelConnection = useCallback(() => {
    setIsConnecting(false)
    setConnectionStartId(undefined)
  }, [])

  // Deletar conexão
  const deleteConnection = useCallback((connectionId: string) => {
    setState(prev => ({
      ...prev,
      connections: prev.connections.filter(conn => conn.id !== connectionId)
    }))
  }, [])

  // Zoom in
  const zoomIn = useCallback(() => {
    setState(prev => ({
      ...prev,
      zoom: Math.min(prev.zoom * 1.2, 3)
    }))
  }, [])

  // Zoom out
  const zoomOut = useCallback(() => {
    setState(prev => ({
      ...prev,
      zoom: Math.max(prev.zoom / 1.2, 0.1)
    }))
  }, [])

  // Resetar view
  const resetView = useCallback(() => {
    setState(prev => ({
      ...prev,
      zoom: 1,
      panX: 0,
      panY: 0
    }))
  }, [])



  // Iniciar pan
  const startPan = useCallback((e: React.PointerEvent) => {
    if (e.button === 1 || (e.button === 0 && e.altKey)) { // Botão do meio ou Alt+clique esquerdo
      isPanning.current = true
      lastPanPoint.current = { x: e.clientX, y: e.clientY }
      e.currentTarget.setPointerCapture(e.pointerId)
    }
  }, [])

  // Mover pan
  const movePan = useCallback((e: React.PointerEvent) => {
    if (isPanning.current) {
      const dx = e.clientX - lastPanPoint.current.x
      const dy = e.clientY - lastPanPoint.current.y

      setState(prev => ({
        ...prev,
        panX: prev.panX + dx,
        panY: prev.panY + dy
      }))

      lastPanPoint.current = { x: e.clientX, y: e.clientY }
    }
  }, [])

  // Parar pan
  const stopPan = useCallback(() => {
    isPanning.current = false
  }, [])

  // Zoom com roda do mouse
  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault()
      const delta = e.deltaY > 0 ? 0.9 : 1.1

      setState(prev => ({
        ...prev,
        zoom: Math.max(0.1, Math.min(3, prev.zoom * delta))
      }))
    }
  }, [])

  // Atualizar nome do canvas
  const updateCanvasName = useCallback((name: string) => {
    setState(prev => ({
      ...prev,
      name
    }))
  }, [])

  // Obter dados do canvas para salvar
  const getCanvasData = useCallback((): CanvasData => {
    return {
      version: '1.0',
      name: state.name,
      cards: state.cards,
      connections: state.connections,
      zoom: state.zoom,
      panX: state.panX,
      panY: state.panY
    }
  }, [state])

  // Carregar dados do canvas
  const loadCanvasData = useCallback((data: CanvasData) => {
    setState({
      cards: data.cards,
      connections: data.connections,
      zoom: data.zoom,
      panX: data.panX,
      panY: data.panY,
      name: data.name
    })
  }, [])

  return {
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
    loadCanvasData,
    isPanning
  }
} 