// research/nt5-proof.js —— 数论研究5 · 内嵌数学证明文本
// prss / BMS 的文本逐字转录自 RBNR内嵌数学证明文本全录.md；
// iblp 的文本依据 https://github.com/zball-bz/IBLP-PTO-Lean 与上游 IBLP030 整理。
// 每个块：{ t: 'p', s } 普通段落（含 $...$ 行内公式）；{ t: 'math', s } 独立公式。
export const PRSS_PROOF = {
  "name": "prss",
  "def": [
    {
      "t": "p",
      "s": "初等序列$(a_0,a_1,\\ldots,a_{m-1},a_m)$定义如下："
    },
    {
      "t": "math",
      "s": "1.\\ (\\ ) = 0"
    },
    {
      "t": "math",
      "s": "2.\\ (\\#,0) = (\\#)+1"
    },
    {
      "t": "p",
      "s": "$3.\\ (\\#_1,{\\color{Red} a_i,\\#_2},a_k) = (\\#_1,{\\color{Red} a_i,\\#_2},{\\color{Blue} a_i,\\#_2},\\ldots)$，其中$\\#_1,\\#_2$为任意两段合法序列，$a_k>0$，"
    },
    {
      "t": "p",
      "s": "$a_i = a_k-1$为$a_k$前首个小于$a_k$的数，"
    },
    {
      "t": "p",
      "s": "省略号代表任意有限次循环的极限。"
    },
    {
      "t": "p",
      "s": "定义由自然数构成的有限长数列的集合 P，递归定义如下："
    },
    {
      "t": "math",
      "s": "P_0 := \\{E\\}"
    },
    {
      "t": "math",
      "s": "P_{n+1} := P_n \\cup \\{S \\frown (0) \\frown T^+ | S \\in P_n \\land T \\in P_n\\}"
    },
    {
      "t": "math",
      "s": "P := \\bigcup_{n \\in \\mathbb N} P_n"
    },
    {
      "t": "p",
      "s": "以下，用 $E$ 表示空序列，用$\\frown$ 表示数列之间的连接。"
    },
    {
      "t": "p",
      "s": "对于数列 $S$，用$\\textrm{length}(S)$ 表示数列$S$ 的长度，用$S_n(n < \\textrm{length}(S))$ 表示$S$ 的第 $n$ 项，"
    },
    {
      "t": "p",
      "s": "用 $S_\\Box$ 表示 $S$ 的末项，用$S^+$ 表示 $S$ 各项加$1$ 后的数列。"
    },
    {
      "t": "p",
      "s": "对于数列 $S$ 和满足 $m$ $\\le n \\le \\textrm{length}(S)$ 的自然数$m,n$，"
    },
    {
      "t": "p",
      "s": "将满足$T_x = S_{m+x}(\\textrm{if}\\ x < n-m)$ 且$\\textrm{length}(T) = n-m$ 的唯一数列$T$ 表示为 $\\textrm{sub}(S,m,n)$。"
    }
  ],
  "lemmas": [
    {
      "title": "引理1 及其证明",
      "body": [
        {
          "t": "p",
          "s": "使用基于 $P$ 构造的结构归纳法证明。"
        },
        {
          "t": "p",
          "s": "若$S = E$，则显然有 $S = E$ 或$S_0 = 0$。"
        },
        {
          "t": "p",
          "s": "若存在$(s,t) \\in P^2$ 满足$S = s \\frown (0) \\frown t^+$，且两者均满足条件。"
        },
        {
          "t": "p",
          "s": "若 $s = E$，则$S = s \\frown (0) \\frown t^+ = E \\frown (0) \\frown t^+ = (0) \\frown t^+$，所以 $S_0 = 0$。"
        },
        {
          "t": "p",
          "s": "若$s_0 = 0$，则由于$S = s \\frown (0) \\frown t^+$，有$S_0 = 0$。"
        },
        {
          "t": "p",
          "s": "通过结构归纳法，表明对于任意$P$ 的元素 $S$，有$S = E$"
        },
        {
          "t": "p",
          "s": "证明其逆否命题。"
        },
        {
          "t": "p",
          "s": "即，由 $A \\neq C$ 或$B \\neq D$ 推导出$A \\frown (0) \\frown B^+ \\neq C \\frown (0) \\frown D^+$。"
        },
        {
          "t": "p",
          "s": "若$A \\neq C$，则要么$\\textrm{length}(A) \\neq \\textrm{length}(C)$，要么存在$n < \\textrm{length}(A)$ 满足$A_n \\neq C_n$。"
        },
        {
          "t": "p",
          "s": "若$\\textrm{length}(A) \\neq \\textrm{length}(C)$（不失一般性，设$\\textrm{length}(A) < \\textrm{length}(C)$），"
        },
        {
          "t": "p",
          "s": "则$(C \\frown (0) \\frown D^+)_{\\textrm{length}(C)} = ((0) \\frown D^+)_{0} = 0$。"
        },
        {
          "t": "p",
          "s": "另一方面，$(A \\frown (0) \\frown B^+)_{\\textrm{length}(C)} = ((0) \\frown B^+)_{\\textrm{length}(C) - \\textrm{length}(A)} = B^+_{\\textrm{length}(C) - \\textrm{length}(A) -1} > 0$，"
        },
        {
          "t": "p",
          "s": "因此第 $\\textrm{length}(C)$ 项不相等，故$A \\frown (0) \\frown B^+ \\neq C \\frown (0) \\frown D^+$。"
        },
        {
          "t": "p",
          "s": "若存在 $n < \\textrm{length}(A)$ 满足$A_n \\neq C_n$，则对于该$n$，有$(A \\frown (0) \\frown B^+)_n \\neq (C \\frown (0) \\frown D^+)_n$，"
        },
        {
          "t": "p",
          "s": "所以$A \\frown (0) \\frown B^+ \\neq C \\frown (0) \\frown D^+$。"
        },
        {
          "t": "p",
          "s": "若$A = C$ 且$B \\neq D$，则$A \\frown (0) \\frown B^+ = C \\frown (0) \\frown B^+ \\neq C \\frown (0) \\frown D^+$。"
        },
        {
          "t": "p",
          "s": "综上，若 $A \\neq C$ 或$B \\neq D$，则$A \\frown (0) \\frown B^+ \\neq C \\frown (0) \\frown D^+$。"
        },
        {
          "t": "p",
          "s": "$P$ 是由 $E$ 和函数$(A,B) \\mapsto A \\frown (0) \\frown B^+$生成的函数，引理 1.2 断言了自由生成（即$P$的元素不会以两种不同的方式表示）。"
        },
        {
          "t": "p",
          "s": "由于该函数在后续证明中非常重要，将其简记为$\\textrm{gen}(A,B) := A \\frown (0) \\frown B^+$。"
        },
        {
          "t": "p",
          "s": "1. 对于任意 $P$ 的元素 $S$，有$S$ = $E$ 或$S_0 = 0$。"
        },
        {
          "t": "p",
          "s": "2. 对于任意 $P$ 的元素$A,B,C,D$，若$A \\frown (0) \\frown B^+ = C \\frown (0) \\frown D^+$，则 $A = C$ 且 $B = D$。"
        },
        {
          "t": "p",
          "s": "定义函数$\\textrm{expand} : (P \\setminus \\{E\\}) \\times \\mathbb N \\to \\mathbb N^{<\\omega}$如下。"
        },
        {
          "t": "p",
          "s": "注意定义域的元素 $S$ 非空，因此$S_\\Box$ 是确定的。"
        },
        {
          "t": "p",
          "s": "若 $S_\\Box = 0$，则$\\textrm{expand}(S) := \\textrm{sub}(S,0,\\textrm{length}(S)-1)$。"
        },
        {
          "t": "p",
          "s": "若 $S_\\Box > 0$，则（由引理1.1）$0 \\in \\{i \\in \\mathbb N | i < \\textrm{length}(S) \\land S_i < S_\\Box\\}$，因此$\\{i \\in \\mathbb N | i < \\textrm{length}(S) \\land S_i < S_\\Box\\}$非空。"
        },
        {
          "t": "p",
          "s": "定义$\\textrm{br}(S) := \\max \\{i \\in \\mathbb N | i < \\textrm{length}(S) \\land S_i < S_\\Box\\}$。"
        },
        {
          "t": "p",
          "s": "定义$\\textrm{gp}(S) := \\textrm{sub}(S,0,\\textrm{br}(S))$。"
        },
        {
          "t": "p",
          "s": "定义$\\textrm{bp}(S) := \\textrm{sub}(S,\\textrm{br}(S),\\textrm{length}(S)-1)$。"
        },
        {
          "t": "p",
          "s": "定义$\\textrm{expand}(S) := \\textrm{gp}(S) \\frown \\underbrace{\\textrm{bp}(S) \\frown \\cdots \\frown \\textrm{bp}(S)}_{n}$。"
        }
      ]
    },
    {
      "title": "引理2 及其证明",
      "body": [
        {
          "t": "p",
          "s": "1. 对于任意 $A \\in P$，有$\\textrm{expand}(\\textrm{gen}(A,E),n) = A$。"
        },
        {
          "t": "p",
          "s": "2. 对于任意 $(A,B) \\in P^2$，"
        },
        {
          "t": "p",
          "s": "有$\\textrm{expand}(\\textrm{gen}(A,\\textrm{gen}(B,E)),n) = A \\frown \\underbrace{(0) \\frown B^+ \\frown \\cdots \\frown (0) \\frown B^+}_n$。"
        },
        {
          "t": "p",
          "s": "3. 对于任意$(A,B,C) \\in P^2 \\times (P \\setminus \\{E\\})$，"
        },
        {
          "t": "p",
          "s": "有$\\textrm{expand}(\\textrm{gen}(A,\\textrm{gen}(B,C)),n) = \\textrm{gen}(A,\\textrm{expand}(\\textrm{gen}(B,C),n))$。"
        },
        {
          "t": "p",
          "s": "令 $S := \\textrm{gen}(A,E)$，则$S = A \\frown (0) \\frown E^+ = A \\frown (0)$，"
        },
        {
          "t": "p",
          "s": "所以$S_\\Box = 0$。因此，$\\textrm{expand}(S,n) = \\textrm{sub}(S,0,\\textrm{length}(S)-1) = A$。"
        },
        {
          "t": "p",
          "s": "令 $S := \\textrm{gen}(A,\\textrm{gen}(B,E))$，则$S = A \\frown (0) \\frown (B \\frown (0) \\frown E^+)^+ = A \\frown (0) \\frown B^+ \\frown (1)$。因此，$S_\\Box = 1 > 0$。$\\textrm{br}(S) = \\max \\{i \\in \\mathbb N | i < \\textrm{length}(S) \\land S_i < S_\\Box\\} = \\max \\{i \\in \\mathbb N | i < \\textrm{length}(S) \\land S_i < 1\\} = \\max \\{i \\in \\mathbb N | i < \\textrm{length}(S) \\land S_i = 0\\}$。此处，由于 $S_{\\textrm{length}(A)} = 0$，所以$\\textrm{length}(A) \\in \\{i \\in \\mathbb N | i < \\textrm{length}(S) \\land S_i = 0\\}$。另外，对于任意 $n > \\textrm{length}(S)$，有$S_n = (B^+ \\frown (1))_{n-\\textrm{length}(S)-1} = 1+(B \\frown (0))_{n-\\textrm{length}(S)-1} > 0$，所以$n \\notin \\{i \\in \\mathbb N | i < \\textrm{length}(S) \\land S_i = 0\\}$。因此，$\\textrm{br}(S) = \\max \\{i \\in \\mathbb N | i < \\textrm{length}(S) \\land S_i = 0\\} = \\textrm{length}(A)$。此时，$\\textrm{gp}(S) = \\textrm{sub}(S,0,\\textrm{br}(S)) = \\textrm{sub}(A \\frown (0) \\frown B^+ \\frown (1),0,\\textrm{length}(A)) = A$。另外，$\\textrm{bp}(S) = \\textrm{sub}(S,\\textrm{br}(S),\\textrm{length}(S)-1) = \\textrm{sub}(A \\frown (0) \\frown B^+ \\frown (1),\\textrm{length}(A),\\textrm{length}(S)-1) = (0) \\frown B^+$。因此，$\\textrm{expand}(S,n) = A \\frown \\underbrace{(0) \\frown B^+ \\frown \\cdots \\frown (0) \\frown B^+}_n$。"
        },
        {
          "t": "p",
          "s": "令 $S := \\textrm{gen}(A,\\textrm{gen}(B,C))$，则$S = A \\frown (0) \\frown (B \\frown (0) \\frown C^+)^+ = A \\frown (0) \\frown B^+ \\frown (1) \\frown C^{++}$。由于 $C \\neq E$，有$S_\\Box = C_\\Box^{++} = C_\\Box+2 > 1$。另外，由于$S_{\\textrm{length}(A)+1+\\textrm{length}(B)} = 1$，所以$\\textrm{length}(A)+1+\\textrm{length}(B) \\in \\{i \\in \\mathbb N | i < \\textrm{length}(S) \\land S_i < S_\\Box\\}$。特别地，$\\textrm{br}(S) = \\max\\{i \\in \\mathbb N | i < \\textrm{length}(S) \\land S_i < S_\\Box\\} \\ge \\textrm{length}(A)+1+\\textrm{length}(B)$。令 $r := \\textrm{br}(S)$。求$\\textrm{br}(B \\frown (0) \\frown C^+) = \\max\\{i \\in \\mathbb N | i < \\textrm{length}(B \\frown (0) \\frown C^+) \\land (B \\frown (0) \\frown C^+)_i < (B \\frown (0) \\frown C^+)_\\Box\\}$。根据$\\textrm{length}(A)+1+\\textrm{length}(B \\frown (0) \\frown C^+) = \\textrm{length}(S)$，$S_{\\textrm{length}(A)+1+i} = (B \\frown (0) \\frown C^+)_i-1$，以及 $S_\\Box = (B \\frown (0) \\frown C^+)_\\Box-1$，可得$\\{i \\in \\mathbb N | i < \\textrm{length}(B \\frown (0) \\frown C^+) \\land (B \\frown (0) \\frown C^+)_i < (B \\frown (0) \\frown C^+)_\\Box\\} = \\{i \\in \\mathbb N | \\textrm{length}(A)+1+i < \\textrm{length}(S) \\land S_{\\textrm{length}(A)+1+i} < S_\\Box\\}$。因此，$\\textrm{br}(B \\frown (0) \\frown C^+) = \\max\\{i \\in \\mathbb N | i < \\textrm{length}(B \\frown (0) \\frown C^+) \\land (B \\frown (0) \\frown C^+)_i < (B \\frown (0) \\frown C^+)_\\Box\\} = r-\\textrm{length}(A)-1$。"
        },
        {
          "t": "p",
          "s": "因此，$\\textrm{gp}(B \\frown (0) \\frown C^+) = \\textrm{sub}(B \\frown (0) \\frown C^+,0,r-\\textrm{length}(A)-1)$，所以$\\textrm{gp}(B \\frown (0) \\frown C^+)^+ = \\textrm{sub}((B \\frown (0) \\frown C^+)^+,0,r-\\textrm{length}(A)-1) = \\textrm{sub}(S,\\textrm{length}(A)+1,r)$。另外，$\\textrm{bp}(B \\frown (0) \\frown C^+) = \\textrm{sub}(B \\frown (0) \\frown C^+,r-\\textrm{length}(A)-1,\\textrm{length}(B \\frown (0) \\frown C^+))$，所以$\\textrm{bp}(B \\frown (0) \\frown C^+)^+ = \\textrm{sub}((B \\frown (0) \\frown C^+)^+,r-\\textrm{length}(A)-1,\\textrm{length}(B \\frown (0) \\frown C^+)-1) = \\textrm{sub}(S,r,\\textrm{length}(S)-1)$。进一步，$\\textrm{gp}(S) = \\textrm{sub}(S,0,r),\\ \\textrm{bp}(S) = \\textrm{sub}(S,r,\\textrm{length}(S)-1)$。因此，$\\textrm{expand}(B \\frown (0) \\frown C^+,n)^+ = \\textrm{gp}(B \\frown (0) \\frown C^+)^+ \\frown \\underbrace{\\textrm{bp}(B \\frown (0) \\frown C^+)^+ \\frown \\cdots \\frown \\textrm{bp}(B \\frown (0) \\frown C^+)^+}_{n} = \\textrm{sub}(S,\\textrm{length}(A)+1,r) \\frown \\underbrace{\\textrm{bp}(S) \\frown \\cdots \\frown \\textrm{bp}(S)}_{n}$。因此，$\\textrm{expand}(S,n) = \\textrm{sub}(S,0,r) \\frown \\underbrace{\\textrm{bp}(S) \\frown \\cdots \\frown \\textrm{bp}(S)}_{n} = A \\frown (0) \\frown \\textrm{sub}(S,\\textrm{length}(A)+1,r) \\frown \\underbrace{\\textrm{bp}(S) \\frown \\cdots \\frown \\textrm{bp}(S)}_{n} = A \\frown (0) \\frown \\textrm{expand}(B \\frown (0) \\frown C^+,n)^+$。"
        }
      ]
    },
    {
      "title": "引理3 及其证明",
      "body": [
        {
          "t": "p",
          "s": "$\\textrm{expand}$ 的值域"
        },
        {
          "t": "p",
          "s": "对于任意 $S \\in P$ 和$n \\in \\mathbb N$，有$S = E$ 或$\\textrm{expand}(S,n) \\in P$。"
        },
        {
          "t": "p",
          "s": "证明（prss12）："
        },
        {
          "t": "p",
          "s": "使用基于 $P$ 构造的结构归纳法。若$S = E$，情况显然。若存在$(T,U) \\in P^2$ 满足$S = \\textrm{gen}(T,U)$，且两者均满足条件。若$U = E$，则由引理 2.1，有$\\textrm{expand}(S,n) = T \\in P$。接下来，假设存在$(V,W) \\in P^2$ 满足$U = \\textrm{gen}(V,W)$，且两者均满足条件。若$W = E$，则$S = \\textrm{gen}(T,\\textrm{gen}(V,E))$，由引理 2.2，有$\\textrm{expand}(S,n) = T \\frown \\underbrace{(0) \\frown V^+ \\frown \\cdots \\frown (0) \\frown V^+}_n$。此处对 $n$ 使用数学归纳法，有$\\textrm{expand}(S,0) = T \\in P$，且$\\textrm{expand}(S,k+1) = \\textrm{expand}(S,k) \\frown (0) \\frown V^+ = \\textrm{gen} (\\textrm{expand}(S,k),V)$，因此可以证明对于任意 $n \\in \\mathbb N$，有$\\textrm{expand}(S,n) \\in P$。若$W \\neq E$，则$S = \\textrm{gen}(T,\\textrm{gen}(V,W))$，由引理 2.3，有$\\textrm{expand}(S,n) = \\textrm{gen}(T,\\textrm{expand}(\\textrm{gen}(V,W),n)) = \\textrm{gen}(T,\\textrm{expand}(U,n)) \\in P$。 因此，对于任意 $S \\in P$，有$S = E$ 或$\\textrm{expand}(S,n) \\in P$。"
        },
        {
          "t": "p",
          "s": "引理 2 是通过 $P$ 的结构对$\\textrm{expand}$ 行为进行分类的方法。引理 3 表明$\\textrm{expand}$ 的输出$P$ 的元素。"
        },
        {
          "t": "p",
          "s": "通过 $P$ 的结构递归定义映射$\\textrm{trans} : P \\to \\varepsilon_0$。注意$\\varepsilon_0$ 是对加法和$\\omega$ 幂封闭的序数。 - 若$S = E$，则$\\textrm{trans}(S) := 0$。 - 若存在$(A,B) \\in P^2$ 满足$S = \\textrm{gen}(A,B)$，则$\\textrm{trans}(S) := \\textrm{trans}(A) + \\omega^{\\textrm{trans}(B)}$。"
        }
      ]
    },
    {
      "title": "引理4 及其证明",
      "body": [
        {
          "t": "p",
          "s": "$\\textrm{expand}$ 的递减性"
        },
        {
          "t": "p",
          "s": "对于任意 $S \\in P$ 和$n \\in \\mathbb N$，有$S = E$ 或$\\textrm{trans}(\\textrm{expand}(S,n)) < \\textrm{trans}(S)$。"
        },
        {
          "t": "p",
          "s": "证明（prss14）："
        },
        {
          "t": "p",
          "s": "使用基于 $P$ 构造的结构归纳法。若$S = E$，情况显然。若存在$(T,U) \\in P^2$ 满足$S = \\textrm{gen}(T,U)$，且两者均满足条件。若$U = E$，则由引理 2.1，有$\\textrm{expand}(S,n) = T \\in P$。接下来，假设存在$(V,W) \\in P^2$ 满足$U = \\textrm{gen}(V,W)$，且两者均满足条件。若$W = E$，则$S = \\textrm{gen}(T,\\textrm{gen}(V,E))$，由引理 2.2，有$\\textrm{expand}(S,n) = T \\frown \\underbrace{(0) \\frown V^+ \\frown \\cdots \\frown (0) \\frown V^+}_n$。此处对 $n$ 使用数学归纳法，有$\\textrm{expand}(S,0) = T \\in P$，且$\\textrm{expand}(S,k+1) = \\textrm{expand}(S,k) \\frown (0) \\frown V^+ = \\textrm{gen} (\\textrm{expand}(S,k),V)$，因此可以证明对于任意 $n \\in \\mathbb N$，有$\\textrm{expand}(S,n) \\in P$。若$W \\neq E$，则$S = \\textrm{gen}(T,\\textrm{gen}(V,W))$，由引理 2.3，有$\\textrm{expand}(S,n) = \\textrm{gen}(T,\\textrm{expand}(\\textrm{gen}(V,W),n)) = \\textrm{gen}(T,\\textrm{expand}(U,n)) \\in P$。 因此，对于任意 $S \\in P$，有$S = E$ 或$\\textrm{expand}(S,n) \\in P$。"
        },
        {
          "t": "p",
          "s": "引理 2 是通过 $P$ 的结构对$\\textrm{expand}$ 行为进行分类的方法。引理 3 表明$\\textrm{expand}$ 的输出$P$ 的元素。"
        },
        {
          "t": "p",
          "s": "通过 $P$ 的结构递归定义映射$\\textrm{trans} : P \\to \\varepsilon_0$。注意$\\varepsilon_0$ 是对加法和$\\omega$ 幂封闭的序数。 - 若$S = E$，则$\\textrm{trans}(S) := 0$。 - 若存在$(A,B) \\in P^2$ 满足$S = \\textrm{gen}(A,B)$，则$\\textrm{trans}(S) := \\textrm{trans}(A) + \\omega^{\\textrm{trans}(B)}$。"
        }
      ]
    },
    {
      "title": "引理5 及其证明：prss 是良序的",
      "body": [
        {
          "t": "p",
          "s": "定理陈述（prss15）："
        },
        {
          "t": "p",
          "s": "对于任意$S\\in P, a:\\mathbb N \\rightarrow \\mathbb N$，都存在$k \\in \\mathbb N$ 使得$S[a_0][a_1]\\cdots[a_{k-1}]=E$."
        },
        {
          "t": "p",
          "s": "证明（prss16）："
        },
        {
          "t": "p",
          "s": "假设这样的 $k \\in \\mathbb N$ 不存在。则对于每个$k \\in \\mathbb N$，有$S[a_0][a_1]\\cdots[a_{k-1}] \\neq E$，所以$\\textrm{trans}(S[a_0][a_1]\\cdots[a_{k-1}]) \\neq 0$。因此，如果 $S[a_0][a_1]\\cdots[a_{k-1}]$ 有定义，则$S[a_0][a_1]\\cdots[a_{k-1}][a_k]$也有定义。通过数学归纳法，对于任意$k \\in \\mathbb N$，$S[a_0][a_1]\\cdots[a_{k-1}]$都有定义。然而，由引理 4，有$\\textrm{trans}(S) > \\textrm{trans}(S[a_0]) > \\textrm{trans}(S[a_0][a_1]) > \\cdots $，这是一个序数的无穷降链。这与序数的良基性矛盾。由反证法，存在$k \\in \\mathbb N$ 使得$S[a_0][a_1]\\cdots[a_{k-1}] = E$。"
        }
      ]
    }
  ]
}

export const BMS_PROOF = {
  "name": "BMS",
  "def": [
    {
      "t": "p",
      "s": "一个数组是由等长的自然数序列构成的序列，即对于某个 $n,m\\in\\mathbb{N}$，"
    },
    {
      "t": "p",
      "s": "它是 ${(\\mathbb{N}^n)}^m$ 中的一个元素。对于每个数组 $A\\in{(\\mathbb{N}^n)}^m$，"
    },
    {
      "t": "p",
      "s": "$A$ 的列是其元素，并且对于每个 $n'<n$，$A$ 的第 $n'$ 行是长度为 $m$ 的序列，"
    },
    {
      "t": "p",
      "s": "使得对于每个 $m'<m$，第 $n'$ 行的第 $m'$ 个元素是第 $m'$ 列的第 $n'$ 个元素。"
    },
    {
      "t": "p",
      "s": "我们将序列的连接记为 $+$。"
    },
    {
      "t": "p",
      "s": "设 $A$ 是任意数组，$n$ 是任意自然数。"
    },
    {
      "t": "p",
      "s": "对于每个小于 $A$ 列长度的 $m$ 和每个小于 $A$ 长度的 $i$，第 $i$ 列的 $m$-父项是位于它之前、其第 $m$ 个元素小于第 $i$ 列第 $m$ 个元素、并且（如果 $m>0$）是第 $i$ 列的 $(m-1)$-祖先的最后一列（如果这样的列存在）。"
    },
    {
      "t": "p",
      "s": "如果这样的列不存在，则第 $i$ 列没有 $m$-父项。一个列的 $m$-祖先（也称为严格 $m$-祖先）是其 $m$-父项及其父项的 $m$-祖先。一个列的非严格 $m$-祖先是该列自身及其 $m$-祖先。"
    },
    {
      "t": "p",
      "s": "如果 $A$ 为空，则 $A$ 在 $n$ 处的展开为 $A[n]=A$。否则，令 $C$ 为 $A$ 的最后一个元素，并令 $m_0$ 为使得 $C$ 具有 $m_0$-父项的最大值（如果这样的 $m_0$ 存在），否则 $m_0$ 未定义。"
    },
    {
      "t": "p",
      "s": "令数组 $G,B_0,B_1,...,B_n$ 满足："
    },
    {
      "t": "p",
      "s": "1. $A=G+B_0+(C)$"
    },
    {
      "t": "p",
      "s": "2. 如果 $m_0$ 已定义，则 $B_0$ 的第一个元素是 $C$ 的 $m_0$-父项；否则 $B_0$ 为空"
    },
    {
      "t": "p",
      "s": "3. 对于 $B_0$ 中的每个 $D$ 和每个 $m<m_0$，如果 $B_0$ 中的第一列是 $D$ 或是 $D$ 的 $m$-祖先，则称 $D$ 的第 $m$ 个元素是上升的"
    },
    {
      "t": "p",
      "s": "4. $B_i$ 是 $B_0$ 的一个副本，但对于 $B_0$ 中每列的每个上升元素，其在 $B_i$ 中的副本增加了 $i\\cdot((C$ 的第 $m$ 个元素)$-$ $(B_0$ 中第一列的第 $m$ 个元素$))$，其中 $m$ 是该元素所在行的索引"
    },
    {
      "t": "p",
      "s": "那么，$A$ 在 $n$ 处的展开 $A[n]$ 是 $G+B_0+B_1+...+B_n$，并移除底部所有为零的行。"
    },
    {
      "t": "p",
      "s": "$BMS$ 是 $\\{((\\underbrace{0,0,...,0,0}_n),(\\underbrace{1,1,...,1,1}_n)) : n\\in\\mathbb{N}\\}$ 在每个自然数处展开下的闭包，并由 $\\subseteq$-最小偏序排序，使得对于每个 $n\\in\\mathbb{N}$ 和每个 $A\\in BMS$，有 $A[n]\\le A$。"
    },
    {
      "t": "p",
      "s": "这里，偏序 $\\le$ 是满足 $x\\le y$ 的配对 $(x,y)$ 的集合。"
    }
  ],
  "lemmas": [
    {
      "title": "引理1 及其证明",
      "body": [
        {
          "t": "p",
          "s": "**引理1**: 对于所有 $A \\in BMS$ 和 $n \\in \\mathbb{N}$，$A[n]$ 在字典序上小于 $A$（列也按字典序比较）。"
        },
        {
          "t": "p",
          "s": "证明:"
        },
        {
          "t": "p",
          "s": "使用 $BMS$ 定义中的变量名，我们有 $A = G + B_0 + (C)$ 和 $A[n] = G + B_0 + B_1 + ... + B_n$。那么 $A[n] <_{lex} A$ 当且仅当 $B_1 + B_2 + ... + B_n <_{lex} (C)$，如果 $m_0$ 未定义（空序列在字典序上小于所有其他序列，包括 $(C)$），这是显然的，否则等价于 $B_1$ 中的第一列在字典序上小于 $C$。"
        },
        {
          "t": "p",
          "s": "令 $R_i$ 为 $B_i$ 中的第一列。由于 $R_0$ 是 $C$ 的 $m_0$-父项，它对于每个 $m \\le m_0$ 都是 $C$ 的 $m$-祖先，因此 $R_0$ 的第 $m$ 个元素小于 $C$ 的第 $m$ 个元素。根据定义，$R_1$ 是 $R_0$ 的一个副本，但对于每个 $m < m_0$，第 $m$ 个元素增加了 0 或增加了其自身与 $C$ 的第 $m$ 个元素之间的差值。那么它小于或等于 $C$ 的第 $m$ 个元素，所以 $R_1$ 的前 $m_0$ 个元素的序列在逐点意义下小于或等于 $C$ 的前 $m_0$ 个元素的序列（实际上，它们是相等的，但这对证明不是必需的）。然而，$R_1$ 的第 $m_0$ 个元素必然等于 $R_0$ 的第 $m_0$ 个元素，因为 $m_0 < m_0$ 为假，因此它严格小于 $C$ 的第 $m_0$ 个元素。"
        },
        {
          "t": "p",
          "s": "因此 $R_1 <_{lex} C$，这意味着 $B_1 + B_2 + ... + B_n <_{lex} (C)$，从而 $A[n] <_{lex} A$。"
        },
        {
          "t": "p",
          "s": "**推论 1.** 对于所有 $A, A' \\in BMS$，$A' < A$ 意味着 $A' <_{lex} A$。"
        }
      ]
    },
    {
      "title": "引理2 及其证明",
      "body": [
        {
          "t": "p",
          "s": "**引理 2.** $BMS$ 是全序的。"
        },
        {
          "t": "p",
          "s": "证明:"
        },
        {
          "t": "p",
          "s": "对于每个非空 $A \\in BMS$，$A[0]$ 就是 $A$ 去掉最后一列，因为它等于 $G + B_0$，因此 $A = A[0] + (C)$。那么通过归纳法很容易证明，对于所有 $A, A' \\in BMS$，如果 $A'$ 是 $A$ 的子序列，那么对于某个 $n \\in \\mathbb{N}$，有 $A' = A\\underbrace{[0][0]...[0][0]}_n$，因此 $A' \\le A$。连同对于所有 $A \\in BMS$ 和 $n \\in \\mathbb{N}$，$A[n]$ 是 $A[n+1]$ 的子序列这一事实，这也意味着对于所有 $A, A' \\in BMS$ 和 $n \\in \\mathbb{N}$，有 $A[n] \\le A[n+1]$，并且如果 $A[n] < A' \\le A[n+1]$，那么 $A[n] \\le A'[0]$。这意味着如果 $BMS$ 的某个子集 $X$ 是全序的，那么 $X \\cup \\{A[n] : A \\in X \\land n \\in \\mathbb{N}\\}$ 也是全序的。通过归纳法，显然如果 $X \\subseteq BMS$ 是全序的，那么对于每个 $m \\in \\mathbb{N}$，$X \\cup \\{A[n_0] : A \\in X \\land n_0 \\in \\mathbb{N}\\} \\cup \\{A[n_0][n_1] : A \\in X \\land n_0, n_1 \\in \\mathbb{N}\\} \\cup ... \\cup \\{A[n_0][n_1]...[n_m] : A \\in X \\land n_0, n_1, ..., n_m \\in \\mathbb{N}\\}$ 是全序的。"
        },
        {
          "t": "p",
          "s": "令 $X_0 = \\{((\\underbrace{0,0,...,0,0}_n), (\\underbrace{1,1,...,1,1}_n)) : n \\in \\mathbb{N}\\}$。由于每个 $A \\in BMS$ 对于某个 $m \\in \\mathbb{N}$ 都在 $\\{A''[n_0][n_1]...[n_m] : A'' \\in X_0 \\land n_0, n_1, ..., n_m \\in \\mathbb{N}\\}$ 中，显然如果 $X_0$ 是全序的，那么对于所有 $A, A' \\in BMS$，存在某个 $m \\in \\mathbb{N}$ 使得 $A, A' \\in X_0 \\cup \\{A''[n_0] : A'' \\in X_0 \\land n_0 \\in \\mathbb{N}\\} \\cup \\{A''[n_0][n_1] : A'' \\in X_0 \\land n_0, n_1 \\in \\mathbb{N}\\} \\cup ... \\cup \\{A''[n_0][n_1]...[n_m] : A'' \\in X_0 \\land n_0, n_1, ..., n_m \\in \\mathbb{N}\\}$，这是全序的，因此 $A, A'$ 是可比较的。所以如果 $X_0$ 是全序的，那么 $BMS$ 是全序的。"
        },
        {
          "t": "p",
          "s": "现在只需证明 $X_0$ 是全序的。这是容易的，因为 $((\\underbrace{0,0,...,0,0}_{n+1}), (\\underbrace{1,1,...,1,1}_{n+1}))[1]$ 显然是 $((\\underbrace{0,0,...,0,0}_n), (\\underbrace{1,1,...,1,1}_n))$，因此通过归纳法，对于每个 $n < m \\in \\mathbb{N}$，有 $((\\underbrace{0,0,...,0,0}_n), (\\underbrace{1,1,...,1,1}_n)) = ((\\underbrace{0,0,...,0,0}_m), (\\underbrace{1,1,...,1,1}_m))\\underbrace{[1][1]...[1][1]}_{m-n} < ((\\underbrace{0,0,...,0,0}_m), (\\underbrace{1,1,...,1,1}_m))$，并且 $X_0$ 的所有元素都具有这种形式，所以 $X_0$ 的所有元素都是两两可比较的。"
        },
        {
          "t": "p",
          "s": "**推论 2.** $BMS$ 的序与字典序（列按字典序比较）一致。"
        }
      ]
    },
    {
      "title": "引理3 及其证明",
      "body": [
        {
          "t": "p",
          "s": "**引理 3.** 设 $A$ 是一个非空数组，$n$ 是一个自然数，令 $G, B_0, B_1, ..., B_n, m_0$ 如定义 1 中所述，并令 $l_0, l_1$ 分别是 $G, B_0$ 的长度。"
        },
        {
          "t": "p",
          "s": "(i) 对于所有 $i < l_0$, $j < l_1$ 和 $k \\in \\mathbb{N}$，在 $A[n]$ 中，$G$ 的第 $i$ 列是 $B_0$ 的第 $j$ 列的 $k$-祖先当且仅当它是 $B_n$ 的第 $j$ 列的 $k$-祖先。"
        },
        {
          "t": "p",
          "s": "(ii) 对于所有 $i, j < l_1$ 和 $k \\in \\mathbb{N}$，$B_0$ 的第 $i$ 列是 $B_0$ 的第 $j$ 列的 $k$-祖先当且仅当 $B_n$ 的第 $i$ 列是 $B_n$ 的第 $j$ 列的 $k$-祖先。"
        },
        {
          "t": "p",
          "s": "(iii) 如果 $n > 0$，那么对于所有 $i < l_1$ 和 $k < m_0$，在 $A$ 中，$B_0$ 的第 $i$ 列是 $A$ 的最后一列的 $k$-祖先当且仅当在 $A[n]$ 中，$B_{n-1}$ 的第 $i$ 列是 $B_n$ 的第一列的 $k$-祖先。"
        },
        {
          "t": "p",
          "s": "(iv) 对于所有 $0 < i < l_1$ 和 $k \\in \\mathbb{N}$，在 $A[n]$ 中，$B_n$ 的第 $i$ 列的 $k$-父级要么在 $B_n$ 中，要么在 $G$ 中。"
        },
        {
          "t": "p",
          "s": "(v) 对于所有 $i, j < l_1$, $k \\in \\mathbb{N}$ 和 $n_0 < n_1 < n$，在 $A[n]$ 中，$B_{n_0}$ 的第 $i$ 列是 $B_{n_1}$ 的第 $j$ 列的 $k$-祖先当且仅当它是 $B_{n_1+1}$ 的第 $j$ 列的 $k$-祖先。"
        },
        {
          "t": "p",
          "s": "证明（全文最长的一段，5684 字符）："
        },
        {
          "t": "p",
          "s": "我们可以通过对 $k$ 的归纳来证明这一点。"
        },
        {
          "t": "p",
          "s": "假设所有 5 个陈述对所有 $k' < k$ 都成立。"
        },
        {
          "t": "p",
          "s": "对于 (ii)，固定 $i$ 和 $j$。如果 $j = 0$ 那么这是显然的，因此我们只考虑 $j > 0$ 的情况。根据假设，对于所有 $k' < k$ 和 $i' < l_0$，$B_0$ 的第 $i'$ 列是 $B_0$ 的第 $j$ 列的 $k'$-祖先当且仅当 $B_n$ 的第 $i'$ 列是 $B_n$ 的第 $j$ 列的 $k'$-祖先。令 $I$ 是满足对于所有 $k' < k$，$B_0$ 的第 $i'$ 列是 $B_0$ 的第 $j$ 列的 $k'$-祖先的所有 $i'$ 的集合。"
        },
        {
          "t": "p",
          "s": "由于对于所有 $k' < k$，$k'$-祖先关系是索引在 $I$ 中的列上的全序，每个这样的列的 $k$-父级就是其之前具有较小第 $k$ 个元素的最后一个这样的列。$B_0$ 的第 $j$ 列的第 $k$ 个元素是上升的当且仅当 $B_0$ 的第一列在 $I$ 中并且是 $B_0$ 的第 $j$ 列的 $k$-祖先，这等价于 $B_0$ 的第一列的第 $k$ 个元素小于 $B_0$ 中位于它和第 $j$ 列之间的所有列的第 $k$ 个元素，因此它也是索引在 $I$ 中的所有其他列的 $k$-祖先。这意味着要么 $B_0$ 中索引在 $I$ 中的所有列的第 $k$ 个元素都上升，要么 $B_0$ 的第 $j$ 列的第 $k$ 个元素不上升。"
        },
        {
          "t": "p",
          "s": "在第一种情况下，$B_n$ 中索引在 $I$ 的列之间的差异与 $B_0$ 中相同，并且由于它们之间的 $k'$-祖先关系对于 $k' < k$ 也与 $B_0$ 中相同，$k$-祖先关系也必然相同，因为它所依赖的一切都是相同的。在第二种情况下，由于第 $j$ 列不上升，在 $B_n$ 中，显然不可能存在任何不是 $B_0$ 中第 $j$ 列的 $k$-祖先的副本的、第 $j$ 列的 $k$-祖先。由于这种可能性要求 $B_0$ 的第一列不是第 $j$ 列的 $k$-祖先，它也不是第 $j$ 列的任何 $k$-祖先的 $k$-祖先，因此第 $j$ 列的 $k$-祖先的第 $k$ 个元素也不上升，从而它们之间的差异是相同的，这意味着 $k$-祖先关系被保留。无论哪种情况，(ii) 对于 $k$ 成立。"
        },
        {
          "t": "p",
          "s": "上述内容可以轻易扩展到包括 $B_0$ 第一列的下一个副本，然后由于只要 $k < m_0$，$B_1$ 的第一列的第 $k$ 个元素很容易看出与 $C$ 相同，(iii) 对于 $k$ 成立。"
        },
        {
          "t": "p",
          "s": "然后为了证明 (iv)，我们首先观察到如果对于某个 $k' < k$，$B_n$ 的第 $i$ 列的 $k'$-父级在 $G$ 中，那么它的所有 $k'$-祖先都在 $G$ 中，并且它的 $k$-父级必须是它的某个 $k'$-祖先，因此它也在 $G$ 中。所以我们只剩下对于所有 $k' < k$，$B_n$ 的第 $i$ 列的 $k'$-父级都在 $B_n$ 中的情况。"
        },
        {
          "t": "p",
          "s": "如果 $B_n$ 的第一列对于所有 $k' < k$ 都是 $B_n$ 的第 $i$ 列的 $k'$-祖先，但它的 $k$-父级不在 $B_n$ 或 $G$ 中，那么 $B_n$ 的第一列不是 $B_n$ 的第 $i$ 列的 $k$-祖先。因此根据我们已经证明的对于 $k$ 的 (ii)，我们得到 $B_0$ 的第 $i$ 列的 $k$-父级不在 $B_0$ 中（因此它在 $G$ 中），这也意味着 $B_0$ 的第 $i$ 列的第 $k$ 个元素在 $A$ 的展开中不上升，因此它等于 $B_n$ 的第 $i$ 列的第 $k$ 个元素。但是根据对于所有 $k' < k$ 的 (ii) 以及 $B_n$ 的第一列对于所有 $k' < k$ 都是 $B_n$ 的第 $i$ 列的 $k'$-祖先这一事实，我们得到 $B_0$ 的第一列对于所有 $k' < k$ 都是 $B_0$ 的第 $i$ 列的 $k'$-祖先。"
        },
        {
          "t": "p",
          "s": "这一点，连同它的 $k$-父级在 $G$ 中，意味着对于 $B_0$ 中对于所有 $k' < k$ 都是 $B_0$ 的第 $i$ 列的 $k'$-祖先的所有列，它们的第 $k$ 个元素至少与 $B_0$ 的第 $i$ 列的第 $k$ 个元素一样大，因此至少与 $B_n$ 的第 $i$ 列的第 $k$ 个元素一样大。这包括 $B_0$ 的第一列，并且由于根据定义，$B_n$ 的第一列的第 $k$ 个元素至少与 $B_0$ 的第一列的第 $k$ 个元素一样大，而后者至少与 $B_n$ 的第 $i$ 列的第 $k$ 个元素一样大，而根据定义，后者严格大于 $B_n$ 的第 $i$ 列的 $k$-父级的第 $k$ 个元素，我们得到 $B_n$ 的第一列的第 $k$ 个元素严格大于 $B_n$ 的第 $i$ 列的 $k$-父级的第 $k$ 个元素。有了这一点，并且由于对于每个 $k'$，$k'$-祖先关系是每个列的 $k'$-祖先集合上的全序，并且 $B_n$ 的第一列和 $B_n$ 的第 $i$ 列的 $k$-父级对于每个 $k' < k$ 都是 $B_n$ 的第 $i$ 列的 $k'$-祖先，并且后者在前者之前，我们得到 $B_n$ 的第 $i$ 列的 $k$-父级也是 $B_n$ 的第一列的 $k$-祖先。"
        },
        {
          "t": "p",
          "s": "如果 $k \\ge m_0$（使用定义 1 中的变量名），那么这已经是一个矛盾，因为 $B_n$ 的第一列的 $m_0$-父级很容易看出在 $G$ 中。否则，令 $n' < n$ 为自然数，使得 $B_n$ 的第 $i$ 列的 $k$-父级在 $B_{n'}$ 中。根据对于 $k$ 的 (iii) 的重复应用（我们已经证明），我们得到 $B_{n'}$ 的第一列是 $B_n$ 的第一列的 $k$-祖先，因此由于 $k$-祖先关系是 $B_n$ 的第一列的 $k$-祖先集合上的全序，我们得到 $B_{n'}$ 的第一列是 $B_n$ 的第 $i$ 列的 $k$-父级的 $k$-祖先，因此也是 $B_n$ 的第 $i$ 列的 $k$-祖先。然而，通过更多次 (iii) 的重复应用，这意味着 $B_0$ 的第一列是 $B_n$ 的第 $i$ 列的 $k$-祖先，这与 $B_0$ 的第一列的第 $k$ 个元素至少与 $B_n$ 的第 $i$ 列的第 $k$ 个元素一样大这一事实相矛盾。"
        },
        {
          "t": "p",
          "s": "现在，对于 (iv)，我们只剩下对于某个 $k' < k$，$B_n$ 的第一列不是 $B_n$ 的第 $i$ 列的 $k'$-祖先的情况。然而，如果我们选择一个特定的这样的 $k' < k$，那么根据对于 $k'$ 的 (iv)，我们得到 $B_n$ 的第 $i$ 列的每个 $k'$-祖先的 $k'$-父级要么在 $B_n$ 中，要么在 $G$ 中，由此可得 $B_n$ 的第 $i$ 列的所有 $k'$-祖先要么在 $B_n$ 中，要么在 $G$ 中，并且这包括 $B_n$ 的第 $i$ 列的 $k$-父级，从而证明了对于 $k$ 的 (iv)。"
        },
        {
          "t": "p",
          "s": "随着对于 $k$ 的 (iv) 被证明，对于 $k$ 的 (ii) 和 (iii) 的证明也可以很容易地修改为适用于 $G$ 和 $B_0$ 之间以及 $G$ 和 $B_n$ 之间的关系，所有非平凡性都由对于 $k$ 的 (iv) 解释：要么 $B_0$ 的第 $j$ 列的第 $k$ 个元素上升并且 $B_n$ 的第 $j$ 列显然以 $B_0$ 的第一列作为 $k$-祖先，因此 $G$ 中的 $k$-祖先就是该列的 $k$-祖先（由 $k$-祖先关系在 $B_n$ 的第 $j$ 列的 $k$-祖先集合上的全序性），要么 $B_0$ 的第 $j$ 列的第 $k$ 个元素不上升并且 $B_n$ 的 ($B_0$ 的第 $j$ 列的) 第一个非严格 $k$-祖先 $C_0$ 在 $B_0$ 中的副本 $C_n$ 很容易看出与 $C_0$ 具有相同的 $k$-父级，因为 $C_0$ 和 $C_n$ 的 $k$-父级都在 $G$ 中，$C_0$ 和 $C_n$ 的第 $k$ 个元素相等，并且根据对于 $k'$ 的 (i)，$C_0$ 和 $C_n$ 的 $k'$-祖先集合对于每个 $k' < k$ 都是相同的，因此 $C_0$ 和 $C_n$ 在 $G$ 中的 $k$-祖先都是那个 $k$-父级及其 $k$-祖先。因此 (i) 对于 $k$ 也成立。"
        },
        {
          "t": "p",
          "s": "最后，(v) 对于 $k$ 的证明可以通过简单地令 $\\{n_2, n_3\\} = \\{n_1, n_1+1\\}$（这两个选项一起给出了 (v) 两个方向的证明），并注意到如果 $B_{n_2}$ 的第 $j$ 列在 $B_{n_0}$ 中有一个 $k$-祖先，那么 $B_{n_2}$ 的第一列也必须是它的 $k$-祖先（类似于前一段末尾的推理 - 使用 (iv) 于 $B_{n_2}$ 的第 $j$ 列的最后一个在 $B_{n_2}$ 中的 $k$-祖先），因此由 $k$-祖先关系在 $B_{n_2}$ 的第 $j$ 列的 $k$-祖先集合上的全序性，$B_{n_0}$ 的第 $i$ 列是 $B_{n_2}$ 的第一列的 $k$-祖先。那么如果 $k \\ge m_0$，我们得到一个矛盾，因为正如我们已经证明的，$B_{n_2}$ 的第 $j$ 列的 $k$-祖先都在 $B_{n_2}$ 或 $G$ 中，所以必须是 $k < m_0$。在这种情况下，通过应用 (iii) 以及（取决于 $n_2 - n_1$）再次应用 $k$-祖先关系在 $B_{n_2}$ 的第 $j$ 列的 $k$-祖先集合上的全序性，或者应用 $k$-祖先关系的传递性，我们得到 $B_{n_0}$ 的第 $i$ 列也是 $B_{n_3}$ 的第一列的 $k$-祖先，最后通过应用对于 $k$ 的 (ii)，我们得到 $B_{n_3}$ 的第一列是 $B_{n_3}$ 的第 $j$ 列的 $k$-祖先，因此由 $k$-祖先关系的传递性，$B_{n_0}$ 的第 $i$ 列是 $B_{n_3}$ 的第 $j$ 列的 $k$-祖先，这结束了对于 $k$ 的 (v) 的证明。"
        },
        {
          "t": "p",
          "s": "通过归纳，引理中的所有 5 个陈述总是成立。"
        }
      ]
    },
    {
      "title": "引理4 及其证明",
      "body": [
        {
          "t": "p",
          "s": "我们将 $\\langle L_\\alpha,\\in\\rangle\\preceq_{\\Sigma_{n+1}}\\langle L_\\beta,\\in\\rangle$ 缩写为 $\\alpha\\le_n\\beta$，严格版本类似。这里，$L_\\alpha$ 是可构造层次的第 $\\alpha$ 层，$M\\preceq_{\\Sigma_n}N$ 表示 $M$ 是 $N$ 的 $\\Sigma_n$-初等子结构。"
        },
        {
          "t": "p",
          "s": "令 $\\sigma$ 为满足存在序数 $\\beta$ 使得 $\\forall n\\in\\mathbb{N}(\\alpha<_n\\beta)$ 的最小序数 $\\alpha$。"
        },
        {
          "t": "p",
          "s": "理 4. 对于所有 $\\alpha,\\beta\\in\\sigma$ 和 $n\\in\\mathbb{N}$，如果 $\\omega<\\alpha<_n\\beta$，那么对于所有满足对于所有 $\\gamma\\in X$ 和 $\\delta\\in Y$ 有 $\\gamma<\\alpha\\le\\delta<\\beta$ 的有限集合 $X,Y\\subseteq Ord$，存在有限集合 $Y'\\subseteq Ord$ 和双射 $f: Y\\to Y'$，使得对于所有 $\\gamma\\in X$，所有 $\\delta_0,\\delta_1\\in Y$，所有 $k\\in\\mathbb{N}$ 和所有 $m<n$："
        },
        {
          "t": "p",
          "s": "- $\\gamma<f(\\delta_0)<\\alpha$"
        },
        {
          "t": "p",
          "s": "- $\\gamma<_k\\delta_0\\Rightarrow \\gamma<_kf(\\delta_0)$"
        },
        {
          "t": "p",
          "s": "- $\\delta_0<\\delta_1\\Rightarrow f(\\delta_0)<f(\\delta_1)$"
        },
        {
          "t": "p",
          "s": "- $\\delta_0<_k\\delta_1\\Rightarrow f(\\delta_0)<_kf(\\delta_1)$"
        },
        {
          "t": "p",
          "s": "- $\\delta_0<_m\\beta\\Rightarrow f(\\delta_0)<_m\\alpha$"
        },
        {
          "t": "p",
          "s": "证明:"
        },
        {
          "t": "p",
          "s": "我们构造一个 $\\Sigma_{n+1}$ 公式，当在 $L_\\beta$ 中解释时，断言蕴涵左侧语句的所有真实例，当在 $L_\\alpha$ 中解释时，断言蕴涵右侧语句的相应实例。一个小问题是第一个断言是无条件的。然而，$f(\\delta_0)<\\alpha$ 部分只是断言 $f(\\delta_0)$ 存在于 $L_\\alpha$ 中，这将通过存在量化变量来完成，并且由于 $\\gamma<\\alpha\\le\\delta_0$ 必然为真，$\\gamma<f(\\delta_0)$ 等价于 $\\gamma<\\delta_0\\Rightarrow\\gamma<f(\\delta_0)$，这是一个条件语句。"
        },
        {
          "t": "p",
          "s": "我们构造一个以 $\\gamma_0,\\gamma_1,...,\\gamma_{|X|-1}$ 为参数的公式，这些是 $X$ 的所有元素。由于它们是小于 $\\alpha$ 的序数，它们在 $L_\\alpha$ 中，因此我们可以将它们用作我们希望使用 $\\alpha$ 和 $\\beta$ 之间的稳定性关系来反射的公式中的参数。"
        },
        {
          "t": "p",
          "s": "令 $\\varphi_0(\\eta,\\xi)$ 为断言 $\\eta<\\xi$ 的公式。令 $\\varphi_1(\\eta,\\xi,k)$ 为断言 $\\eta<_k\\xi$ 的公式。令 $\\varphi_2(\\eta,k)$ 为断言 $\\eta<_kOrd$ 的公式，即 $\\langle L_\\eta,\\in\\rangle\\prec_{\\Sigma_{k+1}}\\langle L,\\in\\rangle$。"
        },
        {
          "t": "p",
          "s": "$\\varphi_0$ 显然是 $\\Sigma_0$ 的，因为它就是原子公式 $\\eta\\in\\xi$。这意味着它是 $\\Sigma\\ldots$。"
        }
      ]
    },
    {
      "title": "引理5 及其证明：BMS 是良序的",
      "body": [
        {
          "t": "p",
          "s": "**定理.** $BMS$ 是良序的。"
        },
        {
          "t": "p",
          "s": "证明. 我们将以下列方式定义一个函数 $o: BMS\\to Ord$。考虑一个长度为 $n$ 的数组 $A$。$A$ 的一个稳定表示是一个函数 $f: n\\to Ord$，使得对于所有 $i,j<n$，有 $i<j\\Rightarrow f(i)<f(j)$，并且对于所有 $m$，如果 $A$ 的第 $i$ 列是第 $j$ 列的 $m$-祖先，那么 $f(i)<_mf(j)$。令 $o(A)$ 为满足存在 $A$ 的稳定表示 $f$ 且 $f$ 的所有输出都小于 $\\alpha$ 的最小 $\\alpha\\in Ord$。"
        },
        {
          "t": "p",
          "s": "这个证明类似于引理 2 的证明——我们通过达到一个数组所需的展开次数进行归纳，证明 $o$ 在所有的 $BMS$ 上都有定义且保序，从 $X_0$ 开始，并证明如果它对某个 $Z$ 成立，那么它对 $Z\\cup\\{A[n] : A\\in Z\\land n\\in\\mathbb{N}\\}$ 也成立，并利用每对数组 $A,A'$ 在有限次应用此归纳步骤后都能达到这一事实。"
        },
        {
          "t": "p",
          "s": "当然，对于 $A\\in X_0=\\{((\\underbrace{0,0,...,0,0}_n),(\\underbrace{1,1,...,1,1}_n)) : n\\in\\mathbb{N}\\}$，$o(A)$ 是有定义的，并且容易看出 $o(((\\underbrace{0,0,...,0,0}_n),(\\underbrace{1,1,...,1,1}_n)))<o(((\\underbrace{0,0,...,0,0}_m),(\\underbrace{1,1,...,1,1}_m)))$ 当且仅当 $n<m$，因此 $o$ 在这个集合上也是保序的。"
        },
        {
          "t": "p",
          "s": "令 $Z$ 是一个数组集合，在其上 $o$ 是保序的且对 $Z$ 的所有元素都有定义。令 $A\\in Z$。如果 $A$ 为空，那么显然对于所有 $n\\in\\mathbb{N}$，有 $o(A[n])=o(A)\\le o(A)$，因此 $o(A[n])$ 也有定义且序被保持。否则，令 $f$ 为 $A$ 的一个稳定表示，其所有输出都小于 $o(A)$。然后我们可以按以下方式递归地定义 $A[n]$ 的稳定表示。"
        },
        {
          "t": "p",
          "s": "令 $l_n$ 为所有 $n\\in\\mathbb{N}$ 的 $A[n]$ 的长度。$A[0]$ 的一个稳定表示 $f_0$ 就是 $f$ 限制在 $l_0$ 上。使用 $BMS$ 定义中的变量名，这个表示显然将 $B_0$ 中列的索引（在 $A[0]$ 中）映射到 $f$ 将 $B_0$ 中列的索引（在 $A$ 中）映射到的序数。"
        },
        {
          "t": "p",
          "s": "令 $f_n$ 为 $A[n]$ 的一个稳定表示，它将 $B_n$ 中列的索引（在 $A[n]$ 中）映射到 $f$ 将 $B_0$ 中列的索引（在 $A$ 中）映射到的序数。然后使用引理 4 中的反射性质，其中 $\\alpha$ 是 $f_n$ 将 $B_n$ 的第一列的索引映射到的序数，$\\beta$ 是 $f$ 将 $A$ 的最后一列映射到的序数，$X$ 是 $f_n$ 将 $B_n$ 之前的列的索引映射到的序数集合，$Y$ 是 $f_n$ 将 $B_n$ 中列的索引映射到的序数集合（或者 $f$ 将 $B_0$ 中列的索引映射到的序数集合），由于 $\\alpha<_{m_0}\\beta$，我们得到一个序数集合 $Y'$。然后我们可以定义 $f_{n+1}$，使其在 $B_n$ 之前的列的索引上与 $f_n$ 相同，将 $B_n$ 中列的索引映射到 $Y'$ 的元素，并将 $B_{n+1}$ 中列的索引（在 $A[n+1]$ 中）映射到 $Y$ 的元素。"
        },
        {
          "t": "p",
          "s": "由引理 3 可知，$f_{n+1}$ 是 $A[n+1]$ 的一个稳定表示。那么它显然是 $A[n+1]$ 的一个稳定表示，它将 $B_{n+1}$ 中列的索引映射到 $f$ 将 $B_0$ 中列的索引映射到的序数，因此通过归纳，对于所有 $m\\in\\mathbb{N}$，存在 $A[m]$ 的一个稳定表示，它将 $B_m$ 中列的索引映射到 $f$ 将 $B_0$ 中列的索引映射到的序数。由于所有这些序数都小于 $\\beta$，所以 $o(A[m])$ 有定义且至多为 $\\beta$，并且由于 $\\beta$ 是 $f$ 的一个输出，它小于 $o(A)$，所以 $o(A[m])<o(A)$，这意味着 $o$ 在 $Z\\cup\\{A[m] : A\\in Z\\land m\\in\\mathbb{N}\\}$ 上有定义且保序（因为序最初仅通过比较一个数组与其展开来定义）。"
        },
        {
          "t": "p",
          "s": "现在，类似于引理 2 的证明，以 $X_0=\\{((\\underbrace{0,0,...,0,0}_n),(\\underbrace{1,1,...,1,1}_n)) : n\\in\\mathbb{N}\\}$ 为起点，我们得出结论：对于每个 $m\\in\\mathbb{N}$，$o$ 在 $X_0\\cup\\{A[n_0] : A\\in X_0\\land n_0\\in\\mathbb{N}\\}\\cup\\{A[n_0][n_1] : A\\in X_0\\land n_0,n_1\\in\\mathbb{N}\\}\\cup...\\cup\\{A[n_0][n_1]...[n_m] : A\\in X_0\\land n_0,n_1,...,n_m\\in\\mathbb{N}\\}$ 上有定义且保序，并且由于所有 $A,A'\\in BMS$ 对于某个 $m$ 也在这个集合中，所以 $o$ 对它们有定义且它们的序被 $o$ 保持，因此 $o$ 在所有的 $BMS$ 上有定义且保序。"
        },
        {
          "t": "p",
          "s": "那么如果 $BMS$ 不是良序的，那么在 $BMS$ 中会存在一个无穷降链，它会被 $o$ 映射成一个序数的无穷降链，而根据序数的定义，这是不可能存在的。因此 $BMS$ 是良序的。"
        }
      ]
    }
  ]
}

export const IBLP_PROOF = {
  "name": "iblp",
  "def": [
    {
      "t": "p",
      "s": "iBLP（迭代 Laver 表图案）是 Notation Explorer Rewritten 中的记号 $\\mathrm{Limit}$ 及其标准展开。一个有 $N$ 行的表使用点 $0,1,\\ldots,N$，点 $0$ 是辅助根。第 $v$ 行按递增序写为 $s_0<s_1<\\cdots<s_{d+\\ell-1}=v$，其中 $\\ell>0$ 称为步长，行内一些点带星。"
    },
    {
      "t": "p",
      "s": "记 $a_v=s_0$（最小点）、$p_v=s_{d-1}$（切点）、$e_v=s_d$（中央右点）、$H_v=s_\\ell$（像首）、$q_v=s_{d+\\ell-2}$（树父），以及配对映射 $F_v(s_i)=s_{\\ell+i}\\ (0\\le i<d)$。"
    },
    {
      "t": "p",
      "s": "每行的行键是反向的像串 $v,\\ldots,H_v$ 后接最小点 $a_v$；各行按从前到后的次序作字典序比较，真前缀较小。由此得到图案的双层字典序。"
    },
    {
      "t": "math",
      "s": "I=\\mathrm{Limit},\\qquad D=I[0][3][0]."
    },
    {
      "t": "p",
      "s": "对非零图案和自然数 $n$，标准操作 $X[n]$ 定义如下：$[0]$ 删去末行（切点为 $0$ 时亦直接删尾）；切点 $p_N>0$ 时，$[1]$ 取一次展开的原宽前缀，$[n+2]$ 取默认基本列的第 $n+1$ 项。"
    },
    {
      "t": "p",
      "s": "一次正展开由裸复制与扫描补全组成：裸复制保留前 $N-1$ 行，以控制行 $C=N$ 的换点映射 $f$ 把 $P,\\ldots,N$ 各行换点后接上；扫描自原行号 $N$ 起按行进行标记补全与原生补全，插入新行并更新步长与星号。"
    },
    {
      "t": "math",
      "s": "f(x)=\\begin{cases} x, & x<a,\\\\ F_C(x), & a\\le x<P,\\\\ x+N-P, & x\\ge P. \\end{cases}"
    },
    {
      "t": "p",
      "s": "从外部极限 $I$ 出发、经有限次标准操作得到的表称为可达表。起始表 $I[0]$ 按递增序为四行 $(0,1)/1,(0,1,2)/1,(0,1,2,3)/2,(0,1,2,{*}3,4)/2$；而 $D=I[0][3][0]$ 是在前三行后接 $(2,3,4)/1,(2,3,4,5)/2,(4,5,6)/1$ 的六行根。"
    },
    {
      "t": "p",
      "s": "结论：从 $I$ 出发经任意非空有限操作串生成、且键不超过 $D$ 的图案，恰好是从 $D$ 可达的图案（包含 $D$ 自身）；它们以及严格低于 $D$ 的图案在行键双层字典序下构成良序。"
    }
  ],
  "lemmas": [
    {
      "title": "引理1：结构归纳谓词与终止",
      "body": [
        {
          "t": "p",
          "s": "**陈述.** 定义谓词 $\\mathrm{Sound}(X)$：$X$ 的每一行满足图案的行形与星号的准确配对；对每个下标 $n$，$X[n]$ 有定义，并且当 $X[n]$ 非空时仍满足 $\\mathrm{Sound}$。空表为终止点。若 $\\mathrm{Sound}(X)$，则从 $X$ 出发不存在无限下降链。"
        },
        {
          "t": "p",
          "s": "**证明.** 对 $\\mathrm{Sound}$ 作结构归纳。$\\mathrm{Sound}(X)$ 直接给出每个后继 $X[n]$ 仍满足 $\\mathrm{Sound}$，由归纳假设其后继树良基，故 $X$ 属于良基关系 $\\mathrm{Child}$ 的良基部分，即得 $\\mathrm{Acc\\ Child}\\ X$。空表无后继，显然良基。切点为正时，第 $1$ 项展开 $[1]$ 是 $[2]$ 在原行数处的截尾；扫描只改当前行及以后的行，因此截短操作同样保持 $\\mathrm{Sound}$。"
        }
      ]
    },
    {
      "title": "引理2：位置的良基性",
      "body": [
        {
          "t": "p",
          "s": "**陈述.** 从 $\\mathrm{World}$ 出发构造位置的偏序：位置由 $\\mathrm{Low}$ 与 $\\mathrm{High}$ 两种普通归纳树的严格后裔关系组成，再附加自然数格号。该位置偏序良基。"
        },
        {
          "t": "p",
          "s": "**证明.** $\\mathrm{Pos.wf}$ 由两种归纳树的递归原理直接推出；$\\mathrm{rankWF}$ 表明加入自然数格号后仍然良基。两种闭包及其坍塌只操作这些树、函数图与有限参数，两个分界点 $k$ 与 $\\mathrm{top}$ 直接作为归纳类型的构造子。因此，每次引用位置、闭包或反射时，所发生的下降都落在严格更小的位置上。"
        }
      ]
    },
    {
      "title": "引理3：复制后的接入与反射",
      "body": [
        {
          "t": "p",
          "s": "**陈述.** 对任意非空表与任意裸复制请求，若当前前缀证书合法，则存在实际回复使复制后的整表仍可接入；由此将单行与前缀的可用性归约为对每个裸复制块使用同一份前缀证书。"
        },
        {
          "t": "p",
          "s": "**证明.** 以引理2的位置良基性对失败树作归纳，定义 $\\mathrm{Defense}$：一次提问只调用严格更低的供应状态，而一次失败必须覆盖所有可能回复；反射与保持引理给出实际回复。$\\mathrm{Winning}$ 把这套构造应用到带标记的整张表：被切短的是证明中的可见路径，数值表仍保持完整，于是 $\\mathrm{Single}$ 可以对每个原始复制块使用同一份前缀证书。对于星号，$\\mathrm{Grow}$ 对可能增长的行作右界归纳，$\\mathrm{Survey}$ 对完整阶梯内的旧行归纳，证明每颗星确实读到相应间隙，并核对族内及跨族的相邻行；标记补全与原生补全拼出的整表与实际扫描输出逐行相等。"
        }
      ]
    },
    {
      "title": "引理4：任意块数的根构造",
      "body": [
        {
          "t": "p",
          "s": "**陈述.** 对任意裸复制次数 $m$，从六行根 $D$ 经 $m$ 轮裸复制与扫描得到的根后继均满足 $\\mathrm{Sound}$。"
        },
        {
          "t": "p",
          "s": "**证明.** $\\mathrm{Foundation}$ 与 $\\mathrm{Pool}$ 从空表构造前五行：标签 $1$ 的行有 $d=\\ell=1$，标签 $2,4$ 的行是 $d=2,\\ell=1$ 的长行，标签 $3,5$ 的复杂行是 $d=\\ell\\ge2$ 的中型或 $d=\\ell-1\\ge2$ 的短行。第六行的切点是 $5$，每个新块只复制旧第 $5$ 行作为待扫描原料；$2,3$ 固定，$4$ 的像是前块第 $5$ 行的族底，每块产生一整座可接入的阶梯。$\\mathrm{RootStep}$ 因此可对任意块数归纳；结合引理3的接入结论，$\\mathrm{rootBlocks}$ 与 $\\mathrm{expansions}$ 给出无前提的 $\\mathrm{sound030}$、$\\mathrm{acc030}$ 与 $\\mathrm{wf030}$。"
        }
      ]
    },
    {
      "title": "引理5：证明 iblp 的良序性",
      "body": [
        {
          "t": "p",
          "s": "**定理.** 从 $I$ 出发、键不超过 $D$ 的所有可达图案按行键双层字典序构成良序；并且对任意 $f:\\mathbb N\\to\\mathbb N$，从 $D$ 依次以 $f$ 的各项为下标展开，必在有限步后到达空表。"
        },
        {
          "t": "p",
          "s": "**证明.** 先恢复比较序：对同一图案，下标较小的操作结果是较大结果的前缀，路径在离开该前缀之前必先到达它，由此得到任意两个后代可比（$\\mathrm{reachable030}$）。每一步的首个改变行给出严格键下降（$\\mathrm{order030}$）。再单独核对特殊的 $I[0]$，证明从更高入口进入时不会遗漏键不超过 $D$ 的标准图案，于是 $\\mathrm{initial030}$ 覆盖整个严格初段。最后结合引理1至引理4的 $\\mathrm{sound030}$ 与 $\\mathrm{acc030}$，得到 $\\mathrm{iblp030}$ 与 $\\mathrm{iblp030\\_strict}$：键不超过 $D$ 的衡量均良基，键严格小于 $D$ 的开初段同样良基；$\\mathrm{leastStandard030}$ 给出任意非空子集的最小元，$\\mathrm{unique030}$ 给出同键图案的唯一性，$\\mathrm{noInfiniteDescending030}$ 与 $\\mathrm{finiteTermination030}$ 排除任意自然数下标流下的无限下降。因此 iblp 的良序性成立。$\\blacksquare$"
        }
      ]
    }
  ]
}
