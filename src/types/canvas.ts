export interface Card {
  id: string
  x: number
  y: number
  width: number
  height: number
  text: string
  backgroundColor: string
  borderColor: string
  fontSize: number
  borderRadius: number
  isSelected?: boolean
}

export interface Connection {
  id: string
  fromCardId: string
  toCardId: string
  color: string
  thickness: number
  style: 'solid' | 'dashed' | 'dotted'
}

export interface CanvasState {
  cards: Card[]
  connections: Connection[]
  zoom: number
  panX: number
  panY: number
  name: string
  selectedCardIds: string[]
  selectionBox: {
    startX: number
    startY: number
    endX: number
    endY: number
    isActive: boolean
  } | null
  isSelecting: boolean
}

export interface CanvasData {
  cards: Card[]
  connections: Connection[]
  name: string
} 