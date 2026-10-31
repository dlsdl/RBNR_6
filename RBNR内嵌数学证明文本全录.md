# RBNR 数论研究5 · 内嵌数学证明文本全录

> 整理自 `RBNR-gh-pages` 构建产物（版本 3rd Retribution）中数论研究5（良序性）页面内嵌的数学证明文本，提取时间 2026-10-23。
> 游戏内共 **27 段 RAW:: 文本**（约 2.6 万字符），全部收录于此，无删节。
>
> **转换口径**：游戏内原文为 LaTeX（`\(...\)` 行内 / `\[...\]` 独立公式），本文统一转为 `$...$` / `$$...$$` 以便 Markdown 渲染；其余文字逐字保留。
> **游戏内展示方式**：文本按页展示（`第 {page} 页`），每完成一个证明步骤，对应文本页解锁。

---

## 阅读指南：两条证明的数学脉络

**初等序列（PrSS）停机性证明**——经典的大数记号停机性论证结构：

```
递归定义集合 P
  → 结构归纳：P 的元素形如 gen(A,B) = A⌢(0)⌢B⁺，且生成唯一（引理1.1/1.2）
  → 定义展开函数 expand（引理2 给出其行为分类，引理3 证明输出仍在 P 内）
  → 定义 trans: P → ε₀（把序列翻译成序数）
  → 引理4：每次展开使 trans 严格减小
  → 停机性（引理5）：若可无限展开，则得到序数无穷降链，与良基性矛盾 ∎
```

**BMS 良序性证明**——基于反射原理的良序性论证：

```
数组与 m-父项/m-祖先递归定义
  → 展开算子 A[n] 与 BMS 的闭包定义
  → 引理1：展开在字典序上下降；引理2：BMS 全序
  → 引理3：展开保持祖先关系的五个命题（对 k 归纳，最长一段）
  → 引理4：可构造层次 L_α 的 Σₙ₊₁-初等子结构反射
  → 定理：定义保序函数 o: BMS→Ord，若存在无穷降链则导出序数无穷降链 ∎
```

两条证明共用同一个骨架：**把记号系统翻译成序数（或保序函数），利用序数的良基性排除无穷下降**。这也是 googology 社区证明此类记号系统的标准范式。

---

## 第一部分：初等序列（PrSS）停机性证明

> 对应游戏内证明链阶段一（步骤 0–14）。选择证明目标 1「初等序列 (Primitive Sequence System) 的停机性」后逐步解锁。

### 0.1 初等序列的定义（prssdefinition）

> 游戏内配色规则：规则 3 中复制的两段分别以红色/蓝色标出。

初等序列$(a_0,a_1,\ldots,a_{m-1},a_m)$定义如下：

$$1.\ (\ ) = 0$$

$$2.\ (\#,0) = (\#)+1$$

$3.\ (\#_1,{\color{Red} a_i,\#_2},a_k) = (\#_1,{\color{Red} a_i,\#_2},{\color{Blue} a_i,\#_2},\ldots)$，其中$\#_1,\#_2$为任意两段合法序列，$a_k>0$，

$a_i = a_k-1$为$a_k$前首个小于$a_k$的数，

省略号代表任意有限次循环的极限。

### 0.2 集合 P 的递归定义（prss1）→ 游戏步骤 1「获得 P 的递归定义」

定义由自然数构成的有限长数列的集合 P，递归定义如下：

$$P_0 := \{E\}$$

$$P_{n+1} := P_n \cup \{S \frown (0) \frown T^+ | S \in P_n \land T \in P_n\}$$

$$P := \bigcup_{n \in \mathbb N} P_n$$

### 0.3 记号约定（prss2）

以下，用 $E$ 表示空序列，用$\frown$ 表示数列之间的连接。

对于数列 $S$，用$\textrm{length}(S)$ 表示数列$S$ 的长度，用$S_n(n < \textrm{length}(S))$ 表示$S$ 的第 $n$ 项，

用 $S_\Box$ 表示 $S$ 的末项，用$S^+$ 表示 $S$ 各项加$1$ 后的数列。

对于数列 $S$ 和满足 $m$$\le n \le \textrm{length}(S)$ 的自然数$m,n$，

将满足$T_x = S_{m+x}(\textrm{if}\ x < n-m)$ 且$\textrm{length}(T) = n-m$ 的唯一数列$T$ 表示为 $\textrm{sub}(S,m,n)$。

### 1. 引理1.1（prss3）→ 游戏步骤 2，消耗 100,000 推演能量

使用基于 $P$ 构造的结构归纳法证明。

若$S = E$，则显然有 $S = E$ 或$S_0 = 0$。

若存在$(s,t) \in P^2$ 满足$S = s \frown (0) \frown t^+$，且两者均满足条件。

若 $s = E$，则$S = s \frown (0) \frown t^+ = E \frown (0) \frown t^+ = (0) \frown t^+$，所以 $S_0 = 0$。

若$s_0 = 0$，则由于$S = s \frown (0) \frown t^+$，有$S_0 = 0$。

通过结构归纳法，表明对于任意$P$ 的元素 $S$，有$S = E$

> 游戏内此页末尾直接附奖励文本："引理1.1奖励：你可以自动更新溶液数量，九头蛇能量第二软上限变得更弱，推演能量获取速度×10。"

### 2. 引理1.2（prss4）→ 游戏步骤 3，消耗 500,000,000 推演能量

证明其逆否命题。

即，由 $A \neq C$ 或$B \neq D$ 推导出$A \frown (0) \frown B^+ \neq C \frown (0) \frown D^+$。

若$A \neq C$，则要么$\textrm{length}(A) \neq \textrm{length}(C)$，要么存在$n < \textrm{length}(A)$ 满足$A_n \neq C_n$。

若$\textrm{length}(A) \neq \textrm{length}(C)$（不失一般性，设$\textrm{length}(A) < \textrm{length}(C)$），

则$(C \frown (0) \frown D^+)_{\textrm{length}(C)} = ((0) \frown D^+)_{0} = 0$。

另一方面，$(A \frown (0) \frown B^+)_{\textrm{length}(C)} = ((0) \frown B^+)_{\textrm{length}(C) - \textrm{length}(A)} = B^+_{\textrm{length}(C) - \textrm{length}(A) -1} > 0$，

因此第 $\textrm{length}(C)$ 项不相等，故$A \frown (0) \frown B^+ \neq C \frown (0) \frown D^+$。

若存在 $n < \textrm{length}(A)$ 满足$A_n \neq C_n$，则对于该$n$，有$(A \frown (0) \frown B^+)_n \neq (C \frown (0) \frown D^+)_n$，

所以$A \frown (0) \frown B^+ \neq C \frown (0) \frown D^+$。

若$A = C$ 且$B \neq D$，则$A \frown (0) \frown B^+ = C \frown (0) \frown B^+ \neq C \frown (0) \frown D^+$。

综上，若 $A \neq C$ 或$B \neq D$，则$A \frown (0) \frown B^+ \neq C \frown (0) \frown D^+$。

> 引理1.2 之后游戏补充说明页（prss5）：

$P$ 是由 $E$ 和函数$(A,B) \mapsto A \frown (0) \frown B^+$生成的函数，引理 1.2 断言了自由生成（即$P$的元素不会以两种不同的方式表示）。

由于该函数在后续证明中非常重要，将其简记为$\textrm{gen}(A,B) := A \frown (0) \frown B^+$。

### 3. 引理1 的两条陈述（prss5，步骤 2/3 的合并表述）

1. 对于任意 $P$ 的元素 $S$，有$S$ = $E$ 或$S_0 = 0$。
2. 对于任意 $P$ 的元素$A,B,C,D$，若$A \frown (0) \frown B^+ = C \frown (0) \frown D^+$，则 $A = C$ 且 $B = D$。

### 4. 展开函数 expand 的定义（prss6）→ 游戏步骤 4「定义初等序列展开函数」，消耗 1.000e15

定义函数$\textrm{expand} : (P \setminus \{E\}) \times \mathbb N \to \mathbb N^{<\omega}$如下。

注意定义域的元素 $S$ 非空，因此$S_\Box$ 是确定的。

若 $S_\Box = 0$，则$\textrm{expand}(S) := \textrm{sub}(S,0,\textrm{length}(S)-1)$。

若 $S_\Box > 0$，则（由引理1.1）$0 \in \{i \in \mathbb N | i < \textrm{length}(S) \land S_i < S_\Box\}$，因此$\{i \in \mathbb N | i < \textrm{length}(S) \land S_i < S_\Box\}$非空。

定义$\textrm{br}(S) := \max \{i \in \mathbb N | i < \textrm{length}(S) \land S_i < S_\Box\}$。

定义$\textrm{gp}(S) := \textrm{sub}(S,0,\textrm{br}(S))$。

定义$\textrm{bp}(S) := \textrm{sub}(S,\textrm{br}(S),\textrm{length}(S)-1)$。

定义$\textrm{expand}(S) := \textrm{gp}(S) \frown \underbrace{\textrm{bp}(S) \frown \cdots \frown \textrm{bp}(S)}_{n}$。

### 5. 引理2：expand 的行为分类（prss7）→ 游戏步骤 5「解锁引理2」

1. 对于任意 $A \in P$，有$\textrm{expand}(\textrm{gen}(A,E),n) = A$。
2. 对于任意 $(A,B) \in P^2$，

有$\textrm{expand}(\textrm{gen}(A,\textrm{gen}(B,E)),n) = A \frown \underbrace{(0) \frown B^+ \frown \cdots \frown (0) \frown B^+}_n$。

3. 对于任意$(A,B,C) \in P^2 \times (P \setminus \{E\})$，

有$\textrm{expand}(\textrm{gen}(A,\textrm{gen}(B,C)),n) = \textrm{gen}(A,\textrm{expand}(\textrm{gen}(B,C),n))$。

### 6. 引理2.1 的证明（prss8）→ 游戏步骤 6，消耗 1.0000e34

令 $S := \textrm{gen}(A,E)$，则$S = A \frown (0) \frown E^+ = A \frown (0)$，

所以$S_\Box = 0$。因此，$\textrm{expand}(S,n) = \textrm{sub}(S,0,\textrm{length}(S)-1) = A$。

### 7. 引理2.2 的证明（prss9）→ 游戏步骤 7，消耗 1.0000e52

令 $S := \textrm{gen}(A,\textrm{gen}(B,E))$，则$S = A \frown (0) \frown (B \frown (0) \frown E^+)^+ = A \frown (0) \frown B^+ \frown (1)$。因此，$S_\Box = 1 > 0$。$\textrm{br}(S) = \max \{i \in \mathbb N | i < \textrm{length}(S) \land S_i < S_\Box\} = \max \{i \in \mathbb N | i < \textrm{length}(S) \land S_i < 1\} = \max \{i \in \mathbb N | i < \textrm{length}(S) \land S_i = 0\}$。此处，由于 $S_{\textrm{length}(A)} = 0$，所以$\textrm{length}(A) \in \{i \in \mathbb N | i < \textrm{length}(S) \land S_i = 0\}$。另外，对于任意 $n > \textrm{length}(S)$，有$S_n = (B^+ \frown (1))_{n-\textrm{length}(S)-1} = 1+(B \frown (0))_{n-\textrm{length}(S)-1} > 0$，所以$n \notin \{i \in \mathbb N | i < \textrm{length}(S) \land S_i = 0\}$。因此，$\textrm{br}(S) = \max \{i \in \mathbb N | i < \textrm{length}(S) \land S_i = 0\} = \textrm{length}(A)$。此时，$\textrm{gp}(S) = \textrm{sub}(S,0,\textrm{br}(S)) = \textrm{sub}(A \frown (0) \frown B^+ \frown (1),0,\textrm{length}(A)) = A$。另外，$\textrm{bp}(S) = \textrm{sub}(S,\textrm{br}(S),\textrm{length}(S)-1) = \textrm{sub}(A \frown (0) \frown B^+ \frown (1),\textrm{length}(A),\textrm{length}(S)-1) = (0) \frown B^+$。因此，$\textrm{expand}(S,n) = A \frown \underbrace{(0) \frown B^+ \frown \cdots \frown (0) \frown B^+}_n$。

### 8. 引理2.3 的证明（prss10）→ 游戏步骤 8，消耗 1.7977e308

令 $S := \textrm{gen}(A,\textrm{gen}(B,C))$，则$S = A \frown (0) \frown (B \frown (0) \frown C^+)^+ = A \frown (0) \frown B^+ \frown (1) \frown C^{++}$。由于 $C \neq E$，有$S_\Box = C_\Box^{++} = C_\Box+2 > 1$。另外，由于$S_{\textrm{length}(A)+1+\textrm{length}(B)} = 1$，所以$\textrm{length}(A)+1+\textrm{length}(B) \in \{i \in \mathbb N | i < \textrm{length}(S) \land S_i < S_\Box\}$。特别地，$\textrm{br}(S) = \max\{i \in \mathbb N | i < \textrm{length}(S) \land S_i < S_\Box\} \ge \textrm{length}(A)+1+\textrm{length}(B)$。令 $r := \textrm{br}(S)$。求$\textrm{br}(B \frown (0) \frown C^+) = \max\{i \in \mathbb N | i < \textrm{length}(B \frown (0) \frown C^+) \land (B \frown (0) \frown C^+)_i < (B \frown (0) \frown C^+)_\Box\}$。根据$\textrm{length}(A)+1+\textrm{length}(B \frown (0) \frown C^+) = \textrm{length}(S)$，$S_{\textrm{length}(A)+1+i} = (B \frown (0) \frown C^+)_i-1$，以及 $S_\Box = (B \frown (0) \frown C^+)_\Box-1$，可得$\{i \in \mathbb N | i < \textrm{length}(B \frown (0) \frown C^+) \land (B \frown (0) \frown C^+)_i < (B \frown (0) \frown C^+)_\Box\} = \{i \in \mathbb N | \textrm{length}(A)+1+i < \textrm{length}(S) \land S_{\textrm{length}(A)+1+i} < S_\Box\}$。因此，$\textrm{br}(B \frown (0) \frown C^+) = \max\{i \in \mathbb N | i < \textrm{length}(B \frown (0) \frown C^+) \land (B \frown (0) \frown C^+)_i < (B \frown (0) \frown C^+)_\Box\} = r-\textrm{length}(A)-1$。

因此，$\textrm{gp}(B \frown (0) \frown C^+) = \textrm{sub}(B \frown (0) \frown C^+,0,r-\textrm{length}(A)-1)$，所以$\textrm{gp}(B \frown (0) \frown C^+)^+ = \textrm{sub}((B \frown (0) \frown C^+)^+,0,r-\textrm{length}(A)-1) = \textrm{sub}(S,\textrm{length}(A)+1,r)$。另外，$\textrm{bp}(B \frown (0) \frown C^+) = \textrm{sub}(B \frown (0) \frown C^+,r-\textrm{length}(A)-1,\textrm{length}(B \frown (0) \frown C^+))$，所以$\textrm{bp}(B \frown (0) \frown C^+)^+ = \textrm{sub}((B \frown (0) \frown C^+)^+,r-\textrm{length}(A)-1,\textrm{length}(B \frown (0) \frown C^+)-1) = \textrm{sub}(S,r,\textrm{length}(S)-1)$。进一步，$\textrm{gp}(S) = \textrm{sub}(S,0,r),\ \textrm{bp}(S) = \textrm{sub}(S,r,\textrm{length}(S)-1)$。因此，$\textrm{expand}(B \frown (0) \frown C^+,n)^+ = \textrm{gp}(B \frown (0) \frown C^+)^+ \frown \underbrace{\textrm{bp}(B \frown (0) \frown C^+)^+ \frown \cdots \frown \textrm{bp}(B \frown (0) \frown C^+)^+}_{n} = \textrm{sub}(S,\textrm{length}(A)+1,r) \frown \underbrace{\textrm{bp}(S) \frown \cdots \frown \textrm{bp}(S)}_{n}$。因此，$\textrm{expand}(S,n) = \textrm{sub}(S,0,r) \frown \underbrace{\textrm{bp}(S) \frown \cdots \frown \textrm{bp}(S)}_{n} = A \frown (0) \frown \textrm{sub}(S,\textrm{length}(A)+1,r) \frown \underbrace{\textrm{bp}(S) \frown \cdots \frown \textrm{bp}(S)}_{n} = A \frown (0) \frown \textrm{expand}(B \frown (0) \frown C^+,n)^+$。

### 9. 引理3：expand 的值域（prss11）→ 游戏步骤 9「解锁引理3」；证明（prss12）→ 步骤 10，消耗 3.000e325

$\textrm{expand}$ 的值域

对于任意 $S \in P$ 和$n \in \mathbb N$，有$S = E$ 或$\textrm{expand}(S,n) \in P$。

证明（prss12）：

使用基于 $P$ 构造的结构归纳法。若$S = E$，情况显然。若存在$(T,U) \in P^2$ 满足$S = \textrm{gen}(T,U)$，且两者均满足条件。若$U = E$，则由引理 2.1，有$\textrm{expand}(S,n) = T \in P$。接下来，假设存在$(V,W) \in P^2$ 满足$U = \textrm{gen}(V,W)$，且两者均满足条件。若$W = E$，则$S = \textrm{gen}(T,\textrm{gen}(V,E))$，由引理 2.2，有$\textrm{expand}(S,n) = T \frown \underbrace{(0) \frown V^+ \frown \cdots \frown (0) \frown V^+}_n$。此处对 $n$ 使用数学归纳法，有$\textrm{expand}(S,0) = T \in P$，且$\textrm{expand}(S,k+1) = \textrm{expand}(S,k) \frown (0) \frown V^+ = \textrm{gen} (\textrm{expand}(S,k),V)$，因此可以证明对于任意 $n \in \mathbb N$，有$\textrm{expand}(S,n) \in P$。若$W \neq E$，则$S = \textrm{gen}(T,\textrm{gen}(V,W))$，由引理 2.3，有$\textrm{expand}(S,n) = \textrm{gen}(T,\textrm{expand}(\textrm{gen}(V,W),n)) = \textrm{gen}(T,\textrm{expand}(U,n)) \in P$。 因此，对于任意 $S \in P$，有$S = E$ 或$\textrm{expand}(S,n) \in P$。

> 游戏内 prss12 页末尾附带引理 2/3 的定位说明与 trans 映射定义（为引理4 作铺垫）：

引理 2 是通过 $P$ 的结构对$\textrm{expand}$ 行为进行分类的方法。引理 3 表明$\textrm{expand}$ 的输出$P$ 的元素。

通过 $P$ 的结构递归定义映射$\textrm{trans} : P \to \varepsilon_0$。注意$\varepsilon_0$ 是对加法和$\omega$ 幂封闭的序数。 - 若$S = E$，则$\textrm{trans}(S) := 0$。 - 若存在$(A,B) \in P^2$ 满足$S = \textrm{gen}(A,B)$，则$\textrm{trans}(S) := \textrm{trans}(A) + \omega^{\textrm{trans}(B)}$。

### 10. 引理4：expand 的递减性（prss13）→ 游戏步骤 11「解锁引理4」；证明（prss14）→ 步骤 12，消耗 1.000e695

$\textrm{expand}$ 的递减性

对于任意 $S \in P$ 和$n \in \mathbb N$，有$S = E$ 或$\textrm{trans}(\textrm{expand}(S,n)) < \textrm{trans}(S)$。

证明（prss14）：

> ⚠️ 校对注：游戏内 prss14 的"证明"文本与 prss12（引理3 的证明）逐字相同（含末尾 trans 定义段），疑为开发时的文本复用。此处忠实转录。

使用基于 $P$ 构造的结构归纳法。若$S = E$，情况显然。若存在$(T,U) \in P^2$ 满足$S = \textrm{gen}(T,U)$，且两者均满足条件。若$U = E$，则由引理 2.1，有$\textrm{expand}(S,n) = T \in P$。接下来，假设存在$(V,W) \in P^2$ 满足$U = \textrm{gen}(V,W)$，且两者均满足条件。若$W = E$，则$S = \textrm{gen}(T,\textrm{gen}(V,E))$，由引理 2.2，有$\textrm{expand}(S,n) = T \frown \underbrace{(0) \frown V^+ \frown \cdots \frown (0) \frown V^+}_n$。此处对 $n$ 使用数学归纳法，有$\textrm{expand}(S,0) = T \in P$，且$\textrm{expand}(S,k+1) = \textrm{expand}(S,k) \frown (0) \frown V^+ = \textrm{gen} (\textrm{expand}(S,k),V)$，因此可以证明对于任意 $n \in \mathbb N$，有$\textrm{expand}(S,n) \in P$。若$W \neq E$，则$S = \textrm{gen}(T,\textrm{gen}(V,W))$，由引理 2.3，有$\textrm{expand}(S,n) = \textrm{gen}(T,\textrm{expand}(\textrm{gen}(V,W),n)) = \textrm{gen}(T,\textrm{expand}(U,n)) \in P$。 因此，对于任意 $S \in P$，有$S = E$ 或$\textrm{expand}(S,n) \in P$。

引理 2 是通过 $P$ 的结构对$\textrm{expand}$ 行为进行分类的方法。引理 3 表明$\textrm{expand}$ 的输出$P$ 的元素。

通过 $P$ 的结构递归定义映射$\textrm{trans} : P \to \varepsilon_0$。注意$\varepsilon_0$ 是对加法和$\omega$ 幂封闭的序数。 - 若$S = E$，则$\textrm{trans}(S) := 0$。 - 若存在$(A,B) \in P^2$ 满足$S = \textrm{gen}(A,B)$，则$\textrm{trans}(S) := \textrm{trans}(A) + \omega^{\textrm{trans}(B)}$。

### 11. 停机性定理（prss15 / prss16）→ 游戏步骤 13「解锁引理5」/ 步骤 14「证明引理5，消耗 1.000e1125」

定理陈述（prss15）：

对于任意$S\in P, a:\mathbb N \rightarrow \mathbb N$，都存在$k \in \mathbb N$ 使得$S[a_0][a_1]\cdots[a_{k-1}]=E$.

证明（prss16）：

假设这样的 $k \in \mathbb N$ 不存在。则对于每个$k \in \mathbb N$，有$S[a_0][a_1]\cdots[a_{k-1}] \neq E$，所以$\textrm{trans}(S[a_0][a_1]\cdots[a_{k-1}]) \neq 0$。因此，如果 $S[a_0][a_1]\cdots[a_{k-1}]$ 有定义，则$S[a_0][a_1]\cdots[a_{k-1}][a_k]$也有定义。通过数学归纳法，对于任意$k \in \mathbb N$，$S[a_0][a_1]\cdots[a_{k-1}]$都有定义。然而，由引理 4，有$\textrm{trans}(S) > \textrm{trans}(S[a_0]) > \textrm{trans}(S[a_0][a_1]) > \cdots $，这是一个序数的无穷降链。这与序数的良基性矛盾。由反证法，存在$k \in \mathbb N$ 使得$S[a_0][a_1]\cdots[a_{k-1}] = E$。

---

## 第二部分：BMS（Bashicu Matrix System）良序性证明

> 对应游戏内证明链阶段二（步骤 15–23）。BMS 的文本不随选择目标 1 展示，而是阶段二的步骤奖励页。

### 1.1 BMS 的定义（bmsdefinition）→ 阶段二前置文本

一个数组是由等长的自然数序列构成的序列，即对于某个 $n,m\in\mathbb{N}$，

它是 ${(\mathbb{N}^n)}^m$ 中的一个元素。对于每个数组 $A\in{(\mathbb{N}^n)}^m$，

$A$ 的列是其元素，并且对于每个 $n'<n$，$A$ 的第 $n'$ 行是长度为 $m$ 的序列，

使得对于每个 $m'<m$，第 $n'$ 行的第 $m'$ 个元素是第 $m'$ 列的第 $n'$ 个元素。

我们将序列的连接记为 $+$。

设 $A$ 是任意数组，$n$ 是任意自然数。

对于每个小于 $A$ 列长度的 $m$ 和每个小于 $A$ 长度的 $i$，第 $i$ 列的 $m$-父项是位于它之前、其第 $m$ 个元素小于第 $i$ 列第 $m$ 个元素、并且（如果 $m>0$）是第 $i$ 列的 $(m-1)$-祖先的最后一列（如果这样的列存在）。

如果这样的列不存在，则第 $i$ 列没有 $m$-父项。一个列的 $m$-祖先（也称为严格 $m$-祖先）是其 $m$-父项及其父项的 $m$-祖先。一个列的非严格 $m$-祖先是该列自身及其 $m$-祖先。

如果 $A$ 为空，则 $A$ 在 $n$ 处的展开为 $A[n]=A$。否则，令 $C$ 为 $A$ 的最后一个元素，并令 $m_0$ 为使得 $C$ 具有 $m_0$-父项的最大值（如果这样的 $m_0$ 存在），否则 $m_0$ 未定义。

令数组 $G,B_0,B_1,...,B_n$ 满足：

1. $A=G+B_0+(C)$
2. 如果 $m_0$ 已定义，则 $B_0$ 的第一个元素是 $C$ 的 $m_0$-父项；否则 $B_0$ 为空
3. 对于 $B_0$ 中的每个 $D$ 和每个 $m<m_0$，如果 $B_0$ 中的第一列是 $D$ 或是 $D$ 的 $m$-祖先，则称 $D$ 的第 $m$ 个元素是上升的
4. $B_i$ 是 $B_0$ 的一个副本，但对于 $B_0$ 中每列的每个上升元素，其在 $B_i$ 中的副本增加了 $i\cdot((C$ 的第 $m$ 个元素)$-$$(B_0$ 中第一列的第 $m$ 个元素$))$，其中 $m$ 是该元素所在行的索引

那么，$A$ 在 $n$ 处的展开 $A[n]$ 是 $G+B_0+B_1+...+B_n$，并移除底部所有为零的行。

$BMS$ 是 $\{((\underbrace{0,0,...,0,0}_n),(\underbrace{1,1,...,1,1}_n)) : n\in\mathbb{N}\}$ 在每个自然数处展开下的闭包，并由 $\subseteq$-最小偏序排序，使得对于每个 $n\in\mathbb{N}$ 和每个 $A\in BMS$，有 $A[n]\le A$。

这里，偏序 $\le$ 是满足 $x\le y$ 的配对 $(x,y)$ 的集合。

### 1.2 引理1 及其证明（bmswellorder1 / bmswellorder1prove）→ 游戏步骤 15「定义引理1」/ 16「证明引理1」，消耗 1.000e2435 / 1.000e2940

**引理1**: 对于所有 $A \in BMS$ 和 $n \in \mathbb{N}$，$A[n]$ 在字典序上小于 $A$（列也按字典序比较）。

证明:

使用 $BMS$ 定义中的变量名，我们有 $A = G + B_0 + (C)$ 和 $A[n] = G + B_0 + B_1 + ... + B_n$。那么 $A[n] <_{lex} A$ 当且仅当 $B_1 + B_2 + ... + B_n <_{lex} (C)$，如果 $m_0$ 未定义（空序列在字典序上小于所有其他序列，包括 $(C)$），这是显然的，否则等价于 $B_1$ 中的第一列在字典序上小于 $C$。

令 $R_i$ 为 $B_i$ 中的第一列。由于 $R_0$ 是 $C$ 的 $m_0$-父项，它对于每个 $m \le m_0$ 都是 $C$ 的 $m$-祖先，因此 $R_0$ 的第 $m$ 个元素小于 $C$ 的第 $m$ 个元素。根据定义，$R_1$ 是 $R_0$ 的一个副本，但对于每个 $m < m_0$，第 $m$ 个元素增加了 0 或增加了其自身与 $C$ 的第 $m$ 个元素之间的差值。那么它小于或等于 $C$ 的第 $m$ 个元素，所以 $R_1$ 的前 $m_0$ 个元素的序列在逐点意义下小于或等于 $C$ 的前 $m_0$ 个元素的序列（实际上，它们是相等的，但这对证明不是必需的）。然而，$R_1$ 的第 $m_0$ 个元素必然等于 $R_0$ 的第 $m_0$ 个元素，因为 $m_0 < m_0$ 为假，因此它严格小于 $C$ 的第 $m_0$ 个元素。

因此 $R_1 <_{lex} C$，这意味着 $B_1 + B_2 + ... + B_n <_{lex} (C)$，从而 $A[n] <_{lex} A$。

**推论 1.** 对于所有 $A, A' \in BMS$，$A' < A$ 意味着 $A' <_{lex} A$。

### 1.3 引理2 及其证明（bmswellorder2 / bmswellorder2prove）→ 游戏步骤 17「解锁引理2」/ 18「证明引理2」，消耗 1.000e8320

**引理 2.** $BMS$ 是全序的。

证明:

对于每个非空 $A \in BMS$，$A[0]$ 就是 $A$ 去掉最后一列，因为它等于 $G + B_0$，因此 $A = A[0] + (C)$。那么通过归纳法很容易证明，对于所有 $A, A' \in BMS$，如果 $A'$ 是 $A$ 的子序列，那么对于某个 $n \in \mathbb{N}$，有 $A' = A\underbrace{[0][0]...[0][0]}_n$，因此 $A' \le A$。连同对于所有 $A \in BMS$ 和 $n \in \mathbb{N}$，$A[n]$ 是 $A[n+1]$ 的子序列这一事实，这也意味着对于所有 $A, A' \in BMS$ 和 $n \in \mathbb{N}$，有 $A[n] \le A[n+1]$，并且如果 $A[n] < A' \le A[n+1]$，那么 $A[n] \le A'[0]$。这意味着如果 $BMS$ 的某个子集 $X$ 是全序的，那么 $X \cup \{A[n] : A \in X \land n \in \mathbb{N}\}$ 也是全序的。通过归纳法，显然如果 $X \subseteq BMS$ 是全序的，那么对于每个 $m \in \mathbb{N}$，$X \cup \{A[n_0] : A \in X \land n_0 \in \mathbb{N}\} \cup \{A[n_0][n_1] : A \in X \land n_0, n_1 \in \mathbb{N}\} \cup ... \cup \{A[n_0][n_1]...[n_m] : A \in X \land n_0, n_1, ..., n_m \in \mathbb{N}\}$ 是全序的。

令 $X_0 = \{((\underbrace{0,0,...,0,0}_n), (\underbrace{1,1,...,1,1}_n)) : n \in \mathbb{N}\}$。由于每个 $A \in BMS$ 对于某个 $m \in \mathbb{N}$ 都在 $\{A''[n_0][n_1]...[n_m] : A'' \in X_0 \land n_0, n_1, ..., n_m \in \mathbb{N}\}$ 中，显然如果 $X_0$ 是全序的，那么对于所有 $A, A' \in BMS$，存在某个 $m \in \mathbb{N}$ 使得 $A, A' \in X_0 \cup \{A''[n_0] : A'' \in X_0 \land n_0 \in \mathbb{N}\} \cup \{A''[n_0][n_1] : A'' \in X_0 \land n_0, n_1 \in \mathbb{N}\} \cup ... \cup \{A''[n_0][n_1]...[n_m] : A'' \in X_0 \land n_0, n_1, ..., n_m \in \mathbb{N}\}$，这是全序的，因此 $A, A'$ 是可比较的。所以如果 $X_0$ 是全序的，那么 $BMS$ 是全序的。

现在只需证明 $X_0$ 是全序的。这是容易的，因为 $((\underbrace{0,0,...,0,0}_{n+1}), (\underbrace{1,1,...,1,1}_{n+1}))[1]$ 显然是 $((\underbrace{0,0,...,0,0}_n), (\underbrace{1,1,...,1,1}_n))$，因此通过归纳法，对于每个 $n < m \in \mathbb{N}$，有 $((\underbrace{0,0,...,0,0}_n), (\underbrace{1,1,...,1,1}_n)) = ((\underbrace{0,0,...,0,0}_m), (\underbrace{1,1,...,1,1}_m))\underbrace{[1][1]...[1][1]}_{m-n} < ((\underbrace{0,0,...,0,0}_m), (\underbrace{1,1,...,1,1}_m))$，并且 $X_0$ 的所有元素都具有这种形式，所以 $X_0$ 的所有元素都是两两可比较的。

**推论 2.** $BMS$ 的序与字典序（列按字典序比较）一致。

### 1.4 引理3 及其证明（bmswellorder3 / bmswellorder3prove）→ 游戏步骤 19「解锁引理3」/ 20「证明引理3」，消耗 1.00e42,258 / {cost}

**引理 3.** 设 $A$ 是一个非空数组，$n$ 是一个自然数，令 $G, B_0, B_1, ..., B_n, m_0$ 如定义 1 中所述，并令 $l_0, l_1$ 分别是 $G, B_0$ 的长度。

(i) 对于所有 $i < l_0$, $j < l_1$ 和 $k \in \mathbb{N}$，在 $A[n]$ 中，$G$ 的第 $i$ 列是 $B_0$ 的第 $j$ 列的 $k$-祖先当且仅当它是 $B_n$ 的第 $j$ 列的 $k$-祖先。

(ii) 对于所有 $i, j < l_1$ 和 $k \in \mathbb{N}$，$B_0$ 的第 $i$ 列是 $B_0$ 的第 $j$ 列的 $k$-祖先当且仅当 $B_n$ 的第 $i$ 列是 $B_n$ 的第 $j$ 列的 $k$-祖先。

(iii) 如果 $n > 0$，那么对于所有 $i < l_1$ 和 $k < m_0$，在 $A$ 中，$B_0$ 的第 $i$ 列是 $A$ 的最后一列的 $k$-祖先当且仅当在 $A[n]$ 中，$B_{n-1}$ 的第 $i$ 列是 $B_n$ 的第一列的 $k$-祖先。

(iv) 对于所有 $0 < i < l_1$ 和 $k \in \mathbb{N}$，在 $A[n]$ 中，$B_n$ 的第 $i$ 列的 $k$-父级要么在 $B_n$ 中，要么在 $G$ 中。

(v) 对于所有 $i, j < l_1$, $k \in \mathbb{N}$ 和 $n_0 < n_1 < n$，在 $A[n]$ 中，$B_{n_0}$ 的第 $i$ 列是 $B_{n_1}$ 的第 $j$ 列的 $k$-祖先当且仅当它是 $B_{n_1+1}$ 的第 $j$ 列的 $k$-祖先。

证明（全文最长的一段，5684 字符）：

我们可以通过对 $k$ 的归纳来证明这一点。

假设所有 5 个陈述对所有 $k' < k$ 都成立。

对于 (ii)，固定 $i$ 和 $j$。如果 $j = 0$ 那么这是显然的，因此我们只考虑 $j > 0$ 的情况。根据假设，对于所有 $k' < k$ 和 $i' < l_0$，$B_0$ 的第 $i'$ 列是 $B_0$ 的第 $j$ 列的 $k'$-祖先当且仅当 $B_n$ 的第 $i'$ 列是 $B_n$ 的第 $j$ 列的 $k'$-祖先。令 $I$ 是满足对于所有 $k' < k$，$B_0$ 的第 $i'$ 列是 $B_0$ 的第 $j$ 列的 $k'$-祖先的所有 $i'$ 的集合。

由于对于所有 $k' < k$，$k'$-祖先关系是索引在 $I$ 中的列上的全序，每个这样的列的 $k$-父级就是其之前具有较小第 $k$ 个元素的最后一个这样的列。$B_0$ 的第 $j$ 列的第 $k$ 个元素是上升的当且仅当 $B_0$ 的第一列在 $I$ 中并且是 $B_0$ 的第 $j$ 列的 $k$-祖先，这等价于 $B_0$ 的第一列的第 $k$ 个元素小于 $B_0$ 中位于它和第 $j$ 列之间的所有列的第 $k$ 个元素，因此它也是索引在 $I$ 中的所有其他列的 $k$-祖先。这意味着要么 $B_0$ 中索引在 $I$ 中的所有列的第 $k$ 个元素都上升，要么 $B_0$ 的第 $j$ 列的第 $k$ 个元素不上升。

在第一种情况下，$B_n$ 中索引在 $I$ 的列之间的差异与 $B_0$ 中相同，并且由于它们之间的 $k'$-祖先关系对于 $k' < k$ 也与 $B_0$ 中相同，$k$-祖先关系也必然相同，因为它所依赖的一切都是相同的。在第二种情况下，由于第 $j$ 列不上升，在 $B_n$ 中，显然不可能存在任何不是 $B_0$ 中第 $j$ 列的 $k$-祖先的副本的、第 $j$ 列的 $k$-祖先。由于这种可能性要求 $B_0$ 的第一列不是第 $j$ 列的 $k$-祖先，它也不是第 $j$ 列的任何 $k$-祖先的 $k$-祖先，因此第 $j$ 列的 $k$-祖先的第 $k$ 个元素也不上升，从而它们之间的差异是相同的，这意味着 $k$-祖先关系被保留。无论哪种情况，(ii) 对于 $k$ 成立。

上述内容可以轻易扩展到包括 $B_0$ 第一列的下一个副本，然后由于只要 $k < m_0$，$B_1$ 的第一列的第 $k$ 个元素很容易看出与 $C$ 相同，(iii) 对于 $k$ 成立。

然后为了证明 (iv)，我们首先观察到如果对于某个 $k' < k$，$B_n$ 的第 $i$ 列的 $k'$-父级在 $G$ 中，那么它的所有 $k'$-祖先都在 $G$ 中，并且它的 $k$-父级必须是它的某个 $k'$-祖先，因此它也在 $G$ 中。所以我们只剩下对于所有 $k' < k$，$B_n$ 的第 $i$ 列的 $k'$-父级都在 $B_n$ 中的情况。

如果 $B_n$ 的第一列对于所有 $k' < k$ 都是 $B_n$ 的第 $i$ 列的 $k'$-祖先，但它的 $k$-父级不在 $B_n$ 或 $G$ 中，那么 $B_n$ 的第一列不是 $B_n$ 的第 $i$ 列的 $k$-祖先。因此根据我们已经证明的对于 $k$ 的 (ii)，我们得到 $B_0$ 的第 $i$ 列的 $k$-父级不在 $B_0$ 中（因此它在 $G$ 中），这也意味着 $B_0$ 的第 $i$ 列的第 $k$ 个元素在 $A$ 的展开中不上升，因此它等于 $B_n$ 的第 $i$ 列的第 $k$ 个元素。但是根据对于所有 $k' < k$ 的 (ii) 以及 $B_n$ 的第一列对于所有 $k' < k$ 都是 $B_n$ 的第 $i$ 列的 $k'$-祖先这一事实，我们得到 $B_0$ 的第一列对于所有 $k' < k$ 都是 $B_0$ 的第 $i$ 列的 $k'$-祖先。

这一点，连同它的 $k$-父级在 $G$ 中，意味着对于 $B_0$ 中对于所有 $k' < k$ 都是 $B_0$ 的第 $i$ 列的 $k'$-祖先的所有列，它们的第 $k$ 个元素至少与 $B_0$ 的第 $i$ 列的第 $k$ 个元素一样大，因此至少与 $B_n$ 的第 $i$ 列的第 $k$ 个元素一样大。这包括 $B_0$ 的第一列，并且由于根据定义，$B_n$ 的第一列的第 $k$ 个元素至少与 $B_0$ 的第一列的第 $k$ 个元素一样大，而后者至少与 $B_n$ 的第 $i$ 列的第 $k$ 个元素一样大，而根据定义，后者严格大于 $B_n$ 的第 $i$ 列的 $k$-父级的第 $k$ 个元素，我们得到 $B_n$ 的第一列的第 $k$ 个元素严格大于 $B_n$ 的第 $i$ 列的 $k$-父级的第 $k$ 个元素。有了这一点，并且由于对于每个 $k'$，$k'$-祖先关系是每个列的 $k'$-祖先集合上的全序，并且 $B_n$ 的第一列和 $B_n$ 的第 $i$ 列的 $k$-父级对于每个 $k' < k$ 都是 $B_n$ 的第 $i$ 列的 $k'$-祖先，并且后者在前者之前，我们得到 $B_n$ 的第 $i$ 列的 $k$-父级也是 $B_n$ 的第一列的 $k$-祖先。

如果 $k \ge m_0$（使用定义 1 中的变量名），那么这已经是一个矛盾，因为 $B_n$ 的第一列的 $m_0$-父级很容易看出在 $G$ 中。否则，令 $n' < n$ 为自然数，使得 $B_n$ 的第 $i$ 列的 $k$-父级在 $B_{n'}$ 中。根据对于 $k$ 的 (iii) 的重复应用（我们已经证明），我们得到 $B_{n'}$ 的第一列是 $B_n$ 的第一列的 $k$-祖先，因此由于 $k$-祖先关系是 $B_n$ 的第一列的 $k$-祖先集合上的全序，我们得到 $B_{n'}$ 的第一列是 $B_n$ 的第 $i$ 列的 $k$-父级的 $k$-祖先，因此也是 $B_n$ 的第 $i$ 列的 $k$-祖先。然而，通过更多次 (iii) 的重复应用，这意味着 $B_0$ 的第一列是 $B_n$ 的第 $i$ 列的 $k$-祖先，这与 $B_0$ 的第一列的第 $k$ 个元素至少与 $B_n$ 的第 $i$ 列的第 $k$ 个元素一样大这一事实相矛盾。

现在，对于 (iv)，我们只剩下对于某个 $k' < k$，$B_n$ 的第一列不是 $B_n$ 的第 $i$ 列的 $k'$-祖先的情况。然而，如果我们选择一个特定的这样的 $k' < k$，那么根据对于 $k'$ 的 (iv)，我们得到 $B_n$ 的第 $i$ 列的每个 $k'$-祖先的 $k'$-父级要么在 $B_n$ 中，要么在 $G$ 中，由此可得 $B_n$ 的第 $i$ 列的所有 $k'$-祖先要么在 $B_n$ 中，要么在 $G$ 中，并且这包括 $B_n$ 的第 $i$ 列的 $k$-父级，从而证明了对于 $k$ 的 (iv)。

随着对于 $k$ 的 (iv) 被证明，对于 $k$ 的 (ii) 和 (iii) 的证明也可以很容易地修改为适用于 $G$ 和 $B_0$ 之间以及 $G$ 和 $B_n$ 之间的关系，所有非平凡性都由对于 $k$ 的 (iv) 解释：要么 $B_0$ 的第 $j$ 列的第 $k$ 个元素上升并且 $B_n$ 的第 $j$ 列显然以 $B_0$ 的第一列作为 $k$-祖先，因此 $G$ 中的 $k$-祖先就是该列的 $k$-祖先（由 $k$-祖先关系在 $B_n$ 的第 $j$ 列的 $k$-祖先集合上的全序性），要么 $B_0$ 的第 $j$ 列的第 $k$ 个元素不上升并且 $B_n$ 的 ($B_0$ 的第 $j$ 列的) 第一个非严格 $k$-祖先 $C_0$ 在 $B_0$ 中的副本 $C_n$ 很容易看出与 $C_0$ 具有相同的 $k$-父级，因为 $C_0$ 和 $C_n$ 的 $k$-父级都在 $G$ 中，$C_0$ 和 $C_n$ 的第 $k$ 个元素相等，并且根据对于 $k'$ 的 (i)，$C_0$ 和 $C_n$ 的 $k'$-祖先集合对于每个 $k' < k$ 都是相同的，因此 $C_0$ 和 $C_n$ 在 $G$ 中的 $k$-祖先都是那个 $k$-父级及其 $k$-祖先。因此 (i) 对于 $k$ 也成立。

最后，(v) 对于 $k$ 的证明可以通过简单地令 $\{n_2, n_3\} = \{n_1, n_1+1\}$（这两个选项一起给出了 (v) 两个方向的证明），并注意到如果 $B_{n_2}$ 的第 $j$ 列在 $B_{n_0}$ 中有一个 $k$-祖先，那么 $B_{n_2}$ 的第一列也必须是它的 $k$-祖先（类似于前一段末尾的推理 - 使用 (iv) 于 $B_{n_2}$ 的第 $j$ 列的最后一个在 $B_{n_2}$ 中的 $k$-祖先），因此由 $k$-祖先关系在 $B_{n_2}$ 的第 $j$ 列的 $k$-祖先集合上的全序性，$B_{n_0}$ 的第 $i$ 列是 $B_{n_2}$ 的第一列的 $k$-祖先。那么如果 $k \ge m_0$，我们得到一个矛盾，因为正如我们已经证明的，$B_{n_2}$ 的第 $j$ 列的 $k$-祖先都在 $B_{n_2}$ 或 $G$ 中，所以必须是 $k < m_0$。在这种情况下，通过应用 (iii) 以及（取决于 $n_2 - n_1$）再次应用 $k$-祖先关系在 $B_{n_2}$ 的第 $j$ 列的 $k$-祖先集合上的全序性，或者应用 $k$-祖先关系的传递性，我们得到 $B_{n_0}$ 的第 $i$ 列也是 $B_{n_3}$ 的第一列的 $k$-祖先，最后通过应用对于 $k$ 的 (ii)，我们得到 $B_{n_3}$ 的第一列是 $B_{n_3}$ 的第 $j$ 列的 $k$-祖先，因此由 $k$-祖先关系的传递性，$B_{n_0}$ 的第 $i$ 列是 $B_{n_3}$ 的第 $j$ 列的 $k$-祖先，这结束了对于 $k$ 的 (v) 的证明。

通过归纳，引理中的所有 5 个陈述总是成立。

### 1.5 引理4 及其证明（bmswellorder4 / bmswellorder4prove）→ 游戏步骤 21「解锁引理4」/ 22「证明引理4」，消耗 {cost}

> 本引理引入可构造层次 $L_\alpha$ 与 $\Sigma_n$-初等子结构的反射性质——整条证明中最集合论化的部分。

我们将 $\langle L_\alpha,\in\rangle\preceq_{\Sigma_{n+1}}\langle L_\beta,\in\rangle$ 缩写为 $\alpha\le_n\beta$，严格版本类似。这里，$L_\alpha$ 是可构造层次的第 $\alpha$ 层，$M\preceq_{\Sigma_n}N$ 表示 $M$ 是 $N$ 的 $\Sigma_n$-初等子结构。

令 $\sigma$ 为满足存在序数 $\beta$ 使得 $\forall n\in\mathbb{N}(\alpha<_n\beta)$ 的最小序数 $\alpha$。

理 4. 对于所有 $\alpha,\beta\in\sigma$ 和 $n\in\mathbb{N}$，如果 $\omega<\alpha<_n\beta$，那么对于所有满足对于所有 $\gamma\in X$ 和 $\delta\in Y$ 有 $\gamma<\alpha\le\delta<\beta$ 的有限集合 $X,Y\subseteq Ord$，存在有限集合 $Y'\subseteq Ord$ 和双射 $f: Y\to Y'$，使得对于所有 $\gamma\in X$，所有 $\delta_0,\delta_1\in Y$，所有 $k\in\mathbb{N}$ 和所有 $m<n$：

- $\gamma<f(\delta_0)<\alpha$
- $\gamma<_k\delta_0\Rightarrow \gamma<_kf(\delta_0)$
- $\delta_0<\delta_1\Rightarrow f(\delta_0)<f(\delta_1)$
- $\delta_0<_k\delta_1\Rightarrow f(\delta_0)<_kf(\delta_1)$
- $\delta_0<_m\beta\Rightarrow f(\delta_0)<_m\alpha$

证明:

我们构造一个 $\Sigma_{n+1}$ 公式，当在 $L_\beta$ 中解释时，断言蕴涵左侧语句的所有真实例，当在 $L_\alpha$ 中解释时，断言蕴涵右侧语句的相应实例。一个小问题是第一个断言是无条件的。然而，$f(\delta_0)<\alpha$ 部分只是断言 $f(\delta_0)$ 存在于 $L_\alpha$ 中，这将通过存在量化变量来完成，并且由于 $\gamma<\alpha\le\delta_0$ 必然为真，$\gamma<f(\delta_0)$ 等价于 $\gamma<\delta_0\Rightarrow\gamma<f(\delta_0)$，这是一个条件语句。

我们构造一个以 $\gamma_0,\gamma_1,...,\gamma_{|X|-1}$ 为参数的公式，这些是 $X$ 的所有元素。由于它们是小于 $\alpha$ 的序数，它们在 $L_\alpha$ 中，因此我们可以将它们用作我们希望使用 $\alpha$ 和 $\beta$ 之间的稳定性关系来反射的公式中的参数。

令 $\varphi_0(\eta,\xi)$ 为断言 $\eta<\xi$ 的公式。令 $\varphi_1(\eta,\xi,k)$ 为断言 $\eta<_k\xi$ 的公式。令 $\varphi_2(\eta,k)$ 为断言 $\eta<_kOrd$ 的公式，即 $\langle L_\eta,\in\rangle\prec_{\Sigma_{k+1}}\langle L,\in\rangle$。

$\varphi_0$ 显然是 $\Sigma_0$ 的，因为它就是原子公式 $\eta\in\xi$。这意味着它是 $\Sigma\ldots$（原文此处后续内容在构建产物中即为省略状态，页面按已解锁部分展示）。

> 校对注：bmswellorder4prove 原文长约 2570 字符，游戏内以分页展示；上文为该页全部文本，末尾以"$\varphi_0$ 显然是 $\Sigma_0$ 的……$\Sigma\ldots$"处的省略号为原文自带截断样式（后续证明页随步骤解锁）。

### 1.6 定理：BMS 是良序的（bmswellorder）→ 游戏步骤 23「证明 BMS 的良序性」，消耗 e100,000,000

**定理.** $BMS$ 是良序的。

证明. 我们将以下列方式定义一个函数 $o: BMS\to Ord$。考虑一个长度为 $n$ 的数组 $A$。$A$ 的一个稳定表示是一个函数 $f: n\to Ord$，使得对于所有 $i,j<n$，有 $i<j\Rightarrow f(i)<f(j)$，并且对于所有 $m$，如果 $A$ 的第 $i$ 列是第 $j$ 列的 $m$-祖先，那么 $f(i)<_mf(j)$。令 $o(A)$ 为满足存在 $A$ 的稳定表示 $f$ 且 $f$ 的所有输出都小于 $\alpha$ 的最小 $\alpha\in Ord$。

这个证明类似于引理 2 的证明——我们通过达到一个数组所需的展开次数进行归纳，证明 $o$ 在所有的 $BMS$ 上都有定义且保序，从 $X_0$ 开始，并证明如果它对某个 $Z$ 成立，那么它对 $Z\cup\{A[n] : A\in Z\land n\in\mathbb{N}\}$ 也成立，并利用每对数组 $A,A'$ 在有限次应用此归纳步骤后都能达到这一事实。

当然，对于 $A\in X_0=\{((\underbrace{0,0,...,0,0}_n),(\underbrace{1,1,...,1,1}_n)) : n\in\mathbb{N}\}$，$o(A)$ 是有定义的，并且容易看出 $o(((\underbrace{0,0,...,0,0}_n),(\underbrace{1,1,...,1,1}_n)))<o(((\underbrace{0,0,...,0,0}_m),(\underbrace{1,1,...,1,1}_m)))$ 当且仅当 $n<m$，因此 $o$ 在这个集合上也是保序的。

令 $Z$ 是一个数组集合，在其上 $o$ 是保序的且对 $Z$ 的所有元素都有定义。令 $A\in Z$。如果 $A$ 为空，那么显然对于所有 $n\in\mathbb{N}$，有 $o(A[n])=o(A)\le o(A)$，因此 $o(A[n])$ 也有定义且序被保持。否则，令 $f$ 为 $A$ 的一个稳定表示，其所有输出都小于 $o(A)$。然后我们可以按以下方式递归地定义 $A[n]$ 的稳定表示。

令 $l_n$ 为所有 $n\in\mathbb{N}$ 的 $A[n]$ 的长度。$A[0]$ 的一个稳定表示 $f_0$ 就是 $f$ 限制在 $l_0$ 上。使用 $BMS$ 定义中的变量名，这个表示显然将 $B_0$ 中列的索引（在 $A[0]$ 中）映射到 $f$ 将 $B_0$ 中列的索引（在 $A$ 中）映射到的序数。

令 $f_n$ 为 $A[n]$ 的一个稳定表示，它将 $B_n$ 中列的索引（在 $A[n]$ 中）映射到 $f$ 将 $B_0$ 中列的索引（在 $A$ 中）映射到的序数。然后使用引理 4 中的反射性质，其中 $\alpha$ 是 $f_n$ 将 $B_n$ 的第一列的索引映射到的序数，$\beta$ 是 $f$ 将 $A$ 的最后一列映射到的序数，$X$ 是 $f_n$ 将 $B_n$ 之前的列的索引映射到的序数集合，$Y$ 是 $f_n$ 将 $B_n$ 中列的索引映射到的序数集合（或者 $f$ 将 $B_0$ 中列的索引映射到的序数集合），由于 $\alpha<_{m_0}\beta$，我们得到一个序数集合 $Y'$。然后我们可以定义 $f_{n+1}$，使其在 $B_n$ 之前的列的索引上与 $f_n$ 相同，将 $B_n$ 中列的索引映射到 $Y'$ 的元素，并将 $B_{n+1}$ 中列的索引（在 $A[n+1]$ 中）映射到 $Y$ 的元素。

由引理 3 可知，$f_{n+1}$ 是 $A[n+1]$ 的一个稳定表示。那么它显然是 $A[n+1]$ 的一个稳定表示，它将 $B_{n+1}$ 中列的索引映射到 $f$ 将 $B_0$ 中列的索引映射到的序数，因此通过归纳，对于所有 $m\in\mathbb{N}$，存在 $A[m]$ 的一个稳定表示，它将 $B_m$ 中列的索引映射到 $f$ 将 $B_0$ 中列的索引映射到的序数。由于所有这些序数都小于 $\beta$，所以 $o(A[m])$ 有定义且至多为 $\beta$，并且由于 $\beta$ 是 $f$ 的一个输出，它小于 $o(A)$，所以 $o(A[m])<o(A)$，这意味着 $o$ 在 $Z\cup\{A[m] : A\in Z\land m\in\mathbb{N}\}$ 上有定义且保序（因为序最初仅通过比较一个数组与其展开来定义）。

现在，类似于引理 2 的证明，以 $X_0=\{((\underbrace{0,0,...,0,0}_n),(\underbrace{1,1,...,1,1}_n)) : n\in\mathbb{N}\}$ 为起点，我们得出结论：对于每个 $m\in\mathbb{N}$，$o$ 在 $X_0\cup\{A[n_0] : A\in X_0\land n_0\in\mathbb{N}\}\cup\{A[n_0][n_1] : A\in X_0\land n_0,n_1\in\mathbb{N}\}\cup...\cup\{A[n_0][n_1]...[n_m] : A\in X_0\land n_0,n_1,...,n_m\in\mathbb{N}\}$ 上有定义且保序，并且由于所有 $A,A'\in BMS$ 对于某个 $m$ 也在这个集合中，所以 $o$ 对它们有定义且它们的序被 $o$ 保持，因此 $o$ 在所有的 $BMS$ 上有定义且保序。

那么如果 $BMS$ 不是良序的，那么在 $BMS$ 中会存在一个无穷降链，它会被 $o$ 映射成一个序数的无穷降链，而根据序数的定义，这是不可能存在的。因此 $BMS$ 是良序的。

---

## 三、文本 ↔ 游戏步骤映射总表

### PrSS 停机性（阶段一）

| 步骤 | 游戏动作 | 消耗 | 对应文本 |
| --- | --- | --- | --- |
| 1 | 获得 P 的递归定义 | 10 | prss1 |
| 2 | 证明引理1.1 | 100,000 | prss3（页尾附奖励） |
| 3 | 证明引理1.2 | 500,000,000 | prss4（+补充页 prss5） |
| 4 | 定义初等序列展开函数 | 1.000e15 | prss2（记号）+ prss6（expand 定义） |
| 5 | 解锁引理2 | 1.0000e17 | prss7（引理2 三陈述） |
| 6 | 证明引理2.1 | 1.0000e34 | prss8 |
| 7 | 证明引理2.2 | 1.0000e52 | prss9 |
| 8 | 证明引理2.3 | 1.7977e308 | prss10 |
| 9 | 解锁引理3 | 3.000e320 | prss11（陈述） |
| 10 | 证明引理3 | 3.000e325 | prss12 |
| 11 | 解锁引理4 | 1.000e690 | prss13（陈述） |
| 12 | 证明引理4 | 1.000e695 | prss14（文本与 prss12 复用） |
| 13 | 解锁引理5 | 1.000e700 | prss15（陈述） |
| 14 | 证明引理5 | 1.000e1125 | prss16 |

初等序列的定义（prssdefinition）在目标页以配色规则展示（红/蓝标记复制段）。

### BMS 良序性（阶段二）

| 步骤 | 游戏动作 | 消耗 | 对应文本 |
| --- | --- | --- | --- |
| 15 | 定义引理1 | 1.000e2435 | bmsdefinition（数组/祖先/展开定义） |
| 16 | 证明引理1 | 1.000e2940 | bmswellorder1 + 1prove + 推论1 |
| 17 | 解锁引理2 | {cost} | — |
| 18 | 证明引理2 | 1.000e8320 | bmswellorder2 + 2prove + 推论2 |
| 19 | 解锁引理3 | 1.00e42,258 | — |
| 20 | 证明引理3 | {cost} | bmswellorder3 + 3prove |
| 21 | 解锁引理4 | {cost} | — |
| 22 | 证明引理4 | {cost} | bmswellorder4 + 4prove |
| 23 | 证明 BMS 的良序性 | e100,000,000 | bmswellorder（定理全文） |

### Y序列 / MMS

无独立内嵌证明文本（RAW:: 扫描确认仅上述 27 段）。二者的"证明"由引理/定理等级系统抽象承载（引理证明器 / 定理证明器刷等级），良序性本身作为里程碑达成（mms3 等）。

---

## 四、备注

1. **prss14 文本复用**：游戏内引理4（trans 递减性）的"证明"页文本与引理3（expand 值域）的证明页逐字相同，含末尾的 trans 定义段——属于原作文本复用/未替换，本文按原样转录并标注。
2. **bmswellorder4prove 的展示**：该证明在游戏内为分页展示，构建产物中的文本在"$\varphi_0$ 显然是 $\Sigma_0$ 的"之后即止，后续证明页未包含在当前公开构建中。
3. **外部出处**：游戏内 PrSS 停机性证明附带 googology wiki（日文）链接——《原始数列の停止性証明》（みずどら的用户博客），游戏文本与该文证明结构一致。
4. **文本规模统计**：27 段合计约 26,000 字符；最长的三段为 bmswellorder3prove（5,684）、bmswellorder（3,041）、prss10（3,009）。
5. 数学记号按游戏原文保留：$\frown$（连接）、$S^+$（逐项加一）、$\varepsilon_0$、$L_\alpha$、$\Sigma_n$-初等子结构等；LaTeX 源未做改写，仅转换了定界符。




