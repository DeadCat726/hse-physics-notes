[[3-5 ЛИНАЛ]]
___
*Глава 10. Тензоры (часть 1)*
# §10.3 Операции над тензорами типа (p, q)

## Тензоры с пропусками индексов. Тензорное произведение в координатах

> [!definition] Тензоры с пропусками индексов. Тензорное произведение в координатах
> $K$ — поле, $V$ — в. п. над $K$, $T\in\mathcal{T}^p_qV$, $T'\in\mathcal{T}^{p'}_{q'}V$:
> $$
> T\otimes T'\in V^{\otimes p}\otimes(V^*)^{\otimes q}\otimes V^{\otimes p'}\otimes(V^*)^{\otimes q'}
> $$
> $n=\dim V<\infty$, $e\in OB(V)$; тогда $e^{\otimes p}\otimes(e^*)^{\otimes q}\otimes e^{\otimes p'}\otimes(e^*)^{\otimes q'}\in OB\big(V^{\otimes p}\otimes(V^*)^{\otimes q}\otimes V^{\otimes p'}\otimes(V^*)^{\otimes q'}\big)$ и
> $$
> {(T\otimes T')^{i_1,\dots,i_p}}_{j_1,\dots,j_q}{}^{i'_1,\dots,i'_{p'}}{}_{j'_1,\dots,j'_{q'}}=T^{i_1,\dots,i_p}_{j_1,\dots,j_q}\cdot T'^{\,i'_1,\dots,i'_{p'}}_{\,j'_1,\dots,j'_{q'}}
> $$
> *слева — тензор с пропусками индексов*

> [!remark] Замечание
> Формула получается раскрытием скобок:
> $$
> \begin{gathered}
> T\otimes T' = \\[4pt]
> = \Big(\sum T^{i_1,\dots,i_p}_{j_1,\dots,j_q}\,e_{i_1}\otimes\dots\otimes e_{i_p}\otimes e^{j_1}\otimes\dots\otimes e^{j_q}\Big)\otimes\Big(\sum T'^{\,i'_1,\dots,i'_{p'}}_{\,j'_1,\dots,j'_{q'}}\,e_{i'_1}\otimes\dots\otimes e_{i'_{p'}}\otimes e^{j'_1}\otimes\dots\otimes e^{j'_{q'}}\Big) = \\[4pt]
> =  \\[4pt]
> =\sum T^{i_1,\dots,i_p}_{j_1,\dots,j_q}\,T'^{\,i'_1,\dots,i'_{p'}}_{\,j'_1,\dots,j'_{q'}}\,e_{i_1}\otimes\dots\otimes e_{i_p}\otimes e^{j_1}\otimes\dots\otimes e^{j_q}\otimes e_{i'_1}\otimes\dots\otimes e_{i'_{p'}}\otimes e^{j'_1}\otimes\dots\otimes e^{j'_{q'}}
> \end{gathered}
> $$
> **Частный случай:** $a,b\in V\otimes V^*=\mathrm{End}(V)$:
> $$
> {(a\otimes b)^{i_1}}_{j_1}{}^{i_2}{}_{j_2}=a^{i_1}_{j_1}\cdot b^{i_2}_{j_2}
> $$
> **Обобщение:** $T_1\in\mathcal{T}^{p_1}_{q_1}V,\dots,T_s\in\mathcal{T}^{p_s}_{q_s}V$:
> $$
> {(T_1\otimes\dots\otimes T_s)^{i_{1,1},\dots,i_{1,p_1}}}_{j_{1,1},\dots,j_{1,q_1}}{}^{\cdots}{}_{\cdots}{}^{i_{s,1},\dots,i_{s,p_s}}{}_{j_{s,1},\dots,j_{s,q_s}}=(T_1)^{i_{1,1},\dots,i_{1,p_1}}_{j_{1,1},\dots,j_{1,q_1}}\cdot\ldots\cdot(T_s)^{i_{s,1},\dots,i_{s,p_s}}_{j_{s,1},\dots,j_{s,q_s}}
> $$

> [!comment] Пояснение: что значит «с пропусками индексов»
> Пространство $V^{\otimes p}\otimes(V^*)^{\otimes q}\otimes V^{\otimes p'}\otimes(V^*)^{\otimes q'}$ — это не $\mathcal{T}^{p+p'}_{q+q'}V$: векторные и ковекторные множители чередуются. Поэтому верхние и нижние индексы пишут «лесенкой», каждый на своём месте, оставляя пропуски.

## Кронекерово произведение матриц

> [!definition] Кронекерово произведение матриц
> $a\in\mathrm{Mat}(p,n,K)$, $a'\in\mathrm{Mat}(p',n',K)$; **кронекерово произведение матриц** $a\otimes a'\in\mathrm{Mat}(pp',nn',K)$:
> $$
> (a\otimes a')^{i,i'}_{j,j'}\overset{\text{def}}{=}a^i_j\cdot a'^{\,i'}_{\,j'},\qquad i\in\{1,\dots,p\},\ j\in\{1,\dots,n\},\ i'\in\{1,\dots,p'\},\ j'\in\{1,\dots,n'\}
> $$
> Строки и столбцы нумеруются парами в лексикографическом порядке:
> $$
> (a\otimes a')^{i,i'}_{j,j'}=(a\otimes a')^{p'(i-1)+i'}_{n'(j-1)+j'}
> $$

> [!comment] Пояснение: связь с тензорным произведением операторов
> Если $a$ и $a'$ — матрицы операторов $V\to Y$ и $V'\to Y'$, то $a\otimes a'$ — матрица оператора $a\otimes a'\colon V\otimes V'\to Y\otimes Y'$ (билет 16) в базисах из попарных тензорных произведений базисных векторов. Это и есть частный случай формулы $(T\otimes T')=T\cdot T'$ в координатах.

## Тензорное произведение полилинейных форм

> [!definition] Тензорное произведение полилинейных форм
> $K$ — поле, $V$ — в. п. над $K$, $\omega\in\mathcal{T}_kV=\mathrm{Multi}_kV$, $\omega'\in\mathcal{T}_{k'}V=\mathrm{Multi}_{k'}V$:
> $$
> \omega\otimes\omega'\in\mathcal{T}_{k+k'}V=\mathrm{Multi}_{k+k'}V
> $$

> [!comment] Пояснение: отождествление $\mathcal{T}_kV=\mathrm{Multi}_kV$
> Это изоморфизм (1) из теоремы о канонических изоморфизмах для тензоров типа $(p,q)$ (билет 18); он требует $\dim V<\infty$.

## Утверждение о тензорном произведении форм

> [!theorem]- Формулировка
> $$
> (\omega\otimes\omega')(v_1,\dots,v_k,v'_1,\dots,v'_{k'})=\omega(v_1,\dots,v_k)\,\omega'(v'_1,\dots,v'_{k'})
> $$

> [!proof]- Доказательство
> На разложимых: $\omega=\lambda_1\otimes\dots\otimes\lambda_k$, $\omega'=\lambda'_1\otimes\dots\otimes\lambda'_{k'}\implies\omega\otimes\omega'=\lambda_1\otimes\dots\otimes\lambda_k\otimes\lambda'_1\otimes\dots\otimes\lambda'_{k'}$,
> $$
> \begin{gathered}
> (\omega\otimes\omega')(v_1,\dots,v_k,v'_1,\dots,v'_{k'})=\lambda_1(v_1)\cdot\ldots\cdot\lambda_k(v_k)\,\lambda'_1(v'_1)\cdot\ldots\cdot\lambda'_{k'}(v'_{k'}) = \\[4pt]
> = \omega(v_1,\dots,v_k)\,\omega'(v'_1,\dots,v'_{k'})
> \end{gathered}
> $$
> Обе части билинейны по $(\omega,\omega')$, а разложимые тензоры порождают пространства, поэтому равенство верно для всех $\omega,\omega'$. $\blacksquare$

> [!remark] Замечание
> $\omega^1\in\mathrm{Multi}_{k_1}V,\dots,\omega^s\in\mathrm{Multi}_{k_s}V\implies\omega^1\otimes\dots\otimes\omega^s\in\mathrm{Multi}_{k_1+\dots+k_s}V$ и
> $$
> (\omega^1\otimes\dots\otimes\omega^s)(v_{1,1},\dots,v_{1,k_1},\dots,v_{s,1},\dots,v_{s,k_s})=\omega^1(v_{1,1},\dots,v_{1,k_1})\cdot\ldots\cdot\omega^s(v_{s,1},\dots,v_{s,k_s})
> $$

## Перестановка компонент тензоров

> [!definition] Перестановка компонент тензоров
> $K$ — поле, $V$ — в. п. над $K$, $k\in\mathbb{N}_0$, $u\in S_k$.
> $$
> \begin{gathered}
> \begin{pmatrix}V\times\dots\times V&\longrightarrow&\mathcal{T}^kV\\(v_1,\dots,v_k)&\longmapsto&v_{u^{-1}(1)}\otimes\dots\otimes v_{u^{-1}(k)}\end{pmatrix}\in\mathrm{Multi}_k(V,\mathcal{T}^kV)\ \overset{\text{по унив.}}{\implies} \\[4pt]
> \overset{\text{по унив.}}{\implies} \ \exists!\ \mathrm{pat}_u\overset{\text{def}}{=}\begin{pmatrix}\mathcal{T}^kV&\longrightarrow&\mathcal{T}^kV\\v_1\otimes\dots\otimes v_k&\longmapsto&v_{u^{-1}(1)}\otimes\dots\otimes v_{u^{-1}(k)}\end{pmatrix}
> \end{gathered}
> $$

## Утверждение о свойствах перестановки

> [!theorem]- Формулировка
> $$
> \mathrm{pat}_u^{-1}=\mathrm{pat}_{u^{-1}},\qquad\mathrm{pat}_{u_1}\circ\mathrm{pat}_{u_2}=\mathrm{pat}_{u_1\circ u_2},\qquad\mathrm{pat}_{\mathrm{id}_k}=\mathrm{id}_{\mathcal{T}^kV}
> $$

> [!proof]- Доказательство
> $$
> \mathrm{pat}_{\mathrm{id}_k}=\begin{pmatrix}\mathcal{T}^kV\to\mathcal{T}^kV\\v_1\otimes\dots\otimes v_k\mapsto v_1\otimes\dots\otimes v_k\end{pmatrix}=\mathrm{id}_{\mathcal{T}^kV}
> $$
> $$
> \begin{gathered}
> \mathrm{pat}_{u_1}\circ\mathrm{pat}_{u_2}=\begin{pmatrix}\mathcal{T}^kV\to\mathcal{T}^kV\\v_1\otimes\dots\otimes v_k\mapsto\mathrm{pat}_{u_1}\big(\mathrm{pat}_{u_2}(v_1\otimes\dots\otimes v_k)\big)\end{pmatrix} = \\[4pt]
> = \begin{pmatrix}\mathcal{T}^kV\to\mathcal{T}^kV\\v_1\otimes\dots\otimes v_k\mapsto v_{(u_1\circ u_2)^{-1}(1)}\otimes\dots\otimes v_{(u_1\circ u_2)^{-1}(k)}\end{pmatrix}=\mathrm{pat}_{u_1\circ u_2}
> \end{gathered}
> $$
> Здесь: пусть $v'_1\otimes\dots\otimes v'_k=\mathrm{pat}_{u_2}(v_1\otimes\dots\otimes v_k)=v_{u_2^{-1}(1)}\otimes\dots\otimes v_{u_2^{-1}(k)}$, т. е. $v'_i=v_{u_2^{-1}(i)}$. Тогда
> $$
> \begin{gathered}
> \mathrm{pat}_{u_1}(v'_1\otimes\dots\otimes v'_k)=v'_{u_1^{-1}(1)}\otimes\dots\otimes v'_{u_1^{-1}(k)}=v_{u_2^{-1}(u_1^{-1}(1))}\otimes\dots\otimes v_{u_2^{-1}(u_1^{-1}(k))} = \\[4pt]
> = v_{(u_1\circ u_2)^{-1}(1)}\otimes\dots\otimes v_{(u_1\circ u_2)^{-1}(k)}
> \end{gathered}
> $$
> Т. о. $\mathrm{pat}=\begin{pmatrix}S_k\to GL(\mathcal{T}^kV)\\u\mapsto\mathrm{pat}_u\end{pmatrix}$ — *действие* группы $S_k$ $\implies\mathrm{pat}_u\circ\mathrm{pat}_{u^{-1}}=\mathrm{pat}_{\mathrm{id}_k}=\mathrm{id}\implies\mathrm{pat}_u^{-1}=\mathrm{pat}_{u^{-1}}$ $\blacksquare$

## Перестановка в координатах

> [!theorem]- Формулировка
> $n=\dim V<\infty$; тогда
> $$
> \mathrm{pat}_u(T)^{i_1,\dots,i_k}=T^{i_{u(1)},\dots,i_{u(k)}}
> $$

> [!proof]- Доказательство
> На разложимых (обе части линейны по $T$):
> $$
> \begin{gathered}
> \mathrm{pat}_u(v_1\otimes\dots\otimes v_k)^{i_1,\dots,i_k}=\big(v_{u^{-1}(1)}\otimes\dots\otimes v_{u^{-1}(k)}\big)^{i_1,\dots,i_k}=v_{u^{-1}(1)}^{i_1}\cdot\ldots\cdot v_{u^{-1}(k)}^{i_k} = \\[4pt]
> = \prod_{j=1}^kv_{u^{-1}(j)}^{i_j}\overset{j\mapsto u(j)}{=}\prod_{j=1}^kv_j^{i_{u(j)}}= \\[4pt]
> =v_1^{i_{u(1)}}\cdot\ldots\cdot v_k^{i_{u(k)}}=(v_1\otimes\dots\otimes v_k)^{i_{u(1)},\dots,i_{u(k)}}\ \blacksquare
> \end{gathered}
> $$
>
> > [!comment] Пояснение: замена индекса в произведении
> > Когда $j$ пробегает $\{1,\dots,k\}$, $u(j)$ тоже пробегает всё $\{1,\dots,k\}$ ровно по разу. Поэтому в произведении можно заменить $j$ на $u(j)$: множитель $v^{i_j}_{u^{-1}(j)}$ превращается в $v^{i_{u(j)}}_j$, а произведение не меняется.

## Свёртка

> [!definition] Свёртка
> $K$ — поле, $V$ — в. п. над $K$, $p,q\in\mathbb{N}$, $b\in\{1,\dots,p\}$, $d\in\{1,\dots,q\}$. **Свёртка по $b$-й и $d$-й позициям** (задаётся по теореме об универсальности):
> $$
> \mathrm{tr}^b_d\overset{\text{def}}{=}\begin{pmatrix}\mathcal{T}^p_qV&\longrightarrow&\mathcal{T}^{p-1}_{q-1}V\\v_1\otimes\dots\otimes v_p\otimes\lambda_1\otimes\dots\otimes\lambda_q&\longmapsto&\lambda_d(v_b)\cdot v_1\otimes\dots\otimes v_{b-1}\otimes v_{b+1}\otimes\dots\otimes v_p\otimes\lambda_1\otimes\dots\otimes\lambda_{d-1}\otimes\lambda_{d+1}\otimes\dots\otimes\lambda_q\end{pmatrix}
> $$

## Свёртка в координатах

> [!theorem]- Формулировка
> $n=\dim V<\infty$; тогда
> $$
> \big(\mathrm{tr}^b_d(T)\big)^{i_1,\dots,i_{b-1},i_{b+1},\dots,i_p}_{j_1,\dots,j_{d-1},j_{d+1},\dots,j_q}=\sum_{h=1}^nT^{i_1,\dots,i_{b-1},h,i_{b+1},\dots,i_p}_{j_1,\dots,j_{d-1},h,j_{d+1},\dots,j_q}
> $$

> [!proof]- Доказательство
> Используем $e^{j_d}(e_{i_b})=\delta^{j_d}_{i_b}$:
> $$
> \begin{gathered}
> \mathrm{tr}^b_d(T)=\mathrm{tr}^b_d\Big(\sum_{\substack{1\le i_1,\dots,i_p\le n\\1\le j_1,\dots,j_q\le n}}T^{i_1,\dots,i_p}_{j_1,\dots,j_q}\,e_{i_1}\otimes\dots\otimes e_{i_p}\otimes e^{j_1}\otimes\dots\otimes e^{j_q}\Big)= \\[4pt]
> =\sum_{\substack{1\le i_1,\dots,i_p\le n\\1\le j_1,\dots,j_q\le n}}T^{i_1,\dots,i_p}_{j_1,\dots,j_q}\,\delta^{j_d}_{i_b}\,e_{i_1}\otimes\dots\otimes e_{i_{b-1}}\otimes e_{i_{b+1}}\otimes\dots\otimes e_{i_p}\otimes e^{j_1}\otimes\dots\otimes e^{j_{d-1}}\otimes e^{j_{d+1}}\otimes\dots\otimes e^{j_q} = \\[4pt]
> =  \\[4pt]
> =\sum_{\substack{1\le i_1,\dots,i_{b-1},i_{b+1},\dots,i_p\le n\\1\le j_1,\dots,j_{d-1},j_{d+1},\dots,j_q\le n}}\Big(\sum_{h=1}^nT^{i_1,\dots,i_{b-1},h,i_{b+1},\dots,i_p}_{j_1,\dots,j_{d-1},h,j_{d+1},\dots,j_q}\Big)\,e_{i_1}\otimes\dots\otimes e_{i_{b-1}}\otimes e_{i_{b+1}}\otimes\dots\otimes e_{i_p}\otimes e^{j_1}\otimes\dots\otimes e^{j_{d-1}}\otimes e^{j_{d+1}}\otimes\dots\otimes e^{j_q}
> \end{gathered}
> $$
> $\implies\big(\mathrm{tr}^b_d(T)\big)^{i_1,\dots,i_{b-1},i_{b+1},\dots,i_p}_{j_1,\dots,j_{d-1},j_{d+1},\dots,j_q}=\sum\limits_{h=1}^nT^{i_1,\dots,i_{b-1},h,i_{b+1},\dots,i_p}_{j_1,\dots,j_{d-1},h,j_{d+1},\dots,j_q}$ $\blacksquare$

## Теорема о свёртках тензоров малой валентности

> [!theorem]- Формулировка
> $K$ — поле, $V$ — в. п. над $K$, $n=\dim V<\infty$; тогда:
> 1. $\forall v\in V,\ \lambda\in V^*,\ a\in\mathrm{End}(V)$:
> $$
> \lambda(v)=\mathrm{tr}^1_1(v\otimes\lambda),\quad\operatorname{tr}(a)=\mathrm{tr}^1_1(a),\quad a(v)=\mathrm{tr}^1_1(v\otimes a),\quad\lambda\circ a=\mathrm{tr}^1_2(a\otimes\lambda);
> $$
> 2. $\forall v,w\in V,\ \sigma\in\mathrm{Bi}(V)$:
> $$
> \sigma(v,w)=\mathrm{tr}^1_1\big(\mathrm{tr}^1_1(v\otimes w\otimes\sigma)\big),\quad\flat_\sigma v=\mathrm{tr}^1_1(v\otimes\sigma).
> $$

> [!proof]- Доказательство
> **(1)** $\lambda(v)=\mathrm{tr}^1_1(v\otimes\lambda)$ — по определению.
>
> $e\in OB(V)$:
> $$
> \mathrm{tr}^1_1(a)=\sum_{i=1}^na^i_i=\operatorname{tr}(a)
> $$
> $$
> (v\otimes a)^{i_1,i_2}_j=v^{i_1}a^{i_2}_j\implies\mathrm{tr}^1_1(v\otimes a)=\sum_{i=1}^n\Big(\sum_{h=1}^nv^ha^i_h\Big)e_i=\sum_{i=1}^na(v)^ie_i=a(v)
> $$
> $$
> (a\otimes\lambda)^i_{j_1,j_2}=a^i_{j_1}\lambda_{j_2}\implies\mathrm{tr}^1_2(a\otimes\lambda)=\sum_{j=1}^n\Big(\sum_{h=1}^na^h_j\lambda_h\Big)e^j=\sum_{j=1}^n(\lambda\circ a)_je^j=\lambda\circ a
> $$
> **(2)**
> $$
> (v\otimes w\otimes\sigma)^{i_1,i_2}_{j_1,j_2}=v^{i_1}w^{i_2}\sigma_{j_1,j_2}\implies\mathrm{tr}^1_1\big(\mathrm{tr}^1_1(v\otimes w\otimes\sigma)\big)=\sum_{1\le j_1,j_2\le n}v^{j_1}w^{j_2}\sigma_{j_1,j_2}=\sigma(v,w)
> $$
> $$
> (v\otimes\sigma)^i_{j_1,j_2}=v^i\sigma_{j_1,j_2}\implies\mathrm{tr}^1_1(v\otimes\sigma)=\sum_{j=1}^n\Big(\sum_{h=1}^nv^h\sigma_{h,j}\Big)e^j=\sum_{j=1}^n(\flat_\sigma v)_je^j=\flat_\sigma v\ \blacksquare
> $$
>
> > [!comment] Пояснение: $\lambda(v)$ «по определению»
> > $v\otimes\lambda\in\mathcal{T}^1_1V$, и $\mathrm{tr}^1_1$ переводит его в $\lambda(v)\cdot(\text{пустое произведение})=\lambda(v)\in\mathcal{T}^0_0V=K$.
>
> > [!comment] Пояснение: двойная свёртка
> > В $v\otimes w\otimes\sigma\in\mathcal{T}^2_2V$ первая свёртка $\mathrm{tr}^1_1$ подставляет $v$ в первый аргумент $\sigma$ и даёт тензор $w\otimes\sigma(v,\cdot)\in\mathcal{T}^1_1V$. Вторая $\mathrm{tr}^1_1$ подставляет $w$ в оставшийся аргумент.

___
## Теорема об обратном метрическом тензоре

> [!theorem]- Формулировка
> $K$ — поле, $V$ — в. п. над $K$, $n=\dim V<\infty$, $\sigma\in\mathrm{Bi}(V)$, $\sigma$ невырождена; тогда:
> 1. $\forall e\in OB(V)\ \Big((\sharp^\sigma\otimes\sharp^\sigma)(\sigma)=\sum\limits_{1\le i_1,i_2\le n}\sigma^{i_1,i_2}\,e_{i_1}\otimes e_{i_2}\Big)$ — *$(\sharp^\sigma\otimes\sharp^\sigma)(\sigma)$ называется обратным метрическим тензором по отношению к $\sigma$*;
> 2. под действием канонического изоморфизма $\iota=\begin{pmatrix} V\otimes V & \longrightarrow & \mathrm{Bi}(V^*) \\ v\otimes w & \longmapsto & \big((\lambda,\mu)\mapsto\lambda(v)\,\mu(w)\big)\end{pmatrix}$ тензор $(\sharp^\sigma\otimes\sharp^\sigma)(\sigma)$ переходит в форму $(\lambda,\mu)\mapsto\sigma(\sharp^\sigma\lambda,\sharp^\sigma\mu)$;
> 3. $\forall\lambda\in V^*\ \Big(\sharp^\sigma\lambda=\mathrm{tr}^2_1\big((\sharp^\sigma\otimes\sharp^\sigma)(\sigma)\otimes\lambda\big)\Big)$.

> [!comment] Пояснение: что такое $\sigma^{i,j}$
> $\sigma_{i,j}=\sigma(e_i,e_j)$ — элементы матрицы Грама $\sigma_{e,e}$, а $\sigma^{i,j}=\big((\sigma_{e,e})^{-1}\big)_{j,i}$ — элементы обратной матрицы с переставленными индексами. Обратная матрица существует, потому что $\sigma$ невырождена. Для симметричной $\sigma$ порядок индексов не важен.

> [!proof]- Доказательство
> В координатах $\sharp^\sigma\lambda=\sum\limits_{1\le i,j\le n}\sigma^{i,j}\lambda_j\,e_i$, поэтому
> $$
> \sharp^\sigma e^k=\sum_{1\le i,j\le n}\sigma^{i,j}\,(e^k)_j\,e_i=\sum_{i=1}^n\sigma^{i,k}e_i
> $$
>
> > [!comment] Пояснение: откуда формула для $\sharp^\sigma$
> > $\flat_\sigma v=\sigma(v,\cdot\,)$, то есть $(\flat_\sigma v)_j=\sum_i\sigma_{i,j}v^i$, и матрица $\flat_\sigma$ равна $(\sigma_{e,e})^T$. Тогда $\sharp^\sigma=\flat_\sigma^{-1}$ имеет матрицу $\big((\sigma_{e,e})^{-1}\big)^T$, а её элемент на месте $(i,j)$ равен $\big((\sigma_{e,e})^{-1}\big)_{j,i}=\sigma^{i,j}$.
>
> **(1)**
> $$
> \begin{gathered}
> (\sharp^\sigma\otimes\sharp^\sigma)(\sigma)=(\sharp^\sigma\otimes\sharp^\sigma)\Big(\sum_{1\le j_1,j_2\le n}\sigma_{j_1,j_2}\,e^{j_1}\otimes e^{j_2}\Big)=\sum_{1\le j_1,j_2\le n}\sigma_{j_1,j_2}\,(\sharp^\sigma e^{j_1})\otimes(\sharp^\sigma e^{j_2})= \\[4pt]
> =\sum_{1\le j_1,j_2\le n}\sigma_{j_1,j_2}\Big(\sum_{i_1=1}^n\sigma^{i_1,j_1}e_{i_1}\Big)\otimes\Big(\sum_{i_2=1}^n\sigma^{i_2,j_2}e_{i_2}\Big) = \\[4pt]
> = \sum_{1\le j_1,j_2,i_1,i_2\le n}\sigma_{j_1,j_2}\,\sigma^{i_1,j_1}\,\underbrace{\sigma^{i_2,j_2}}_{=\,((\sigma_{e,e})^{-1})_{j_2,i_2}}\,e_{i_1}\otimes e_{i_2}= \\[4pt]
> =\sum_{1\le j_1,i_1,i_2\le n}\sigma^{i_1,j_1}\,\delta^{i_2}_{j_1}\,e_{i_1}\otimes e_{i_2}=\sum_{1\le i_1,i_2\le n}\sigma^{i_1,i_2}\,e_{i_1}\otimes e_{i_2}
> \end{gathered}
> $$
> *здесь $\sum_{j_2}\sigma_{j_1,j_2}\big((\sigma_{e,e})^{-1}\big)_{j_2,i_2}=\big(\sigma_{e,e}(\sigma_{e,e})^{-1}\big)_{j_1,i_2}=\delta^{i_2}_{j_1}$*
>
> **(2)** Так как $\iota(e_{i_1}\otimes e_{i_2})(\lambda,\mu)=\lambda(e_{i_1})\,\mu(e_{i_2})=\lambda_{i_1}\mu_{i_2}$, получаем:
> $$
> \begin{gathered}
> \iota\big((\sharp^\sigma\otimes\sharp^\sigma)(\sigma)\big)(\lambda,\mu)=\iota\Big(\sum_{1\le i_1,i_2\le n}\sigma^{i_1,i_2}\,e_{i_1}\otimes e_{i_2}\Big)(\lambda,\mu)=\sum_{1\le i_1,i_2\le n}\sigma^{i_1,i_2}\lambda_{i_1}\mu_{i_2}=\sum_{i_1=1}^n\lambda_{i_1}(\sharp^\sigma\mu)^{i_1}= \\[4pt]
> =\lambda(\sharp^\sigma\mu)=(\flat_\sigma\sharp^\sigma\lambda)(\sharp^\sigma\mu)=\sigma(\sharp^\sigma\lambda,\sharp^\sigma\mu)
> \end{gathered}
> $$
>
> > [!comment] Пояснение: последний переход
> > $\flat_\sigma\sharp^\sigma=\mathrm{id}_{V^*}$, поэтому $\lambda=\flat_\sigma(\sharp^\sigma\lambda)=\sigma(\sharp^\sigma\lambda,\cdot\,)$. Остаётся подставить вектор $\sharp^\sigma\mu$ во второй аргумент.
>
> **(3)** $(\sharp^\sigma\otimes\sharp^\sigma)(\sigma)\otimes\lambda=\sum\limits_{1\le i,h,j\le n}\sigma^{i,h}\lambda_j\,e_i\otimes e_h\otimes e^j\in\mathcal{T}^2_1V$. Свёртка $\mathrm{tr}^2_1$ приравнивает 2-й верхний индекс и 1-й нижний ($h=j$) и суммирует по нему:
> $$
> \mathrm{tr}^2_1\big((\sharp^\sigma\otimes\sharp^\sigma)(\sigma)\otimes\lambda\big)=\sum_{i=1}^n\Big(\sum_{h=1}^n\sigma^{i,h}\lambda_h\Big)e_i=\sum_{i=1}^n(\sharp^\sigma\lambda)^i\,e_i=\sharp^\sigma\lambda\qquad\blacksquare
> $$

## Опускание индекса

> [!definition] Опускание индекса
> $K$ — поле, $V$ — в. п. над $K$, $\sigma\in\mathrm{Bi}(V)$, $p,q\in\mathbb{N}_0$, $b\in\{1,\dots,p\}$. **Опускание индекса с $b$-й позиции:**
> $$
> \begin{gathered}
> a=(\mathrm{id}_V)^{\otimes(b-1)}\otimes\flat_\sigma\otimes(\mathrm{id}_V)^{\otimes(p-b)}\otimes(\mathrm{id}_{V^*})^{\otimes q}= \\[4pt]
> =\begin{pmatrix} \mathcal{T}^p_qV & \longrightarrow & V^{\otimes(b-1)}\otimes V^*\otimes V^{\otimes(p-b)}\otimes(V^*)^{\otimes q} \\ v_1\otimes\dots\otimes v_p\otimes\lambda_1\otimes\dots\otimes\lambda_q & \longmapsto & v_1\otimes\dots\otimes v_{b-1}\otimes\flat_\sigma v_b\otimes v_{b+1}\otimes\dots\otimes v_p\otimes\lambda_1\otimes\dots\otimes\lambda_q \end{pmatrix}
> \end{gathered}
> $$
> *оператор опускания индекса*

> [!comment] Пояснение: что происходит с тензором
> Вектор на $b$-м месте заменяется ковектором $\flat_\sigma v_b$, а остальные множители остаются на своих местах. Получается тензор с пропуском индексов (билет 21): $b$-й индекс становится нижним, но стоит на прежнем месте, а не уходит в конец.

## Подъём индекса

> [!definition] Подъём индекса
> $K$ — поле, $V$ — в. п. над $K$, $\sigma\in\mathrm{Bi}(V)$, $\sigma$ невырождена, $p,q\in\mathbb{N}_0$, $d\in\{1,\dots,q\}$. **Подъём индекса с $d$-й позиции:**
> $$
> \begin{gathered}
> b=(\mathrm{id}_V)^{\otimes p}\otimes(\mathrm{id}_{V^*})^{\otimes(d-1)}\otimes\sharp^\sigma\otimes(\mathrm{id}_{V^*})^{\otimes(q-d)}= \\[4pt]
> =\begin{pmatrix} \mathcal{T}^p_qV & \longrightarrow & V^{\otimes p}\otimes(V^*)^{\otimes(d-1)}\otimes V\otimes(V^*)^{\otimes(q-d)} \\ v_1\otimes\dots\otimes v_p\otimes\lambda_1\otimes\dots\otimes\lambda_q & \longmapsto & v_1\otimes\dots\otimes v_p\otimes\lambda_1\otimes\dots\otimes\lambda_{d-1}\otimes\sharp^\sigma\lambda_d\otimes\lambda_{d+1}\otimes\dots\otimes\lambda_q \end{pmatrix}
> \end{gathered}
> $$
> *оператор подъёма индекса*

## Опускание индекса и подъём индекса в координатах

> [!remark] Замечание
> $n=\dim V<\infty$, $e\in OB(V)$.
>
> **Опускание.** $\flat_\sigma e_{i_b}=\sum_{j=1}^n\sigma_{i_b,j}\,e^j$, поэтому
> $$
> \begin{gathered}
> a(T)=a\Big(\sum_{\substack{1\le i_1,\dots,i_p\le n\\1\le j_1,\dots,j_q\le n}}T^{i_1,\dots,i_p}_{j_1,\dots,j_q}\,e_{i_1}\otimes\dots\otimes e_{i_p}\otimes e^{j_1}\otimes\dots\otimes e^{j_q}\Big)= \\[4pt]
> =\sum_{\substack{1\le i_1,\dots,i_p\le n\\1\le j_1,\dots,j_q\le n}}T^{i_1,\dots,i_p}_{j_1,\dots,j_q}\,e_{i_1}\otimes\dots\otimes e_{i_{b-1}}\otimes\Big(\sum_{j=1}^n\sigma_{i_b,j}\,e^j\Big)\otimes e_{i_{b+1}}\otimes\dots\otimes e_{i_p}\otimes e^{j_1}\otimes\dots\otimes e^{j_q}= \\[4pt]
> =\sum_{\substack{1\le i_1,\dots,i_{b-1},\,j,\,i_{b+1},\dots,i_p\le n\\1\le j_1,\dots,j_q\le n}}\Big(\sum_{i_b=1}^n T^{i_1,\dots,i_b,\dots,i_p}_{j_1,\dots,j_q}\,\sigma_{i_b,j}\Big)\,e_{i_1}\otimes\dots\otimes e_{i_{b-1}}\otimes e^j\otimes e_{i_{b+1}}\otimes\dots\otimes e_{i_p}\otimes e^{j_1}\otimes\dots\otimes e^{j_q}
> \end{gathered}
> $$
> $$
> \implies\ {T^{i_1,\dots,i_{b-1}}}_{j}{}^{i_{b+1},\dots,i_p}{}_{j_1,\dots,j_q}\overset{\text{def}}{=}{a(T)^{i_1,\dots,i_{b-1}}}_{j}{}^{i_{b+1},\dots,i_p}{}_{j_1,\dots,j_q}=\sum_{i_b=1}^n T^{i_1,\dots,i_b,\dots,i_p}_{j_1,\dots,j_q}\,\sigma_{i_b,j}
> $$
>
> **Подъём.** $\sharp^\sigma e^{j_d}=\sum_{i=1}^n\sigma^{i,j_d}\,e_i$, поэтому
> $$
> \begin{gathered}
> b(T)=b\Big(\sum_{\substack{1\le i_1,\dots,i_p\le n\\1\le j_1,\dots,j_q\le n}}T^{i_1,\dots,i_p}_{j_1,\dots,j_q}\,e_{i_1}\otimes\dots\otimes e_{i_p}\otimes e^{j_1}\otimes\dots\otimes e^{j_q}\Big)= \\[4pt]
> =\sum_{\substack{1\le i_1,\dots,i_p\le n\\1\le j_1,\dots,j_q\le n}}T^{i_1,\dots,i_p}_{j_1,\dots,j_q}\,e_{i_1}\otimes\dots\otimes e_{i_p}\otimes e^{j_1}\otimes\dots\otimes e^{j_{d-1}}\otimes\Big(\sum_{i=1}^n\sigma^{i,j_d}\,e_i\Big)\otimes e^{j_{d+1}}\otimes\dots\otimes e^{j_q}= \\[4pt]
> =\sum_{\substack{1\le i_1,\dots,i_p\le n\\1\le j_1,\dots,j_{d-1},\,i,\,j_{d+1},\dots,j_q\le n}}\Big(\sum_{j_d=1}^n T^{i_1,\dots,i_p}_{j_1,\dots,j_d,\dots,j_q}\,\sigma^{i,j_d}\Big)\,e_{i_1}\otimes\dots\otimes e_{i_p}\otimes e^{j_1}\otimes\dots\otimes e^{j_{d-1}}\otimes e_i\otimes e^{j_{d+1}}\otimes\dots\otimes e^{j_q}
> \end{gathered}
> $$
> $$
> \implies\ {T^{i_1,\dots,i_p}}_{j_1,\dots,j_{d-1}}{}^{i}{}_{j_{d+1},\dots,j_q}\overset{\text{def}}{=}{b(T)^{i_1,\dots,i_p}}_{j_1,\dots,j_{d-1}}{}^{i}{}_{j_{d+1},\dots,j_q}=\sum_{j_d=1}^n\sigma^{i,j_d}\,T^{i_1,\dots,i_p}_{j_1,\dots,j_d,\dots,j_q}
> $$
