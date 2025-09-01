import * as Y from 'yjs'
import { HocuspocusProvider } from '@hocuspocus/provider'

export type YContext = {
  doc: Y.Doc
  provider: HocuspocusProvider
  destroy: () => void
}

export function createYContext({ roomId }: { roomId: string }): YContext {
  const doc = new Y.Doc()
  const provider = new HocuspocusProvider({
    url: import.meta.env.VITE_YJS_SERVER || 'ws://localhost:8080',
    name: roomId,
    document: doc,
  })

  const destroy = () => {
    provider.destroy()
    doc.destroy()
  }

  return { doc, provider, destroy }
}