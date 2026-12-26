# Regras do MVP — Quest Log // Life RPG

Este documento descreve as regras de negócio e mecânicas de jogo implementadas no MVP do **Quest Log // Life RPG** (ficha de **PEDRO**, classe *Artífice Híbrido*), com fonte de verdade em `src/lib/quest-game.ts`.

> **Nota de escopo:** Os valores de XP, multiplicadores e decaimentos são mecânicas de gamificação, e não prescrições médicas ou clínicas. A meta de 3L de água é específica deste personagem (referências gerais: OMS para atividade física e AASM para 7–9h de sono). No protótipo atual, toda a telemetria (Watch 5, Academia, Cantil) é simulada e o estado permanece apenas em memória durante a sessão.

---

## Visão Geral dos Pilares e Progressão

O MVP organiza os hábitos diários em **3 pilares e 4 atributos**, cada um variando de **0 a 100 XP**:

| Pilar | Atributo | Hábito / Origem simulada | Faixa |
| --- | --- | --- | --- |
| **Pilar I — Corpo** | **Stamina** | Cardio — Corda, Caminhada, Futsal (*Watch 5*) | 0 – 100 XP |
| **Pilar I — Corpo** | **Força** | Musculação — Sobrecarga progressiva (*Academia*) | 0 – 100 XP |
| **Pilar II — Hidratação** | **Hidratação** | Água — Meta diária de 3.000 ml (*Cantil*) | 0 – 100 XP |
| **Pilar III — Recuperação** | **Recuperação** | Sono — Meta diária de 7h30 (*Watch 5*) | 0 – 100 XP |

### Nível Geral
- **Fórmula:** `Nível = floor(XP Total / 300) + 1`
- **Progresso do nível atual:** `XP Total % 300` (cada nível exige **300 XP**).
- **XP Total:** nunca fica abaixo de `0`.

### Estado Inicial (Dia 01)
- **Stamina:** `40 XP` (cronômetro de decaimento em `38h`)
- **Força:** `25 XP` (cronômetro de decaimento em `64h`)
- **Hidratação:** `30 XP` (`1.500 ml / 3.000 ml`)
- **Recuperação:** `20 XP` (`6h30 / meta 7h30`)
- **XP Total:** `115 XP` (**Nível 1**)
- **Status inicial:** `Fadiga / Desidratação (debuff)` — pois o sono está abaixo de `7h30` e a água está abaixo de `2.000 ml`.

---

## Regras dos 4 Hábitos do MVP

### 1. Cardio (`Stamina`)
- **Atividades representadas:** Corda, caminhada e futsal (estímulo cardiovascular).
- **Ação no MVP:** *Pular Corda (15 minutos)* (`action: "cardio"`).
- **Ganho base:** **+25 XP** em `Stamina` e no `XP Total`.
- **Modificadores de status:** recebe o multiplicador de treino ativo:
  - **Buff (`1,2x`):** `+30 XP`
  - **Neutro (`1,0x`):** `+25 XP`
  - **Debuff (`0,75x`):** `+18,75 XP`
- **Janela de decaimento:** ao registrar Cardio, o cronômetro (`cardioHours`) é reiniciado para **48h**.
- **Penalidade por inatividade:** se o cronômetro chegar a **0h** na virada do dia, perde **−5 XP** em `Stamina` (limitado ao saldo atual do atributo) e no `XP Total`.

### 2. Força (`Força`)
- **Atividade representada:** Treino de musculação (sobrecarga progressiva).
- **Ação no MVP:** *Musculação (50 minutos)* (`action: "strength"`).
- **Ganho base:** **+35 XP** em `Força` e no `XP Total`.
- **Modificadores de status:** recebe o multiplicador de treino ativo:
  - **Buff (`1,2x`):** `+42 XP`
  - **Neutro (`1,0x`):** `+35 XP`
  - **Debuff (`0,75x`):** `+26,25 XP`
- **Janela de decaimento:** ao registrar Força, o cronômetro (`strengthHours`) é reiniciado para **72h**.
- **Penalidade por inatividade:** se o cronômetro chegar a **0h** na virada do dia, perde **−6 XP** em `Força` (limitado ao saldo atual do atributo) e no `XP Total`.

### 3. Água 3L (`Hidratação`)
- **Meta diária:** **3.000 ml (3L)**, dividida em 6 doses de `500 ml`.
- **Ação no MVP:** *Beber Água (+500 ml)* (`action: "water"`).
- **Ganho por dose:** **+5 XP** em `Hidratação` e no `XP Total` (não sofre multiplicador de treino).
- **Bônus de meta diária:** ao completar **3.000 ml**, concede **+10 XP de bônus** adicionais uma única vez no dia (totalizando **+15 XP** na última dose de `500 ml`).
- **Trava diária:** após atingir `3.000 ml`, novas tentativas de beber água não alteram o estado até a virada do dia.
- **Penalidade por baixa hidratação:** se o dia encerrar com **menos de 2.000 ml**, perde **−8 XP** em `Hidratação` (limitado ao saldo atual) e no `XP Total`. Entre `2.000 ml` e `2.999 ml` não há penalidade, mas o buff não é ativado.
- **Reset diário:** na virada do dia, o volume consumido volta para `0 ml`.

### 4. Sono (`Recuperação`)
- **Meta diária:** **7h30** (`7,5h`) de sono restaurador.
- **Ação no MVP:** *Sono Bom (7h45 de descanso)* (`action: "sleep"`).
- **Ganho por registro:** **+35 XP** em `Recuperação` e no `XP Total` (não sofre multiplicador de treino) e define o sono do dia para **7h45** (`7,75h`).
- **Penalidade / efeito sistêmico:** não aplica perda direta de XP em `Recuperação` na virada do dia, mas dormir **menos de 7h30** ativa automaticamente o estado de **Debuff (−25% XP em treinos)**.
- **Reset diário:** na virada do dia, o registro de sono volta para `0h00`.

---

## Sistema de Status (Encantamentos Ativos)

O status global é calculado continuamente a partir do **Sono** e da **Água** do dia atual (`getStatus`):

| Status | Condição | Multiplicador de Treino (Cardio e Força) |
| --- | --- | --- |
| **Corpo Otimizado (`buff`)** | Sono `≥ 7h30` **E** Água `≥ 3.000 ml` | **+20% XP** (`1,2x`) |
| **Em Equilíbrio (`neutral`)** | Sono `≥ 7h30` **E** Água entre `2.000 ml` e `2.999 ml` | **XP padrão** (`1,0x`) |
| **Fadiga / Desidratação (`debuff`)** | Sono `< 7h30` **OU** Água `< 2.000 ml` | **−25% XP** (`0,75x`) |

- Sempre que o personagem entra no estado `buff` vindo de outro estado, um evento de sistema (*"Encantamento ativo: Corpo Otimizado!"*) é registrado no log.

---

## Virada de Dia (Simulação de Passagem do Tempo)

Ao acionar *Simular +1 dia sem treinar / água* (`action: "day"`):

1. O contador de dias (`day`) avança em **+1**.
2. Os cronômetros de treino diminuem em **24h** (com piso em `0h`):
   - `cardioHours = max(0, cardioHours - 24)`
   - `strengthHours = max(0, strengthHours - 24)`
3. Os decaimentos vencidos são aplicados e descontados do atributo e do `XP Total`:
   - `cardioHours === 0` → **−5 XP** em `Stamina`
   - `strengthHours === 0` → **−6 XP** em `Força`
   - `water < 2000` → **−8 XP** em `Hidratação`
4. Os marcadores diários são reiniciados: `water = 0` e `sleep = 0` (retornando o personagem ao status `debuff` até registrar sono e hidratação no novo dia).
5. O log de combate registra a passagem do tempo e mantém até os **40 eventos mais recentes**.

---

## Regras do Modo Tamagotchi (`/tamagotchi`)

O Modo Tamagotchi compartilha exatamente o mesmo estado e ações da ficha principal (`/`):

### Barras de Necessidade (0% a 100%)
- **Stamina:** valor atual de `stamina` (`0–100%`)
- **Força:** valor atual de `strength` (`0–100%`)
- **Água:** `min(100, water / 30)` (`100%` em `3.000 ml`)
- **Sono:** `min(100, (sleep / 7.5) * 100)` (`100%` em `7h30+`)

### Humor do Personagem (`getCareMood`)
Com base na média das 4 barras de necessidade:
- **Precisa de Cuidado (`debuff`):** se status for `debuff`, **OU** `cardioHours === 0`, **OU** `strengthHours === 0`, **OU** média das necessidades `< 30%`.
- **Corpo Otimizado (`optimized`):** se status for `buff` **E** média das necessidades `≥ 50%`.
- **Atenção (`attention`):** todos os demais cenários.
