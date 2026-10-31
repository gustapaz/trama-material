# Trama

Uma matéria, muitas leituras. Uma mesa de estudos de superfície com fotografias reais de tecidos e planos em perspectiva.

**[Demonstração](https://gustapaz.github.io/trama-material/)** · Ractive + TypeScript + CSS 3D + Web Animations API + Vite

![Trama](docs/mesa.jpg)

## Uma mesa completa

- Três referências fotográficas: Areia, Névoa e Cru, com seleção espacial em leque.
- Quatro planos por amostra, dobra visual, rotação e ampliação; separação dos planos em profundidade.
- Três iluminações digitais, três fundos e comparação de duas fotografias na mesma amostra.
- Entrada espacial, transições coreografadas, repetição voluntária e modo reduzido pelo sistema ou controle próprio.
- Até seis estudos locais com observações, retomada, remoção e exportação TXT.

São estudos gráficos de fotos reais, não uma simulação física de tecido. Não há especificação de fibra, cor calibrada, elasticidade, produto à venda ou vínculo com fabricante. Os nomes são de curadoria. Dados começam vazios e são mockados/localmente criados, sem API, backend, conta ou sincronização. Limpar o site apaga o arquivo. O TXT é legível, sem importação.

## Executar

Node.js 24.

```sh
npm ci
npm run dev
npm test
npm run check
npm run build
npm run preview
```

Base `/trama-material/`, exportação estática `dist`, GitHub Actions e Pages gratuitos. Templates Ractive são compilados pelo Vite com `Ractive.parse`; o browser recebe o runtime, sem parser de templates. Um adaptador de renderização sincroniza variáveis CSS dos planos após o update, pois o binding de estilo do runtime não preserva propriedades customizadas. Cálculos e validações ficam no modelo testável.

## Licenças

Código MIT, Gustavo Paz. Fotografias reais Pexels: autor, fonte, licença, alterações e hash em [docs/assets.json](docs/assets.json), com links de crédito na interface. Sem imagens geradas por IA. Ractive, seus easings e fontes Manrope / Instrument Serif têm avisos em `docs/` e `public/licenses/`. A licença do código não substitui as condições dos assets.

[Direção visual](docs/design.md) · [Validação](docs/validacao.md)
