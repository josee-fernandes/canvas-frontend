import { memo } from 'react'

type Props = { x: number; y: number; color: string; name?: string }

export default memo(function Cursor({ x, y, color, name }: Props) {
  const size = 14
  return (
    <div
      className="pointer-events-none fixed z-50"
      style={{ transform: `translate(${x}px, ${y}px)` }}
    >
      <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
        <path d="M3 2l7 18 2-7 7-2z" />
      </svg>
      {name && (
        <div className="-mt-1 ml-4 rounded px-1 text-xs text-white" style={{ background: color }}>
          {name}
        </div>
      )}
    </div>
  )
})