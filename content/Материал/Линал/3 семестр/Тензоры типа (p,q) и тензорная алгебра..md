[[3-1 ЛИНАЛ]]
___
тут была пропущена лекция, соответственно дописать надо
___
тут лекция 8 октября:

$\mathcal{T}^p_q V = \underbrace{V \otimes \dots \otimes V}_{p} \otimes \underbrace{V^* \otimes \dots \otimes V^*}_{q} \ni T$  $v_{1}\otimes\dots \otimes v_{p}\otimes\lambda_{1}\otimes\dots \otimes\lambda_{q}$

$n=\dim V < \infty, \quad e=(e_1, \dots, e_n) \in \text{OB}(V), \quad e^i(v) = v^i$ 

- $\text{набор тензоров: }$
$e_{i_1} \otimes e_{i_2} \otimes \dots \otimes e_{i_p} \otimes e^{j_1} \otimes \dots \otimes e^{j_q}, \text{ где } i_1, \dots, i_p, j_1, \dots, j_q \in \{1, \dots, n\}, \text{ — базис в } \mathcal{T}^p_q V$ 

- $\text{тензор типа } (p, q) \text{ в координатах: }$
$T = \sum_{1 \le i_1, \dots, i_p, j_1, \dots, j_q \le n} T^{i_1 \dots i_p}_{j_1 \dots j_q} e_{i_1} \otimes \dots \otimes e_{i_p} \otimes e^{j_1} \otimes \dots \otimes e^{j_q}$ 

$\dim \mathcal{T}^p_q V = n^{p+q}$  

___
$p=q=0\implies c=c\cdot 1;\text{ }\text{ }c=c^{(\text{ })}_{(\text{ })}$ 

$p=1,\text{ }q=0:\text{ }v=\overset{n}{\underset{i=1}{\sum}}v^ie_{i}$

$p=0,q=1:\text{ }\lambda=\overset{n}{\underset{j=1}{\sum}}\lambda_{j}e^j$

$p = q = 1$  $a \in V \otimes V^* = \text{Hom}(V, V):\text{ }$  $a = \sum_{1 \le i, j \le n} a^i_j \, e_i \otimes e^j$  $a^i_j = a(e_j)^i$

$p = 0, q = 2 \text{, }\sigma \in V^* \otimes V^* = Bi(V, V, K):$   $\sigma = \sum_{1 \le j_1, j_2 \le n} \sigma_{j_1 j_2} e^{j_1} \otimes e^{j_2}$  ; $\sigma(e_{j_1}, e_{j_2}) = \sigma_{j_1 j_2}$

$p = 0, \; q \in \mathbb{N}_0$ $\omega \in \underbrace{V^* \otimes \dots \otimes V^*}_{q} = \text{Multi}(V, \dots, V, K) = \text{Multi}_q V:$ 
$\omega = \sum_{1 \le j_1, \dots, j_q \le n} \omega_{j_1 \dots j_q} e^{j_1} \otimes \dots \otimes e^{j_q}$;  $\omega(e_{j_1}, \dots, e_{j_q}) = \omega_{j_1 \dots j_q}$ 

=={red}тут ещё про форму объёма, надо будет заполнить==  
___
**В координатах:**

$T = \sum_{1 \le i_1, \dots, i_p, j_1, \dots, j_q \le n} \tilde{T}^{\tilde{i}_1 \dots \tilde{i}_p}_{\tilde{j}_1 \dots \tilde{j}_q} \tilde{e}_{\tilde{i}_1} \otimes \dots \otimes \tilde{e}_{\tilde{i}_p} \otimes \tilde{e}^{\tilde{j}_1} \otimes \dots \otimes \tilde{e}^{\tilde{j}_q} =$ 

$= \sum \tilde{T}^{\tilde{i}_1 \dots \tilde{i}_p}_{\tilde{j}_1 \dots \tilde{j}_q} \left( \sum_{k_1} (e_{\tilde{i}_1})^{k_1} e_{k_1} \right) \otimes \dots \otimes \left( \sum_{k_p} (e_{\tilde{i}_p})^{k_p} e_{k_p} \right) \otimes \left( \sum_{l_1} (e^{l_1})_{\tilde{j}_1} e^{l_1} \right) \otimes \dots \otimes \left( \sum_{l_q} (e^{l_q})_{\tilde{j}_q} e^{l_q} \right) =$ 

$= \sum_{k_1, \dots, k_p, l_1, \dots, l_q} \left( \sum_{\tilde{i}_1, \dots, \tilde{i}_p, \tilde{j}_1, \dots, \tilde{j}_q} (e_{\tilde{i}_1})^{k_1} \dots (e_{\tilde{i}_p})^{k_p} (e^{l_1})_{\tilde{j}_1} \dots (e^{l_q})_{\tilde{j}_q} \tilde{T}^{\tilde{i}_1 \dots \tilde{i}_p}_{\tilde{j}_1 \dots \tilde{j}_q} \right) e_{k_1} \otimes \dots \otimes e_{k_p} \otimes e^{l_1} \otimes \dots \otimes e^{l_q}$ 
$\text{Сумма в скобках — это тензор в координатах базиса без волн.}$
*тут тоже надо подглядеть*

$\tilde{T}^{\tilde{i}_1 \dots \tilde{i}_p}_{\tilde{j}_1 \dots \tilde{j}_q} = \sum_{k_1, \dots, k_p, l_1, \dots, l_q} (e_{k_1})^{\tilde{i}_1} \dots (e_{k_p})^{\tilde{i}_p} (e^{l_1})_{\tilde{j}_1} \dots (e^{l_q})_{\tilde{j}_q} T^{k_1 \dots k_p}_{l_1 \dots l_q}$ 

$p \text{ раз контравариантные и } q \text{ раз ковар. правило замены}$ 

___
**Тензорная алгебра**
$V \text{ — в. п. над } K$

$\mathcal{T}(V) = J^0 V \oplus J^1 V \oplus J^2 V \oplus \dots = \left\{ (T_0, T_1, T_2, \dots, T_k, \dots) \mid T_k \in J^k V \right\}$  
$\text{с какого-то места идут нули}$

$(T_0, T_1, T_2, \dots, T_k, \dots) = (T_0, 0, \dots, 0) + (0, T_1, 0, \dots) + \dots + (0, \dots, 0, T_k, 0, \dots)=$
$= T_0 + T_1 + \dots + T_k + \dots$ 

$\mathcal{T}(V) \text{ — алгебра над } K:$
$(T_0 + \dots + T_N) \otimes (T'_0 + \dots + T'_{N'}) = \sum_{\substack{0 \le i \le N \\ 0 \le j \le N'}} T_i \otimes T'_j =\sum_{k=0}^{N+N'} \left( \sum_{i, j \, : \, i+j=k} T_i \otimes T'_j \right)$
$\text{ и это будет ассоциативная } K\text{-алгебра с } 1.$ 

___
**Теорема о тензорной алгебре**
Пусть $K$ — поле, $V$ — векторное пространство над $K$, $n = \dim V < \infty$ и $e \in \operatorname{OB}(V)$; тогда

$$
\bigcup_{k=0}^{\infty}
\left\{
e_{i_1} \otimes \dots \otimes e_{i_k}
\;\middle|\;
i_1, \dots, i_k \in \{1, \dots, n\}
\right\}
$$

— базис в $\mathcal{T}(V)$, и для любых его элементов $e_{i_1} \otimes \dots \otimes e_{i_k}$ и $e_{i'_1} \otimes \dots \otimes e_{i'_{k'}}$
выполнено:
$$
\left(e_{i_1} \otimes \dots \otimes e_{i_k}\right)
\otimes
\left(e_{i'_1} \otimes \dots \otimes e_{i'_{k'}}\right)
=
e_{i_1} \otimes \dots \otimes e_{i_k}
\otimes
e_{i'_1} \otimes \dots \otimes e_{i'_{k'}}.
$$
А также:
$$
\mathcal{T}(V) \cong K[x_1, \dots, x_n],
$$

где $K[x_1, \dots, x_n]$ — алгебра многочленов от свободных
(некоммутирующих) переменных $x_1, \dots, x_n$.

Док-во: =={red}посмотреть отдельно== 