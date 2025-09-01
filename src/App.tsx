import Canvas from '@/components/Canvas'

export const App = () => {
  return (
    <div className="w-full h-full">
      <div className="flex items-center justify-between p-3 border-b bg-white">
        <div className="font-medium">Canvas Interativo</div>
        <div className="text-sm text-gray-600">
          Sistema de cards, conexões e canvas configurável
        </div>
      </div>
      <Canvas yc={null as any} />
    </div>
  )
}

App.displayName = 'App'