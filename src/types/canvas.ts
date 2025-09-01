export interface Card {
  id: string
  x: number
  y: number
  width: number
  height: number
  text: string
  color: string
  backgroundColor: string
  borderColor: string
  fontSize: number
  borderRadius: number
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
}

export interface CanvasData {
  version: '1.0'
  name: string
  cards: Card[]
  connections: Connection[]
  zoom: number
  panX: number
  panY: number
} 