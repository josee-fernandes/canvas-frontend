# Guia de Desenvolvimento - Canvas Frontend

Este documento contém informações técnicas para desenvolvedores que desejam contribuir ou modificar o sistema.

## 🏗️ Arquitetura do Sistema

### Estrutura de Componentes
```
Canvas (Principal)
├── ControlPanel (Controles e salvamento)
├── Card[] (Cards individuais)
├── Connection[] (Conexões entre cards)
└── Background (Grid e navegação)
```

### Fluxo de Dados
```
useCanvas Hook → Canvas State → Components → User Actions → State Updates
```

### Gerenciamento de Estado
- **Local State**: React useState para estado temporário
- **Canvas State**: Estado principal do canvas (cards, conexões, zoom, pan)
- **Persistent State**: localStorage para salvamento

## 🔧 Tecnologias e Dependências

### Core
- **React 19**: Framework principal
- **TypeScript**: Tipagem estática
- **Vite**: Build tool e dev server

### UI/UX
- **Tailwind CSS**: Sistema de design
- **Lucide React**: Ícones vetoriais
- **CSS Transforms**: Para zoom e pan

### Utilitários
- **UUID**: Geração de IDs únicos
- **Pointer Events**: Para drag & drop e pan

## 📁 Estrutura de Arquivos

### `/src/components/`
- **Canvas.tsx**: Componente principal, gerencia layout e interações
- **Card.tsx**: Card individual com configurações e drag & drop
- **Connection.tsx**: Renderiza conexões/setas entre cards
- **ControlPanel.tsx**: Painel de controles e diálogos

### `/src/hooks/`
- **useCanvas.ts**: Hook personalizado para toda lógica do canvas

### `/src/lib/`
- **storage.ts**: Serviço de localStorage com padrão de nomenclatura

### `/src/types/`
- **canvas.ts**: Interfaces TypeScript para cards, conexões e estado

## 🎯 Funcionalidades Implementadas

### ✅ Completas
- [x] Criação e edição de cards
- [x] Sistema de conexões com setas
- [x] Zoom in/out (botões + roda do mouse)
- [x] Pan do canvas (Alt + arrastar)
- [x] Configuração de cores e tamanhos
- [x] Salvamento em localStorage
- [x] Carregamento de projetos salvos
- [x] Drag & drop de cards
- [x] Interface responsiva

### 🚧 Em Desenvolvimento
- [ ] Colaboração em tempo real (YJS)
- [ ] Exportação para imagens
- [ ] Histórico de ações

### 📋 Planejadas
- [ ] Templates de cards
- [ ] Grupos e camadas
- [ ] Animações e transições
- [ ] Atalhos de teclado
- [ ] Modo de apresentação

## 🛠️ Como Desenvolver

### Configuração do Ambiente
```bash
# Instalar dependências
npm install

# Executar em modo desenvolvimento
npm run dev

# Build para produção
npm run build

# Verificar tipos
npm run type-check
```

### Estrutura de um Card
```typescript
interface Card {
  id: string           // UUID único
  x: number           // Posição X no canvas
  y: number           // Posição Y no canvas
  width: number       // Largura em pixels
  height: number      // Altura em pixels
  text: string        // Conteúdo editável
  color: string       // Cor do texto
  backgroundColor: string  // Cor de fundo
  borderColor: string     // Cor da borda
  fontSize: number    // Tamanho da fonte
  borderRadius: number // Raio das bordas
}
```

### Estrutura de uma Conexão
```typescript
interface Connection {
  id: string          // UUID único
  fromCardId: string  // ID do card de origem
  toCardId: string    // ID do card de destino
  color: string       // Cor da linha
  thickness: number   // Espessura da linha
  style: 'solid' | 'dashed' | 'dotted'  // Estilo da linha
}
```

## 🔄 Padrões de Código

### Nomenclatura
- **Componentes**: PascalCase (ex: `Card.tsx`)
- **Hooks**: camelCase com prefixo `use` (ex: `useCanvas`)
- **Tipos**: PascalCase (ex: `CanvasState`)
- **Funções**: camelCase (ex: `createCard`)
- **Constantes**: UPPER_SNAKE_CASE (ex: `STORAGE_PREFIX`)

### Estrutura de Componentes
```typescript
// 1. Imports
import { useState, useRef } from 'react'
import type { ComponentProps } from '@/types/component'

// 2. Interface de props
interface ComponentProps {
  // props aqui
}

// 3. Componente principal
export default function Component({ prop1, prop2 }: ComponentProps) {
  // 4. Hooks e estado
  const [state, setState] = useState()
  
  // 5. Handlers
  const handleAction = () => { /* ... */ }
  
  // 6. Render
  return <div>...</div>
}
```

### Gerenciamento de Estado
- Use `useState` para estado local do componente
- Use `useCallback` para funções passadas como props
- Use `useRef` para valores que não causam re-render
- Mantenha estado complexo no hook `useCanvas`

## 🧪 Testes e Debugging

### Console Logs
```typescript
// Para debug de estado
console.log('Canvas State:', state)

// Para debug de ações
console.log('Creating card at:', x, y)

// Para debug de performance
console.time('cardUpdate')
// ... operação
console.timeEnd('cardUpdate')
```

### React DevTools
- Use React DevTools para inspecionar componentes
- Monitore re-renders desnecessários
- Verifique o estado dos hooks

### Performance
- Use `React.memo` para componentes que não mudam frequentemente
- Evite criar objetos/arrays em render
- Use `useCallback` para funções passadas como props

## 🚀 Melhorias Futuras

### Performance
- [ ] Virtualização para muitos cards
- [ ] Lazy loading de componentes
- [ ] Debounce para operações de pan/zoom
- [ ] Web Workers para cálculos complexos

### UX/UI
- [ ] Tooltips contextuais
- [ ] Atalhos de teclado
- [ ] Modo escuro/claro
- [ ] Temas personalizáveis
- [ ] Animações suaves

### Funcionalidades
- [ ] Undo/Redo
- [ ] Copiar/Colar cards
- [ ] Alinhamento automático
- [ ] Snap to grid
- [ ] Busca e filtros

## 🐛 Solução de Problemas

### Problemas Comuns

#### Cards não se movem
- Verifique se o `onPointerDown` está sendo chamado
- Confirme que `setPointerCapture` está funcionando
- Verifique se não há conflitos de CSS

#### Conexões não aparecem
- Confirme que `fromCard` e `toCard` existem
- Verifique se as posições estão corretas
- Confirme que o SVG está sendo renderizado

#### Zoom não funciona
- Verifique se `handleWheel` está sendo chamado
- Confirme que `preventDefault()` está sendo executado
- Verifique se o estado está sendo atualizado

#### Salvamento não funciona
- Verifique se `localStorage` está disponível
- Confirme que o padrão de nomenclatura está correto
- Verifique se não há erros de JSON

### Debugging
```typescript
// Adicione logs temporários
useEffect(() => {
  console.log('State changed:', state)
}, [state])

// Use breakpoints no DevTools
debugger

// Verifique o localStorage
console.log('Saved canvases:', CanvasStorage.listSavedCanvases())
```

## 📚 Recursos Úteis

### Documentação
- [React 19 Docs](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Pointer Events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events)

### Ferramentas
- [React DevTools](https://chrome.google.com/webstore/detail/react-developer-tools/fmkadmapgofadopljbjfkapdkoienihi)
- [TypeScript Playground](https://www.typescriptlang.org/play)
- [Tailwind CSS IntelliSense](https://marketplace.visualstudio.com/items?itemName=bradlc.vscode-tailwindcss)

---

**Dica**: Sempre teste suas mudanças em diferentes navegadores e tamanhos de tela para garantir compatibilidade. 