/**
 * Superday — content dataset.
 *
 * ⚠️  Everything below is SAMPLE / PLACEHOLDER content to demonstrate the design.
 *     Firm names and logos are real, but every interview detail, question attribution
 *     and placement is invented. Replace with real cohort submissions before launch.
 *
 * Text fields `prompt`, `hint` and `solution` accept trusted HTML and LaTeX
 * ($inline$ and $$display$$, rendered by KaTeX). Use the `tex` tag so backslashes
 * survive. Avoid writing a dollar sign directly followed by "{" (JS interpolation).
 */
window.MMF_DATA = (() => {
  const tex = String.raw;
  const ALL = ['qr', 'qt', 'qd', 'risk', 'st', 'struct', 'am'];

  const tracks = [
    { id: 'qr', name: 'Quant Research', icon: 'sigma', blurb: 'Probability, stochastic calculus, statistics and modelling depth.' },
    { id: 'qt', name: 'Quant Trading', icon: 'zap', blurb: 'Mental math, expected value, betting games and market making.' },
    { id: 'qd', name: 'Quant Development', icon: 'code', blurb: 'Algorithms, data structures, C++/Python and systems design.' },
    { id: 'risk', name: 'Risk Management', icon: 'shield', blurb: 'VaR and ES, market & credit risk, model validation, regulation.' },
    { id: 'st', name: 'Sales & Trading', icon: 'chart', blurb: 'Markets awareness, the Greeks, pitching trades and desk fit.' },
    { id: 'struct', name: 'Structuring', icon: 'layers', blurb: 'Exotic payoffs, replication, hedging and product design.' },
    { id: 'am', name: 'Asset Management', icon: 'pie', blurb: 'Portfolio construction, factor models and pension investing.' },
  ];

  const topics = [
    { id: 'probability', name: 'Probability' },
    { id: 'brainteasers', name: 'Brainteasers' },
    { id: 'stochastic', name: 'Stochastic Calculus' },
    { id: 'derivatives', name: 'Derivatives Pricing' },
    { id: 'fixed-income', name: 'Fixed Income' },
    { id: 'risk', name: 'Risk Measures' },
    { id: 'linalg', name: 'Linear Algebra' },
    { id: 'stats-ml', name: 'Statistics & ML' },
    { id: 'portfolio', name: 'Portfolio Theory' },
    { id: 'coding', name: 'Coding & Algorithms' },
    { id: 'markets', name: 'Markets & Macro' },
    { id: 'mental-math', name: 'Mental Math' },
    { id: 'behavioral', name: 'Behavioural' },
  ];

  const firms = [
    {
      id: 'rbc', name: 'RBC Capital Markets', type: 'Investment bank', hq: 'Toronto · New York', color: '#005DAA', logo: 'assets/logos/rbc.png',
      tracks: ['qt', 'st', 'qd', 'qr'], difficulty: 3, season: ['Aug', 'Oct'], timeline: 'Aug – Oct for summer and full-time',
      rounds: [
        { name: 'Online assessment', detail: 'Numerical reasoning plus a short probability and coding screen.' },
        { name: 'First round', detail: 'Two 30-minute interviews: one technical (probability, options), one behavioural.' },
        { name: 'Superday', detail: 'Three or four interviews with desk heads, including mental math and a markets discussion.' },
      ],
      tips: [
        'Mental math comes up on trading desks. Practise daily on the Drills tab.',
        'Have a view on a recent market move and be ready to defend it.',
      ],
    },
    {
      id: 'td', name: 'TD Securities', type: 'Investment bank', hq: 'Toronto', color: '#008A00', logo: 'assets/logos/td.png',
      tracks: ['st', 'struct', 'risk', 'qd'], difficulty: 2, season: ['Sep', 'Oct'], timeline: 'Sep – Oct for summer and full-time',
      rounds: [
        { name: 'Video interview', detail: 'Pre-recorded behavioural questions with 30 seconds to prepare and 2 minutes to answer each.' },
        { name: 'First round', detail: 'Two 30-minute interviews: one technical (options, bonds), one fit.' },
        { name: 'Superday', detail: 'Four or five interviews with desk heads, including a markets discussion and a pitch-a-trade question.' },
      ],
      tips: [
        'Read the news every morning for two weeks beforehand. Expect a question about recent market moves.',
        'Have a trade idea ready, along with what would make you wrong.',
      ],
    },
    {
      id: 'bmo', name: 'BMO Capital Markets', type: 'Investment bank', hq: 'Toronto', color: '#0079C1', logo: 'assets/logos/bmo.png',
      tracks: ['risk', 'st', 'qd'], difficulty: 2, season: ['Oct', 'Dec'], timeline: 'Oct – Dec',
      rounds: [
        { name: 'Online assessment', detail: 'Numerical reasoning and a short Python screen.' },
        { name: 'HR screen', detail: 'Motivation and fit, 20 minutes.' },
        { name: 'Technical panel', detail: 'Risk measures, derivatives and a mini case on a portfolio limit breach.' },
        { name: 'Final', detail: 'Conversation with an MD about career goals and team fit.' },
      ],
      tips: ['Know the main points of FRTB and the difference between VaR and ES cold.'],
    },
    {
      id: 'scotia', name: 'Scotiabank Global Banking and Markets', type: 'Investment bank', hq: 'Toronto', color: '#EC111A', logo: 'assets/logos/scotia.png',
      tracks: ['qt', 'qd', 'risk'], difficulty: 2, season: ['Sep', 'Nov'], timeline: 'Sep – Nov',
      rounds: [
        { name: 'Online assessment', detail: 'Timed arithmetic and a logic test.' },
        { name: 'Phone interview', detail: 'Probability and brainteasers with a member of the desk.' },
        { name: 'Final round', detail: 'Two technical interviews and one behavioural, back to back.' },
      ],
      tips: ['Aim for 40+ on the 2-minute mental-math drill before the online assessment.'],
    },
    {
      id: 'cppib', name: 'CPP Investments', type: 'Pension fund', hq: 'Toronto', color: '#0072CE', logo: 'assets/logos/cppib.png',
      tracks: ['am', 'risk', 'qr'], difficulty: 2, season: ['Jan', 'Mar'], timeline: 'Jan – Mar',
      rounds: [
        { name: 'HR screen', detail: 'Background, motivation and interest in long-horizon investing.' },
        { name: 'Technical interview', detail: 'Portfolio theory, risk decomposition and a little stochastic calculus.' },
        { name: 'Case presentation', detail: 'Asset-allocation case: 20 minutes of presentation plus Q&A with the team.' },
      ],
      tips: ['Frame answers around the long horizon and the total portfolio, not single trades.'],
    },
    {
      id: 'polar', name: 'Polar Asset Management Partners', type: 'Hedge fund', hq: 'Toronto', color: '#1E3A8A',
      tracks: ['qr', 'qd'], difficulty: 3, season: 'rolling', timeline: 'Rolling · ~6 weeks end to end',
      rounds: [
        { name: 'Recruiter call', detail: 'Resume walk-through and motivation. Expect questions about your MMF research project.' },
        { name: 'Take-home case', detail: '48-hour research case on a provided dataset. Write-up plus code.' },
        { name: 'Technical interviews', detail: 'Stochastic calculus, statistics and linear algebra, plus a review of your take-home.' },
        { name: 'Final round', detail: 'Meetings with portfolio managers. Mostly research judgement and fit.' },
      ],
      tips: ['Treat the take-home like production work: tests, a clear README and honest caveats.'],
    },
    {
      id: 'ccl', name: 'Connor, Clark & Lunn', type: 'Asset manager', hq: 'Vancouver · Toronto', color: '#0E6E5C', logo: 'assets/logos/ccl.png',
      tracks: ['am', 'qr'], difficulty: 2, season: 'rolling', timeline: 'Rolling',
      rounds: [
        { name: 'Phone screen', detail: 'Statistics basics and a factor-model discussion.' },
        { name: 'Technical interview', detail: 'Backtesting pitfalls, portfolio optimisation and a pandas exercise.' },
        { name: 'Team interviews', detail: 'Three interviews with PMs and researchers.' },
      ],
      tips: ['Be honest about the limitations of your backtests. Expect probing on overfitting.'],
    },
    {
      id: 'manulife', name: 'Manulife', type: 'Insurance', hq: 'Toronto', color: '#00A758', logo: 'assets/logos/manulife.png',
      tracks: ['risk', 'am'], difficulty: 1, season: ['Nov', 'Feb'], timeline: 'Nov – Feb',
      rounds: [
        { name: 'HR screen', detail: 'Standard behavioural questions.' },
        { name: 'Technical interview', detail: 'ALM, duration matching and interest-rate risk.' },
      ],
      tips: ['Brush up on asset–liability matching and IFRS 17 at a high level.'],
    },
  ];

  const questions = [
    {
      id: 'hh-flips', title: 'Expected flips until two heads in a row',
      tracks: ['qr', 'qt'], topic: 'probability', difficulty: 'medium',
      firms: ['rbc'], round: 'Phone screen', year: 2025, asked: 7,
      contributor: 'MMF ’25', added: '2026-09-28',
      prompt: 'A fair coin is flipped repeatedly. What is the expected number of flips until you see two heads in a row?',
      hint: tex`Condition on the first one or two flips and write an equation for $E$, the expected number of flips starting from scratch.`,
      solution: tex`<p>Let $E$ be the expected number of flips from scratch. Condition on how the sequence starts:</p>
        <ul><li><strong>T</strong> (prob ½): one flip used, back to the start.</li>
        <li><strong>HT</strong> (prob ¼): two flips used, back to the start.</li>
        <li><strong>HH</strong> (prob ¼): done in two flips.</li></ul>
        $$E = \tfrac12(1+E) + \tfrac14(2+E) + \tfrac14\cdot 2 \;\Longrightarrow\; E = 6.$$
        <p>More generally, the expected wait for $n$ heads in a row is $2^{n+1}-2$.</p>`,
      followUps: ['What is the expected wait for HT instead? Why is it shorter?', 'Generalise to n heads in a row.'],
      keyPoints: [
        { label: 'Conditions on the first flips / sets up a recursion', kw: ['condition', 'recurs', 'state', 'markov', 'first flip', 'back to the start', 'start over'] },
        { label: 'Arrives at the answer 6', kw: ['six', ' 6', 'equals 6', '= 6'] },
        { label: 'Mentions the generalisation 2^(n+1) − 2', kw: ['general', 'n heads', 'power', '2 to the'] },
      ],
    },
    {
      id: 'w2-martingale', title: 'Is W² a martingale?',
      tracks: ['qr', 'struct'], topic: 'stochastic', difficulty: 'medium',
      firms: ['polar'], round: 'Technical interview', year: 2025, asked: 5,
      contributor: 'MMF ’25', added: '2026-09-22',
      prompt: tex`Let $W_t$ be a standard Brownian motion. Is $W_t^2$ a martingale? If not, find a deterministic function $f(t)$ such that $W_t^2 - f(t)$ is.`,
      spoken: 'Let W t be a standard Brownian motion. Is W t squared a martingale? If not, find a deterministic function f of t such that W t squared minus f of t is a martingale.',
      hint: tex`Apply Itô's lemma to $g(x)=x^2$ and look at the $dt$ term.`,
      solution: tex`<p>By Itô's lemma,</p>$$d(W_t^2) = 2W_t\,dW_t + dt.$$
        <p>The drift term $dt$ is non-zero, so $W_t^2$ is <strong>not</strong> a martingale (indeed $\mathbb{E}[W_t^2]=t$ is increasing).</p>
        <p>Subtracting the compensator removes the drift: $d(W_t^2 - t) = 2W_t\,dW_t$, which is a martingale since $\mathbb{E}\int_0^t W_s^2\,ds < \infty$. So $f(t)=t$.</p>`,
      followUps: ['What about $W_t^3$?', 'Show that $e^{\sigma W_t - \sigma^2 t/2}$ is a martingale.'],
      keyPoints: [
        { label: "Uses Itô's lemma", kw: ['ito', 'itô', 'eto'] },
        { label: 'Identifies the non-zero dt drift', kw: ['drift', 'dt', 'd t'] },
        { label: 'Concludes f(t) = t', kw: ['minus t', 'f of t equals t', 'f(t) = t', 'equals t', 'subtract t'] },
        { label: 'Notes E[W²] = t is increasing', kw: ['expect', 'increas', 'variance'] },
      ],
    },
    {
      id: 'put-call-parity', title: 'Put–call parity and the arbitrage',
      tracks: ['st', 'struct', 'risk'], topic: 'derivatives', difficulty: 'easy',
      firms: ['bmo', 'td'], round: 'First round', year: 2026, asked: 11,
      contributor: 'MMF ’26', added: '2026-10-02',
      prompt: 'State put–call parity for European options on a non-dividend-paying stock. If you observed a violation, what trade would you put on?',
      hint: 'Build two portfolios with identical payoffs at expiry.',
      solution: tex`$$C - P = S_0 - Ke^{-rT}.$$
        <p><strong>Portfolio A:</strong> long call + zero-coupon bond paying $K$. <strong>Portfolio B:</strong> long put + one share. Both pay $\max(S_T, K)$ at expiry, so they must cost the same today.</p>
        <p>If $C - P > S_0 - Ke^{-rT}$, the call is rich: <em>sell the call, buy the put, buy the stock, borrow</em> $Ke^{-rT}$. You lock in the difference at no risk. Do the reverse if it's cheap.</p>`,
      followUps: ['How does the relation change with a continuous dividend yield?', 'Does parity hold for American options?'],
      keyPoints: [
        { label: 'States C − P = S − K·e^(−rT)', kw: ['minus k', 'present value', 'discount', 'pv of', 'k e to the'] },
        { label: 'Gives a replication argument', kw: ['portfolio', 'replicat', 'same payoff', 'identical payoff', 'both pay'] },
        { label: 'Describes the arbitrage trade', kw: ['arbitrage', 'sell the call', 'buy the put', 'short the', 'risk free profit', 'riskless'] },
        { label: 'Mentions assumptions (European, no dividends)', kw: ['european', 'dividend'] },
      ],
    },
    {
      id: 'atm-delta', title: 'Delta of an at-the-money call',
      tracks: ['st', 'qt'], topic: 'derivatives', difficulty: 'easy',
      firms: ['td'], round: 'Superday', year: 2025, asked: 9,
      contributor: 'MMF ’25', added: '2026-09-10',
      prompt: 'Roughly what is the delta of an at-the-money European call? Is it above or below 0.5, and why?',
      hint: tex`Under Black–Scholes, $\Delta = N(d_1)$. What is the sign of $d_1$ when $S = K$?`,
      solution: tex`<p>$\Delta = N(d_1)$ with $d_1 = \dfrac{\ln(S/K) + (r + \tfrac12\sigma^2)T}{\sigma\sqrt{T}}$.</p>
        <p>At the money spot ($S=K$), $d_1 = \dfrac{(r+\tfrac12\sigma^2)\sqrt{T}}{\sigma} > 0$, so delta is <strong>slightly above 0.5</strong>. It moves further above 0.5 with longer maturity, higher rates and higher volatility.</p>`,
      followUps: ['What strike gives a delta of exactly 0.5?', 'How does skew change your answer in practice?'],
      keyPoints: [
        { label: 'Delta = N(d₁)', kw: ['n of d1', 'd1', 'd one', 'normal cdf', 'cumulative'] },
        { label: 'Says slightly above 0.5', kw: ['above', 'greater than', 'slightly more', 'more than', 'bit higher'] },
        { label: 'Explains via rates / volatility term', kw: ['sigma squared', 'volatility', 'drift', 'interest rate', 'positive'] },
      ],
    },
    {
      id: 'var-es', title: 'VaR versus Expected Shortfall',
      tracks: ['risk'], topic: 'risk', difficulty: 'medium',
      firms: ['cppib', 'bmo'], round: 'Technical interview', year: 2026, asked: 8,
      contributor: 'MMF ’26', added: '2026-10-05',
      prompt: 'Define Value-at-Risk and Expected Shortfall. Why did the Basel framework move from VaR to ES for market-risk capital?',
      hint: 'Think about subadditivity and what each measure says about the tail beyond the quantile.',
      solution: tex`<p>$\text{VaR}_\alpha$ is the $\alpha$-quantile of the loss distribution: the loss that is not exceeded with probability $\alpha$.</p>
        <p>$\text{ES}_\alpha = \mathbb{E}[L \mid L \ge \text{VaR}_\alpha]$: the average loss <em>given</em> you are in the tail.</p>
        <ul><li>VaR ignores the severity of losses beyond the quantile.</li>
        <li>VaR is not subadditive, so it can penalise diversification, which means it is not a coherent risk measure. ES is coherent.</li>
        <li>FRTB replaced 99% VaR with 97.5% ES (roughly equivalent under normality, but more sensitive to fat tails).</li>
        <li>Trade-off: ES is harder to backtest because it is not elicitable.</li></ul>`,
      followUps: ['Give an example where VaR is not subadditive.', 'How would you backtest an ES model?'],
      keyPoints: [
        { label: 'VaR as a quantile of the loss distribution', kw: ['quantile', 'percentile', 'threshold', 'confidence level'] },
        { label: 'ES as the average loss beyond VaR', kw: ['average', 'expected loss', 'beyond', 'conditional', 'mean of the tail'] },
        { label: 'Subadditivity / coherence', kw: ['subadditiv', 'sub-additiv', 'coherent', 'diversification'] },
        { label: 'References FRTB / 97.5%', kw: ['frtb', '97.5', 'basel', 'fundamental review'] },
        { label: 'Notes backtesting difficulty', kw: ['backtest', 'elicit'] },
      ],
    },
    {
      id: 'lockers', title: 'The 100 lockers',
      tracks: ['qt', 'qr'], topic: 'brainteasers', difficulty: 'easy',
      firms: ['scotia'], round: 'Phone screen', year: 2024, asked: 6,
      contributor: 'MMF ’24', added: '2026-08-14',
      prompt: 'There are 100 closed lockers. Student 1 toggles every locker, student 2 toggles every 2nd locker, student 3 every 3rd, and so on up to student 100. Which lockers are open at the end?',
      hint: 'How many times is locker n toggled?',
      solution: tex`<p>Locker $n$ is toggled once for each divisor of $n$. Divisors come in pairs $(d, n/d)$, except when $d = n/d$, i.e. when $n$ is a perfect square.</p>
        <p>So only perfect squares have an odd number of divisors and end up open: <strong>1, 4, 9, …, 100 — ten lockers</strong>.</p>`,
      followUps: ['Which lockers have been toggled exactly twice?'],
      keyPoints: [
        { label: 'Links toggles to divisors', kw: ['divisor', 'factor'] },
        { label: 'Divisors come in pairs', kw: ['pair'] },
        { label: 'Perfect squares stay open', kw: ['square'] },
        { label: 'Answer: 10 lockers', kw: ['ten', '10 lockers', ' 10'] },
      ],
    },
    {
      id: 'corr-bounds', title: 'Bounds on a third correlation',
      tracks: ['qr'], topic: 'linalg', difficulty: 'hard',
      firms: ['polar'], round: 'Final round', year: 2025, asked: 3,
      contributor: 'MMF ’25', added: '2026-09-02',
      prompt: tex`Random variables $X, Y, Z$ satisfy $\rho_{XY} = \rho_{YZ} = 0.9$. What is the smallest possible value of $\rho_{XZ}$?`,
      spoken: 'Three random variables X, Y and Z have correlation 0.9 between X and Y, and 0.9 between Y and Z. What is the smallest possible correlation between X and Z?',
      hint: 'A correlation matrix must be positive semi-definite.',
      solution: tex`<p>The correlation matrix must be PSD, so its determinant is non-negative:</p>
        $$1 + 2(0.9)(0.9)\rho - 0.81 - 0.81 - \rho^2 \ge 0 \iff (\rho-1)(\rho-0.62) \le 0.$$
        <p>Hence $\rho_{XZ} \ge 0.62$.</p>
        <p><strong>Geometric view:</strong> treat the variables as unit vectors. $\theta = \arccos 0.9$, and the largest possible angle between $X$ and $Z$ is $2\theta$, giving $\cos 2\theta = 2(0.81) - 1 = 0.62$.</p>`,
      followUps: ['What if the two given correlations were 0.5?', 'Generalise to n variables with all pairwise correlations equal to ρ.'],
      keyPoints: [
        { label: 'Uses positive semi-definiteness', kw: ['positive semi', 'semidefinite', 'semi-definite', 'psd', 'determinant', 'eigen'] },
        { label: 'Answer 0.62', kw: ['0.62', 'point six two', '.62'] },
        { label: 'Geometric / angle interpretation', kw: ['angle', 'cosine', 'scotia'] },
      ],
    },
    {
      id: 'dice-reroll', title: 'Dice game with one re-roll',
      tracks: ['qt'], topic: 'probability', difficulty: 'medium',
      firms: ['rbc', 'scotia'], round: 'Superday', year: 2026, asked: 10,
      contributor: 'MMF ’26', added: '2026-10-06',
      prompt: 'You roll a fair die and are paid its face value. After seeing the roll you may choose to re-roll once, in which case you are paid the second roll instead. What is the game worth, and what is your strategy?',
      hint: 'Work backwards: what is the second roll worth on average?',
      solution: tex`<p>The re-roll is worth $3.5$ on average, so keep any first roll above that (4, 5 or 6) and re-roll 1–3.</p>
        $$V = \tfrac36(3.5) + \tfrac16(4+5+6) = 1.75 + 2.5 = 4.25.$$
        <p><strong>Two re-rolls:</strong> the first roll's continuation value is now 4.25, so keep only 5 or 6: $V_2 = \tfrac46(4.25) + \tfrac16(5+6) = \tfrac{14}{3} \approx 4.67$.</p>`,
      followUps: ['What if you are allowed two re-rolls?', 'How much would you pay to play if each re-roll costs 0.5?'],
      keyPoints: [
        { label: 'Backward induction: second roll worth 3.5', kw: ['3.5', 'three point five', 'backward', 'continuation'] },
        { label: 'Strategy: keep 4 or more', kw: ['four or', '4 or', 'reroll', 're-roll', 'keep'] },
        { label: 'Value 4.25', kw: ['4.25', 'four point two five', '17 over 4', 'seventeen'] },
      ],
    },
    {
      id: 'duration-convexity', title: 'Duration and convexity',
      tracks: ['risk', 'st', 'am'], topic: 'fixed-income', difficulty: 'easy',
      firms: ['ccl', 'manulife'], round: 'First round', year: 2025, asked: 7,
      contributor: 'MMF ’25', added: '2026-08-30',
      prompt: 'Explain modified duration and convexity. Why is positive convexity valuable to a bondholder?',
      hint: 'Write a second-order Taylor expansion of price in yield.',
      solution: tex`$$\frac{\Delta P}{P} \approx -D_{\text{mod}}\,\Delta y + \tfrac12\,C\,(\Delta y)^2.$$
        <p>Duration is the first-order sensitivity of price to yield. Convexity is the second-order (curvature) term.</p>
        <p>With positive convexity, the bond gains more when yields fall than it loses when yields rise by the same amount. The holder is effectively long gamma in rates. Callable bonds and MBS can have <em>negative</em> convexity.</p>`,
      followUps: ['Why do mortgage-backed securities exhibit negative convexity?'],
      keyPoints: [
        { label: 'Duration as first-order sensitivity', kw: ['sensitiv', 'first order', 'first-order', 'derivative', 'percentage change'] },
        { label: 'Convexity as curvature', kw: ['second order', 'second-order', 'curvature', 'second derivative'] },
        { label: 'Asymmetric gain/loss', kw: ['gain more', 'lose less', 'asymmetr', 'gamma'] },
        { label: 'Negative-convexity examples', kw: ['callable', 'mortgage', 'mbs', 'negative convex'] },
      ],
    },
    {
      id: 'backtest-overfit', title: 'Spotting an overfit backtest',
      tracks: ['qr', 'am'], topic: 'stats-ml', difficulty: 'medium',
      firms: ['polar', 'ccl'], round: 'Technical interview', year: 2026, asked: 6,
      contributor: 'MMF ’26', added: '2026-09-30',
      prompt: 'A colleague shows you a strategy with a backtested Sharpe ratio of 3. What do you ask before believing it?',
      hint: 'Think about how many things were tried, what data was used, and what it costs to trade.',
      solution: tex`<ul><li><strong>Multiple testing:</strong> how many variants were tried? Adjust with a deflated Sharpe ratio.</li>
        <li><strong>Out-of-sample:</strong> walk-forward validation, a truly untouched holdout set.</li>
        <li><strong>Biases:</strong> look-ahead, survivorship, point-in-time data.</li>
        <li><strong>Frictions:</strong> transaction costs, slippage, borrow costs, capacity.</li>
        <li><strong>Stability:</strong> sensitivity to parameters, regime dependence.</li>
        <li><strong>Economic rationale:</strong> why should this make money, and who is on the other side?</li></ul>`,
      followUps: ['How would you compute a deflated Sharpe ratio?'],
      keyPoints: [
        { label: 'Multiple testing / data snooping', kw: ['multiple', 'trials', 'data snooping', 'deflated', 'p-hack', 'how many'] },
        { label: 'Out-of-sample validation', kw: ['out of sample', 'out-of-sample', 'walk forward', 'holdout', 'cross valid'] },
        { label: 'Look-ahead / survivorship bias', kw: ['look ahead', 'look-ahead', 'survivorship', 'lookahead'] },
        { label: 'Transaction costs & capacity', kw: ['transaction cost', 'slippage', 'capacity', 'costs'] },
        { label: 'Economic rationale', kw: ['intuition', 'economic', 'rationale', 'why it works', 'other side'] },
      ],
    },
    {
      id: 'rolling-median', title: 'Median of a data stream',
      tracks: ['qd'], topic: 'coding', difficulty: 'hard',
      firms: ['scotia', 'rbc'], round: 'Coding round', year: 2025, asked: 4,
      contributor: 'MMF ’25', added: '2026-09-15',
      prompt: 'Design a data structure that supports inserting numbers from a stream and returning the current median. What are the time complexities?',
      hint: 'Keep the lower half and the upper half of the data separately.',
      solution: tex`<p>Use two heaps: a <strong>max-heap</strong> for the lower half and a <strong>min-heap</strong> for the upper half, kept within one element of each other in size.</p>
        <ul><li>Insert: $O(\log n)$. Median: $O(1)$.</li>
        <li>Sliding-window variant: lazy deletion with a hash map, or an order-statistic tree, still $O(\log n)$.</li></ul>
<pre>import heapq

class MedianStream:
    def __init__(self):
        self.lo, self.hi = [], []          # max-heap (negated), min-heap

    def add(self, x):
        heapq.heappush(self.lo, -x)
        heapq.heappush(self.hi, -heapq.heappop(self.lo))
        if len(self.hi) > len(self.lo):
            heapq.heappush(self.lo, -heapq.heappop(self.hi))

    def median(self):
        if len(self.lo) > len(self.hi):
            return -self.lo[0]
        return (-self.lo[0] + self.hi[0]) / 2</pre>`,
      followUps: ['Support deletion of arbitrary elements.', 'What changes for a sliding window of size k?'],
      keyPoints: [
        { label: 'Two heaps (max + min)', kw: ['two heaps', 'heap', 'priority queue'] },
        { label: 'Keeps the halves balanced', kw: ['balanc', 'size', 'equal'] },
        { label: 'O(log n) insert, O(1) median', kw: ['log n', 'log of n', 'constant time', 'o of 1', 'logarithmic'] },
        { label: 'Sliding-window extension', kw: ['window', 'lazy', 'skip list', 'tree'] },
      ],
    },
    {
      id: 'why-risk', title: 'Why risk and not the front office?',
      tracks: ['risk'], topic: 'behavioral', difficulty: 'easy',
      firms: ['bmo', 'cppib', 'manulife'], round: 'HR screen', year: 2026, asked: 12,
      contributor: 'MMF ’26', added: '2026-10-01',
      prompt: 'Why do you want to work in risk management rather than on a trading desk?',
      hint: 'Make it a positive choice, not a fallback. Use specific evidence.',
      solution: tex`<p>A strong structure:</p>
        <ul><li><strong>Motivation:</strong> name something specific you like about risk (seeing the whole firm, challenging models, independence).</li>
        <li><strong>Evidence:</strong> an MMF course, project or internship where you did this kind of work.</li>
        <li><strong>Fit:</strong> why this team at this firm.</li>
        <li><strong>Trajectory:</strong> where you see yourself growing.</li></ul>
        <p>Avoid anything that sounds like "I didn't get a trading offer."</p>`,
      followUps: ['Tell me about a time you challenged someone more senior.'],
      keyPoints: [
        { label: 'Specific motivation', kw: ['interest', 'enjoy', 'passion', 'fascinat', 'motivat', 'love'] },
        { label: 'Evidence from experience', kw: ['project', 'course', 'internship', 'experience', 'worked on'] },
        { label: 'Firm-wide perspective', kw: ['whole firm', 'firm-wide', 'firm wide', 'big picture', 'across', 'entire'] },
        { label: 'Long-term trajectory', kw: ['long term', 'long-term', 'career', 'grow'] },
      ],
    },
    {
      id: 'market-move', title: 'Walk me through a recent market move',
      tracks: ['st'], topic: 'markets', difficulty: 'easy',
      firms: ['td', 'bmo'], round: 'Superday', year: 2026, asked: 14,
      contributor: 'MMF ’26', added: '2026-10-07',
      prompt: 'Pick a market move from the last two weeks and walk me through what happened and why. How would you have positioned for it?',
      hint: 'What moved → why → how it spread to other assets → the trade.',
      solution: tex`<ol><li><strong>What moved:</strong> asset, size (in bp or %), timeframe.</li>
        <li><strong>Catalyst:</strong> data release, central-bank communication, earnings, a geopolitical event.</li>
        <li><strong>Transmission:</strong> how it spilled over to rates, FX, credit and equities.</li>
        <li><strong>Trade:</strong> how you'd express the view, the risk/reward, and what would make you wrong.</li></ol>
        <p>Practice tip: keep a three-line market journal every morning for a month before interviews.</p>`,
      followUps: ['What is the market pricing for the next central-bank meeting?'],
      keyPoints: [
        { label: 'Quantifies the move', kw: ['basis points', 'percent', 'bps', 'moved'] },
        { label: 'Identifies the catalyst', kw: ['because', 'data', 'central bank', 'fed', 'bank of canada', 'inflation', 'jobs', 'earnings', 'cpi'] },
        { label: 'Discusses cross-asset effects', kw: ['curve', 'dollar', 'currency', 'equities', 'yields', 'spread', 'credit'] },
        { label: 'Proposes a trade with risk', kw: ['position', 'trade', 'stop', 'risk', 'hedge'] },
      ],
    },
    {
      id: 'sqrt-estimate', title: 'Estimate √50 mentally',
      tracks: ['qt'], topic: 'mental-math', difficulty: 'easy',
      firms: ['scotia'], round: 'Phone screen', year: 2024, asked: 5,
      contributor: 'MMF ’24', added: '2026-08-20',
      prompt: tex`Without a calculator, estimate $\sqrt{50}$ to two decimal places. Explain your method as you go.`,
      spoken: 'Without a calculator, estimate the square root of 50 to two decimal places. Explain your method as you go.',
      hint: 'Anchor to the nearest perfect square and linearise.',
      solution: tex`$$\sqrt{49+1} \approx 7 + \frac{1}{2\cdot 7} = 7.0714\ldots$$<p>True value: $7.0711$. This is a first-order Taylor step, which is also one step of Newton's method.</p>`,
      followUps: ['Estimate ln(1.1) to three decimals.'],
      keyPoints: [
        { label: 'Anchors at 49', kw: ['49', 'forty nine', 'forty-nine', 'seven squared'] },
        { label: 'Linearisation / Taylor / Newton', kw: ['taylor', 'newton', 'derivative', '1 over 14', 'one over fourteen', 'linear'] },
        { label: 'Answer ≈ 7.07', kw: ['7.07', 'seven point zero seven'] },
      ],
    },
    {
      id: 'digital-price', title: 'Pricing a cash-or-nothing digital',
      tracks: ['struct', 'qr'], topic: 'derivatives', difficulty: 'medium',
      firms: ['td', 'polar'], round: 'Technical interview', year: 2025, asked: 6,
      contributor: 'MMF ’25', added: '2026-09-05',
      prompt: tex`Under Black–Scholes, what is the price of a European digital call paying 1 if $S_T > K$? How would you hedge it near expiry?`,
      spoken: 'Under Black Scholes, what is the price of a European digital call that pays one if the stock finishes above the strike? How would you hedge it near expiry?',
      hint: tex`The price is a discounted risk-neutral probability. Then think about $-\partial C/\partial K$.`,
      solution: tex`$$V = e^{-rT} N(d_2).$$
        <p>Replicate it with a tight call spread: $\dfrac{C(K-\varepsilon) - C(K+\varepsilon)}{2\varepsilon} \to -\dfrac{\partial C}{\partial K}$.</p>
        <p>Near expiry and close to the strike, delta and gamma blow up (<strong>pin risk</strong>). Desks therefore <em>over-hedge</em> with a slightly shifted call spread to stay conservative.</p>`,
      followUps: ['How does volatility skew affect the digital price?'],
      keyPoints: [
        { label: 'Price = e^(−rT) N(d₂)', kw: ['d2', 'd two', 'n of d2', 'risk neutral probability', 'discounted probability'] },
        { label: 'Call-spread replication', kw: ['call spread', 'spread', 'derivative with respect to strike'] },
        { label: 'Pin risk / unstable Greeks', kw: ['pin', 'gamma', 'explode', 'blow up', 'unstable', 'discontinu'] },
        { label: 'Conservative over-hedge', kw: ['overhedge', 'over-hedge', 'over hedge', 'conservative', 'shift'] },
      ],
    },
    {
      id: 'combine-sharpe', title: 'Combining two strategies',
      tracks: ['am', 'qr'], topic: 'portfolio', difficulty: 'medium',
      firms: ['ccl', 'cppib'], round: 'Final round', year: 2026, asked: 5,
      contributor: 'MMF ’26', added: '2026-09-25',
      prompt: tex`You have two uncorrelated strategies, each with Sharpe ratio $S$. What Sharpe ratio can you achieve by combining them optimally? What if they have correlation $\rho$?`,
      spoken: 'You have two uncorrelated strategies, each with Sharpe ratio S. What Sharpe ratio can you achieve by combining them optimally? What if they have correlation rho?',
      hint: 'By symmetry, give them equal risk weights.',
      solution: tex`<p>By symmetry, use equal risk weights. With per-strategy mean $\mu$ and volatility $\sigma$:</p>
        $$S_p = \frac{2\mu}{\sigma\sqrt{2+2\rho}} = S\sqrt{\frac{2}{1+\rho}}.$$
        <p>Uncorrelated: $\sqrt2\,S$. In general, $S_p^2 = \mathbf{s}^\top R^{-1}\mathbf{s}$ for a Sharpe vector $\mathbf s$ and correlation matrix $R$.</p>`,
      followUps: ['What happens as ρ → −1?'],
      keyPoints: [
        { label: '√2 · S for uncorrelated', kw: ['root two', 'square root of 2', 'square root of two', 'sqrt', '1.41'] },
        { label: 'Formula in terms of ρ', kw: ['one plus rho', '1 plus rho', '1 + rho', 'correlation'] },
        { label: 'Equal-risk weighting', kw: ['equal risk', 'weight', 'inverse vol', 'risk parity', 'symmetr'] },
        { label: 'General matrix formula', kw: ['inverse', 'covariance', 'matrix'] },
      ],
    },
    {
      id: 'coupon-collector', title: 'Rolls to see every face',
      tracks: ['qr', 'qt'], topic: 'probability', difficulty: 'medium',
      firms: ['rbc'], round: 'Phone screen', year: 2025, asked: 8,
      contributor: 'MMF ’25', added: '2026-09-18',
      prompt: 'What is the expected number of rolls of a fair die needed to see all six faces at least once?',
      hint: 'Break it into stages: the wait for a new face after you have seen k faces is geometric.',
      solution: tex`<p>Once $k$ faces have been seen, each roll shows a new face with probability $\tfrac{6-k}{6}$, so the expected wait is $\tfrac{6}{6-k}$. By linearity of expectation:</p>
        $$\mathbb{E}[T] = 6\left(1 + \tfrac12 + \tfrac13 + \tfrac14 + \tfrac15 + \tfrac16\right) = 14.7.$$`,
      followUps: ['What is the variance?', 'Expected rolls to see each face at least twice?'],
      keyPoints: [
        { label: 'Geometric waiting stages', kw: ['geometric', 'stage', 'waiting'] },
        { label: 'Linearity of expectation', kw: ['linearity', 'sum', 'add up'] },
        { label: '6·H₆ = 14.7', kw: ['14.7', 'fourteen point seven', 'harmonic'] },
      ],
    },
    {
      id: 'straddle-greeks', title: 'Greeks of a long straddle',
      tracks: ['st', 'qt'], topic: 'derivatives', difficulty: 'easy',
      firms: ['td', 'scotia'], round: 'First round', year: 2026, asked: 9,
      contributor: 'MMF ’26', added: '2026-10-03',
      prompt: 'You buy an at-the-money straddle. Describe its delta, gamma, vega and theta. When does the position make money?',
      hint: 'Add up the Greeks of an ATM call and an ATM put.',
      solution: tex`<ul><li><strong>Delta</strong> ≈ 0 (slightly positive at spot ATM).</li>
        <li><strong>Gamma</strong> long, <strong>vega</strong> long, <strong>theta</strong> negative.</li></ul>
        <p>It makes money when <em>realised</em> volatility exceeds the <em>implied</em> volatility you paid (captured through delta-hedging / gamma scalping), or when implied vol rises. At expiry it breaks even at $K \pm$ premium.</p>`,
      followUps: ['How would you construct a position that is long vega but flat gamma?'],
      keyPoints: [
        { label: 'Roughly delta-neutral', kw: ['delta neutral', 'delta is zero', 'delta near zero', 'zero delta', 'roughly zero', 'delta of zero'] },
        { label: 'Long gamma and vega', kw: ['long gamma', 'long vega', 'positive gamma', 'positive vega'] },
        { label: 'Negative theta', kw: ['theta', 'time decay'] },
        { label: 'Realised vs implied vol', kw: ['realized', 'realised', 'implied'] },
      ],
    },
    {
      id: 'background', title: 'Walk me through your background',
      tracks: ALL, topic: 'behavioral', difficulty: 'easy',
      firms: ['bmo', 'ccl'], round: 'HR screen', year: 2026, asked: 20,
      contributor: 'MMF ’26', added: '2026-09-12',
      prompt: "Walk me through your background and why you're interested in this role.",
      hint: 'Present → past → future, in about 90 seconds.',
      solution: tex`<ul><li><strong>Present:</strong> MMF at UofT and what you focus on.</li>
        <li><strong>Past:</strong> your undergrad, plus one or two standout experiences or projects.</li>
        <li><strong>Future:</strong> why this role at this firm is the logical next step.</li></ul>
        <p>Keep it to about 90 seconds and end on the role. They will follow up on whatever interests them.</p>`,
      followUps: ['Which MMF course has been most useful, and why?'],
      keyPoints: [
        { label: 'Current program', kw: ['mmf', 'master', 'toronto', 'currently'] },
        { label: 'Relevant past experience', kw: ['before', 'previously', 'undergrad', 'degree', 'worked'] },
        { label: 'A standout project', kw: ['project', 'research', 'thesis', 'internship'] },
        { label: 'Why this role', kw: ['why', 'interested', 'excited', 'this role', 'this firm', 'team'] },
      ],
    },
    {
      id: 'mistake', title: 'A time you made a mistake',
      tracks: ALL, topic: 'behavioral', difficulty: 'easy',
      firms: ['td', 'manulife'], round: 'HR screen', year: 2025, asked: 13,
      contributor: 'MMF ’25', added: '2026-08-25',
      prompt: 'Tell me about a time you made a mistake in your work. How did you handle it?',
      hint: 'STAR format. Focus on ownership and what you changed afterwards.',
      solution: tex`<p>Use <strong>STAR</strong> (Situation, Task, Action, Result) and spend most of the time on the Action and on what you learned. Pick a real but recoverable mistake. Show that you owned it, fixed it quickly and changed your process so it wouldn't happen again.</p>`,
      followUps: ['What would you do differently now?'],
      keyPoints: [
        { label: 'Sets the situation', kw: ['situation', 'when i', 'during', 'while i'] },
        { label: 'Takes ownership', kw: ['i took', 'i fixed', 'responsib', 'owned', 'i realized', 'i realised', 'my fault'] },
        { label: 'States the result', kw: ['result', 'outcome', 'as a result', 'in the end'] },
        { label: 'Shows learning', kw: ['learned', 'learnt', 'now i', 'changed', 'since then'] },
      ],
    },
    {
      id: 'who-spoken', title: 'Who have you spoken to here?',
      tracks: ALL, topic: 'behavioral', difficulty: 'easy',
      firms: ['td', 'rbc', 'cppib'], round: 'Superday', year: 2026, asked: 9,
      contributor: 'MMF ’26', added: '2026-10-08',
      prompt: 'Who have you spoken to at our firm, and what did you learn from those conversations?',
      hint: 'Name a real conversation, say what you learned, and connect it to why you want this role.',
      solution: tex`<p>This question checks whether you've done the work. A strong answer:</p>
        <ul><li><strong>Names the conversation, not just the person:</strong> "I spoke with an MMF alum on the rates desk in September…"</li>
        <li><strong>Shares one specific thing you learned</strong> that you couldn't have found on the website.</li>
        <li><strong>Connects it to your motivation:</strong> "…which is why the role's mix of pricing and client work appeals to me."</li></ul>
        <p>Only name people if you're sure they're comfortable with it. If you haven't spoken to anyone yet, say what you've done instead (an info session, a panel) and what stood out.</p>`,
      followUps: ['What surprised you most about what they told you?'],
      keyPoints: [
        { label: 'Describes a specific conversation', kw: ['spoke with', 'spoke to', 'talked to', 'coffee', 'met with', 'chat with', 'conversation'] },
        { label: 'Shares something they learned', kw: ['learned', 'learnt', 'told me', 'mentioned', 'realized', 'realised', 'surprised'] },
        { label: 'Connects it to the role', kw: ['which is why', 'that is why', "that's why", 'so i', 'excited', 'this role', 'the team', 'drew me'] },
      ],
    },
    {
      id: 'bt-burning-ropes', title: 'Timing 45 minutes with two ropes',
      tracks: ['qt', 'qr'], topic: 'brainteasers', difficulty: 'easy',
      firms: [], round: 'Brain teaser', year: 2026, asked: 9,
      contributor: 'Classic', added: '2026-09-02',
      prompt: 'You have two ropes. Each takes exactly 60 minutes to burn, but they burn unevenly, so half a rope does not take 30 minutes. How do you measure exactly 45 minutes?',
      hint: 'What happens if you light a rope at both ends?',
      solution: tex`<p>Lighting a rope at both ends burns it in 30 minutes, whatever the unevenness.</p>
        <p>Light rope A at both ends and rope B at one end. When A finishes, 30 minutes have passed and B has 30 minutes left. Now light the other end of B: it burns out in 15 more minutes. <strong>Total: 45 minutes.</strong></p>`,
      followUps: ['How many distinct times can you measure with three ropes?'],
      keyPoints: [
        { label: 'Lights a rope at both ends', kw: ['both ends', 'two ends', 'each end'] },
        { label: 'Gets 30 minutes from the first rope', kw: ['30', 'thirty', 'half an hour'] },
        { label: 'Lights the second end of the other rope', kw: ['other end', 'second end', 'light the other', '15', 'fifteen'] },
      ],
    },
    {
      id: 'bt-coin-weighing', title: 'Find the fake coin in three weighings',
      tracks: ['qt', 'qr'], topic: 'brainteasers', difficulty: 'medium',
      firms: [], round: 'Brain teaser', year: 2026, asked: 7,
      contributor: 'Classic', added: '2026-09-01',
      prompt: 'You have 9 coins. One is fake and lighter than the others. With a balance scale, what is the fewest weighings that always finds the fake? Then: with 12 coins, where the fake may be heavier or lighter, can you do it in 3?',
      hint: 'Each weighing has three outcomes, not two.',
      solution: tex`<p><strong>9 coins: 2 weighings.</strong> Split into three groups of 3 and weigh two groups. The lighter side, or the group left off if they balance, holds the fake. Repeat with 1 vs 1 from that group.</p>
        <p>In general $k$ weighings separate $3^k$ coins when you know the fake is lighter. <strong>12 coins, heavier or lighter: yes, 3 weighings.</strong> There are 24 possibilities and $3^3 = 27 \ge 24$; start with 4 vs 4 and track which coins are "possibly heavy" or "possibly light".</p>`,
      followUps: ['What is the largest number of coins you can handle in 3 weighings if the fake may be heavy or light?'],
      keyPoints: [
        { label: 'Uses three outcomes per weighing', kw: ['three outcomes', 'three groups', '3 groups', 'balance', 'left off'] },
        { label: 'States the 3^k bound', kw: ['3^', 'power of 3', 'powers of three', '27'] },
        { label: 'Gets 2 weighings for 9 coins', kw: ['two weighings', '2 weighings', 'twice'] },
      ],
    },
    {
      id: 'bt-pirates', title: 'Five pirates split 100 gold coins',
      tracks: ['qt', 'qr'], topic: 'brainteasers', difficulty: 'hard',
      firms: [], round: 'Brain teaser', year: 2026, asked: 5,
      contributor: 'Classic', added: '2026-08-30',
      prompt: 'Five perfectly rational pirates, ranked 1 (most senior) to 5, split 100 coins. The most senior pirate proposes a split and everyone votes. With at least half the votes the split stands; otherwise the proposer is thrown overboard and the next pirate proposes. Pirates value their life first, then gold, then seeing others thrown overboard. What does pirate 1 propose?',
      hint: 'Solve it backwards, starting with only two pirates left.',
      solution: tex`<p>Work backwards. With pirates 4 and 5 left, 4 keeps all 100 (his own vote is half). With 3, 4, 5: pirate 3 offers 1 coin to 5, who would get nothing otherwise: (99, 0, 1).</p>
        <p>With 2–5: pirate 2 needs one more vote and buys pirate 4 with 1 coin: (99, 0, 1, 0). With all five: pirate 1 needs two more votes and buys pirates 3 and 5 with 1 coin each.</p>
        <p><strong>Pirate 1 proposes (98, 0, 1, 0, 1).</strong></p>`,
      followUps: ['What changes if a split needs a strict majority?'],
      keyPoints: [
        { label: 'Uses backward induction', kw: ['backward', 'backwards', 'induction', 'two pirates', 'last two'] },
        { label: 'Buys votes with one coin each', kw: ['one coin', '1 coin', 'a coin each'] },
        { label: 'Reaches 98, 0, 1, 0, 1', kw: ['98'] },
      ],
    },
    {
      id: 'bt-clock-angle', title: 'Angle between clock hands at 3:15',
      tracks: ['qt', 'st'], topic: 'brainteasers', difficulty: 'easy',
      firms: [], round: 'Brain teaser', year: 2026, asked: 8,
      contributor: 'Classic', added: '2026-08-28',
      prompt: 'What is the angle between the hour and minute hands of a clock at 3:15? How many times a day do the hands overlap?',
      hint: 'The hour hand moves too: half a degree per minute.',
      solution: tex`<p>The minute hand is at $90^\circ$. The hour hand starts at $90^\circ$ at 3:00 and moves $0.5^\circ$ per minute, so it is at $97.5^\circ$. <strong>The angle is $7.5^\circ$.</strong></p>
        <p>The minute hand gains $5.5^\circ$ per minute, so it laps the hour hand every $720/11$ minutes: <strong>22 overlaps a day</strong>, not 24.</p>`,
      followUps: ['At what exact time after 3:00 do the hands first overlap?'],
      keyPoints: [
        { label: 'Accounts for the moving hour hand', kw: ['half a degree', '0.5', 'moves', 'hour hand'] },
        { label: 'Gets 7.5 degrees', kw: ['7.5', 'seven and a half'] },
        { label: 'Gets 22 overlaps', kw: ['22', 'twenty-two', 'twenty two', '11 times'] },
      ],
    },
    {
      id: 'bt-two-eggs', title: 'Two eggs and a 100-floor building',
      tracks: ['qd', 'qr', 'qt'], topic: 'brainteasers', difficulty: 'medium',
      firms: [], round: 'Brain teaser', year: 2026, asked: 10,
      contributor: 'Classic', added: '2026-08-26',
      prompt: 'You have two identical eggs and a 100-floor building. An egg breaks if dropped from floor $F$ or higher. What is the fewest drops that always finds $F$ in the worst case?',
      hint: 'If the first egg breaks, the second must search floor by floor. Make every first-egg step "cost" the same.',
      solution: tex`<p>If the first drop is from floor $k$ and it breaks, the second egg needs up to $k-1$ more drops. So the gaps between first-egg drops should shrink by one each time: $k, k-1, k-2, \dots$</p>
        <p>We need $k + (k-1) + \dots + 1 = k(k+1)/2 \ge 100$, so $k = 14$. Drop from floors 14, 27, 39, 50, … <strong>Answer: 14 drops.</strong></p>`,
      followUps: ['How does the answer change with three eggs?'],
      keyPoints: [
        { label: 'Second egg searches linearly', kw: ['one by one', 'floor by floor', 'linear', 'each floor'] },
        { label: 'Shrinking steps / triangular numbers', kw: ['decreas', 'shrink', 'k(k+1)', 'triangular', 'minus one'] },
        { label: 'Gets 14', kw: ['14', 'fourteen'] },
      ],
    },
    {
      id: 'bt-bridge-torch', title: 'Four people cross a bridge at night',
      tracks: ['qt', 'qd'], topic: 'brainteasers', difficulty: 'medium',
      firms: [], round: 'Brain teaser', year: 2026, asked: 6,
      contributor: 'Classic', added: '2026-08-24',
      prompt: 'Four people must cross a bridge at night with one torch. At most two cross at a time, walking at the slower person’s pace, and the torch must be carried on every crossing. They take 1, 2, 5 and 10 minutes. What is the fastest total time?',
      hint: 'Send the two slowest across together.',
      solution: tex`<p>1 and 2 cross (2). 1 returns (1). 5 and 10 cross (10). 2 returns (2). 1 and 2 cross (2).</p>
        <p><strong>Total: 17 minutes.</strong> The naive plan of having 1 escort everyone takes 19.</p>`,
      followUps: ['When is escorting everyone with the fastest person actually optimal?'],
      keyPoints: [
        { label: 'Slowest two cross together', kw: ['5 and 10', 'slowest two', 'two slowest', 'together'] },
        { label: 'Gets 17 minutes', kw: ['17', 'seventeen'] },
      ],
    },
    {
      id: 'bt-hundred-prisoners-hats', title: 'Prisoners in a line with hats',
      tracks: ['qt', 'qr'], topic: 'brainteasers', difficulty: 'hard',
      firms: [], round: 'Brain teaser', year: 2026, asked: 4,
      contributor: 'Classic', added: '2026-08-22',
      prompt: '100 prisoners stand in a line, each wearing a red or blue hat. Each sees every hat in front of them but not their own or those behind. Starting at the back, each says "red" or "blue" aloud; those who name their own hat colour go free. They may agree a strategy beforehand. How many can they guarantee to save?',
      hint: 'The first speaker can pass on one bit of information.',
      solution: tex`<p>The last prisoner says "red" if they see an odd number of red hats, otherwise "blue". They have a 50% chance.</p>
        <p>Every later prisoner knows the parity, sees the hats in front and has heard the hats behind, so they can work out their own colour. <strong>99 are guaranteed to go free.</strong></p>`,
      followUps: ['How does this generalise to three hat colours?'],
      keyPoints: [
        { label: 'Uses parity', kw: ['parity', 'odd', 'even'] },
        { label: 'First speaker signals, others deduce', kw: ['signal', 'first', 'back of the line', 'deduce', 'work out'] },
        { label: 'Saves 99', kw: ['99', 'ninety-nine', 'ninety nine', 'all but one'] },
      ],
    },
    {
      id: 'bt-handshakes', title: 'Handshakes at a party',
      tracks: ['qt', 'st', 'risk'], topic: 'brainteasers', difficulty: 'easy',
      firms: [], round: 'Brain teaser', year: 2026, asked: 7,
      contributor: 'Classic', added: '2026-08-20',
      prompt: 'At a party, everyone shakes hands with everyone else exactly once. There are 66 handshakes. How many people are at the party?',
      hint: 'Count pairs.',
      solution: tex`<p>Each handshake is a pair of people, so $\binom{n}{2} = n(n-1)/2 = 66$, giving $n(n-1) = 132$. <strong>$n = 12$ people.</strong></p>`,
      followUps: ['Show that some two people at any party shook the same number of hands.'],
      keyPoints: [
        { label: 'Counts pairs: n(n-1)/2', kw: ['n choose 2', 'pairs', 'n(n-1)', 'combination'] },
        { label: 'Gets 12', kw: ['12', 'twelve'] },
      ],
    },
    {
      id: 'bt-wait-for-six', title: 'Rolling until you see a 6',
      tracks: ['qt', 'qr', 'st'], topic: 'brainteasers', difficulty: 'easy',
      firms: [], round: 'Brain teaser', year: 2026, asked: 8,
      contributor: 'Classic', added: '2026-12-11',
      prompt: 'You roll a fair six-sided die until a 6 comes up. On average, how many rolls does it take?',
      hint: 'Each roll is a success with probability 1/6. Or write an equation for the expected value.',
      solution: tex`<p>Let $E$ be the expected number of rolls. The first roll is a 6 with probability $1/6$; otherwise you are back where you started, one roll down:</p>
        <p>$$E = 1 + \tfrac{5}{6}E \;\Rightarrow\; E = 6.$$</p>
        <p>This is the mean of a geometric distribution, $1/p$. <strong>6 rolls.</strong></p>`,
      followUps: ['How many rolls on average until you have seen all six faces?'],
      keyPoints: [
        { label: 'Sets up E = 1 + (5/6)E or uses 1/p', kw: ['1/p', 'geometric', '5/6', 'recursive', 'equation'] },
        { label: 'Gets 6', kw: ['6', 'six'] },
      ],
    },
    {
      id: 'bt-two-heads-in-a-row', title: 'Flipping until two heads in a row',
      tracks: ['qt', 'qr', 'st'], topic: 'brainteasers', difficulty: 'medium',
      firms: [], round: 'Brain teaser', year: 2026, asked: 9,
      contributor: 'Classic', added: '2026-12-11',
      prompt: 'You flip a fair coin until you get two heads in a row. What is the expected number of flips?',
      hint: 'Condition on how the first one or two flips go.',
      solution: tex`<p>Let $E$ be the expected number of flips from the start.</p>
        <ul><li>First flip tails (prob $1/2$): you have used 1 flip and start over.</li>
        <li>Heads then tails (prob $1/4$): 2 flips used, start over.</li>
        <li>Heads then heads (prob $1/4$): done in 2 flips.</li></ul>
        <p>$$E = \tfrac12(1+E) + \tfrac14(2+E) + \tfrac14\cdot 2 \;\Rightarrow\; \tfrac14E = \tfrac32 \;\Rightarrow\; E = 6.$$</p>
        <p><strong>6 flips.</strong> (Waiting for heads then tails takes only 4. Ask why they differ.)</p>`,
      followUps: ['What about three heads in a row?', 'Why is HT faster on average than HH?'],
      keyPoints: [
        { label: 'Conditions on the first flips', kw: ['condition', 'first flip', 'tails', 'start over', 'recursion'] },
        { label: 'Gets 6', kw: ['6', 'six'] },
      ],
    },
    {
      id: 'bt-reroll-die', title: 'Roll a die, with one chance to reroll',
      tracks: ['qt', 'qr'], topic: 'brainteasers', difficulty: 'medium',
      firms: [], round: 'Brain teaser', year: 2026, asked: 11,
      contributor: 'Classic', added: '2026-12-11',
      prompt: 'You roll a die and are paid the number showing, in dollars. After seeing the first roll you may roll once more, but then you must take the second result. What is the game worth with the best strategy?',
      hint: 'Work backwards. What is the second roll worth on average?',
      solution: tex`<p>The second roll is worth $3.5$ on average. So keep the first roll if it beats $3.5$ (a 4, 5 or 6) and reroll otherwise.</p>
        <p>$$\tfrac36\cdot\tfrac{4+5+6}{3} + \tfrac36\cdot 3.5 = 2.5 + 1.75 = 4.25.$$</p>
        <p><strong>The game is worth 4.25 dollars.</strong></p>`,
      followUps: ['What if you get two rerolls?', 'How much would you pay to play?'],
      keyPoints: [
        { label: 'Works backwards from the last roll (3.5)', kw: ['3.5', 'backward', 'backwards', 'last roll'] },
        { label: 'Keeps 4, 5 or 6', kw: ['4, 5', 'four', 'keep', 'threshold', 'above 3.5'] },
        { label: 'Gets 4.25', kw: ['4.25', '17/4'] },
      ],
    },
    {
      id: 'bt-monty-hall', title: 'The Monty Hall problem',
      tracks: ['qt', 'qr', 'st', 'risk'], topic: 'brainteasers', difficulty: 'easy',
      firms: [], round: 'Brain teaser', year: 2026, asked: 10,
      contributor: 'Classic', added: '2026-12-11',
      prompt: 'There are three doors: a car is behind one and goats are behind the other two. You pick a door. The host, who knows where the car is, opens another door to show a goat, then offers to let you switch. Should you?',
      hint: 'What is the chance your first pick was right?',
      solution: tex`<p>Your first pick is right with probability $1/3$, and the host's action doesn't change that. The remaining $2/3$ now sits on the one other closed door.</p>
        <p><strong>Switch: you win with probability 2/3</strong> instead of 1/3.</p>`,
      followUps: ['What if the host opened a door at random and it happened to show a goat?', 'What about 100 doors with 98 opened?'],
      keyPoints: [
        { label: 'First pick wins 1/3 of the time', kw: ['1/3', 'one third'] },
        { label: 'Switch wins 2/3', kw: ['2/3', 'two thirds', 'switch'] },
        { label: 'Uses that the host knows', kw: ['host knows', 'knows where', 'information'] },
      ],
    },
    {
      id: 'bt-two-children', title: 'Two children, at least one a boy',
      tracks: ['qt', 'qr', 'st'], topic: 'brainteasers', difficulty: 'medium',
      firms: [], round: 'Brain teaser', year: 2026, asked: 7,
      contributor: 'Classic', added: '2026-12-11',
      prompt: 'A family has two children. You learn that at least one of them is a boy. What is the probability that both are boys?',
      hint: 'List the equally likely families.',
      solution: tex`<p>The equally likely families are BB, BG, GB, GG. "At least one boy" rules out GG, leaving three, of which one is BB.</p>
        <p><strong>1/3.</strong> (If instead you are told the <em>older</em> child is a boy, the answer is 1/2.)</p>`,
      followUps: ['What if you meet one of the children at random and it is a boy?'],
      keyPoints: [
        { label: 'Lists BB, BG, GB, GG', kw: ['bb', 'bg', 'gb', 'gg', 'four'] },
        { label: 'Gets 1/3', kw: ['1/3', 'one third'] },
      ],
    },
    {
      id: 'bt-ants-triangle', title: 'Three ants on a triangle',
      tracks: ['qt', 'qr', 'st'], topic: 'brainteasers', difficulty: 'easy',
      firms: [], round: 'Brain teaser', year: 2026, asked: 6,
      contributor: 'Classic', added: '2026-12-11',
      prompt: 'Three ants sit on the corners of a triangle. Each picks a direction at random and walks along an edge. What is the probability that no two ants collide?',
      hint: 'When do they avoid each other?',
      solution: tex`<p>There are $2^3 = 8$ equally likely choices. The ants only avoid each other if all walk clockwise or all walk anticlockwise: 2 cases.</p>
        <p><strong>2/8 = 1/4.</strong> With $n$ ants on an $n$-gon it is $2/2^n$.</p>`,
      followUps: ['What about n ants on an n-sided polygon?'],
      keyPoints: [
        { label: 'Counts 8 outcomes', kw: ['8', 'eight', '2^3'] },
        { label: 'All same direction', kw: ['same direction', 'clockwise'] },
        { label: 'Gets 1/4', kw: ['1/4', 'quarter', '25%'] },
      ],
    },
    {
      id: 'bt-broken-stick', title: 'Breaking a stick into a triangle',
      tracks: ['qr', 'qt', 'st'], topic: 'brainteasers', difficulty: 'hard',
      firms: [], round: 'Brain teaser', year: 2026, asked: 6,
      contributor: 'Classic', added: '2026-12-11',
      prompt: 'You break a stick at two points chosen uniformly at random. What is the probability that the three pieces can form a triangle?',
      hint: 'A triangle needs every piece to be shorter than half the stick.',
      solution: tex`<p>Take the stick as $[0,1]$ and the break points as $x, y$ uniform on the unit square. The pieces form a triangle exactly when no piece is longer than $1/2$.</p>
        <p>For $x &lt; y$ that means $x &lt; \tfrac12$, $y &gt; \tfrac12$ and $y - x &lt; \tfrac12$: a triangle of area $1/8$. The case $y &lt; x$ gives another $1/8$.</p>
        <p><strong>1/4.</strong></p>`,
      followUps: ['What if you break the stick once, then break the longer piece at random?'],
      keyPoints: [
        { label: 'Each piece under half', kw: ['half', '1/2', 'triangle inequality'] },
        { label: 'Uses the unit square', kw: ['unit square', 'area', 'geometric'] },
        { label: 'Gets 1/4', kw: ['1/4', 'quarter', '25%'] },
      ],
    },
    {
      id: 'bt-birthday', title: 'The birthday problem',
      tracks: ['qt', 'qr', 'st', 'risk'], topic: 'brainteasers', difficulty: 'easy',
      firms: [], round: 'Brain teaser', year: 2026, asked: 8,
      contributor: 'Classic', added: '2026-12-11',
      prompt: 'How many people do you need in a room for the chance that two share a birthday to be more than 50%?',
      hint: 'Work out the chance that everyone has a different birthday.',
      solution: tex`<p>The chance all $n$ birthdays differ is $\prod_{k=0}^{n-1}\frac{365-k}{365} \approx e^{-n(n-1)/730}$.</p>
        <p>This drops below $1/2$ when $n(n-1)/730 &gt; \ln 2$, i.e. $n(n-1) &gt; 506$. <strong>23 people</strong> (about 50.7%).</p>`,
      followUps: ['How many people until someone shares your birthday?'],
      keyPoints: [
        { label: 'Uses the complement (all different)', kw: ['complement', 'all different', 'no two', 'distinct'] },
        { label: 'Gets 23', kw: ['23', 'twenty-three', 'twenty three'] },
      ],
    },
    {
      id: 'bt-coupon-die', title: 'Rolling until you see every face',
      tracks: ['qr', 'qt', 'st'], topic: 'brainteasers', difficulty: 'medium',
      firms: [], round: 'Brain teaser', year: 2026, asked: 7,
      contributor: 'Classic', added: '2026-12-11',
      prompt: 'You roll a fair die until each of the six faces has appeared at least once. What is the expected number of rolls?',
      hint: 'Split the wait into stages: the wait for a new face when you have seen k faces.',
      solution: tex`<p>With $k$ faces seen, a new face comes up with probability $(6-k)/6$, so that stage takes $6/(6-k)$ rolls on average.</p>
        <p>$$E = \tfrac66 + \tfrac65 + \tfrac64 + \tfrac63 + \tfrac62 + \tfrac61 = 6\left(1 + \tfrac12 + \cdots + \tfrac16\right) = 14.7.$$</p>
        <p><strong>14.7 rolls.</strong> This is the coupon collector problem.</p>`,
      followUps: ['Roughly how does this grow for an n-sided die?'],
      keyPoints: [
        { label: 'Splits into geometric stages', kw: ['stage', 'geometric', '6/5', 'new face'] },
        { label: 'Harmonic sum', kw: ['harmonic', '1 + 1/2', 'coupon'] },
        { label: 'Gets 14.7', kw: ['14.7', '147/10'] },
      ],
    },
    {
      id: 'bt-trailing-zeros', title: 'Zeros at the end of 100!',
      tracks: ['qt', 'qd'], topic: 'brainteasers', difficulty: 'easy',
      firms: [], round: 'Brain teaser', year: 2026, asked: 6,
      contributor: 'Classic', added: '2026-12-11',
      prompt: 'How many zeros are at the end of 100 factorial (100 × 99 × … × 1)?',
      hint: 'Each trailing zero needs a factor of 10 = 2 × 5. Which factor is scarcer?',
      solution: tex`<p>There are far more 2s than 5s, so count factors of 5: $\lfloor 100/5 \rfloor + \lfloor 100/25 \rfloor = 20 + 4$.</p>
        <p><strong>24 zeros.</strong></p>`,
      followUps: ['How many trailing zeros does 1000! have?'],
      keyPoints: [
        { label: 'Counts factors of 5', kw: ['5', 'five', 'fives'] },
        { label: 'Includes 25, 50, 75, 100 twice', kw: ['25', 'twice', 'extra'] },
        { label: 'Gets 24', kw: ['24', 'twenty-four', 'twenty four'] },
      ],
    },
    {
      id: 'bt-poisoned-wine', title: 'One poisoned bottle in 1000',
      tracks: ['qt', 'qd', 'qr'], topic: 'brainteasers', difficulty: 'medium',
      firms: [], round: 'Brain teaser', year: 2026, asked: 8,
      contributor: 'Classic', added: '2026-12-11',
      prompt: 'One of 1000 bottles of wine is poisoned. Anyone who drinks even a drop shows symptoms in exactly 24 hours. You have 24 hours. What is the smallest number of testers you need to find the bottle?',
      hint: 'Each tester gives one yes-or-no answer. How many answers do you need?',
      solution: tex`<p>Number the bottles 0 to 999 in binary, which needs 10 bits since $2^{10} = 1024 \ge 1000$. Tester $i$ drinks from every bottle whose bit $i$ is 1.</p>
        <p>After 24 hours, the testers who show symptoms spell out the poisoned bottle's number in binary. <strong>10 testers.</strong></p>`,
      followUps: ['What if you have two rounds of 24 hours?', 'What if two bottles are poisoned?'],
      keyPoints: [
        { label: 'Uses binary labels', kw: ['binary', 'bit', 'bits'] },
        { label: '2^10 = 1024', kw: ['1024', '2^10', 'log'] },
        { label: 'Gets 10', kw: ['10', 'ten'] },
      ],
    },
    {
      id: 'bt-three-switches', title: 'Three switches, one bulb',
      tracks: ['qt', 'qr', 'qd', 'risk', 'st', 'struct', 'am'], topic: 'brainteasers', difficulty: 'easy',
      firms: [], round: 'Brain teaser', year: 2026, asked: 5,
      contributor: 'Classic', added: '2026-12-11',
      prompt: 'Three switches outside a closed room control one bulb inside. You can flip the switches as you like, but you may enter the room only once. How do you find which switch controls the bulb?',
      hint: 'A bulb gives you more than on or off.',
      solution: tex`<p>Turn switch 1 on for a few minutes, then turn it off and turn switch 2 on. Go in.</p>
        <p><strong>On: switch 2. Off but warm: switch 1. Off and cold: switch 3.</strong></p>`,
      followUps: ['How would you do it with four switches?'],
      keyPoints: [
        { label: 'Uses the heat of the bulb', kw: ['warm', 'hot', 'heat'] },
        { label: 'Leaves one switch on for a while', kw: ['few minutes', 'wait', 'for a while'] },
      ],
    },
    {
      id: 'bt-mislabelled-boxes', title: 'Three mislabelled boxes of fruit',
      tracks: ['qt', 'qr', 'qd', 'risk', 'st', 'struct', 'am'], topic: 'brainteasers', difficulty: 'easy',
      firms: [], round: 'Brain teaser', year: 2026, asked: 6,
      contributor: 'Classic', added: '2026-12-11',
      prompt: 'Three boxes are labelled "Apples", "Oranges" and "Apples and oranges". Every label is wrong. You may take one fruit from one box without looking inside. How do you label all three boxes correctly?',
      hint: 'Which box can you be sure is not mixed?',
      solution: tex`<p>Take a fruit from the box labelled "Apples and oranges". Its label is wrong, so it holds only one kind: the fruit you draw tells you which.</p>
        <p>Say it is an apple. The box labelled "Oranges" can't be oranges and can't be apples now, so it is mixed. The last box is oranges. <strong>One draw is enough.</strong></p>`,
      followUps: [],
      keyPoints: [
        { label: 'Draws from the "mixed" box', kw: ['mixed', 'apples and oranges', 'both'] },
        { label: 'Deduces the other two', kw: ['deduce', 'remaining', 'must be', 'therefore'] },
      ],
    },
    {
      id: 'bt-two-guards', title: 'Two doors, two guards',
      tracks: ['qt', 'qr', 'qd', 'risk', 'st', 'struct', 'am'], topic: 'brainteasers', difficulty: 'medium',
      firms: [], round: 'Brain teaser', year: 2026, asked: 5,
      contributor: 'Classic', added: '2026-12-11',
      prompt: 'Two doors: one leads out, one does not. One guard always tells the truth and the other always lies, but you do not know which is which. You may ask one guard one yes-or-no question. What do you ask?',
      hint: 'Make both guards give the same answer.',
      solution: tex`<p>Point at a door and ask either guard: <em>"If I asked the other guard whether this door leads out, would he say yes?"</em></p>
        <p>The truthful guard reports the liar's false answer; the liar lies about the truthful guard's true answer. Either way the reply is wrong. <strong>Do the opposite of what they say.</strong></p>`,
      followUps: ['Can you find a question whose answer you can take at face value?'],
      keyPoints: [
        { label: 'Asks about the other guard', kw: ['other guard', 'would he say', 'would the other'] },
        { label: 'Takes the opposite answer', kw: ['opposite', 'other door', 'reverse'] },
      ],
    },
    {
      id: 'bt-rope-around-earth', title: 'A rope around the Earth',
      tracks: ['qt', 'qr', 'qd'], topic: 'brainteasers', difficulty: 'easy',
      firms: [], round: 'Brain teaser', year: 2026, asked: 4,
      contributor: 'Classic', added: '2026-12-11',
      prompt: 'A rope is tied tightly around the equator. You add 1 metre to its length and lift it evenly all the way round. How high off the ground is it?',
      hint: 'Compare the two circumferences.',
      solution: tex`<p>$2\pi(R + h) = 2\pi R + 1$, so $h = 1/(2\pi) \approx 0.16$ m.</p>
        <p><strong>About 16 cm</strong>, whatever the size of the planet.</p>`,
      followUps: ['What if you pull the rope up at a single point instead?'],
      keyPoints: [
        { label: 'Sets up 2π(R+h) = 2πR + 1', kw: ['2pi', '2π', 'circumference'] },
        { label: 'Gets about 16 cm', kw: ['16', '0.16', '1/(2pi)', '1/2π'] },
        { label: 'Notes it does not depend on R', kw: ['independent', 'does not depend', "doesn't depend", 'any size'] },
      ],
    },
    {
      id: 'bt-russian-roulette', title: 'Spin again or not?',
      tracks: ['qt', 'qr', 'st', 'risk'], topic: 'brainteasers', difficulty: 'medium',
      firms: [], round: 'Brain teaser', year: 2026, asked: 7,
      contributor: 'Classic', added: '2026-12-11',
      prompt: 'A six-chamber revolver has two bullets in adjacent chambers. The cylinder is spun and the first pull of the trigger is empty. Before the next pull, is it better to spin the cylinder again or not?',
      hint: 'Given an empty chamber, where in the cycle could you be?',
      solution: tex`<p>Of the four empty chambers, exactly one is followed by a bullet. So without spinning, the next chamber is empty with probability $3/4$.</p>
        <p>Spinning gives $4/6 = 2/3$. <strong>Don't spin: 3/4 beats 2/3.</strong></p>`,
      followUps: ['What if the two bullets were not next to each other?'],
      keyPoints: [
        { label: 'Not spinning: 3/4', kw: ['3/4', 'three quarters', '75%'] },
        { label: 'Spinning: 2/3', kw: ['2/3', '4/6', 'two thirds'] },
        { label: "Don't spin", kw: ["don't spin", 'do not spin', 'not spin', 'pull again'] },
      ],
    },
  ];

  const experiences = [
    { firm: 'rbc', role: 'Quantitative Trader Intern', track: 'qt', year: 2026, outcome: 'offer', rounds: 3, weeks: 5, author: 'MMF ’26',
      summary: "The OA was harder than any practice test I'd done. The phone screen was fast-paced EV questions. The market-making game at the superday was the highlight. They care far more about consistency than about getting lucky." },
    { firm: 'td', role: 'Structuring Analyst', track: 'struct', year: 2026, outcome: 'offer', rounds: 3, weeks: 6, author: 'MMF ’26',
      summary: 'Video interview was purely behavioural. First round covered digital options and autocallables in depth. At the superday they asked me to design a product for a client who is bearish on rates.' },
    { firm: 'polar', role: 'Quantitative Researcher', track: 'qr', year: 2025, outcome: 'rejected', rounds: 4, weeks: 7, author: 'MMF ’25',
      summary: "Take-home went well, but the technical round on the Ornstein–Uhlenbeck process caught me out. Learn the OU MLE derivation properly. They expected me to derive it on the spot." },
    { firm: 'bmo', role: 'Market Risk Analyst', track: 'risk', year: 2026, outcome: 'progress', rounds: 4, weeks: 4, author: 'MMF ’26',
      summary: 'The technical panel was a case: a desk breaches its VaR limit, so what do you check first? Structure mattered more than the final answer. Waiting on the final round.' },
    { firm: 'cppib', role: 'Total Fund Management Analyst', track: 'am', year: 2025, outcome: 'offer', rounds: 3, weeks: 8, author: 'MMF ’25',
      summary: 'The case presentation was a 60/40 versus risk-parity debate with a liability twist. They loved that I tied everything back to funded-status volatility.' },
    { firm: 'scotia', role: 'Software Engineer – Trading Systems', track: 'qd', year: 2025, outcome: 'withdrew', rounds: 2, weeks: 3, author: 'MMF ’25',
      summary: 'C++ questions on move semantics and cache-friendly data structures, then a low-latency order-book design. I withdrew after accepting another offer.' },
  ];

  const books = [
    { title: 'A Practical Guide to Quantitative Finance Interviews', author: 'Xinfeng Zhou', tag: 'Interview prep', color: '#1E3A8A', why: 'The "green book". Covers brainteasers, probability, stochastic calculus and finance questions, all in interview format.' },
    { title: 'Heard on the Street', author: 'Timothy Falcon Crack', tag: 'Interview prep', color: '#7C2D12', why: 'Classic collection of quantitative interview questions with detailed solutions.' },
    { title: 'Quant Job Interview Questions and Answers', author: 'Joshi, Denson & Downes', tag: 'Interview prep', color: '#14532D', why: 'Strong on derivatives pricing and C++. Good for structuring and quant-dev roles.' },
    { title: 'Fifty Challenging Problems in Probability', author: 'Frederick Mosteller', tag: 'Probability', color: '#581C87', why: 'Short, elegant problems. Do one a day in the months before interview season.' },
    { title: 'Stochastic Calculus for Finance II', author: 'Steven Shreve', tag: 'Theory', color: '#0F766E', why: 'The standard reference for continuous-time models. Revisit the Itô and Girsanov chapters.' },
    { title: 'Options, Futures, and Other Derivatives', author: 'John C. Hull', tag: 'Markets', color: '#9F1239', why: 'Essential for S&T, structuring and risk interviews: product mechanics and intuition.' },
    { title: 'Active Portfolio Management', author: 'Grinold & Kahn', tag: 'Buy-side', color: '#334155', why: 'Factor models, alpha and the fundamental law. Key for asset-management roles.' },
    { title: 'Cracking the Coding Interview', author: 'Gayle Laakmann McDowell', tag: 'Coding', color: '#A16207', why: 'Data structures and algorithms practice for quant-dev and coding rounds.' },
  ];

  const roadmaps = {
    qr: { title: 'Quant Research', summary: 'Depth beats breadth. Expect derivations at the whiteboard and probing questions on your research.', phases: [
      { when: 'Weeks 1–2', title: 'Probability core', items: ['Conditioning & recursion', 'Common distributions & their moments', 'Green book, chapter 4'] },
      { when: 'Weeks 3–4', title: 'Stochastic calculus', items: ["Itô's lemma fluency", 'Martingales & stopping times', 'Girsanov & change of measure'] },
      { when: 'Weeks 5–6', title: 'Stats & ML', items: ['Regression assumptions & diagnostics', 'Bias–variance, regularisation', 'Backtest overfitting'] },
      { when: 'Week 7+', title: 'Research story', items: ['Two-minute pitch of your MMF project', 'Defend every modelling choice', 'Mock interviews with peers'] },
    ] },
    qt: { title: 'Quant Trading', summary: 'Speed, expected value and composure under uncertainty. Practise out loud every day.', phases: [
      { when: 'Daily', title: 'Mental math', items: ['10 minutes on the Drills tab', 'Fractions ↔ decimals table', 'Estimation shortcuts'] },
      { when: 'Weeks 1–3', title: 'EV & probability', items: ['Dice, coins and card games', 'Optimal stopping', 'Kelly criterion basics'] },
      { when: 'Weeks 4–5', title: 'Market making', items: ['Quoting bid/ask on unknowns', 'Updating on fills', 'Inventory risk'] },
      { when: 'Week 6+', title: 'Simulation', items: ['Betting games with friends', 'AI mock interviews', 'Review every mistake'] },
    ] },
    qd: { title: 'Quant Development', summary: 'Strong CS fundamentals, plus enough finance to talk to traders.', phases: [
      { when: 'Weeks 1–3', title: 'DS & algorithms', items: ['Heaps, hash maps, trees', 'Two pointers & sliding windows', '50 medium LeetCode problems'] },
      { when: 'Weeks 4–5', title: 'Language depth', items: ['C++: RAII, move semantics, templates', 'Python: generators, numpy vectorisation', 'Memory & cache behaviour'] },
      { when: 'Week 6', title: 'Systems', items: ['Order-book design', 'Concurrency basics', 'Latency trade-offs'] },
      { when: 'Week 7+', title: 'Finance layer', items: ['Pricing a vanilla option in code', 'Monte Carlo variance reduction', 'Mock coding rounds'] },
    ] },
    risk: { title: 'Risk Management', summary: 'Know your measures cold, understand regulation, and show sound judgement in cases.', phases: [
      { when: 'Weeks 1–2', title: 'Risk measures', items: ['VaR (historical, parametric, MC)', 'Expected Shortfall & coherence', 'Backtesting'] },
      { when: 'Weeks 3–4', title: 'Products & Greeks', items: ['Options Greeks & P&L explain', 'Duration, convexity, DV01', 'Credit basics: PD, LGD, EAD'] },
      { when: 'Week 5', title: 'Regulation', items: ['Basel III / FRTB headlines', 'Stress testing', 'Model risk (SR 11-7 / E-23)'] },
      { when: 'Week 6+', title: 'Cases', items: ['Limit-breach scenarios', '"Why risk?" story', 'Mock panels'] },
    ] },
    st: { title: 'Sales & Trading', summary: 'Markets fluency and personality. Read the news daily and have opinions.', phases: [
      { when: 'Daily', title: 'Market journal', items: ['Three lines: what moved and why', 'Track key levels (rates, FX, equities)', 'Central-bank calendar'] },
      { when: 'Weeks 1–2', title: 'Product knowledge', items: ['Bonds, swaps, FX forwards', 'Options & Greeks intuition', 'Repo & funding'] },
      { when: 'Weeks 3–4', title: 'Pitch a trade', items: ['Thesis → instrument → risk', 'Prepare two ideas you can defend', 'Know what would prove you wrong'] },
      { when: 'Week 5+', title: 'Fit & networking', items: ['Coffee chats with alumni', 'Desk-specific questions', 'Superday stamina'] },
    ] },
    struct: { title: 'Structuring', summary: 'Payoff design, replication and the hedging consequences for the desk.', phases: [
      { when: 'Weeks 1–2', title: 'Vanilla foundations', items: ['Black–Scholes inside out', 'Put–call parity & replication', 'Vol surface & skew'] },
      { when: 'Weeks 3–4', title: 'Exotics', items: ['Digitals, barriers, autocallables', 'Static vs dynamic hedging', 'Pin and gap risk'] },
      { when: 'Week 5', title: 'Client solutions', items: ['Design a product for a view', 'Principal protection', 'Pricing intuition without a model'] },
      { when: 'Week 6+', title: 'Practice', items: ['Whiteboard payoff diagrams', 'Explain to a non-quant', 'Mock interviews'] },
    ] },
    am: { title: 'Asset Management', summary: 'Portfolio construction, factor thinking and a long-horizon mindset.', phases: [
      { when: 'Weeks 1–2', title: 'Portfolio theory', items: ['Mean–variance & its failures', 'Risk parity & risk budgeting', 'Sharpe, IR, the fundamental law'] },
      { when: 'Weeks 3–4', title: 'Factors', items: ['Fama–French & beyond', 'Factor exposures & attribution', 'Backtest hygiene'] },
      { when: 'Week 5', title: 'Liabilities', items: ['ALM & funded status', 'Pension fund models', 'Private-asset smoothing'] },
      { when: 'Week 6+', title: 'Case prep', items: ['Asset-allocation case', '10-minute presentation', 'Mock Q&A'] },
    ] },
  };

  const checklist = [
    'Re-read the job description and map each line to one of your stories',
    'Prepare three questions for the interviewer that show research',
    'Two-minute "walk me through your resume" rehearsed out loud',
    'Mental-math warm-up (5 minutes) right before the call',
    'Pen, paper and a quiet room, with camera and mic tested',
    'Know the firm: products, recent news, office culture',
    'Be ready to mention one conversation you have had with someone at the firm',
    'Write down every question asked straight after, then contribute it here',
  ];

  const frameworks = [
    { tag: 'STAR', name: 'Behavioural stories', body: 'Situation → Task → Action → Result. Spend most of the time on the Action. Close with what you learned.' },
    { tag: 'CLAR', name: 'Technical problems', body: 'Clarify the question → lay out an approach → assume and compute → review for sanity and edge cases. Talk the whole way through.' },
    { tag: 'TIRE', name: 'Pitch a trade', body: 'Thesis → instrument → risk/reward → exit plan. Always say what would make you wrong.' },
    { tag: 'PPF', name: 'Tell me about yourself', body: 'Present → past → future in 90 seconds. End on why this role is the natural next step.' },
    { tag: 'WIA', name: 'Coffee-chat intro', body: "Who you are → what interests you about their work → what you're hoping to learn. 30 seconds, then let them talk." },
  ];

  // "Start here" game plan. Placeholder timing based on a typical MMF calendar
  // (classes from September, internship the following summer, final term in the fall).
  // Month indices count from June before the program starts: 0 = Jun (year 1) … 18 = Dec (year 2).
  const startHere = {
    phases: [
      { label: 'Before MMF', from: 0, to: 2 },
      { label: 'Term 1', from: 3, to: 6 },
      { label: 'Term 2', from: 7, to: 10 },
      { label: 'Summer internship', from: 11, to: 14 },
      { label: 'Final term', from: 15, to: 18 },
    ],
    lanes: [
      { group: 'Internship recruiting', kind: 'intern', rows: [
        { label: 'Banks & trading firms: apply', from: 2, to: 4, text: 'Applications open' },
        { label: 'Banks & trading firms: interview', from: 3, to: 7, text: 'Online tests → first rounds → superdays' },
        { label: 'Pensions & asset managers: apply', from: 7, to: 9, text: 'Applications open' },
        { label: 'Pensions & asset managers: interview', from: 8, to: 10, text: 'Interviews & offers' },
        { label: 'Your internship', from: 11, to: 14, text: 'Earn the return offer' },
      ] },
      { group: 'Full-time recruiting', kind: 'ft', rows: [
        { label: 'Return-offer decisions', from: 14, to: 16, text: 'Decide' },
        { label: 'Full-time applications', from: 14, to: 16, text: 'Apply' },
        { label: 'Full-time interviews & offers', from: 15, to: 18, text: 'Interviews & offers' },
      ] },
    ],

    // Plain-language summary of the two cycles, shown above the timeline.
    cycles: [
      { kind: 'intern', title: 'Internship recruiting', sub: 'For the summer after Term 2', rows: [
        ['Banks & trading firms', 'Apply Aug – Oct of Term 1'],
        ['Pensions & asset managers', 'Apply Jan – Mar of Term 2'],
        ['Offers', 'Oct – Apr'],
        ['Internship starts', 'May'],
      ] },
      { kind: 'ft', title: 'Full-time recruiting', sub: 'For the role you start after graduating', rows: [
        ['Return offer', 'Decide Aug – Oct, near the end of your internship'],
        ['No return offer?', 'Apply Aug – Oct of your final term'],
        ['Offers', 'Sep – Dec'],
        ['Role starts', 'After you graduate'],
      ] },
    ],

    // The step-by-step plan. `at` = month indices the step covers (used for "right now").
    steps: [
      { at: [0, 2], when: 'June – August, before MMF', title: 'Get oriented', actions: [
        { tag: 'industry', text: 'Read about each track and shortlist two that interest you', link: '#/placements', cta: 'See where grads land' },
        { tag: 'resume', text: 'Rewrite your resume as one page in a finance format' },
        { tag: 'network', text: 'Polish your LinkedIn and list 30 MMF alumni at firms you like', link: '#/networking', cta: 'Networking guide' },
        { tag: 'prep', text: 'Start ten minutes a day of mental math and probability', link: '#/drills', cta: 'Drills' },
      ] },
      { at: [3, 3], when: 'September, Term 1', title: 'Choose your focus', key: true, actions: [
        { tag: 'industry', text: 'Pick a primary track by the end of September, plus one backup', key: true, link: '#/resources', cta: 'Study plans' },
        { tag: 'resume', text: 'Tailor your resume to that track and get it reviewed by a second-year', key: true },
        { tag: 'network', text: 'Book coffee chats with alumni in your track before bank deadlines', link: '#/networking', cta: 'Templates' },
        { tag: 'network', text: 'Go to firm info sessions and follow up with people you meet' },
      ] },
      { at: [4, 5], when: 'October – November, Term 1', title: 'Apply to banks and trading firms', key: true, actions: [
        { tag: 'apply', text: 'Submit bank and trading-firm internship applications. Many close by the end of October', key: true, link: '#/firms', cta: 'Recruiting calendar' },
        { tag: 'prep', text: 'Practise for online assessments and first rounds every day', link: '#/interview', cta: 'Mock interview' },
        { tag: 'network', text: 'Ask for referrals from people you have spoken with, once you apply' },
        { tag: 'prep', text: 'Log every application and conversation in one place', link: '#/networking', cta: 'Outreach tracker' },
      ] },
      { at: [6, 7], when: 'December – January', title: 'Superdays, offers and buy-side', actions: [
        { tag: 'offer', text: 'Superdays and offers from banks. Check each offer deadline before you reply' },
        { tag: 'apply', text: 'Pension and asset-manager internship applications open. Apply early', key: true },
        { tag: 'network', text: 'Reach out to pension and asset-management alumni' },
      ] },
      { at: [8, 10], when: 'February – April, Term 2', title: 'Close out internship recruiting', actions: [
        { tag: 'prep', text: 'Prepare for case-style and technical interviews at pensions and asset managers', link: '#/questions', cta: 'Question bank' },
        { tag: 'apply', text: 'No offer yet? Look at off-cycle roles, smaller firms and research positions. Keep going' },
        { tag: 'prep', text: 'Brush up on the tools your internship will use (Python, Excel, SQL)' },
      ] },
      { at: [11, 14], when: 'May – August, internship', title: 'Turn the internship into an offer', key: true, actions: [
        { tag: 'offer', text: 'Treat the internship as a four-month interview. Ask for feedback at the midpoint', key: true },
        { tag: 'network', text: 'Meet people on other teams. Full-time referrals start here' },
        { tag: 'apply', text: 'Full-time applications open in August. Apply as a backup even if you expect a return offer' },
      ] },
      { at: [15, 18], when: 'September – December, final term', title: 'Land the full-time role', key: true, actions: [
        { tag: 'offer', text: 'Decide on your return offer before its deadline, often September or October', key: true },
        { tag: 'apply', text: 'Full-time interviews and offers at banks, trading firms and funds', link: '#/firms', cta: 'Firm directory' },
        { tag: 'network', text: 'Share your questions and placement so the next cohort benefits', link: '#/contribute', cta: 'Contribute' },
      ] },
    ],

    // Approximate application windows. "Rolling" = hires through the year.
    windows: [
      { area: 'Sales & trading, structuring (banks)', intern: 'Aug – Oct', ft: 'Aug – Oct', note: 'Superdays often by November' },
      { area: 'Risk & model validation (banks)', intern: 'Sep – Nov', ft: 'Aug – Nov', note: 'Structured campus programs' },
      { area: 'Quant trading & market makers', intern: 'Aug – Oct', ft: 'Aug – Oct', note: 'Online tests come first' },
      { area: 'Quant research (hedge funds)', intern: 'Rolling, Sep – Jan', ft: 'Rolling', note: 'Take-home cases are common' },
      { area: 'Pensions & asset managers', intern: 'Jan – Mar', ft: 'Oct – Feb', note: 'Often off-cycle as well' },
      { area: 'Insurance', intern: 'Nov – Feb', ft: 'Oct – Jan', note: 'ALM and risk roles' },
    ],

    mistakes: [
      { title: 'Networking too late', body: 'By October, bank applications are already closing. Start conversations in September.' },
      { title: 'One resume for everything', body: 'A trading desk and a pension fund read resumes differently. Tailor one for each track.' },
      { title: 'Assuming everyone hires in the fall', body: 'Pensions and asset managers recruit in winter. Plan for two waves, not one.' },
      { title: 'Ignoring offer deadlines', body: 'Know when each offer expires. Ask politely for more time if you need it.' },
      { title: 'Stopping after the first rejection', body: 'Off-cycle and spring roles keep coming up. Many students land their role late.' },
    ],
  };

  // Networking guide. Placeholder advice written for the design; alumni submissions replace it.
  const networking = {
    // Where networking moves the needle most. impact: 3 = critical, 2 = high/medium, 1 = lower.
    impact: [
      { area: 'Sales & Trading', tracks: ['st'], impact: 3, label: 'Critical',
        why: "Desks hire people they already know. Many superday spots go to candidates someone on the floor can vouch for." },
      { area: 'Structuring', tracks: ['struct'], impact: 3, label: 'High',
        why: 'Small teams that hire for fit and communication. A referral gets your resume read by the desk, not just HR.' },
      { area: 'Pensions & asset management', tracks: ['am'], impact: 3, label: 'High',
        why: "Teams are small and hiring is often off-cycle. Conversations tell you about roles before they're posted." },
      { area: 'Risk & model validation', tracks: ['risk'], impact: 2, label: 'Medium',
        why: 'Hiring runs through structured campus programs, but a referral can move your resume to the top of the pile.' },
      { area: 'Quant research', tracks: ['qr'], impact: 2, label: 'Medium',
        why: 'The technical bar decides the offer. Networking gets you the first interview and a sense of what the team works on.' },
      { area: 'Quant trading & development', tracks: ['qt', 'qd'], impact: 1, label: 'Lower',
        why: "Online assessments screen first and results matter most. Network for insight and referrals, not to skip the tests." },
    ],

    timeline: [
      { when: 'Before September', title: 'Get set up', items: ['Update your LinkedIn headline and photo', 'List 30 MMF alumni at firms you like', 'Write and rehearse a 30-second intro'] },
      { when: 'September – October', title: 'Bank season', items: ['Coffee chats with S&T and structuring alumni before applications close', 'Go to firm info sessions and ask one good question', 'Aim for two or three chats a week'] },
      { when: 'November – December', title: 'Buy-side and follow-ups', items: ['Reach out to pension and asset-management alumni', 'Send a short update to everyone you met in the fall', 'Ask about off-cycle and January roles'] },
      { when: 'January – April', title: 'Pension & AM recruiting', items: ['Keep one or two chats a week going', 'Ask for referrals once you apply', 'Prepare for case-style interviews with people on the team'] },
      { when: 'Summer internship', title: 'Network inside', items: ['Meet people on adjacent teams, not just your own', 'Return offers and full-time referrals start here', 'Thank everyone who helped you get the internship'] },
    ],

    templates: [
      { id: 'linkedin', name: 'LinkedIn connection note', when: 'First contact. LinkedIn caps notes at 300 characters.',
        body: "Hi {Name}, I'm a Master of Mathematical Finance student at UofT and saw you moved from the program to {Team} at {Firm}. I'm exploring {area} and would really value 15 minutes of your perspective whenever suits you. Thanks!",
        tips: ['Mention the MMF connection in the first line', 'Ask for a specific, small amount of time', 'No attachments and no resume'] },
      { id: 'email', name: 'Cold email to an alum', when: 'When you have their work email or want more room than LinkedIn allows.',
        subject: 'UofT MMF student: 15 minutes on {Team}?',
        body: "Hi {Name},\n\nI'm a first-year student in UofT's Master of Mathematical Finance program. I came across your profile while researching {Firm}'s {Team} team and noticed you were in the MMF {cohort} cohort.\n\nI'm particularly interested in {specific aspect}, and I'd be grateful for 15 to 20 minutes to hear how you got there and what the work looks like day to day. I'm flexible around your schedule and happy to do a call or meet near your office.\n\nThank you for considering it,\n{Your name}\nMMF ’27 · {LinkedIn URL}",
        tips: ['Keep it under 120 words', 'One specific reason you chose them', 'Make saying yes easy: short, flexible, local'] },
      { id: 'followup', name: 'Follow-up after no reply', when: 'One week after your first message. Send once, then move on.',
        body: "Hi {Name}, just bumping this in case it got buried. I know things are busy around {event or quarter-end}. If a short call isn't possible, no worries at all. Thanks again, {Your name}",
        tips: ['Wait at least five business days', 'Reply in the same thread', 'Never follow up more than once'] },
      { id: 'thanks', name: 'Thank-you note', when: 'Within 24 hours of the chat.',
        body: "Hi {Name}, thank you for taking the time today. Your point about {specific thing} was really helpful, and I've already {action you took}. I'll keep you posted on how recruiting goes. Best, {Your name}",
        tips: ['Reference one specific thing they said', 'Show you acted on their advice', 'Keep it to three sentences'] },
      { id: 'referral', name: 'Asking for a referral', when: "Only after a good conversation, once you've applied.",
        body: "Hi {Name}, I wanted to let you know I've applied for the {Role} at {Firm} (job ID {number}). Our conversation about {topic} is a big reason why. If you feel comfortable passing my name to the team, I'd really appreciate it, and no pressure at all if not. Thanks, {Your name}",
        tips: ['Apply first, then ask', 'Include the job ID so it takes them one minute', 'Give them an easy way to say no'] },
    ],

    questions: [
      { group: 'Their path', items: ['What made you choose this team over other paths after MMF?', 'What do you wish you had known in your first semester?', 'Which MMF courses or projects turned out to matter most?'] },
      { group: 'The role', items: ['What does a typical week look like?', 'How much of the job is modelling versus communicating?', 'What did you have to learn on the job that MMF did not teach?'] },
      { group: 'The team & firm', items: ['How does your team work with trading, risk and technology?', "What's changing for the team over the next year or two?", 'What kind of person does well here?'] },
      { group: 'Recruiting', items: ['How does your team usually hire: campus program, referrals or lateral moves?', 'What would make a candidate stand out to you?', 'Is there anyone else you think I should speak with?'] },
    ],
    avoid: [
      '"Can you get me an interview?" Let them offer to help.',
      'Anything you could find on the website or their LinkedIn.',
      'Compensation or hours in a first conversation.',
      'Running over time. End when you said you would.',
    ],

    playbook: [
      { phase: 'Before', items: ['Read their LinkedIn and any recent news about their team', 'Prepare your 30-second intro and three or four questions', 'Test the call link or plan your route'] },
      { phase: 'During', items: ['Be on time and lead with your intro', 'Listen more than you talk: aim for 70 / 30', 'Watch the clock and end with "Who else should I speak with?"'] },
      { phase: 'After', items: ['Send a thank-you within 24 hours', 'Log the chat and any next steps in your tracker', 'Follow up when you act on their advice or apply'] },
    ],

    quotes: [
      { text: 'I started reaching out in October and that was already late for the banks. Start the first week of September.', who: 'MMF ’25', role: 'Sales & trading' },
      { text: "Half of my superday interviewers had already heard my name from someone I'd had coffee with.", who: 'MMF ’24', role: 'Structuring' },
      { text: "The best question I asked was 'Who else should I talk to?' Every chat turned into two more.", who: 'MMF ’25', role: 'Pension fund' },
      { text: "For the trading-firm tests, networking didn't get me past the test. It did tell me exactly what the test would look like.", who: 'MMF ’26', role: 'Trading intern' },
    ],

    // Short, firm-specific notes shown on each firm's page.
    byFirm: {
      rbc: 'Desk heads often recognise names from coffee chats at superday. Reach out to MMF alumni on the trading floor in early September.',
      td: 'Info sessions are well attended. Follow up with the people you meet there within a day or two.',
      bmo: 'Risk teams respond well to specific questions about their models. Mention a project of yours that relates to their work.',
      scotia: 'The online assessment comes first. Use conversations to learn what it covers and which desks are hiring.',
      cppib: 'Teams hire off-cycle. Staying in touch through the winter often surfaces roles before they are posted.',
      polar: 'Small team: a warm introduction through an MMF alum is the best route in.',
      ccl: 'Ask about their research process. Thoughtful questions stand out more than polish.',
      manulife: 'Structured campus program, but alumni referrals help your application get a closer read.',
    },
  };

  // Employers that appear in placements but don't (yet) have a firm profile.
  const employers = [
    { id: 'cibc', name: 'CIBC Capital Markets', type: 'Investment bank', hq: 'Toronto', color: '#C41F3E', logo: 'assets/logos/cibc.png' },
    { id: 'nbf', name: 'National Bank Financial', type: 'Investment bank', hq: 'Montréal', color: '#E41C23', logo: 'assets/logos/nbf.png' },
    { id: 'otpp', name: "Ontario Teachers' Pension Plan", type: 'Pension fund', hq: 'Toronto', color: '#D0021B', logo: 'assets/logos/otpp.png' },
    { id: 'omers', name: 'OMERS', type: 'Pension fund', hq: 'Toronto', color: '#003B71', logo: 'assets/logos/omers.png' },
    { id: 'sunlife', name: 'Sun Life', type: 'Insurance', hq: 'Toronto', color: '#F2A900', logo: 'assets/logos/sunlife.png' },
  ];

  // Roles landed by MMF students & alumni. cohort = MMF graduating class.
  // [employer id, role, 'intern' | 'ft', track, cohort, location]
  const placements = [
    ['rbc', 'Quantitative Trader', 'ft', 'qt', 2025, 'Toronto'],
    ['rbc', 'Quant Trading Intern', 'intern', 'qt', 2026, 'Toronto'],
    ['rbc', 'Global Markets Summer Analyst', 'intern', 'st', 2025, 'New York'],
    ['scotia', 'Junior Trader, Equity Derivatives', 'ft', 'qt', 2025, 'Toronto'],
    ['scotia', 'Software Engineer, Trading Systems', 'ft', 'qd', 2024, 'Toronto'],
    ['cibc', 'Options Trader', 'ft', 'qt', 2024, 'Toronto'],
    ['cibc', 'Global Markets Intern', 'intern', 'qt', 2026, 'Toronto'],
    ['polar', 'Quantitative Researcher', 'ft', 'qr', 2025, 'Toronto'],
    ['polar', 'Quant Research Intern', 'intern', 'qr', 2026, 'Toronto'],
    ['otpp', 'Quantitative Analyst, Total Fund', 'ft', 'qr', 2024, 'Toronto'],
    ['otpp', 'Investment Data Developer', 'ft', 'qd', 2025, 'Toronto'],
    ['td', 'Structuring Analyst', 'ft', 'struct', 2026, 'Toronto'],
    ['td', 'Equity Derivatives Trading Analyst', 'ft', 'st', 2025, 'Toronto'],
    ['td', 'Sales & Trading Intern', 'intern', 'st', 2026, 'Toronto'],
    ['td', 'Model Validation Analyst', 'ft', 'risk', 2024, 'Toronto'],
    ['bmo', 'Market Risk Analyst', 'ft', 'risk', 2025, 'Toronto'],
    ['bmo', 'Counterparty Credit Risk Intern', 'intern', 'risk', 2026, 'Toronto'],
    ['bmo', 'Rates Trading Analyst', 'ft', 'st', 2024, 'Toronto'],
    ['bmo', 'Quant Developer', 'ft', 'qd', 2025, 'Toronto'],
    ['nbf', 'XVA Quant', 'ft', 'qr', 2025, 'Montréal'],
    ['nbf', 'FX Structuring Intern', 'intern', 'struct', 2026, 'Montréal'],
    ['nbf', 'Treasury Risk Analyst', 'ft', 'risk', 2024, 'Toronto'],
    ['cppib', 'Total Fund Management Analyst', 'ft', 'am', 2025, 'Toronto'],
    ['cppib', 'Investment Risk Intern', 'intern', 'risk', 2026, 'Toronto'],
    ['cppib', 'Quantitative Analyst, Asset Allocation', 'ft', 'am', 2024, 'Toronto'],
    ['ccl', 'Quant Portfolio Analyst', 'ft', 'am', 2025, 'Vancouver'],
    ['ccl', 'Factor Research Intern', 'intern', 'qr', 2026, 'Toronto'],
    ['omers', 'Multi-Asset Analyst', 'ft', 'am', 2026, 'Toronto'],
    ['omers', 'Portfolio Analytics Intern', 'intern', 'am', 2025, 'Toronto'],
    ['manulife', 'ALM Analyst', 'ft', 'risk', 2025, 'Toronto'],
    ['sunlife', 'Actuarial & Risk Analyst', 'ft', 'risk', 2024, 'Toronto'],
    ['sunlife', 'Investment Strategy Intern', 'intern', 'am', 2026, 'Toronto'],
  ].map(([employer, role, type, track, cohort, location], i) => ({ id: `p${i}`, employer, role, type, track, cohort, location }));

  return { tracks, topics, firms, employers, placements, questions, experiences, books, roadmaps, checklist, frameworks, networking, startHere };
})();
