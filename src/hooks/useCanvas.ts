import { useState, useCallback, useRef } from 'react'
import { v4 as uuidv4 } from 'uuid'
import type { Card, Connection, CanvasState, CanvasData } from '@/types/canvas'
// import { CanvasStorage } from '@/lib/storage'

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
    name: 'Novo Canvas',
    selectedCardIds: [],
    selectionBox: null,
    isSelecting: false
  })

  const isPanning = useRef(false)
  const isConnecting = useRef(false)
  const connectingFromCardId = useRef<string | null>(null)
  const lastPanPoint = useRef({ x: 0, y: 0 })

  // Configuração do grid
  const GRID_SIZE = 20 // Tamanho do grid em pixels

  // Função para snap to grid
  const snapToGrid = useCallback((x: number, y: number) => {
    const snappedX = Math.round(x / GRID_SIZE) * GRID_SIZE
    const snappedY = Math.round(y / GRID_SIZE) * GRID_SIZE
    console.log('Snap to grid:', { input: { x, y }, output: { x: snappedX, y: snappedY } })
    return { x: snappedX, y: snappedY }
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
    isConnecting.current = true
    connectingFromCardId.current = cardId
  }, [])

  // Finalizar conexão
  const finishConnection = useCallback((targetCardId: string) => {
    if (connectingFromCardId.current && connectingFromCardId.current !== targetCardId) {
      const newConnection: Connection = {
        id: uuidv4(),
        fromCardId: connectingFromCardId.current,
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

    isConnecting.current = false
    connectingFromCardId.current = null
  }, [])

  // Cancelar conexão
  const cancelConnection = useCallback(() => {
    isConnecting.current = false
    connectingFromCardId.current = null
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
      cards: state.cards,
      connections: state.connections,
      name: state.name
    }
  }, [state.cards, state.connections, state.name])

  // Carregar dados do canvas
  const loadCanvasData = useCallback((data: CanvasData) => {
    setState(prev => ({
      ...prev,
      cards: data.cards,
      connections: data.connections,
      name: data.name,
      selectedCardIds: [],
      selectionBox: null,
      isSelecting: false
    }))
  }, [])

  // Funções de seleção múltipla
  const startSelection = useCallback((x: number, y: number) => {
    setState(prev => ({
      ...prev,
      isSelecting: true,
      selectionBox: {
        startX: x,
        startY: y,
        endX: x,
        endY: y,
        isActive: true
      }
    }))
  }, [])

  const updateSelection = useCallback((x: number, y: number) => {
    setState(prev => ({
      ...prev,
      selectionBox: prev.selectionBox ? {
        ...prev.selectionBox,
        endX: x,
        endY: y
      } : null
    }))
  }, [])

  const finishSelection = useCallback(() => {
    setState(prev => {
      if (!prev.selectionBox) return prev

      const { startX, startY, endX, endY } = prev.selectionBox
      const left = Math.min(startX, endX)
      const right = Math.max(startX, endX)
      const top = Math.min(startY, endY)
      const bottom = Math.max(startY, endY)

      // Debug: verificar coordenadas
      console.log('Selection box:', { left, right, top, bottom })
      console.log('Cards:', prev.cards.map(card => ({
        id: card.id,
        x: card.x,
        y: card.y,
        width: card.width,
        height: card.height
      })))

      // Encontrar cards dentro da caixa de seleção
      const selectedCards = prev.cards.filter(card => {
        const cardLeft = card.x
        const cardRight = card.x + card.width
        const cardTop = card.y
        const cardBottom = card.y + card.height

        const isInside = cardLeft < right && cardRight > left && cardTop < bottom && cardBottom > top
        console.log(`Card ${card.id}:`, { cardLeft, cardRight, cardTop, cardBottom, isInside })
        return isInside
      })

      const selectedCardIds = selectedCards.map(card => card.id)
      console.log('Selected card IDs:', selectedCardIds)

      const updatedCards = prev.cards.map(card => ({
        ...card,
        isSelected: selectedCardIds.includes(card.id)
      }))

      console.log('Updated cards with selection:', updatedCards.map(card => ({ id: card.id, isSelected: card.isSelected })))

      return {
        ...prev,
        isSelecting: false,
        selectionBox: null,
        selectedCardIds,
        cards: updatedCards
      }
    })
  }, [])

  const clearSelection = useCallback(() => {
    setState(prev => ({
      ...prev,
      selectedCardIds: [],
      cards: prev.cards.map(card => ({
        ...card,
        isSelected: false
      }))
    }))
  }, [])

  const selectCard = useCallback((cardId: string, addToSelection: boolean = false) => {
    console.log('Selecting card:', { cardId, addToSelection })

    setState(prev => {
      let newSelectedIds: string[]

      if (addToSelection) {
        newSelectedIds = prev.selectedCardIds.includes(cardId)
          ? prev.selectedCardIds.filter(id => id !== cardId)
          : [...prev.selectedCardIds, cardId]
      } else {
        newSelectedIds = [cardId]
      }

      console.log('New selected IDs:', newSelectedIds)

      return {
        ...prev,
        selectedCardIds: newSelectedIds,
        cards: prev.cards.map(card => ({
          ...card,
          isSelected: newSelectedIds.includes(card.id)
        }))
      }
    })
  }, [])

  const moveSelectedCards = useCallback((dx: number, dy: number) => {
    setState(prev => {
      console.log('Moving selected cards:', { dx, dy, selectedCardIds: prev.selectedCardIds, totalCards: prev.cards.length })

      const updatedCards = prev.cards.map(card => {
        const isSelected = prev.selectedCardIds.includes(card.id)
        console.log(`Card ${card.id}:`, { isSelected, currentPos: { x: card.x, y: card.y } })

        if (isSelected) {
          const snapped = snapToGrid(card.x + dx, card.y + dy)
          console.log(`Moving card ${card.id}:`, { from: { x: card.x, y: card.y }, to: snapped })
          return { ...card, x: snapped.x, y: snapped.y }
        }
        return card
      })

      console.log('Final updated cards:', updatedCards.map(card => ({ id: card.id, x: card.x, y: card.y, isSelected: prev.selectedCardIds.includes(card.id) })))

      return {
        ...prev,
        cards: updatedCards
      }
    })
  }, [snapToGrid])

  return {
    state,
    setState,
    isConnecting: isConnecting.current,
    connectionStartId: connectingFromCardId.current,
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
    isPanning,
    startSelection,
    updateSelection,
    finishSelection,
    clearSelection,
    selectCard,
    moveSelectedCards
  }
} 