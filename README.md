# Claude Atelier Mods

Biblioteca de temas e mods visuais para o Claude. Cada tema é um plugin oficial do Claude:
não altera o app, não exige APK modificado e pode ser ligado ou desligado a qualquer momento.

## Temas

| Tema | Descrição | Atalho |
| --- | --- | --- |
| [`pastel-theme`](plugins/pastel-theme) | Visual de teclado kawaii: xadrez rosa, bolinhas, mensagens em teclas costuradas com adesivos, coelhinho e gatinho originais. Modos claro e escuro. | `/pastel-theme` |

### pastel-theme

![Prévia do pastel-theme no modo claro](docs/pastel-theme-claro.png)
![Prévia do pastel-theme no modo escuro](docs/pastel-theme-escuro.png)

*Prévias aproximadas, renderizadas fora do app; as cores finais vêm da paleta do tema.*

- **Fundo animado:** xadrez gingham rosa com bolinhas, uma barra de "candidatos" no topo e teclas costuradas nas laterais com coelhinho, gatinho, kaomoji `(•ω•)`, morango, laço, patinha, bala, leite, nuvem, cereja e estrelas. As teclas flutuam devagar e as estrelinhas piscam.
- **Telas em pé (celular, tablet na vertical):** uma versão compacta da cena, que deixa o texto livre.
- **Mensagens:** cada mensagem é uma tecla com borda costurada e um adesivo no canto (laço, estrela, coração ou brilho). As suas ficam em rosa ou lilás; as do Claude, em branco-rosado.
- **Tipografia:** fonte sans do sistema em peso médio, com espaçamento e altura de linha mais arejados. Os temas do Claude só aceitam famílias genéricas de fonte, então não é possível embutir uma fonte própria.
- **Cores do app:** superfícies rosadas com destaques em rosa, lilás e pêssego; vermelho, verde e âmbar mantêm o significado de erro, sucesso e aviso.
- **Modo escuro:** versão "noite lilás", com as mesmas teclas e motivos.
- **Sons (opcional):** sininhos suaves ao enviar e ao terminar uma resposta, só depois de ativar o alto-falante na barra de título.
- **Atalho:** `/pastel-theme` liga ou desliga o tema, e a escolha fica salva.

Todos os personagens e motivos são desenhos originais deste repositório.

## Instalação

**No app desktop do Claude (Mac ou Windows):** clique no **+** ao lado da caixa de mensagem, depois em
**Plugins** → **Add marketplace**, digite `lochcompile/claude-atelier-mods` e então **Add plugin** no tema desejado.

**No terminal, no prompt do Claude Code:**

```
/plugin install pastel-theme --marketplace lochcompile/claude-atelier-mods
```

Responda `y` para adicionar a biblioteca e escolha o escopo (o primeiro, *user*, vale para todas as conversas).

**Num shell:**

```
claude plugin install pastel-theme --marketplace lochcompile/claude-atelier-mods
```

## Android, tablet e navegador (Firefox)

Os apps do Claude para celular ainda não desenham temas de plugins. Para usar o tema no Android, existe uma versão para o **claude.ai no Firefox**, com a mesma conta e as mesmas conversas do app:
[`userstyles/pastel-theme.user.css`](userstyles/pastel-theme.user.css).

![Prévia no celular, modo claro](docs/firefox-celular-claro.png)
![Prévia no computador, modo escuro](docs/firefox-desktop-escuro.png)

*Prévias numa página de teste que imita o claude.ai; no site real alguns detalhes podem precisar de ajuste.*

**Instalação no Android (celular ou tablet):**

1. Instale o **Firefox** pela Play Store.
2. No Firefox, abra o menu **⋮** → **Extensões** → procure **Stylus** → **Adicionar**.
3. Abra este link no Firefox:
   `https://raw.githubusercontent.com/lochcompile/claude-atelier-mods/main/userstyles/pastel-theme.user.css`
   e toque em **Instalar estilo**. Se a tela de instalação não abrir, abra o Stylus pelo menu **⋮** → **Extensões** → **Stylus** → **Gerenciar** → **Importar**, e cole o conteúdo do arquivo.
4. Abra **claude.ai**, entre na sua conta e use o menu **⋮** → **Adicionar à tela inicial** para ter um ícone como o de um app.

O Stylus verifica atualizações sozinho e baixa as versões novas deste repositório. Para desligar o tema, toque no ícone do Stylus no menu de extensões.

**No computador:** a mesma instalação funciona no Firefox e no Chrome com a extensão Stylus.

**O que a versão do Firefox tem:** a mesma cena de teclado kawaii, mensagens em teclas costuradas, paleta rosa e lilás nos modos claro e escuro e a fonte arredondada **M PLUS Rounded 1c** embutida (licença SIL OFL 1.1, em [`userstyles/OFL-M-PLUS-Rounded-1c.txt`](userstyles/OFL-M-PLUS-Rounded-1c.txt)).

## Onde os temas aparecem

Os temas são desenhados pelos apps do Claude que suportam temas de plugins: hoje, com certeza, o **app desktop**.
O terminal e os editores de código não desenham temas. Em apps que ainda não desenham temas de plugins,
o tema fica guardado e aparece assim que o app passar a suportá-los, sem reinstalar nada.

Configurações de acessibilidade (fonte maior, alto contraste) têm prioridade, e nesses casos o app usa o próprio estilo nas mensagens.

## Estrutura

```
.claude-plugin/marketplace.json   catálogo da biblioteca
plugins/<tema>/                   um plugin por tema
```

Para adicionar um tema, crie `plugins/<nome>/` e inclua uma entrada em `.claude-plugin/marketplace.json`.
