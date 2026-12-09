[[3-5 ЛИНАЛ]]
___
*Глава 10. Тензоры (часть 1)*
# §10.2 Тензоры типа (p, q) и тензорная алгебра

## Пространство тензоров типа (p, q)

> [!definition] Пространство тензоров типа (p, q)
> $K$ — поле, $V$ — в. п. над $K$, $p,q\in\mathbb{N}_0$.
> $$
> \mathcal{T}^p_qV\overset{\text{def}}{=}\underbrace{V\otimes\dots\otimes V}_{p\text{ штук}}\otimes\underbrace{V^*\otimes\dots\otimes V^*}_{q\text{ штук}}=V^{\otimes p}\otimes(V^*)^{\otimes q}
> $$
> *пространство тензоров типа $(p,q)$*
>
> $p+q\overset{\text{def}}{=}$ **валентность**.

> [!remark] Замечание
> Если $p=0$ или $q=0$, нулевой индекс не пишут: $\mathcal{T}^0_qV=\mathcal{T}_qV$, $\mathcal{T}^p_0V=\mathcal{T}^pV$; но в $\mathcal{T}^0_0V$ пишут оба нуля.
>
> $\mathcal{T}_qV=\mathcal{T}^qV^*$.

## Тензоры малых типов

> [!example] Примеры
> - $\mathcal{T}^0_0V=K$ — *скаляры, тип $(0,0)$*;
> - $\mathcal{T}^1V=V$ — *векторы, тип $(1,0)$*;
> - $\mathcal{T}_1V=V^*$ — *ковекторы, тип $(0,1)$*.
>
> Если $\dim V<\infty$:
> - $\mathcal{T}^1_1V=V\otimes V^*=\mathrm{End}(V)$ — *линейные операторы, тип $(1,1)$*;
> - $\mathcal{T}_2V=V^*\otimes V^*=(V\otimes V)^*=\mathrm{Bi}(V)$ $\big(=\mathrm{Hom}(V,V^*)\big)$ — *билинейные формы, тип $(0,2)$*;
> - $\mathcal{T}^2V=V\otimes V=(V^*)^*\otimes(V^*)^*=(V^*\otimes V^*)^*=\mathrm{Bi}(V^*)$ $\big(=V\otimes(V^*)^*=\mathrm{Hom}(V^*,V)\big)$ — *билинейные формы на ковекторах, тип $(2,0)$*;
> - $\mathcal{T}^1_2V=V\otimes V^*\otimes V^*=V\otimes(V\otimes V)^*=\mathrm{Hom}(V\otimes V,V)\overset{\text{унив.}}{=}\mathrm{Bi}(V,V,V)$ — *билинейные операторы (умножения на $V$), тип $(1,2)$*;
> - $\mathcal{T}^2_1V=V\otimes V\otimes V^*=\mathrm{Hom}(V,V\otimes V)$ — *коумножения на $V$, тип $(2,1)$*.
>
> Для полуторалинейных форм аналогично $\overline{\mathrm{Bi}}(V)\cong V^*\otimes\overline{V}^*$.

> [!comment] Пояснение: откуда эти равенства
> Все равенства — отождествления по второй теореме о канонических изоморфизмах (билет 16): $Y\otimes V^*=\mathrm{Hom}(V,Y)$ и $V^*\otimes W^*=(V\otimes W)^*=\mathrm{Bi}(V,W,K)$, а также по изоморфизму $V\cong V^{**}$ и теореме об универсальности. Поэтому нужно $\dim V<\infty$.

## Теорема о канонических изоморфизмах для тензоров типа (p, q)

> [!theorem]- Формулировка
> $K$ — поле, $V$ — в. п. над $K$, $p,q\in\mathbb{N}_0$, $\dim V<\infty$; тогда следующие отображения являются изоморфизмами в. п.:
> 1. $\begin{pmatrix}\mathcal{T}_qV&\longrightarrow&\mathrm{Multi}_qV\\\lambda_1\otimes\dots\otimes\lambda_q&\longmapsto&\big((v_1,\dots,v_q)\mapsto\lambda_1(v_1)\cdot\ldots\cdot\lambda_q(v_q)\big)\end{pmatrix}$;
> 2. $\begin{pmatrix}\mathcal{T}^p_qV&\longrightarrow&\mathrm{Multi}(\overbrace{V,\dots,V}^{q},\mathcal{T}^pV)\\v_1\otimes\dots\otimes v_p\otimes\lambda_1\otimes\dots\otimes\lambda_q&\longmapsto&\big((w_1,\dots,w_q)\mapsto\lambda_1(w_1)\cdot\ldots\cdot\lambda_q(w_q)\,v_1\otimes\dots\otimes v_p\big)\end{pmatrix}$;
> 3. $\begin{pmatrix}\mathcal{T}^p_qV&\longrightarrow&\mathrm{Multi}(\overbrace{V^*,\dots,V^*}^{p},\overbrace{V,\dots,V}^{q},K)\\v_1\otimes\dots\otimes v_p\otimes\lambda_1\otimes\dots\otimes\lambda_q&\longmapsto&\big((\mu_1,\dots,\mu_p,w_1,\dots,w_q)\mapsto\mu_1(v_1)\cdot\ldots\cdot\mu_p(v_p)\,\lambda_1(w_1)\cdot\ldots\cdot\lambda_q(w_q)\big)\end{pmatrix}$.

> [!proof]- Доказательство
> По теореме об универсальности тензорного произведения полилинейные операторы можно заменить линейными операторами на тензорах. Поэтому достаточно доказать, что следующие отображения — изоморфизмы в. п.:
> $$
> \begin{gathered}
> (1')\ \begin{pmatrix}\mathcal{T}_qV\to(\mathcal{T}^qV)^*\\\lambda_1\otimes\dots\otimes\lambda_q\mapsto\big(v_1\otimes\dots\otimes v_q\mapsto\lambda_1(v_1)\cdot\ldots\cdot\lambda_q(v_q)\big)\end{pmatrix} \\[8pt]
> (2')\ \begin{pmatrix}\mathcal{T}^p_qV\to\mathrm{Hom}(\mathcal{T}^qV,\mathcal{T}^pV)\\v_1\otimes\dots\otimes v_p\otimes\lambda_1\otimes\dots\otimes\lambda_q\mapsto\big(w_1\otimes\dots\otimes w_q\mapsto\lambda_1(w_1)\cdot\ldots\cdot\lambda_q(w_q)\,v_1\otimes\dots\otimes v_p\big)\end{pmatrix} \\[8pt]
> (3')\ \begin{pmatrix}\mathcal{T}^p_qV\to(\mathcal{T}_pV\otimes\mathcal{T}^qV)^*\\v_1\otimes\dots\otimes v_p\otimes\lambda_1\otimes\dots\otimes\lambda_q\mapsto\big(\mu_1\otimes\dots\otimes\mu_p\otimes w_1\otimes\dots\otimes w_q\mapsto\mu_1(v_1)\cdot\ldots\cdot\mu_p(v_p)\,\lambda_1(w_1)\cdot\ldots\cdot\lambda_q(w_q)\big)\end{pmatrix}
> \end{gathered}
> $$
> В доказательстве используются следующие изоморфизмы ($U,W,X,Y,Z,Y',Z'$ — в. п. над $K$, $\dim U,\dim W,\dim X<\infty$):
> - изоморфизмы удаления скобок, выражающие ассоциативность тензорного произведения;
> - если $a\in\mathrm{Iso}(Y,Z)$ и $a'\in\mathrm{Iso}(Y',Z')$, то $a\otimes a'\in\mathrm{Iso}(Y\otimes Y',Z\otimes Z')$;
> - $\eta_{U,W}=\begin{pmatrix}U^*\otimes W^*\to(U\otimes W)^*\\\kappa\otimes\mu\mapsto\big(u\otimes w\mapsto\kappa(u)\mu(w)\big)\end{pmatrix}\in\mathrm{Iso}\big(U^*\otimes W^*,(U\otimes W)^*\big)$;
> - $\theta_{U,X}=\begin{pmatrix}X\otimes U^*\to\mathrm{Hom}(U,X)\\x\otimes\kappa\mapsto\big(u\mapsto\kappa(u)\,x\big)\end{pmatrix}\in\mathrm{Iso}\big(X\otimes U^*,\mathrm{Hom}(U,X)\big)$;
> - $\iota_V=\begin{pmatrix}V\to V^{**}\\v\mapsto\big(\lambda\mapsto\lambda(v)\big)\end{pmatrix}\in\mathrm{Iso}(V,V^{**})$.
>
> **(1')** Рассматриваемое отображение — последний изоморфизм в следующей последовательности из $q-1$ изоморфизмов (здесь $q\ge2$: при $q=0$ и $q=1$ отображение тождественное):
> - $\eta_{V,V}\otimes(\mathrm{id}_{V^*})^{\otimes(q-2)}=\begin{pmatrix}\mathcal{T}_qV\to(V\otimes V)^*\otimes\mathcal{T}_{q-2}V\\\lambda_1\otimes\dots\otimes\lambda_q\mapsto\big(v_1\otimes v_2\mapsto\lambda_1(v_1)\lambda_2(v_2)\big)\otimes\lambda_3\otimes\dots\otimes\lambda_q\end{pmatrix}$;
> - $\begin{pmatrix}\mathcal{T}_qV\to(V\otimes V\otimes V)^*\otimes\mathcal{T}_{q-3}V\\\lambda_1\otimes\dots\otimes\lambda_q\mapsto\big(v_1\otimes v_2\otimes v_3\mapsto\lambda_1(v_1)\lambda_2(v_2)\lambda_3(v_3)\big)\otimes\lambda_4\otimes\dots\otimes\lambda_q\end{pmatrix}$ — композиция изоморфизма $\eta_{V\otimes V,V}\otimes(\mathrm{id}_{V^*})^{\otimes(q-3)}$ и предыдущего изоморфизма;
> - аналогичные изоморфизмы между $\mathcal{T}_qV$ и $(\mathcal{T}^kV)^*\otimes\mathcal{T}_{q-k}V$ для всех $k\in\{4,\dots,q-1\}$: на $k$-м шаге берётся композиция изоморфизма $\eta_{\mathcal{T}^{k-1}V,V}\otimes(\mathrm{id}_{V^*})^{\otimes(q-k)}$ и предыдущего изоморфизма;
> - $\begin{pmatrix}\mathcal{T}_qV\to(\mathcal{T}^qV)^*\\\lambda_1\otimes\dots\otimes\lambda_q\mapsto\big(v_1\otimes\dots\otimes v_q\mapsto\lambda_1(v_1)\cdot\ldots\cdot\lambda_q(v_q)\big)\end{pmatrix}$ — композиция изоморфизма $\eta_{\mathcal{T}^{q-1}V,V}$ (между $(\mathcal{T}^{q-1}V)^*\otimes V^*$ и $(\mathcal{T}^qV)^*$) и предыдущего изоморфизма.
>
> **(2')** Рассматриваемое отображение — последний изоморфизм в последовательности из двух изоморфизмов:
> - $\begin{pmatrix}\mathcal{T}^p_qV\to\mathcal{T}^pV\otimes(\mathcal{T}^qV)^*\\v_1\otimes\dots\otimes v_p\otimes\lambda_1\otimes\dots\otimes\lambda_q\mapsto v_1\otimes\dots\otimes v_p\otimes\big(w_1\otimes\dots\otimes w_q\mapsto\lambda_1(w_1)\cdot\ldots\cdot\lambda_q(w_q)\big)\end{pmatrix}$ — тензорное произведение изоморфизма $(\mathrm{id}_V)^{\otimes p}$ и изоморфизма из пункта (1');
> - $\begin{pmatrix}\mathcal{T}^p_qV\to\mathrm{Hom}(\mathcal{T}^qV,\mathcal{T}^pV)\\v_1\otimes\dots\otimes v_p\otimes\lambda_1\otimes\dots\otimes\lambda_q\mapsto\big(w_1\otimes\dots\otimes w_q\mapsto\lambda_1(w_1)\cdot\ldots\cdot\lambda_q(w_q)\,v_1\otimes\dots\otimes v_p\big)\end{pmatrix}$ — композиция изоморфизма $\theta_{\mathcal{T}^qV,\mathcal{T}^pV}$ и предыдущего изоморфизма.
>
> **(3')** Рассматриваемое отображение — последний изоморфизм в последовательности из четырёх изоморфизмов:
> - $(\iota_V)^{\otimes p}=\begin{pmatrix}\mathcal{T}^pV\to\mathcal{T}^pV^{**}=\mathcal{T}_pV^*\\v_1\otimes\dots\otimes v_p\mapsto\big(\mu_1\mapsto\mu_1(v_1)\big)\otimes\dots\otimes\big(\mu_p\mapsto\mu_p(v_p)\big)\end{pmatrix}$;
> - $\begin{pmatrix}\mathcal{T}^pV\to(\mathcal{T}^pV^*)^*=(\mathcal{T}_pV)^*\\v_1\otimes\dots\otimes v_p\mapsto\big(\mu_1\otimes\dots\otimes\mu_p\mapsto\mu_1(v_1)\cdot\ldots\cdot\mu_p(v_p)\big)\end{pmatrix}$ — композиция изоморфизма, аналогичного изоморфизму из пункта (1') (для $V^*$ вместо $V$), и предыдущего изоморфизма;
> - $\begin{pmatrix}\mathcal{T}^p_qV\to(\mathcal{T}_pV)^*\otimes(\mathcal{T}^qV)^*\\v_1\otimes\dots\otimes v_p\otimes\lambda_1\otimes\dots\otimes\lambda_q\mapsto\big(\mu_1\otimes\dots\otimes\mu_p\mapsto\mu_1(v_1)\cdot\ldots\cdot\mu_p(v_p)\big)\otimes\big(w_1\otimes\dots\otimes w_q\mapsto\lambda_1(w_1)\cdot\ldots\cdot\lambda_q(w_q)\big)\end{pmatrix}$ — тензорное произведение предыдущего изоморфизма и изоморфизма из пункта (1');
> - $\begin{pmatrix}\mathcal{T}^p_qV\to(\mathcal{T}_pV\otimes\mathcal{T}^qV)^*\\v_1\otimes\dots\otimes v_p\otimes\lambda_1\otimes\dots\otimes\lambda_q\mapsto\big(\mu_1\otimes\dots\otimes\mu_p\otimes w_1\otimes\dots\otimes w_q\mapsto\mu_1(v_1)\cdot\ldots\cdot\mu_p(v_p)\,\lambda_1(w_1)\cdot\ldots\cdot\lambda_q(w_q)\big)\end{pmatrix}$ — композиция изоморфизма $\eta_{\mathcal{T}_pV,\mathcal{T}^qV}$ и предыдущего изоморфизма. $\blacksquare$
>
> > [!comment] Пояснение: откуда берутся $\eta$ и $\theta$
> > $\eta_{U,W}$ и $\theta_{U,X}$ — это изоморфизмы из второй теоремы о канонических изоморфизмах (билет 16), они требуют конечномерности. $a\otimes a'$ — изоморфизм, потому что обратный к нему $a^{-1}\otimes a'^{-1}$ (проверяется на разложимых тензорах).

> [!comment] Пояснение: идея доказательства
> Каждое отображение собирается из простых изоморфизмов: в (1') ковекторы по одному «склеиваются» в форму на $V\otimes\dots\otimes V$, в (2') тензор разбивается на векторную и ковекторную части, и ковекторная часть превращается в оператор, в (3') векторы превращаются в функционалы на ковекторах через $V\cong V^{**}$.

Везде ниже: $K$ — поле, $V$ — в. п. над $K$, $p,q\in\mathbb{N}_0$, $n=\dim V<\infty$, $e\in OB(V)$, $(e^1,\dots,e^n)$ — двойственный базис $V^*$.

## Тензоры типа (p, q) в координатах

> [!definition] Тензоры типа (p, q) в координатах
> Набор $e_{i_1}\otimes\dots\otimes e_{i_p}\otimes e^{j_1}\otimes\dots\otimes e^{j_q}$, где $i_1,\dots,i_p,j_1,\dots,j_q\in\{1,\dots,n\}$, назовём
> $$
> \underbrace{e\otimes\dots\otimes e}_{p}\otimes\underbrace{e^*\otimes\dots\otimes e^*}_{q}=e^{\otimes p}\otimes(e^*)^{\otimes q}
> $$
> По теореме о базисе тензорного произведения (билет 15) $e^{\otimes p}\otimes(e^*)^{\otimes q}\in OB(\mathcal{T}^p_qV)$; $\dim\mathcal{T}^p_qV=n^{p+q}$.
>
> **Тензор типа $(p,q)$ в координатах:**
> $$
> T=\sum_{\substack{1\le i_1,\dots,i_p\le n\\1\le j_1,\dots,j_q\le n}}T^{i_1,\dots,i_p}_{j_1,\dots,j_q}\,e_{i_1}\otimes\dots\otimes e_{i_p}\otimes e^{j_1}\otimes\dots\otimes e^{j_q}
> $$
> *$T^{i_1,\dots,i_p}_{j_1,\dots,j_q}$ — координаты тензора $T$ в базисе $e^{\otimes p}\otimes(e^*)^{\otimes q}$*

> [!remark] Замечание
> $\mathcal{T}^p_qV=\mathrm{Multi}_q(V,V^{\otimes p})$ (билет 18). $\forall w_1,\dots,w_q\in V$:
> $$
> \begin{gathered}
> T(w_1,\dots,w_q)=\sum_{\substack{1\le i_1,\dots,i_p\le n\\1\le j_1,\dots,j_q\le n}}T^{i_1,\dots,i_p}_{j_1,\dots,j_q}\,e^{j_1}\otimes\dots\otimes e^{j_q}(w_1,\dots,w_q)\,e_{i_1}\otimes\dots\otimes e_{i_p} = \\[4pt]
> = \sum_{\substack{1\le i_1,\dots,i_p\le n\\1\le j_1,\dots,j_q\le n}}T^{i_1,\dots,i_p}_{j_1,\dots,j_q}\,w_1^{j_1}\cdot\ldots\cdot w_q^{j_q}\,e_{i_1}\otimes\dots\otimes e_{i_p}
> \end{gathered}
> $$
> $$
> \begin{gathered}
> \implies T(e_{j_1},\dots,e_{j_q})=\sum_{\substack{1\le i_1,\dots,i_p\le n\\1\le j'_1,\dots,j'_q\le n}}T^{i_1,\dots,i_p}_{j'_1,\dots,j'_q}\,\delta^{j'_1}_{j_1}\cdot\ldots\cdot\delta^{j'_q}_{j_q}\,e_{i_1}\otimes\dots\otimes e_{i_p} = \\[4pt]
> = \sum_{1\le i_1,\dots,i_p\le n}T^{i_1,\dots,i_p}_{j_1,\dots,j_q}\,e_{i_1}\otimes\dots\otimes e_{i_p}
> \end{gathered}
> $$
> $$
> \implies T(e_{j_1},\dots,e_{j_q})^{i_1,\dots,i_p}=T^{i_1,\dots,i_p}_{j_1,\dots,j_q}
> $$
> В частности:
> - $p=q=1$: $a\in V\otimes V^*=\mathrm{End}(V)$, $a^i_j=a(e_j)^i$;
> - $p=0$, $q=2$: $\sigma\in V^*\otimes V^*=\mathrm{Bi}(V)$, $\sigma_{j_1,j_2}=\sigma(e_{j_1},e_{j_2})$
>
> — *конфликта обозначений нет*: координаты тензора совпадают с привычными элементами матрицы оператора и матрицы Грама.

## Преобразование координат тензоров типа (p, q)

> [!definition] Преобразование координат тензоров типа (p, q)
> $e,\tilde e\in OB(V)$. Обозначения: $(e_i)^{\tilde k}$ — $k$-я координата вектора $e_i$ в базисе $\tilde e$, $(e_{\tilde l})^j$ — $j$-я координата вектора $\tilde e_l$ в базисе $e$. Тогда
> $$
> e_i=\sum_{k=1}^n(e_i)^{\tilde k}\,\tilde e_k,\qquad e^j=\sum_{l=1}^n(e_{\tilde l})^j\,\tilde e^l
> $$

> [!comment] Пояснение: разложение $e^j$
> Ковектор раскладывается по двойственному базису через свои значения на базисных векторах: $e^j=\sum_le^j(\tilde e_l)\,\tilde e^l$, а $e^j(\tilde e_l)$ — это $j$-я координата $\tilde e_l$ в базисе $e$, т. е. $(e_{\tilde l})^j$.

> [!remark] Замечание
> $$
> \begin{gathered}
> T=\sum_{\substack{1\le i_1,\dots,i_p\le n\\1\le j_1,\dots,j_q\le n}}T^{i_1,\dots,i_p}_{j_1,\dots,j_q}\,e_{i_1}\otimes\dots\otimes e_{i_p}\otimes e^{j_1}\otimes\dots\otimes e^{j_q}= \\[4pt]
> =\sum_{\substack{1\le i_1,\dots,i_p\le n\\1\le j_1,\dots,j_q\le n}}T^{i_1,\dots,i_p}_{j_1,\dots,j_q}\Big(\sum_{k_1=1}^n(e_{i_1})^{\tilde k_1}\tilde e_{k_1}\Big)\otimes\dots\otimes\Big(\sum_{k_p=1}^n(e_{i_p})^{\tilde k_p}\tilde e_{k_p}\Big)\otimes\Big(\sum_{l_1=1}^n(e_{\tilde l_1})^{j_1}\tilde e^{l_1}\Big)\otimes\dots\otimes\Big(\sum_{l_q=1}^n(e_{\tilde l_q})^{j_q}\tilde e^{l_q}\Big) = \\[4pt]
> =  \\[4pt]
> =\sum_{\substack{1\le k_1,\dots,k_p\le n\\1\le l_1,\dots,l_q\le n}}\Big(\sum_{\substack{1\le i_1,\dots,i_p\le n\\1\le j_1,\dots,j_q\le n}}T^{i_1,\dots,i_p}_{j_1,\dots,j_q}\,(e_{i_1})^{\tilde k_1}\cdot\ldots\cdot(e_{i_p})^{\tilde k_p}\,(e_{\tilde l_1})^{j_1}\cdot\ldots\cdot(e_{\tilde l_q})^{j_q}\Big)\,\tilde e_{k_1}\otimes\dots\otimes\tilde e_{k_p}\otimes\tilde e^{l_1}\otimes\dots\otimes\tilde e^{l_q}
> \end{gathered}
> $$
> $$
> \implies T^{\tilde k_1,\dots,\tilde k_p}_{\tilde l_1,\dots,\tilde l_q}=\sum_{\substack{1\le i_1,\dots,i_p\le n\\1\le j_1,\dots,j_q\le n}}T^{i_1,\dots,i_p}_{j_1,\dots,j_q}\,(e_{i_1})^{\tilde k_1}\cdot\ldots\cdot(e_{i_p})^{\tilde k_p}\,(e_{\tilde l_1})^{j_1}\cdot\ldots\cdot(e_{\tilde l_q})^{j_q}
> $$
> *это $p$-раз контравариантная и $q$-раз ковариантная замена*
>
> Верхние индексы — **контравариантные**, нижние — **ковариантные**.

## Тензорная алгебра

> [!definition] Тензорная алгебра
> $K$ — поле, $V$ — в. п. над $K$.
> $$
> \mathcal{T}(V)\overset{\text{def}}{=}\bigoplus_{k=0}^\infty\mathcal{T}^kV\overset{\text{def}}{=}\{(T_0,T_1,T_2,\dots,T_N,0,0,\dots)\mid N\in\mathbb{N}_0,\ T_0\in\mathcal{T}^0V,\ T_1\in\mathcal{T}^1V,\dots,T_N\in\mathcal{T}^NV\}
> $$
> — в. п. над $K$ *(ненулевых элементов конечное число)*, **тензорная алгебра**.
>
> Отождествим $(0,\dots,0,T_k,0,\dots)=T_k$. Тогда
> $$
> T=(T_0,T_1,\dots,T_N,0,\dots)=(T_0,0,\dots)+(0,T_1,0,\dots)+\dots+(0,\dots,0,T_N,0,\dots)=T_0+T_1+\dots+T_N
> $$
> Умножение:
> $$
> \begin{gathered}
> T\otimes T'=(T_0,\dots,T_N,0,\dots)\otimes(T'_0,\dots,T'_{N'},0,\dots)=\sum_{\substack{0\le i\le N\\0\le j\le N'}}T_i\otimes T'_j = \\[4pt]
> = \sum_{k=0}^{N+N'}\Big(\sum_{\substack{i\in\{0,\dots,N\},\ j\in\{0,\dots,N'\}\\i+j=k}}T_i\otimes T'_j\Big)
> \end{gathered}
> $$
> *здесь $T_i\otimes T'_j\in\mathcal{T}^iV\otimes\mathcal{T}^jV\overset{\text{отожд.}}{=}\mathcal{T}^{i+j}V$*
>
> Т. о. $\mathcal{T}(V)$ — ассоциативная $K$-алгебра с $1$.

## Теорема о тензорной алгебре

> [!theorem]- Формулировка
> $K$ — поле, $V$ — в. п. над $K$, $n=\dim V<\infty$, $e\in OB(V)$; тогда
> $$
> \bigcup_{k=0}^\infty\{e_{i_1}\otimes\dots\otimes e_{i_k}\mid i_1,\dots,i_k\in\{1,\dots,n\}\}\ \text{— базис в }\mathcal{T}(V)
> $$
> и $(e_{i_1}\otimes\dots\otimes e_{i_k})\otimes(e_{i'_1}\otimes\dots\otimes e_{i'_{k'}})=e_{i_1}\otimes\dots\otimes e_{i_k}\otimes e_{i'_1}\otimes\dots\otimes e_{i'_{k'}}$, а также
> $$
> \mathcal{T}(V)\cong K\langle x_1,\dots,x_n\rangle
> $$
> *$K\langle x_1,\dots,x_n\rangle$ — алгебра многочленов от свободных (некоммутирующих) переменных*

> [!proof]- Доказательство
> *Порождение:*
> $$
> T=\sum_{k=0}^NT_k=\sum_{k=0}^N\Big(\sum_{i_1,\dots,i_k\in\{1,\dots,n\}}T_k^{i_1,\dots,i_k}\,e_{i_1}\otimes\dots\otimes e_{i_k}\Big)
> $$
> *Независимость:*
> $$
> \begin{gathered}
> \sum_{k=0}^N\Big(\sum_{1\le i_1,\dots,i_k\le n}c^k_{i_1,\dots,i_k}\,e_{i_1}\otimes\dots\otimes e_{i_k}\Big)=0=(0,0,\dots) \implies \\[4pt]
> \implies \forall k\in\{0,\dots,N\}\ \Big(\sum_{1\le i_1,\dots,i_k\le n}c^k_{i_1,\dots,i_k}\,e_{i_1}\otimes\dots\otimes e_{i_k}=0\Big)
> \end{gathered}
> $$
> $\implies\forall k\in\mathbb{N}_0\ \forall i_1,\dots,i_k\in\{1,\dots,n\}\ \big(c^k_{i_1,\dots,i_k}=0\big)$, так как $e^{\otimes k}\in OB(\mathcal{T}^kV)$.
>
> $(e_{i_1}\otimes\dots\otimes e_{i_k})\otimes(e_{i'_1}\otimes\dots\otimes e_{i'_{k'}})=e_{i_1}\otimes\dots\otimes e_{i_k}\otimes e_{i'_1}\otimes\dots\otimes e_{i'_{k'}}$ — по определению.
>
> Рассмотрим
> $$
> \alpha=\begin{pmatrix}\mathcal{T}(V)&\longrightarrow&K\langle x_1,\dots,x_n\rangle\\\sum\limits_{k=0}^N\sum\limits_{1\le i_1,\dots,i_k\le n}(T_k)^{i_1,\dots,i_k}\,e_{i_1}\otimes\dots\otimes e_{i_k}&\longmapsto&\sum\limits_{k=0}^N\sum\limits_{1\le i_1,\dots,i_k\le n}(T_k)^{i_1,\dots,i_k}\,x_{i_1}\cdot\ldots\cdot x_{i_k}\end{pmatrix}
> $$
> — переводит базис в базис $\implies$ изоморфизм в. п. Умножение на базисе:
> $$
> \begin{gathered}
> \alpha\big((e_{i_1}\otimes\dots\otimes e_{i_k})\otimes(e_{i'_1}\otimes\dots\otimes e_{i'_{k'}})\big)=\alpha(e_{i_1}\otimes\dots\otimes e_{i_k}\otimes e_{i'_1}\otimes\dots\otimes e_{i'_{k'}}) = \\[4pt]
> = x_{i_1}\cdots x_{i_k}x_{i'_1}\cdots x_{i'_{k'}}=\alpha(e_{i_1}\otimes\dots\otimes e_{i_k})\cdot\alpha(e_{i'_1}\otimes\dots\otimes e_{i'_{k'}})\ \blacksquare
> \end{gathered}
> $$
>
> > [!comment] Пояснение: почему $\alpha$ — изоморфизм алгебр
> > Базис $K\langle x_1,\dots,x_n\rangle$ — все «слова» $x_{i_1}\cdots x_{i_k}$ (порядок букв важен, переменные не коммутируют), и умножение — приписывание слов друг к другу. Тензорное произведение базисных тензоров устроено точно так же, поэтому $\alpha$ сохраняет умножение на базисе, а значит, и везде (по билинейности). Единица $1\in\mathcal{T}^0V$ переходит в пустое слово $1$.
