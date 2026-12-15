# Hefest — Camada 7: Qualidade Cinematográfica

> Status: rascunho v0 (13/12/2026). Complementa [00-fundacao-conhecimento.md](00-fundacao-conhecimento.md).

As camadas 1–6 ensinam o Hefest a animar **certo**. A camada 7 existe para fazê-lo animar **bem**: é o padrão que separa uma peça cinematográfica de uma animação "correta, porém genérica".

Ela funciona de duas formas:
1. **Direção (antes de animar):** regras que moldam as decisões desde o storyboard.
2. **Portão de qualidade (depois do render):** a peça só é entregue se passar na rubrica da seção 5.

---

## 1. Por que Remotion e HyperFrames "saem podres"

O problema não é o motor, é a **direção**. Os dois renderizam qualquer coisa que um navegador desenhe, inclusive três.js com iluminação física. O resultado sai fraco porque, sem direção, o código cai nos padrões:

| Sintoma típico | Causa | O que o Hefest faz no lugar |
|---|---|---|
| Tudo parece "slide de PowerPoint" | Elementos entram isolados, sem coreografia | Coreografia com offset, overlap e um elemento líder por beat |
| Movimento duro, robótico | Easing linear ou um único ease para tudo | Curvas por função (entrada, saída, transferência, settle) + springs com massa |
| Parece digital "barato" | Sem motion blur, bordas perfeitas, cor chapada | Motion blur com shutter de 180°, grão sutil, gradação de cor, profundidade |
| Cenas desconectadas | Corte seco entre cenas sem relação | Continuidade (seção 3): o fim de uma cena *gera* o início da próxima |
| Sem peso | Objetos param instantaneamente | Follow-through, overlap, settle, ação secundária |
| 3D com cara de "demo" | Luz padrão, câmera estática, material genérico | Iluminação de 3 pontos/HDRI, lente definida, câmera com intenção |
| Texto ilegível | Some antes de ser lido | Holds calculados por tempo de leitura |

Ou seja: o Hefest usa Remotion/HyperFrames só como **película e projetor**. A direção, os números e a crítica vêm da base de conhecimento.

---

## 2. Os 12 princípios como regras verificáveis

Cada princípio vira uma regra que dá para conferir no código e no frame renderizado, e não apenas um "conceito".

| # | Princípio | Regra verificável (exemplos iniciais, refinar nas fichas) |
|---|---|---|
| 1 | Squash & stretch | Objetos "orgânicos" deformam no impacto preservando volume (scaleX × scaleY ≈ 1) |
| 2 | Antecipação | Movimentos grandes têm contra-movimento de ~10–20% da amplitude antes da ação |
| 3 | Staging | Em cada beat há **um** foco claro; o resto está mais escuro, desfocado, menor ou parado |
| 4 | Straight-ahead / pose-to-pose | Poses-chave definidas primeiro (keyframes de intenção); simulação para o caótico |
| 5 | Follow-through & overlap | Partes secundárias param depois da principal (atraso de 2–6 frames) |
| 6 | Slow in / slow out | Proibido easing linear em movimento físico; exceções documentadas (loops mecânicos, tickers) |
| 7 | Arcos | Trajetórias de objetos vivos são curvas, não linhas retas entre pontos |
| 8 | Ação secundária | Todo plano "parado" tem vida sutil: respiração, drift, partículas, luz |
| 9 | Timing | Duração deriva da massa/importância; o tempo de leitura dos textos é garantido |
| 10 | Exagero | Picos de overshoot proporcionais ao tom da peça (mapa de adjetivos da camada 5) |
| 11 | Solid drawing | No 3D/2.5D: perspectiva, volume e luz coerentes entre os planos |
| 12 | Appeal | Silhuetas legíveis, formas com ritmo (variação de tamanho e espaçamento) |

---

## 3. Continuidade "fora da curva"

O que mais diferencia uma peça cinematográfica é que **nunca há um corte sem motivo**. Técnicas a catalogar como fichas:

- **Match on action:** o movimento que começa numa cena termina na próxima, mantendo direção e velocidade
- **Match cut de forma:** um círculo vira a lente, que vira o planeta, que vira o botão
- **Shared element / morph:** o mesmo objeto atravessa as cenas e se transforma
- **Continuidade de vetor:** a velocidade e a direção na saída de uma cena são iguais às da entrada na próxima (sem "solavancos" de velocidade)
- **Câmera contínua:** um plano-sequência virtual que viaja entre os "ambientes" em vez de cortar
- **Transição motivada:** wipe causado por um objeto da cena, zoom-through por um elemento, luz que "lava" a tela
- **Continuidade de luz e cor:** paleta e direção da luz evoluem de forma gradual, sem saltos entre cenas
- **Continuidade sonora:** o áudio atravessa o corte (J-cut/L-cut) e os acentos visuais caem nos beats

Regra-mestra: **todo final de cena precisa conter a semente do início da próxima.**

---

## 4. Cinematografia virtual (vale para 2D e 3D)

Conhecimento a coletar e transformar em parâmetros:
- **Câmera:** distância focal como escolha narrativa (24 mm dramático, 50 mm neutro, 85 mm+ íntimo/compressão), movimentos (dolly, truck, crane, orbit, push-in), camera shake com intenção, parallax
- **Lente:** profundidade de campo, rack focus, bokeh, aberração cromática e vinheta em dose mínima
- **Exposição temporal:** motion blur pelo ângulo de obturador (180° como padrão), fps de entrega (24 cinematográfico; 30/60 para UI/social)
- **Luz:** key/fill/rim, HDRI, temperatura de cor, luz motivada, volumétricos
- **Acabamento:** color grading (curvas, split-toning), grão de filme, halation/bloom controlado, tonemapping (ACES/AgX)
- **Composição:** regra dos terços, linhas guia, espaço negativo, safe areas, leitura em cada aspect ratio

---

## 5. Portão de qualidade (rubrica)

Depois de renderizar, o Hefest extrai frames-chave (e, quando possível, uma strip de frames por segundo) e avalia a peça. Cada critério recebe nota de 0 a 3; **nenhum critério pode ficar abaixo de 2** para a entrega.

| Critério | 0 | 3 |
|---|---|---|
| Hierarquia/staging | Olho não sabe para onde ir | Um foco claro por beat |
| Timing & easing | Linear, uniforme | Curvas com função, ritmo variado |
| Peso & física | Objetos sem massa | Antecipação, overlap e settle coerentes |
| Continuidade | Cortes secos sem motivo | Toda transição é motivada |
| Corte invisível | Transição genérica ou corte seco | Toda ponte reaproveita objeto/cenário e o corte passa despercebido ([doutrina §4](02-doutrina-hefest.md#4-lei-dos-cortes-invisíveis)) |
| Ritmo | Planos longos e uniformes | Nenhum plano acima de 3 s, cortes no beat, hook em até 1 s |
| Coesão | Planos bonitos mas soltos | Tudo deriva da tese visual (forma-mãe, paleta, movimento, câmera) |
| Cinematografia | Câmera estática e luz chapada | Lente, luz e movimento com intenção |
| Acabamento | Cara de digital cru | Motion blur, grão, grade coerentes |
| Legibilidade | Texto some antes de ler | Holds garantidos, contraste ok |
| Sincronia com áudio | Ignora a trilha | Acentos nos beats |

Corte invisível, ritmo e coesão são **eliminatórios**: precisam de nota 3.

Quando reprovar, o Hefest aponta **qual critério**, **em que frame** e **qual ficha corrige**, e itera.

---

## 6. Stack de execução

| Etapa | 2D | 3D |
|---|---|---|
| Geometria | SVG / shapes / texto | **Sculta** (modelagem por script → GLB) |
| Animação, câmera e luz | Remotion / HyperFrames (com a direção do Hefest) | three.js / React Three Fiber dentro do Remotion/HyperFrames |
| Acabamento | Shaders/pós-processamento (blur, grão, grade) | Postprocessing do three.js (DoF, bloom, motion blur, tonemapping) |
| Render | Remotion / HyperFrames | Remotion / HyperFrames |
| QA | Frames-chave + rubrica | Frames-chave + rubrica |

### Ressalva sobre o Sculta

Pelo que encontrei, o Sculta é um motor de **modelagem** headless escrito em Rust e feito para agentes de IA. Ele gera geometria sólida a partir de um script e exporta GLB, STEP, STL, OBJ, 3MF, SVG e previews em PNG. A eficiência divulgada é em relação ao **Blender headless para tarefas de geometria**: os números de benchmark são dos próprios mantenedores. As fontes dizem que ele **não tem animação, rigging nem pipeline de render geral**.

Consequência: o Sculta é ótimo para **criar os objetos** (peças, logos extrudados, formas procedurais) de forma rápida e confiável. O movimento, a câmera, a luz e a qualidade cinematográfica acontecem depois, em three.js/R3F. Quando for o caso, precisamos de fichas de "Sculta → GLB → R3F" na camada 4.

---

## 7. Próximo passo

Começar a coleta pela **camada 1 (fundamentos)** já com a camada 7 em mente: cada ficha de princípio sai com a regra verificável correspondente da seção 2, e o portão de qualidade é testado em uma primeira peça curta, de 5 a 10 s.
