import type { Connection as ConnectionType, Card } from '@/types/canvas'

interface ConnectionProps {
  connection: ConnectionType
  fromCard: Card
  toCard: Card
  onDelete: (id: string) => void
}

// Função para calcular pontos de conexão em linhas retas
function getConnectionPoints(fromCard: Card, toCard: Card) {
  const fromCenter = {
    x: fromCard.x + fromCard.width / 2,
    y: fromCard.y + fromCard.height / 2
  }

  const toCenter = {
    x: toCard.x + toCard.width / 2,
    y: toCard.y + toCard.height / 2
  }

  // Determinar direção da conexão
  const dx = toCenter.x - fromCenter.x
  const dy = toCenter.y - fromCenter.y

  // Calcular pontos de saída baseados na direção
  let fromPoint = { x: 0, y: 0 }
  let toPoint = { x: 0, y: 0 }

  // Determinar lado de saída do card de origem
  if (Math.abs(dx) > Math.abs(dy)) {
    // Conexão horizontal
    if (dx > 0) {
      // Card de destino está à direita
      fromPoint = { x: fromCard.x + fromCard.width, y: fromCenter.y }
      toPoint = { x: toCard.x, y: toCenter.y }
    } else {
      // Card de destino está à esquerda
      fromPoint = { x: fromCard.x, y: fromCenter.y }
      toPoint = { x: toCard.x + toCard.width, y: toCenter.y }
    }
  } else {
    // Conexão vertical
    if (dy > 0) {
      // Card de destino está abaixo
      fromPoint = { x: fromCenter.x, y: fromCard.y + fromCard.height }
      toPoint = { x: toCenter.x, y: toCard.y }
    } else {
      // Card de destino está acima
      fromPoint = { x: fromCenter.x, y: fromCard.y }
      toPoint = { x: toCenter.x, y: toCard.y + toCard.height }
    }
  }

  return { fromPoint, toPoint, fromCenter, toCenter }
}

// Função para criar path manhattan com curvas arredondadas
function createManhattanPath(fromPoint: { x: number; y: number }, toPoint: { x: number; y: number }) {
  const dx = toPoint.x - fromPoint.x
  const dy = toPoint.y - fromPoint.y

  // Se os pontos estão muito próximos ou alinhados, linha reta
  if (Math.abs(dx) < 20 && Math.abs(dy) < 20) {
    return {
      path: `M ${fromPoint.x} ${fromPoint.y} L ${toPoint.x} ${toPoint.y}`,
      arrowAngle: Math.atan2(dy, dx)
    }
  }

  // Se estão alinhados horizontalmente ou verticalmente, linha reta
  if (Math.abs(dx) < 5 || Math.abs(dy) < 5) {
    return {
      path: `M ${fromPoint.x} ${fromPoint.y} L ${toPoint.x} ${toPoint.y}`,
      arrowAngle: Math.atan2(dy, dx)
    }
  }

  // Determinar se vai primeiro horizontal ou vertical
  const isHorizontalFirst = Math.abs(dx) > Math.abs(dy)

  let pathData = ''
  let arrowAngle = 0

  if (isHorizontalFirst) {
    // Primeiro horizontal, depois vertical
    const midX = fromPoint.x + (dx > 0 ? 20 : -20) // Pequeno offset
    const radius = 8 // Raio da curva

    // Determinar direção da curva baseada na posição relativa
    if (dx > 0) {
      // Indo para direita
      if (dy > 0) {
        // Card de destino está abaixo e à direita
        pathData = `M ${fromPoint.x} ${fromPoint.y} 
                    L ${midX - radius} ${fromPoint.y} 
                    Q ${midX} ${fromPoint.y} ${midX} ${fromPoint.y + radius} 
                    L ${midX} ${toPoint.y - radius} 
                    Q ${midX} ${toPoint.y} ${midX + radius} ${toPoint.y} 
                    L ${toPoint.x} ${toPoint.y}`
      } else {
        // Card de destino está acima e à direita
        pathData = `M ${fromPoint.x} ${fromPoint.y} 
                    L ${midX - radius} ${fromPoint.y} 
                    Q ${midX} ${fromPoint.y} ${midX} ${fromPoint.y - radius} 
                    L ${midX} ${toPoint.y + radius} 
                    Q ${midX} ${toPoint.y} ${midX + radius} ${toPoint.y} 
                    L ${toPoint.x} ${toPoint.y}`
      }
    } else {
      // Indo para esquerda
      if (dy > 0) {
        // Card de destino está abaixo e à esquerda
        pathData = `M ${fromPoint.x} ${fromPoint.y} 
                    L ${midX + radius} ${fromPoint.y} 
                    Q ${midX} ${fromPoint.y} ${midX} ${fromPoint.y + radius} 
                    L ${midX} ${toPoint.y - radius} 
                    Q ${midX} ${toPoint.y} ${midX - radius} ${toPoint.y} 
                    L ${toPoint.x} ${toPoint.y}`
      } else {
        // Card de destino está acima e à esquerda
        pathData = `M ${fromPoint.x} ${fromPoint.y} 
                    L ${midX + radius} ${fromPoint.y} 
                    Q ${midX} ${fromPoint.y} ${midX} ${fromPoint.y - radius} 
                    L ${midX} ${toPoint.y + radius} 
                    Q ${midX} ${toPoint.y} ${midX - radius} ${toPoint.y} 
                    L ${toPoint.x} ${toPoint.y}`
      }
    }
    // Seta aponta na direção da última linha (horizontal)
    arrowAngle = dx > 0 ? 0 : Math.PI
  } else {
    // Primeiro vertical, depois horizontal
    const midY = fromPoint.y + (dy > 0 ? 20 : -20) // Pequeno offset
    const radius = 8 // Raio da curva

    // Determinar direção da curva baseada na posição relativa
    if (dy > 0) {
      // Indo para baixo
      if (dx > 0) {
        // Card de destino está abaixo e à direita
        pathData = `M ${fromPoint.x} ${fromPoint.y} 
                    L ${fromPoint.x} ${midY - radius} 
                    Q ${fromPoint.x} ${midY} ${fromPoint.x + radius} ${midY} 
                    L ${toPoint.x - radius} ${midY} 
                    Q ${toPoint.x} ${midY} ${toPoint.x} ${midY + radius} 
                    L ${toPoint.x} ${toPoint.y}`
      } else {
        // Card de destino está abaixo e à esquerda
        pathData = `M ${fromPoint.x} ${fromPoint.y} 
                    L ${fromPoint.x} ${midY - radius} 
                    Q ${fromPoint.x} ${midY} ${fromPoint.x - radius} ${midY} 
                    L ${toPoint.x + radius} ${midY} 
                    Q ${toPoint.x} ${midY} ${toPoint.x} ${midY + radius} 
                    L ${toPoint.x} ${toPoint.y}`
      }
    } else {
      // Indo para cima
      if (dx > 0) {
        // Card de destino está acima e à direita
        pathData = `M ${fromPoint.x} ${fromPoint.y} 
                    L ${fromPoint.x} ${midY + radius} 
                    Q ${fromPoint.x} ${midY} ${fromPoint.x + radius} ${midY} 
                    L ${toPoint.x - radius} ${midY} 
                    Q ${toPoint.x} ${midY} ${toPoint.x} ${midY - radius} 
                    L ${toPoint.x} ${toPoint.y}`
      } else {
        // Card de destino está acima e à esquerda
        pathData = `M ${fromPoint.x} ${fromPoint.y} 
                    L ${fromPoint.x} ${midY + radius} 
                    Q ${fromPoint.x} ${midY} ${fromPoint.x - radius} ${midY} 
                    L ${toPoint.x + radius} ${midY} 
                    Q ${toPoint.x} ${midY} ${toPoint.x} ${midY - radius} 
                    L ${toPoint.x} ${toPoint.y}`
      }
    }
    // Seta aponta na direção da última linha (vertical)
    arrowAngle = dy > 0 ? Math.PI / 2 : -Math.PI / 2
  }

  return { path: pathData, arrowAngle }
}

export default function Connection({ connection, fromCard, toCard, onDelete }: ConnectionProps) {
  const { fromPoint, toPoint } = getConnectionPoints(fromCard, toCard)

  // Criar path com linhas manhattan
  const { path: pathData, arrowAngle } = createManhattanPath(fromPoint, toPoint)

  const lineStyle = {
    stroke: connection.color,
    strokeWidth: connection.thickness,
    strokeDasharray: connection.style === 'dashed' ? '5,5' :
      connection.style === 'dotted' ? '2,2' : 'none'
  }

  // Calcular posição da seta
  const arrowLength = 15
  const arrowAngleOffset = Math.PI / 6

  const arrowPoint1 = {
    x: toPoint.x - arrowLength * Math.cos(arrowAngle - arrowAngleOffset),
    y: toPoint.y - arrowLength * Math.sin(arrowAngle - arrowAngleOffset)
  }

  const arrowPoint2 = {
    x: toPoint.x - arrowLength * Math.cos(arrowAngle + arrowAngleOffset),
    y: toPoint.y - arrowLength * Math.sin(arrowAngle + arrowAngleOffset)
  }

  // Calcular ponto médio para o botão de deletar
  const midPoint = {
    x: (fromPoint.x + toPoint.x) / 2,
    y: (fromPoint.y + toPoint.y) / 2
  }

  return (
    <svg
      className="absolute inset-0 pointer-events-none size-full"
      style={{ zIndex: 20 }}
    >
      {/* Linha principal com manhattan routing */}
      <path
        d={pathData}
        {...lineStyle}
        fill="none"
      />

      {/* Seta */}
      <polygon
        points={`${toPoint.x},${toPoint.y} ${arrowPoint1.x},${arrowPoint1.y} ${arrowPoint2.x},${arrowPoint2.y}`}
        fill={connection.color}
      />

      {/* Botão de deletar */}
      <g className="opacity-0 hover:opacity-100 transition-opacity pointer-events-auto">
        <circle
          cx={midPoint.x}
          cy={midPoint.y}
          r="8"
          fill="white"
          stroke={connection.color}
          strokeWidth="2"
          className="cursor-pointer hover:fill-red-100"
          onClick={() => onDelete(connection.id)}
        />
        <text
          x={midPoint.x}
          y={midPoint.y}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize="12"
          fill={connection.color}
          className="cursor-pointer"
          onClick={() => onDelete(connection.id)}
        >
          ×
        </text>
      </g>
    </svg>
  )
} 