# Abertura do BBKS Awards: ferramentas de animação

Tudo aqui é HTML/SVG desenhado em código, com som sintetizado. Para rodar, só precisa do **Node**, do **Google Chrome** e do **ffmpeg**, sem `npm install`.

## Como usar

```sh
node intro/ferramentas/servir.mjs                  # estúdio em http://localhost:5173/
#   abertura:      http://localhost:5173/
#   cena do bar:   http://localhost:5173/?roteiro=cenas/bar
#   está na hora:  http://localhost:5173/?roteiro=cenas/hora

node intro/ferramentas/renderizar.mjs --previa     # vídeo 960×540 rápido, para conferir
node intro/ferramentas/renderizar.mjs              # vídeo final 1920×1080 com som → intro/saida/
node intro/ferramentas/renderizar.mjs --roteiro cenas/bar
node intro/ferramentas/renderizar.mjs --quadro 12.5       # um PNG daquele instante
node intro/ferramentas/renderizar.mjs --de 8 --ate 14     # só um trecho

node intro/ferramentas/preparar.mjs                # depois de mudar algum personagem.svg em preinfo/
node intro/ferramentas/batidas.mjs musica.mp3      # acha o BPM e a 1ª batida de uma música
```

No estúdio:

| Tecla | O que faz |
|---|---|
| espaço | toca ou pausa |
| ←/→ | anda 1 quadro |
| shift+←/→ | anda 1 batida |
| `[` `]` | pula para a marca de cena anterior ou seguinte |
| M | liga ou desliga o som |
| G | mostra a área segura |
| R | repete do início ao chegar no fim |

Ao salvar qualquer arquivo de `intro/`, a página recarrega sozinha no mesmo ponto do vídeo.

## Pastas

| Caminho | O que é |
|---|---|
| `preinfo/` | o pacote original das caricaturas (fora do git: pesado e com fotos pessoais) |
| `gerado/personagens.js` | as 11 caricaturas separadas em cenário, figura e faixa, com ids sem conflito (gerado pelo `preparar.mjs`) |
| `roteiro.js` | **a abertura**: o único arquivo a editar para mudar a animação |
| `cenas/bar.js` | cena: Lua × Labubu jogando baralho no bar de Prehevil (com Marina, Cahara e Daan). As peças do bar são exportadas para reaproveitar |
| `cenas/hora.js` | **"Está na hora"** (96 s, 100 BPM): 8 lugares, cada um vê a hora, todos correm para a premiação |
| `cenas/locais/` | um arquivo por lugar (`revolucao prehevil quarto missa balada beco academia ludobar`) e o final (`corrida.js`: grade, corrida, chegada) |
| `cenas/kit.js` | braços com mãos, figurantes, multidão, relógios, celular, balões, susto, legenda, bandeira, urso, corredor, close do relógio (`insercao`), câmera própria de cada cena (`quadro`) |
| `motor/tempo.js` | linha do tempo, atores, curvas de movimento (`suave`, `volta`, `elastico`, `quica`, `forte`…) |
| `motor/palco.js` | palco 1920×1080: personagens, textos, faixas, mural, fundos, confete, câmera |
| `motor/transicoes.js` | transições: `tinta`, `iris`, `rasgo`, `chicote`, `tiras`, `flash` |
| `motor/som.js` | efeitos, trilha provisória gerada no BPM, música em arquivo, mixagem |
| `ferramentas/` | servidor do estúdio, renderizador, preparador, detector de batidas |
| `saida/` | vídeos e quadros renderizados (fora do git) |

## Como escrever um roteiro

O tempo é medido em batidas: `B(n)` é a batida n e `C(c)` é o compasso c (4 batidas). Se a música ou o BPM mudar, a animação inteira se reposiciona junto e os cortes continuam caindo no ritmo.

```js
export const config = { bpm: 112, fps: 30, duracao: 38.6 };

export default function roteiro({ palco, linha, som, tr, B, C }) {
  som.trilha([{ tipo: 'groove', compassos: 8 }]);       // ou som.musica('assets/musica/x.mp3')

  const cena = palco.cena();                            // grupo que junta um trecho
  cena.mostra(0);
  palco.fundo('#f2c14e', cena);
  const neto = palco.personagem('neto', cena, { x: 620, y: 520, s: 0.9 });
  neto.vai(B(1), 0.6, { r: -3 }, 'volta');              // anima até o valor
  neto.figura.amassa(B(2));                             // amassa e estica
  const nome = palco.texto('NETO', cena, { x: 1400, y: 520 }, { tam: 240 });
  nome.revela(B(0.5), 0.5, som);                        // letra a letra, com som
  palco.faixa('Nº 01', cena, { x: 1400, y: 700, o: 0 }).estala(B(1.5));
  som.efeito('pop', B(1.5));
  palco.tremor(B(4), 14);                               // chacoalha a câmera
  const meio = tr.tinta(C(2) - 0.45);                   // a transição devolve o instante em que a tela está coberta
  cena.esconde(meio);
  linha.marca(C(2), 'Próxima');                         // aparece no trilho do estúdio
}
```

**Personagens:** `neto thiago lua canto wendel jp labubu theo pedro artur calvo`. Opções: `{ cenario: false, moldura: null, faixa: false }` deixa só a pessoa, com fundo transparente. Cada personagem tem as partes `.figura`, `.cenario` e `.faixa`, que podem ser animadas separadamente.

**Movimentos dos atores:**

| Método | O que faz |
|---|---|
| `vai(t, dur, props, curva)` | anima até os valores dados |
| `poe(t, props)` | corte seco para os valores dados |
| `mostra(t)` / `esconde(t)` | aparece ou some em t |
| `estala(t)` | entra com um pulinho |
| `amassa(t)` | amassa e estica |
| `onda(prop, amp, período)` | balanço contínuo |

As propriedades são `x`, `y`, `s` (escala), `sx` e `sy`, `r` (giro em graus) e `o` (opacidade).

**Sons:**

| Tipo | Nomes |
|---|---|
| efeitos | `chicote splash pop tique papel iris impacto prato tambor sino fanfarra subida carta virar trombone murmurio viva vibra notif boing porta urso` |
| tipos de trilha | `rufar intro groove pausa final jazz marcha violao orgao eletronica lofi rock taverna tensao` |

## Regras de consistência visual (o motor já aplica)

- **Um só traço tremido** (`#boil`) para tudo, incluindo personagens, textos, formas, cenários e transições. Tudo "ferve" junto, 8 vezes por segundo.
- **Uma só textura de papel e uma vinheta** por cima do quadro inteiro, iguais em toda cena.
- **Uma só fonte** (Gochi Hand), contorno preto `#222` e a paleta de `COR` em `motor/palco.js`. A faixa laranja `#f4a261` é a das caricaturas.
- **O tempo vem do roteiro, não do relógio:** o estúdio e o vídeo final saem quadro a quadro idênticos.
- **Mãos liberadas** (só nas cenas novas, pelo `braco` do kit). Ângulos: 0 = para baixo, 90 = para a direita da tela, 180 = para cima; para o braço do lado esquerdo da tela ir para fora, use ângulos negativos.
- Decisões do pacote original que continuam valendo: **sem marcas** em roupas e objetos, Labubu com os dois piercings, um de cada lado, e cara emburrada.

## Pendências

- **Dois estilos de desenho:** 01–08 estão em "traço tremido" e 09–11 em "luz e sombra". Para tudo combinar, refazer 01–08 em luz e sombra, trocar os `personagem.svg` em `preinfo/` e rodar `preparar.mjs`.
- **A trilha é provisória.** Para usar uma música de verdade, coloque o arquivo em `assets/musica/`, rode `batidas.mjs` e use `som.musica(...)` no roteiro.
