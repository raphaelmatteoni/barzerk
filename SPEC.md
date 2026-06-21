# SPEC.md — Barzerk: Idle RPG de Barra de Tarefas

> Versão: 0.2 (Aprovado)
> Data: 2026-06-20

---

## 1. Visão Geral do Produto

**Barzerk** é um idle RPG desktop que vive permanentemente na barra de tarefas do Windows. Uma janela pequena, flutuante e sempre-no-topo exibe um herói anime/shonen (estilo Dragon Ball) lutando automaticamente contra inimigos enquanto o usuário faz outras coisas no computador.

O loop central é simples: heróis lutam, ganham XP e ouro, sobem de nível, ficam mais fortes, derrotam inimigos mais difíceis — tudo sem intervenção ativa do jogador.

### Filosofia de design
- **Zero atrito**: o jogo roda em segundo plano, não exige atenção contínua.
- **Gratificação constante**: números sobem, animações acontecem, progresso é visível.
- **Visual expressivo**: mesmo com sprites placeholder, a linguagem visual (cores, fontes, layout) já comunica o estilo shonen.

---

## 2. Escopo do MVP (Fase 1)

### Incluído
- [ ] Janela flutuante com comportamento descrito na seção 6
- [ ] Um único herói — classe Guerreiro (sem seleção de classe, sem múltiplos personagens)
- [ ] Loop de auto-combate: herói ataca inimigo em tick fixo → inimigo morre → drop de ouro/XP → próximo inimigo spawna
- [ ] Sistema de level simples: XP acumula → level up → stats base sobem automaticamente
- [ ] Auth anônimo automático via Supabase — jogador começa a jogar sem cadastro
- [ ] Cloud save via Supabase — progresso sincronizado por conta; fallback local quando offline
- [ ] Drag-to-reposition — janela pode ser arrastada e posição é persistida
- [ ] Sprites placeholder: retângulos coloridos com labels de texto (arte entra em fase futura)
- [ ] HUD mínimo: HP do herói, HP do inimigo, nível atual, XP atual, ouro acumulado

### Explicitamente fora de escopo
- Múltiplos heróis ou seleção de personagem
- Classes e especialização (Guerreiro é fixo no MVP)
- Árvore de runas ou skills passivas
- Sistema de itens / loot com raridades
- Crafting ou forja
- Trading ou interação entre jogadores
- Rankings / leaderboards
- Arte final / spritesheet animado
- Sistema de quests ou missões
- Mapa ou progressão por zonas
- Configurações de janela expostas ao usuário
- Notificações do sistema operacional
- Auto-updater
- Vincular conta anônima a email/Google (fase futura)
- Ícone de tray / minimizar para tray

---

## 3. Stack Técnica

### Por que Tauri + React + TypeScript

| Critério | Electron | Tauri |
|---|---|---|
| Tamanho do bundle | ~150 MB | ~5–10 MB |
| Consumo de RAM | ~200 MB | ~30–50 MB |
| Uso de CPU idle | Alto | Baixo |
| Webview nativa | Chromium empacotado | WebView2 (Windows) |
| Linguagem do shell | Node.js | Rust |

Para um app que fica aberto 24/7 na barra de tarefas, o footprint de Tauri é incomparavelmente melhor. A lógica do jogo toda vive no frontend React/TypeScript. O shell Rust é mínimo: configuração da janela + posicionamento inicial.

### Versões alvo
- **Tauri**: 2.x
- **React**: 19.x
- **TypeScript**: 5.x
- **Vite**: 6.x (bundler padrão do Tauri 2)
- **Rust**: stable (toolchain gerenciado pelo Tauri CLI)
- **Supabase JS SDK**: 2.x

### Gerenciamento de estado
- **Zustand** — store leve, serialização simples, zero boilerplate

### Backend / Persistência — Supabase
- **Auth anônimo automático**: Supabase cria sessão silenciosa no primeiro launch
- **Cloud save**: tabela `game_saves` no PostgreSQL do Supabase com RLS
- **Fallback offline**: `tauri-plugin-store` (arquivo JSON local) quando sem conexão
- **Sync**: ao reconectar, compara `updated_at` — último write ganha

### Por que Supabase e não Rails agora
- Free tier cobre toda a fase de validação ($0/mês, 50k MAU, 500MB DB)
- Auth + banco prontos em horas vs dias
- Estado do jogo é ~2KB de JSON — não precisa de lógica server-side customizada
- Se o jogo crescer (eventos, anti-cheat, social), Rails entra nessa fase com razão clara

### Estilização
- **Tailwind CSS** — utility-first, rápido para UI densa com números e barras
- Fontes: **Bangers** (Google Fonts) para números de dano/level, **Inter** para UI

---

## 4. Estrutura de Pastas

```
barzerk/
├── src-tauri/
│   ├── src/
│   │   └── main.rs             # Configuração da janela, posicionamento inicial
│   ├── Cargo.toml
│   └── tauri.conf.json         # always_on_top, skip_taskbar, transparent, etc.
│
├── src/
│   ├── main.tsx
│   ├── App.tsx                 # Root: inicializa auth, carrega save, renderiza jogo
│   │
│   ├── game/                   # Lógica pura do jogo (sem JSX, sem I/O)
│   │   ├── engine.ts           # Game loop (setInterval tick-based)
│   │   ├── combat.ts           # Cálculos de combate
│   │   ├── leveling.ts         # Curva de XP, stats por nível
│   │   ├── enemies.ts          # Geração procedural de inimigos
│   │   └── types.ts            # Tipos TypeScript do estado do jogo
│   │
│   ├── store/
│   │   ├── gameStore.ts        # Store principal (Zustand)
│   │   └── persistenceSlice.ts # save/load: Supabase com fallback local
│   │
│   ├── lib/
│   │   ├── supabase.ts         # Cliente Supabase (anon key via env)
│   │   └── localStore.ts       # Wrapper tauri-plugin-store (offline)
│   │
│   ├── components/
│   │   ├── HeroSprite.tsx
│   │   ├── EnemySprite.tsx
│   │   ├── CombatArena.tsx     # data-tauri-drag-region aqui
│   │   ├── HUD.tsx
│   │   ├── DamageNumber.tsx
│   │   └── LevelUpBanner.tsx
│   │
│   ├── hooks/
│   │   ├── useGameLoop.ts
│   │   └── useAuth.ts          # Garante sessão anônima ativa
│   │
│   └── assets/
│
├── .env.local                  # VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY
├── .gitignore                  # .env.local incluído
├── SPEC.md
├── README.md
├── package.json
└── vite.config.ts
```

---

## 5. Schema Supabase

### Migration SQL

```sql
create table game_saves (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  payload     jsonb not null,
  updated_at  timestamptz not null default now(),

  constraint game_saves_user_id_key unique (user_id)
);

alter table game_saves enable row level security;

create policy "own save only" on game_saves
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```

### Fluxo de save/load

```
LOAD:
  1. supabase.auth.signInAnonymously() se não há sessão ativa
  2. SELECT payload FROM game_saves WHERE user_id = uid
  3. Se encontrar → popular gameStore
  4. Se não encontrar → estado inicial (first run)
  5. Se offline → ler do tauri-plugin-store

SAVE (a cada 60 ticks ou ao fechar):
  1. Serializar gameStore
  2. UPSERT em game_saves
  3. Escrever no tauri-plugin-store (cache offline)
```

---

## 6. Comportamento da Janela

| Propriedade | Valor | Motivo |
|---|---|---|
| `width` | `380` | Cabe na maioria das resoluções |
| `height` | `120` | Altura de uma "barra" acima da taskbar |
| `resizable` | `false` | Layout fixo |
| `always_on_top` | `true` | Core da proposta |
| `skip_taskbar` | `true` | Não aparece na barra de tarefas |
| `decorations` | `false` | UI customizada, sem barra de título nativa |
| `transparent` | `true` | Bordas arredondadas e fundo semitransparente |
| `shadow` | `true` | Profundidade visual |
| `x` / `y` | Calculado em `main.rs` | Canto inferior direito, acima da taskbar |

### Drag to reposition
- `data-tauri-drag-region` na div da `CombatArena`
- Posição salva na store e restaurada no próximo launch

### Controles da janela (embutidos na UI)
- `[×]` Fechar com auto-save antes de fechar

---

## 7. Modelo de Dados

```typescript
// src/game/types.ts

export interface HeroStats {
  maxHp: number;
  attack: number;
  defense: number;
  attackSpeed: number;
}

export type HeroClass = 'warrior'; // expandir: 'mage' | 'archer' | ...

export interface Hero {
  class: HeroClass;
  level: number;
  currentHp: number;
  xp: number;
  xpToNextLevel: number;
  stats: HeroStats;
}

export interface Enemy {
  id: string;
  name: string;
  level: number;
  maxHp: number;
  currentHp: number;
  xpReward: number;
  goldReward: number;
  color: string;
}

export interface GameState {
  hero: Hero;
  currentEnemy: Enemy;
  gold: number;
  totalKills: number;
  combatLog: CombatEvent[];
  windowPosition: { x: number; y: number } | null;
  lastSavedAt: string | null;
}

export interface CombatEvent {
  tick: number;
  type: 'hero_attack' | 'enemy_attack' | 'enemy_death' | 'level_up' | 'gold_drop';
  value?: number;
}
```

### Stats do Guerreiro (lv 1)

| Stat | Valor | Progressão |
|---|---|---|
| `maxHp` | 100 | +20/nível |
| `attack` | 10 | +3/nível |
| `defense` | 2 | +1/nível |
| `attackSpeed` | 1.0 atk/s | fixo no MVP |

### Curva de XP
```
xpToNextLevel(level) = floor(100 * level^1.5)
```
- Lv 1→2: 100 XP | Lv 5→6: 559 XP | Lv 10→11: 1581 XP

### Inimigos (geração procedural)
```
maxHp      = floor(80  * heroLevel^1.2)
attack     = floor(8   * heroLevel^1.1)
xpReward   = floor(50  * heroLevel^1.3)
goldReward = floor(10  * heroLevel)
```
Tiers: Tier 1 (lv 1–5): Slime/Goblin | Tier 2 (6–15): Orc/Skeleton | Tier 3 (16+): Demon/Dragon

---

## 8. Game Loop

```
TICK_RATE = 1000ms

Tick par   → Herói ataca inimigo
Tick ímpar → Inimigo ataca herói

Após ataque do herói:
  Se enemy.hp <= 0:
    addXP + addGold → spawnNextEnemy()

Após ataque do inimigo:
  Se hero.hp <= 0:
    stunned por 3 ticks → restaura 30% HP → reinicia combate

A cada 60 ticks: auto-save

Dano:
  heroDamage  = max(1, hero.attack  - enemy.defense)
  enemyDamage = max(1, enemy.attack - hero.defense)
```

---

## 9. Decisões — Todas Fechadas

| # | Decisão | Escolha |
|---|---|---|
| 1 | Backend | Supabase ✅ |
| 2 | Auth | Anônimo automático ✅ |
| 3 | Fallback offline | `tauri-plugin-store` ✅ |
| 4 | CSS | Tailwind CSS ✅ |
| 5 | Drag-to-reposition | Incluído no MVP ✅ |
| 6 | Timing de combate | Tick alternado (par=herói, ímpar=inimigo) ✅ |
| 7 | Identidade do herói | Classe Guerreiro, sem campo de nome ✅ |
| 8 | Tray icon | Fora do MVP ✅ |

---

## 10. Checklist de Aceite do MVP

- [ ] App abre como janela flutuante posicionada acima da taskbar
- [ ] Janela não aparece na taskbar do Windows
- [ ] Janela fica sempre no topo de outras janelas
- [ ] Janela pode ser arrastada e posição é restaurada no próximo launch
- [ ] Herói e inimigo são renderizados (retângulos coloridos)
- [ ] Barras de HP do herói e do inimigo se atualizam em tempo real
- [ ] Inimigo morre após acumular dano suficiente
- [ ] Próximo inimigo spawna imediatamente após morte
- [ ] XP e ouro acumulam corretamente
- [ ] Level up acontece ao atingir threshold de XP
- [ ] Stats do herói sobem no level up
- [ ] Sessão anônima é criada silenciosamente no primeiro launch
- [ ] Progresso é salvo no Supabase a cada 60 segundos
- [ ] Progresso é carregado do Supabase ao reabrir
- [ ] Fechar a janela dispara save imediato
- [ ] Com internet cortada: save/load funcionam via arquivo local
- [ ] App roda sem erros no Windows 10/11
