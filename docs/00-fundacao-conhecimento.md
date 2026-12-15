# Hefest — Fundação do Conhecimento

> Status: rascunho v0 (13/12/2026). Define **o que** vamos coletar e **como** vamos refinar, antes de escrever qualquer linha da skill.

---

## 1. O que o conhecimento precisa permitir

O Hefest não é uma enciclopédia de motion. É um especialista que precisa conseguir fazer quatro coisas. Todo conhecimento coletado deve servir a pelo menos uma delas:

| Capacidade | Pergunta que responde | Exemplo |
|---|---|---|
| **Decidir** | "Qual a melhor forma de animar isso?" | Escolher entre um reveal com máscara ou um stagger de letras para um título |
| **Especificar** | "Com quais números exatamente?" | 400 ms, cubic-bezier(0.22, 1, 0.36, 1), 40 ms de stagger, overshoot de 6% |
| **Executar** | "Como isso vira arquivo/código?" | Gerar a cena em Remotion/HyperFrames/GSAP, uma expressão de After Effects, um script de Blender |
| **Criticar** | "O que está errado nesta animação e como corrigir?" | "O ease-in na entrada deixa o elemento lento justamente quando o olho o procura" |

Regra de ouro: **conhecimento que não vira decisão, número, código ou diagnóstico não entra.** "Animação deve ser fluida" não serve. "Entradas usam ease-out, saídas ease-in, e a saída dura ~70–80% da entrada" serve.

---

## 2. As camadas de conhecimento

Organizado do mais universal (muda pouco, vale para tudo) ao mais específico (muda com ferramenta e moda).

### Camada 1 — Fundamentos do movimento
A física percebida e os princípios clássicos. Valem para 2D, 3D, UI e código.
- Os 12 princípios da animação (squash & stretch, antecipação, staging, follow-through, slow in/out, arcos, ação secundária, timing, exagero, solid drawing, appeal, straight-ahead vs pose-to-pose)
- **Timing e spacing**: frames, durações, ritmo, holds
- **Easing**: curvas de Bézier, curvas de spring (massa/rigidez/amortecimento), quando usar cada família
- Peso, inércia, massa percebida
- Graph editor: curvas de valor vs. curvas de velocidade, leitura de curva

### Camada 2 — Linguagem visual do motion design
O que diferencia motion *design* de "coisas se mexendo".
- Composição e hierarquia em movimento (para onde o olho vai e quando)
- Coreografia: stagger, offset, sobreposição, leading/following elements
- Continuidade e transições (match cut, morph, wipe, zoom-through, shared element)
- Tipografia cinética
- Cor e luz em movimento
- Ritmo e sincronia com áudio (beat, acentos, respiração)
- Narrativa curta: estrutura de 5 s, 15 s, 30 s, 60 s

### Camada 3 — Técnicas por categoria
Receitas destiladas, cada uma com parâmetros.
- **2D**: shape animation, morphing de path, trim paths/line draw, máscaras e mattes, character rigging 2D, frame-by-frame, liquid/blob, partículas 2D
- **Tipografia**: reveals, kinetic type, text on path, variable fonts animadas
- **Logo & brand**: logo reveals, sistemas de motion de marca (motion guidelines)
- **UI motion**: microinterações, transições de tela, loading, feedback, acessibilidade (reduced motion)
- **Data viz animada**: gráficos crescendo, contadores, transições entre estados de dados
- **3D**: câmera (lentes, movimentos, rack focus), iluminação, materiais/PBR, simulações (cloth, rigid body, fluidos), instancing/cloners, procedural, render stylization (toon, clay, glass)
- **Compositing & acabamento**: motion blur, depth of field, grain, glow, color grading, chromatic aberration — e quando *não* usar

### Camada 4 — Implementação (ferramentas)
Como cada técnica vira artefato. Muda rápido, então fica isolada.
- **Código/web**: Remotion, HyperFrames, GSAP, Motion (Framer Motion), CSS/WAAPI, Lottie, Rive, three.js / React Three Fiber
- **Software**: After Effects (expressões, rigs), Blender (Python/Geometry Nodes), Cinema 4D (MoGraph)
- Tabela de equivalências: o mesmo conceito em cada ferramenta (ex.: "spring" em GSAP vs Remotion vs AE)

### Camada 5 — Estilo e referência
Vocabulário estético para traduzir pedidos vagos ("quero algo estilo Apple", "mais enérgico").
- Escolas/estilos: flat/corporate, Swiss/kinetic, 2.5D, collage, glitch, brutalista, isométrico, claymation 3D, "premium tech"
- Cada estilo descrito por **parâmetros técnicos** (durações típicas, famílias de easing, paleta, densidade, câmera) — não por "parecido com X"
- Mapa de adjetivos → parâmetros ("elegante" = durações longas, ease-out suave, pouco overshoot; "enérgico" = curtas, overshoot, stagger rápido, cortes no beat)

### Camada 6 — Processo e crítica
- Pipeline: briefing → roteiro → styleframes → storyboard → animatic → animação → acabamento → render/entrega
- Especificações de entrega: fps, resoluções, aspect ratios por plataforma, codecs, safe areas, duração por plataforma
- **Checklist de crítica**: os erros mais comuns e sua correção (linear demais, tudo entrando ao mesmo tempo, falta de hierarquia, easing errado, sem holds para leitura, texto que some antes de ser lido…)

---

## 3. A unidade de conhecimento: a "Ficha"

Todo conhecimento refinado vira uma ficha com o mesmo formato. Isso é o que permite ao Hefest consultar e aplicar de forma consistente.

```markdown
---
id: easing-entrada-saida
camada: 1-fundamentos
tags: [easing, timing, ui, 2d]
dimensao: [2d, 3d, ui]
confianca: alta        # alta = consenso/fonte forte; media = prática comum; baixa = opinião
fontes: [...]
---

# Nome do conceito

**Regra em uma linha:** ...

**Por que funciona:** (percepção / física / atenção)

**Parâmetros:** valores concretos e faixas (ms, frames @24/30/60fps, curvas, %)

**Quando usar / quando não usar:**

**Erros comuns → correção:**

**Implementação:** snippet mínimo em pelo menos um alvo (ex.: Remotion/GSAP/AE)

**Relacionadas:** [[outra-ficha]]
```

Três campos são inegociáveis: **regra em uma linha**, **parâmetros** e **erros comuns**. São eles que transformam teoria em capacidade de decidir, especificar e criticar.

---

## 4. Como vamos coletar e refinar

**Fluxo por tópico:**
1. **Coletar**: reunir fontes primárias sobre o tópico (ver lista abaixo)
2. **Destilar**: extrair regras, números e exceções, nunca copiar texto
3. **Reconciliar**: onde fontes divergem, registrar a divergência e o contexto de cada uma
4. **Fichar**: escrever no formato da seção 3, com nível de confiança
5. **Provar**: gerar uma animação de teste aplicando a ficha (antes/depois) para validar que a regra produz resultado visivelmente melhor
6. **Revisar**: você aprova ou corrige; o que você corrige vira conhecimento de "gosto da casa". Essa revisão acontece só durante a **construção da base**. Em operação, o Hefest decide sozinho ([doutrina §1.1](02-doutrina-hefest.md#11-autonomia-criativa-o-hefest-decide-não-pergunta)).

**Tipos de fonte (por ordem de peso):**
- Livros canônicos: *The Illusion of Life* (Thomas & Johnston), *The Animator's Survival Kit* (Williams), *Timing for Animation* (Whitaker & Halas)
- Sistemas de motion publicados: Material Design Motion, Apple HIG (Motion), IBM Carbon Motion, Fluent Motion
- Educação especializada: School of Motion, documentação técnica de GSAP/Remotion/Blender/AE
- Análise de peças reais (quebrar frame a frame: durações, curvas, coreografia)
- Seu gosto e feedback — a camada que torna o Hefest *seu*, e não genérico

---

## 5. Estrutura de pastas proposta

```
Hefest/
├── docs/                     # decisões e planejamento (este arquivo)
├── knowledge/
│   ├── 1-fundamentos/
│   ├── 2-linguagem-visual/
│   ├── 3-tecnicas/
│   │   ├── 2d/  tipografia/  logo-brand/  ui/  dataviz/  3d/  compositing/
│   ├── 4-implementacao/
│   │   ├── remotion/  hyperframes/  gsap/  after-effects/  blender/  ...
│   ├── 5-estilos/
│   ├── 6-processo-critica/
│   └── 7-cinematografia/     # camada de qualidade (ver 01-camada-cinematografica.md)
├── sources/                  # registro de fontes (referência + resumo, sem cópia)
└── tests/                    # animações de prova de cada ficha
```

---

## 6. Ordem sugerida de construção

1. **Camada 1 completa** (timing, spacing, easing, 12 princípios) — é a base de tudo e é onde estão os números
2. **Checklist de crítica** (camada 6) — dá valor imediato e revela lacunas
3. **Camada 2** (coreografia, hierarquia, transições)
4. **Camada 4 para um único alvo de execução** — para podermos *provar* as fichas
5. Camadas 3 e 5, priorizando o tipo de trabalho que você mais vai produzir

---

## 7. Decisões

### Tomadas (13/12/2026)
1. **Tudo é gerado em código.** Nada de orientar trabalho manual em After Effects ou Blender.
2. **2D:** Remotion e HyperFrames são usados como **motores de render**. Quem decide o movimento é o Hefest, não os templates/padrões dessas ferramentas.
3. **3D:** Sculta para **geometria** (modelagem por script, exporta GLB). Ver a ressalva em [01-camada-cinematografica.md](01-camada-cinematografica.md#ressalva-sobre-o-sculta): o Sculta não anima nem faz render final, então animação, câmera, luz e render ficam em three.js / React Three Fiber dentro do Remotion/HyperFrames.
4. **Barra de qualidade:** nível cinematográfico, com uma camada de qualidade separada (camada 7), detalhada em [01-camada-cinematografica.md](01-camada-cinematografica.md). Os 12 princípios e as 6 camadas são obrigatórios.

5. **Foco de uso:** motion graphics de qualquer âmbito, com prioridade para **social media** (Reels, TikTok, Shorts). A meta é uma peça viciante, que prende e **converte**, sempre fora do básico.
6. **Idioma:** a base de conhecimento (`knowledge/`) é escrita em **inglês**, porque o Hefest será publicado como skill no GitHub e o alcance é global. Os documentos de planejamento (`docs/`) seguem em português por enquanto.
