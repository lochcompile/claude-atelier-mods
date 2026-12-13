# Claude Atelier Mods

Biblioteca de temas e mods visuais para o Claude. Cada tema é um plugin oficial do Claude:
não altera o app, não exige APK modificado e pode ser ligado ou desligado a qualquer momento.

## Temas

| Tema | Descrição | Atalho |
| --- | --- | --- |
| [`pastel-theme`](plugins/pastel-theme) | Degradês suaves de rosa bebê, lilás e pêssego, cantos bem arredondados, corações e estrelas flutuando no fundo. Versões para modo claro e escuro. | `/pastel-theme` |

### pastel-theme

- **Fundo animado:** nuvens pastel que se movem devagar, com corações e estrelas nas bordas, longe do texto.
- **Cores do app:** superfícies rosadas com destaques em rosa, lilás e pêssego; vermelho, verde e âmbar mantêm o significado de erro, sucesso e aviso.
- **Mensagens:** suas mensagens em balões com degradê; respostas do Claude em cartões arredondados com um coração ou uma estrela no canto.
- **Modo escuro:** uma versão "noite lilás", não uma simples inversão.
- **Sons (opcional):** sininhos suaves ao enviar e ao terminar uma resposta, só depois de ativar o alto-falante na barra de título.
- **Atalho:** `/pastel-theme` liga ou desliga o tema, e a escolha fica salva.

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
