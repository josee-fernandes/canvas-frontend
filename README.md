# Canvas Frontend - Sistema Interativo de Cards e Conexões

Um sistema de canvas interativo desenvolvido em React com TypeScript, permitindo criar, configurar e conectar cards com funcionalidades avançadas de zoom, pan e salvamento.

## 🚀 Funcionalidades

### ✨ Cards Configuráveis
- **Criação**: Duplo clique no canvas ou botão "Adicionar Card"
- **Personalização**: Cores de texto, fundo e borda configuráveis
- **Tamanhos**: Largura e altura ajustáveis
- **Estilos**: Tamanho de fonte e bordas arredondadas personalizáveis
- **Edição**: Texto editável diretamente nos cards

### 🔗 Sistema de Conexões
- **Conexões**: Crie setas entre cards clicando em "Conectar"
- **Estilos**: Linhas sólidas, tracejadas ou pontilhadas
- **Cores**: Cores personalizáveis para cada conexão
- **Espessura**: Controle da espessura das linhas

### 🎯 Navegação do Canvas
- **Zoom**: Ctrl + roda do mouse ou botões de zoom
- **Pan**: Alt + arrastar para mover pelo canvas
- **Reset**: Botão para resetar zoom e posição
- **Grid**: Background com grade para referência visual

### 💾 Sistema de Salvamento
- **Local Storage**: Salva automaticamente no padrão `@canvas-1.0:nome`
- **Múltiplos Canvas**: Gerencie vários projetos
- **Import/Export**: Carregue e salve diferentes configurações
- **Persistência**: Dados mantidos entre sessões

## 🛠️ Tecnologias

- **React 19** com TypeScript
- **Tailwind CSS** para estilização
- **Lucide React** para ícones
- **UUID** para identificadores únicos
- **Vite** para build e desenvolvimento

## 📦 Instalação

```bash
# Clone o repositório
git clone <url-do-repositorio>
cd canvas-frontend

# Instale as dependências
npm install

# Execute em modo desenvolvimento
npm run dev

# Build para produção
npm run build
```

## 🎮 Como Usar

### Criando Cards
1. **Duplo clique** em qualquer lugar do canvas
2. Ou clique no botão **"Adicionar Card"**
3. Clique no ícone de **configurações** para personalizar cores e tamanhos

### Conectando Cards
1. Clique no botão **"Conectar"** em um card
2. Clique no card de destino para criar a conexão
3. Use o botão **"Cancelar"** para abortar a conexão

### Navegando pelo Canvas
- **Zoom**: `Ctrl + roda do mouse` ou botões +/-
- **Pan**: `Alt + arrastar` para mover
- **Reset**: Botão de reset para voltar ao estado inicial

### Salvando e Carregando
1. **Salvar**: Digite um nome e clique no botão de salvar
2. **Carregar**: Use o botão de upload para ver projetos salvos
3. **Gerenciar**: Delete projetos antigos conforme necessário

## 🎨 Personalização

### Cores Disponíveis
- Paleta de 12 cores predefinidas
- Cores para texto, fundo e bordas
- Controle independente para cada elemento

### Tamanhos
- **Largura**: 100px a 800px
- **Altura**: 100px a 600px
- **Fonte**: 10px a 32px
- **Bordas**: 0px a 50px de raio

## 🔧 Estrutura do Projeto

```
src/
├── components/
│   ├── Canvas.tsx          # Componente principal do canvas
│   ├── Card.tsx            # Componente de card individual
│   ├── Connection.tsx      # Componente de conexão/seta
│   └── ControlPanel.tsx    # Painel de controles
├── hooks/
│   └── useCanvas.ts        # Hook personalizado para estado
├── lib/
│   └── storage.ts          # Serviço de localStorage
├── types/
│   └── canvas.ts           # Tipos TypeScript
└── App.tsx                 # Componente raiz
```

## 📱 Responsividade

- Interface adaptável para diferentes tamanhos de tela
- Controles posicionados estrategicamente
- Zoom e pan funcionam em dispositivos touch

## 🚧 Funcionalidades Futuras

- [ ] Colaboração em tempo real (YJS)
- [ ] Exportação para PNG/PDF
- [ ] Templates de cards pré-definidos
- [ ] Histórico de ações (undo/redo)
- [ ] Grupos de cards
- [ ] Animações e transições

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 🆘 Suporte

Para dúvidas ou problemas:
1. Verifique as instruções na interface
2. Consulte este README
3. Abra uma issue no repositório

---

**Desenvolvido com ❤️ usando React e TypeScript**
