import type { Connection as ConnectionType, Card } from '@/types/canvas'

interface ConnectionProps {
  connection: ConnectionType
  fromCard: Card
  toCard: Card
  onDelete: (id: string) => void
}

function rectEdgePoint(center: { x: number; y: number }, halfW: number, halfH: number, dx: number, dy: number) {
  // Interseção do raio a partir do centro com o retângulo (metade largura/altura)
  if (dx === 0 && dy === 0) return { ...center }
  const invDx = dx === 0 ? Number.POSITIVE_INFINITY : Math.abs(halfW / dx)
  const invDy = dy === 0 ? Number.POSITIVE_INFINITY : Math.abs(halfH / dy)
  const s = Math.min(invDx, invDy)
  return { x: center.x + dx * s, y: center.y + dy * s }
}

export default function Connection({ connection, fromCard, toCard, onDelete }: ConnectionProps) {
  const fromCenter = {
    x: fromCard.x + fromCard.width / 2,
    y: fromCard.y + fromCard.height / 2
  }

  const toCenter = {
    x: toCard.x + toCard.width / 2,
    y: toCard.y + toCard.height / 2
  }

  const dx = toCenter.x - fromCenter.x
  const dy = toCenter.y - fromCenter.y

  const fromEdge = rectEdgePoint(fromCenter, fromCard.width / 2, fromCard.height / 2, dx, dy)
  const toEdge = rectEdgePoint(toCenter, toCard.width / 2, toCard.height / 2, -dx, -dy)

  const angle = Math.atan2(dy, dx)

  const lineStyle = {
    stroke: connection.color,
    strokeWidth: connection.thickness,
    strokeDasharray: connection.style === 'dashed' ? '5,5' :
      connection.style === 'dotted' ? '2,2' : 'none'
  }

  const arrowLength = 15
  const arrowAngle = Math.PI / 6

  const arrowPoint1 = {
    x: toEdge.x - arrowLength * Math.cos(angle - arrowAngle),
    y: toEdge.y - arrowLength * Math.sin(angle - arrowAngle)
  }

  const arrowPoint2 = {
    x: toEdge.x - arrowLength * Math.cos(angle + arrowAngle),
    y: toEdge.y - arrowLength * Math.sin(angle + arrowAngle)
  }

  return (
    <svg
      className="absolute inset-0 pointer-events-none size-full"
      style={{ zIndex: 20 }}
    >
      <line
        x1={fromEdge.x}
        y1={fromEdge.y}
        x2={toEdge.x}
        y2={toEdge.y}
        {...lineStyle}
        fill="none"
      />

      <polygon
        points={`${toEdge.x},${toEdge.y} ${arrowPoint1.x},${arrowPoint1.y} ${arrowPoint2.x},${arrowPoint2.y}`}
        fill={connection.color}
      />

      {/* Botão de deletar (mantém eventos) */}
      <g className="opacity-0 hover:opacity-100 transition-opacity pointer-events-auto">
        <circle
          cx={(fromEdge.x + toEdge.x) / 2}
          cy={(fromEdge.y + toEdge.y) / 2}
          r="8"
          fill="white"
          stroke={connection.color}
          strokeWidth="2"
          className="cursor-pointer hover:fill-red-100"
          onClick={() => onDelete(connection.id)}
        />
        <text
          x={(fromEdge.x + toEdge.x) / 2}
          y={(fromEdge.y + toEdge.y) / 2}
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