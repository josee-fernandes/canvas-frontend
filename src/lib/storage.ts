import type { CanvasData } from '@/types/canvas'

const STORAGE_PREFIX = '@canvas-1.0:'

export class CanvasStorage {
  static saveCanvas(canvasData: CanvasData): void {
    try {
      const key = `${STORAGE_PREFIX}${canvasData.name}`
      localStorage.setItem(key, JSON.stringify(canvasData))
    } catch (error) {
      console.error('Erro ao salvar canvas:', error)
    }
  }

  static loadCanvas(name: string): CanvasData | null {
    try {
      const key = `${STORAGE_PREFIX}${name}`
      const data = localStorage.getItem(key)
      if (data) {
        const parsed = JSON.parse(data) as CanvasData
        // Validar se a versão é compatível
        if (parsed && parsed.cards && parsed.connections && parsed.name) {
          return parsed
        }
      }
    } catch (error) {
      console.error('Erro ao carregar canvas:', error)
    }
    return null
  }

  static listSavedCanvases(): string[] {
    const canvases: string[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && key.startsWith(STORAGE_PREFIX)) {
        const name = key.replace(STORAGE_PREFIX, '')
        canvases.push(name)
      }
    }
    return canvases
  }

  static deleteCanvas(name: string): boolean {
    try {
      const key = `${STORAGE_PREFIX}${name}`
      localStorage.removeItem(key)
      return true
    } catch (error) {
      console.error('Erro ao deletar canvas:', error)
      return false
    }
  }
} 