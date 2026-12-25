# Padrão de entrega das rotinas de pesquisa e conteúdo

Vale para toda rotina que busca artigos e produz fichamentos, roteiros de reels e capas.

## Estrutura de pastas (obrigatória)

```
pesquisas/<tema-em-kebab-case>/<AAAA-MM-DD da execução>/
├── 00-COMECE-AQUI.md            ← índice: calendário de postagem + checklist ☐ gravado/editado/postado
├── reels/                       ← UMA pasta por reel, numerada pela ORDEM DE PUBLICAÇÃO
│   └── 01_29dez_<slug>/
│       ├── 1-capa.jpg           ← 1080×1920 JPG, texto dentro da área central 4:5
│       ├── 2-teleprompter.txt   ← só a fala, em blocos curtos, sem marcações
│       ├── 3-guia-de-edicao.md  ← tabela Tempo | Fala | Texto na tela | Imagem/corte + B-roll + checklist
│       ├── 4-legenda-instagram.txt ← legenda pronta para colar + "Fonte:" + hashtags
│       └── 5-artigo-de-origem.md   ← Vancouver, link PubMed, força da evidência, o que NÃO dizer
└── estudo/
    ├── fichamentos.md
    ├── referencias-vancouver.txt
    └── metodologia-da-busca.md
```

## Regras

- O nome da pasta do reel começa com o número da ordem e a data sugerida de postagem (`01_29dez_`), para o próximo post ser sempre o menor número ainda não marcado como postado.
- Datas de postagem: de terça a quinta, entre 19h e 21h, começando na primeira terça depois da execução. Evitar feriados (24, 25 e 31/12, 01/01, Carnaval).
- Ordem de publicação: ganchos mais fortes e temas de maior interesse dos pais primeiro. Estudos pré-clínicos ficam para o fim.
- Nada de arquivo solto na raiz da edição além do `00-COMECE-AQUI.md`. Não criar README longo com tudo junto.
- Capas: gerar no Higgsfield em 9:16, baixar, converter para JPG 1080×1920 e conferir a ortografia antes de salvar.
- Linguagem: humanizada, para pais e pacientes, sem jargão e sem marcas de texto de IA. Sem marcas de suplemento.
- Na mensagem final, listar a tabela do calendário com o caminho de cada pasta.
- Além da pasta no repositório, publicar uma página (Artifact) "Kit de postagem" com capas para baixar e botões de copiar legenda e teleprompter, e enviar o link na notificação.
