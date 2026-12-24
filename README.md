# Overwatch Coach

Guia interativo em português para aprender heróis, preparar lutas e comparar confrontos de Overwatch.

## Recursos

- Biblioteca com 55 heróis, retratos, busca, filtros por função e favoritos.
- Guias individuais com posicionamento, counters, decisões e exercícios.
- Modo de partida e comparador de dois heróis.
- Habilidades e aprimoramentos com ícones, dicas e clipes oficiais.
- Destaques da temporada com fontes, recorte e limites dos dados.
- Temas claro e escuro, com layout para computador e celular.
- Planos para 8 mapas e 24 trechos/submapas, com seleção de função e lado.
- Plantas reais com zoom, fontes identificadas e dicas de rota, altura e cobertura.
- Comparador com três etapas e ligações visuais de habilidades para Zarya × D.Va, Zarya × Orisa e Winston × Genji.
- Manifesto de aplicativo, ícones e armazenamento offline dos guias e recursos locais.

## Site publicado e atualização automática

Acesse [Overwatch Coach](https://overwatch-coach.vercel.app/).

O projeto Vercel `overwatch-coach`, na equipe Marcos' projects, está conectado a `marcosviniciussdeveloper/overwatch-coach`. A branch de produção é `main`; novos envios para essa branch iniciam uma publicação automática. Outras branches usam o ambiente de prévia. A configuração usa o preset Other, raiz do repositório e os arquivos estáticos existentes, sem dependências de build.

Para usar o site atualizado, basta abrir o endereço público. Para editar uma cópia local, continue usando `git pull origin main` e envie as mudanças com Git. A atualização do código não atualiza automaticamente o conteúdo de patches e estatísticas, que precisa de revisão editorial. Uma aba instalada pode oferecer a atualização pelo painel de instalação do aplicativo.

## Rodar localmente

Abra `index.html` no navegador, ou execute na pasta do projeto:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Acesse http://127.0.0.1:8765/. Não precisa instalar dependências.

## Organização

| Arquivo ou pasta | Conteúdo |
| --- | --- |
| `index.html` | Estrutura e navegação inicial |
| `style.css`, `light.css` | Layout, componentes e temas |
| `script.js` | Navegação, busca, filtros e interações |
| `data.js` | Guias, habilidades e dados consultados |
| `images/`, `media/`, `fonts/` | Retratos, ícones e fontes locais |
| `package_site.py` | Gera o HTML único e o ZIP para distribuição |

Para gerar as versões de distribuição, execute `python3 package_site.py`.
Os arquivos gerados são ignorados pelo Git para evitar duplicar os recursos.
Retratos, ícones e fontes são locais; prévias e vídeos oficiais precisam de internet.

## Dados e fontes

O conteúdo registra consultas em **23/12/2026** e não se atualiza automaticamente.
O guia tático assume competitivo 5v5. A seção de estatísticas informa seus próprios filtros e limitações; taxas agregadas não representam resultados de duelos.

- [Heróis e habilidades oficiais](https://overwatch.blizzard.com/pt-br/heroes/)
- [Notas oficiais de atualização](https://overwatch.blizzard.com/pt-br/news/patch-notes/)
- [Estatísticas oficiais](https://overwatch.blizzard.com/en-us/rates/)

## Créditos

Projeto independente de fã, sem afiliação oficial. Overwatch, personagens, imagens, ícones e clipes pertencem à Blizzard Entertainment e aos respectivos titulares. A disponibilidade pública deste repositório não concede direitos sobre esses materiais.

## Instalar como aplicativo

Sirva a pasta em HTTPS ou localhost e abra **Instalar aplicativo** na biblioteca. Navegadores compatíveis oferecem a instalação; o painel também apresenta instruções para Android, computador e iOS. O primeiro acesso precisa de conexão para preparar os recursos locais. Vídeos e fontes externas continuam precisando de internet.

O manifesto usa caminhos relativos e o cache suporta hospedagem na raiz ou em uma subpasta. Para atualizar a lista de arquivos e a versão do cache após editar o projeto:

```sh
python3 build_offline.py
```

`package_site.py` também executa essa etapa. Quando houver uma versão nova pronta, o painel de instalação oferece **Aplicar atualização**. A instalação depende do suporte do navegador. A hospedagem pública em HTTPS ainda não foi ativada neste projeto.

## Verificação

```sh
node --test tests/offline-worker.test.cjs
```

O teste cobre o conteúdo offline na raiz e numa subpasta e a exclusão de conteúdo de terceiros. Os seletores foram verificados em 72 combinações de mapa, trecho e função, além dos temas e do layout móvel.

Limite da validação: o navegador embutido concluiu o preparo dos 570 arquivos, mas a reabertura completa com o servidor desligado falhou. A instalação e a persistência offline em um navegador final ainda precisam de validação; os testes isolados do cache não substituem essa etapa.

## Revisão de mapas e leitura

A visão genérica foi substituída por plantas reais vistas de cima. O seletor troca a imagem para o mapa escolhido; zoom e ajuste permitem explorar a planta. O trecho selecionado muda as orientações, sem inventar coordenadas sobre a imagem geral.

Seis plantas são referências históricas de Coggle / StatBanana e duas são capturas comunitárias de blake8086. Fontes e limites aparecem ao lado de cada imagem. As imagens são carregadas das fontes externas, não redistribuídas no repositório, e precisam de internet. Os planos em texto continuam no pacote local. Reformulações recentes podem não aparecer nas plantas históricas.

As sugestões permitem informar herói atual, dificuldade, adversário, estilo da equipe e domínio do personagem. Dificuldade de execução favorece ajustar o herói atual; pressão de um adversário usa apenas respostas já registradas no guia. O terreno é um dos fatores, sem tratar o mapa como uma ordem para trocar.

O tema claro usa fundo neutro e cards claros. Azul identifica tanque, cobre identifica Dano e verde identifica suporte. O guia abre com um resumo; as explicações completas ficam em detalhes expansíveis.

## Revisão de mapas e escolhas de aprimoramentos

- Ataque e defesa agora usam orientações de rota distintas em mapas com lados.
- Zoom, deslocamento e aba de dica são preservados por mapa durante a sessão.
- Estado de carregamento, nova tentativa e aviso de planta histórica ficam visíveis.
- O contexto de inimigo acompanha a função da dificuldade informada. Dificuldade de acesso considera mobilidade; aprendizado não apaga automaticamente um problema de confronto.
- Os 220 aprimoramentos dos 55 heróis têm orientação condicional por objetivo: sobrevivência, mobilidade, pressão, equipe e controle. A triagem usa o texto do efeito; 20 opções de tanque possuem notas táticas específicas. Não é um ranking de meta. Cada nível pode ter uma, duas ou nenhuma opção relacionada ao objetivo.
- Há seletor persistente de 5v5/6v6. Os guias detalhados, comparador e perks são de 5v5. O 6v6 oferece orientação geral por função e terreno, com aviso explícito de revisão pendente de confrontos e perks específicos. Stadium não está incluído.
- Fontes: notas oficiais de 18/12 e adendo de 23/12/2026; ficha oficial de Orisa conferida novamente nesta revisão. Os demais efeitos são o retrato das fichas coletadas em 23/12, sem nova auditoria individual de todo o elenco nesta etapa.
- O preparo do cache usa uma URL de versão por recurso para evitar reutilização de arquivos antigos na atualização. A instalação e a persistência offline no dispositivo final seguem pendentes de validação. Plantas externas e vídeos precisam de internet.

Verificação: `node --test tests/*.test.cjs`.

## Oficina visual

O cabeçalho usa botões de formato 5v5/6v6. Fontes e créditos ficam em detalhes recolhíveis. A oficina de perks usa objetivos com ícones, separa luta comum de uso da suprema (para os efeitos explicitamente revisados), e permite montar um plano com uma opção por nível. O plano é mantido apenas durante a sessão aberta, sem aplicar nada no jogo. O modo de partida usa quatro cards expansíveis com preparação por luta. Animações respeitam a preferência de movimento reduzido do navegador.
