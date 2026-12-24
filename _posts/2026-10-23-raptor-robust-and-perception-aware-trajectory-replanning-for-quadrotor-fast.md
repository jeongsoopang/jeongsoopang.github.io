---
layout: single
title: "RAPTOR: Robust and Perception-Aware Trajectory  Replanning for Quadrotor Fast
  Flight"
date: 2026-10-23 20:28:00 +0800
categories:
  - drone-papers
tags: []
paper_year: 2021
lang: en
toc: true
mathjax: true
paper_note: true
read_minutes: 3
classes: wide
permalink: /drone-papers/raptor-robust-and-perception-aware-trajectory-replanning-for-quadrotor-fast/
header:
  teaser: /assets/images/posts/2026/raptor-robust-and-perception-aware-trajectory-replanning-for-quadrotor-fast/3f52e4ce4b27f5f4ef6a3222f0408b868fe468853ef3a2daf8929c8e8ec37121.png
---
<div class="paper-meta">
<p>Boyu Zhou, Jie Pan, Fei Gao, Shaojie Shen</p>
<p>IEEE Transactions on Robotics, 37(6), 1992–2009 · 2021</p>
<nav><a href="https://doi.org/10.1109/TRO.2021.3071527">DOI</a><a href="https://arxiv.org/abs/2007.03465v1">arXiv</a><a href="https://github.com/HKUST-Aerial-Robotics/Fast-Planner">GitHub</a></nav>
</div>

<div class="takeaway">
<span>Key takeaway</span>
<p>A drone can clear a corner and still crash into a box hidden behind it. RAPTOR changes <strong>where it flies</strong> to open a line of sight, then plans <strong>where it looks</strong> to see the box while it still has room to brake.</p>
</div>

<div class="glance">
<h2 id="at-a-glance">At a glance</h2>
<dl>
<dt>Problem</dt><dd>A tight turn can hide an obstacle until it is too late to brake.</dd>
<dt>Main idea</dt><dd>Compare different routes, improve the view, then plan the camera heading.</dd>
<dt>Input</dt><dd>A reference trajectory, a 3D map built in flight, and the drone’s estimated position, orientation, and velocity.</dd>
<dt>Output</dt><dd>Where the drone should be and which way it should face at each moment.</dd>
<dt>Key result</dt><dd>At a blind corner, RAPTOR completed 3 of 3 flights. Each alternative completed 0 of 3.</dd>
<dt>Main limitation</dt><dd>The controlled tests used stationary obstacles and three trials per configuration in each scene.</dd>
</dl>
</div>

## 01. Problem

**Why can a clear path still be dangerous?**

Imagine turning right around a wall. Hugging the inside corner keeps the route short. It also keeps the wall between the camera and whatever lies beyond it.

<figure data-studio="image" data-scale="100" data-align="center" style="max-width:100%;width:100%;margin:1.4em auto">
<img src="/assets/images/posts/2026/raptor-robust-and-perception-aware-trajectory-replanning-for-quadrotor-fast/1175e2a22b3e62aa2c1fdf9624e8417314c3830af75711def1afdb7756389440.png" alt="">
</figure>

_Figure 1. The red path clears the wall. Compare how much of the space beyond the corner is visible before and after the turn._

**Why do existing methods struggle?**

<div data-grid="1" style="overflow-x:auto;max-width:100%"><table data-studio="table" data-widths="41.5,58.5" style="display: table; table-layout: fixed; width: 100%; min-width: 184px;"><colgroup><col style="width: 41.5%;"><col style="width: 58.5%;"></colgroup><tbody><tr><th><p>Planning choice</p></th><th><p>What can go wrong?</p></th></tr><tr><td><p>Improve a single starting path</p></td><td><p>Small adjustments may never find a better route around the other side.</p></td></tr><tr><td><p>Assume unseen space is empty</p></td><td><p>The drone may discover a blockage too late.</p></td></tr><tr><td><p>Keep the camera facing the direction of travel</p></td><td><p>The drone may start looking around the corner only after turning.</p></td></tr></tbody></table></div>

**Core question** — Can the planner change the approach so the drone sees the danger early enough to stop?

## 02. Proposed Method

**Plan the route first, then check what it reveals**

RAPTOR builds a 3D map from depth images as the drone flies. It revises the part of the planned flight affected by a newly detected obstacle.

<figure data-studio="image" data-scale="100" data-align="center" style="max-width:100%;width:100%;margin:1.4em auto">
<img src="/assets/images/posts/2026/raptor-robust-and-perception-aware-trajectory-replanning-for-quadrotor-fast/361c8e47a8ad777732e8edc51d79a6ee62a5e4a00fb98daac7be773a0f586868.png" alt="">
</figure>

_Figure 3. The left block compares routes. The right block improves visibility and sends separate position and heading commands to the controller._

### Step 1. Try different ways around the obstacle

RAPTOR first treats unknown space as free so it can explore possible routes. It searches for distinct passages, removes redundant paths, and shortens the remaining ones.

The planner works on several paths in parallel. The planner first pulls a smooth curve called a B-spline toward each guide. It then adjusts that curve for obstacle clearance, speed, and acceleration.

<figure data-studio="image" data-scale="100" data-align="center" style="max-width:100%;width:100%;margin:1.4em auto">
<img src="/assets/images/posts/2026/raptor-robust-and-perception-aware-trajectory-replanning-for-quadrotor-fast/eb34ea4d5db1e9c41a15b0e85890dd825df9cc08441ff9bf8ee7f02d7507bf53.png" alt="">
</figure>

_Figure 8. Compare (e) with (f). The longer red guide produces the smoothest trajectory because it requires fewer turns._

### Step 2. Find the first place a hidden obstacle could matter

Along the best trajectory, RAPTOR finds the first point where the drone would leave known free space. This point is the **frontier**.

The planner asks when the drone will have a clear view of that point. If braking would already be too late, it reshapes the approach to reveal the frontier earlier.

<figure data-studio="image" data-scale="100" data-align="center" style="max-width:100%;width:100%;margin:1.4em auto">
<img src="/assets/images/posts/2026/raptor-robust-and-perception-aware-trajectory-replanning-for-quadrotor-fast/5030d3c417436c42e90d16e8ebd8c12adfdb359ea3ede599f4848eb37fee6f85.png" alt="">
</figure>

_Figure 11. The blue approach delays the view. The red curve moves outward, giving the drone a longer distance to react._

### Step 3. Turn the camera toward the useful view

**Yaw** is the direction the drone faces when viewed from above. A quadrotor can move forward while turning to look right.

At several positions, RAPTOR tests different headings. It favors views that reveal unknown space near the upcoming route, penalizes abrupt turns, and fits a smooth yaw trajectory.

**What makes the two adjustments different?**

<div data-grid="1" style="overflow-x:auto;max-width:100%"><table data-studio="table" data-widths="24.5,75.5" style="display: table; table-layout: fixed; width: 100%; min-width: 311px;"><colgroup><col style="width: 24.5%;"><col style="width: 75.5%;"></colgroup><tbody><tr><th><p>Decision</p></th><th><p>What it changes</p></th></tr><tr><td><p>Adjust position</p></td><td><p>Can the camera see past the wall from here?</p></td></tr><tr><td><p>Adjust yaw</p></td><td><p>Is the newly visible space inside the camera’s field of view?</p></td></tr></tbody></table></div>

<details data-studio="rich">
<summary>Technical details</summary>
<p><strong>1. When is the first clear view early enough?</strong></p>
<p><strong>Visibility</strong></p>
<div data-latex="\psi(\mathbf p,\mathbf p_f)=
\min_{\mathbf q\in l(\mathbf p,\mathbf p_f)}d(\mathbf q)" data-type="block-math">$$\psi(\mathbf p,\mathbf p_f)=
\min_{\mathbf q\in l(\mathbf p,\mathbf p_f)}d(\mathbf q)$$</div>
<p>The segment <span data-latex="l" data-type="inline-math">$l$</span> connects a candidate viewpoint <span data-latex="\mathbf p" data-type="inline-math">$\mathbf p$</span> to the frontier <span data-latex="\mathbf p_f" data-type="inline-math">$\mathbf p_f$</span>. The map gives the signed distance <span data-latex="d(\mathbf q)" data-type="inline-math">$d(\mathbf q)$</span> to obstacles at each point along that segment.</p>
<p>The smallest distance measures how closely the sight line passes an obstacle. RAPTOR requires a margin <span data-latex="\psi_{\min}" data-type="inline-math">$\psi_{\min}$</span> so the line of sight does not barely graze the wall.</p>
<p><strong>Braking test </strong></p>
<div data-latex="\frac{v_c^2}{2a_{\max}}\leq d_{cf}-R_q" data-type="block-math">$$\frac{v_c^2}{2a_{\max}}\leq d_{cf}-R_q$$</div>
<div data-grid="1" style="overflow-x:auto;max-width:100%"><table data-studio="table" data-widths="15,85" style="display: table; table-layout: fixed; width: 100%; min-width: 507px;"><colgroup><col style="width: 15%;"><col style="width: 85%;"></colgroup><tbody><tr><th><p>Symbol</p></th><th><p>Meaning</p></th></tr><tr><td><p><span data-latex="v_c" data-type="inline-math">$v_c$</span></p></td><td><p>Speed when the frontier first becomes reliably visible</p></td></tr><tr><td><p><span data-latex="a_{\max}" data-type="inline-math">$a_{\max}$</span></p></td><td><p>Acceleration limit used for braking</p></td></tr><tr><td><p><span data-latex="d_{cf}" data-type="inline-math">$d_{cf}$</span></p></td><td><p>Distance from that viewpoint to the frontier</p></td></tr><tr><td><p><span data-latex="R_q" data-type="inline-math">$R_q$</span></p></td><td><p>Allowance for drone size and disturbances</p></td></tr></tbody></table></div>
<p>The left side estimates stopping distance. The right side is the usable space. Doubling speed quadruples the braking distance at the same deceleration.</p>
<p>If the test fails, RAPTOR selects an earlier viewpoint, refines the curve, and checks again using the revised speed. This last step matters because changing the curve can also change the speed.</p>
<p><strong>2. How does RAPTOR decide where to look?</strong></p>
<p><strong>Choosing a sequence of headings · Equation (15), p. 9</strong></p>
<div data-latex="c(\Xi)=\sum_{i=1}^{M}
\left\{-g_{i,j_i}+\mu\left(\xi_{i,j_i}-\xi_{i-1,j_{i-1}}\right)^2\right\}" data-type="block-math">$$c(\Xi)=\sum_{i=1}^{M}
\left\{-g_{i,j_i}+\mu\left(\xi_{i,j_i}-\xi_{i-1,j_{i-1}}\right)^2\right\}$$</div>
<p>At position <span data-latex="i" data-type="inline-math">$i$</span>, the planner selects heading <span data-latex="\xi_{i,j_i}" data-type="inline-math">$\xi_{i,j_i}$</span> from several candidates. The sequence <span data-latex="\Xi" data-type="inline-math">$\Xi$</span> has <span data-latex="M" data-type="inline-math">$M$</span> transitions. A larger information gain <span data-latex="g_{i,j_i}" data-type="inline-math">$g_{i,j_i}$</span> lowers the cost. The weight <span data-latex="\mu" data-type="inline-math">$\mu$</span> controls the penalty for turning sharply.</p>
<p><strong>Which unknown areas count most? </strong></p>
<div data-latex="I_g(\mathbf m)=\exp\left\{-w_lD_l(\mathbf m,\mathbf p_r(t))-w_sD_s(\mathbf m,\mathbf p_r(t))\right\}" data-type="block-math">$$I_g(\mathbf m)=\exp\left\{-w_lD_l(\mathbf m,\mathbf p_r(t))-w_sD_s(\mathbf m,\mathbf p_r(t))\right\}$$</div>
<p>Each visible, unmapped 3D grid cell contributes a score. Its center is <span data-latex="\mathbf m" data-type="inline-math">$\mathbf m$</span>. The distances <span data-latex="D_l" data-type="inline-math">$D_l$</span> and <span data-latex="D_s" data-type="inline-math">$D_s$</span> describe lateral and longitudinal separation relative to the refined trajectory <span data-latex="\mathbf p_r(t)" data-type="inline-math">$\mathbf p_r(t)$</span>. The weights <span data-latex="w_l" data-type="inline-math">$w_l$</span> and <span data-latex="w_s" data-type="inline-math">$w_s$</span> control how quickly the score decreases.</p>
<p>A small opening near the next turn can therefore be more useful than a large unexplored area far away. RAPTOR then smooths the selected headings while accounting for turning speed and acceleration limits.</p>
</details>

## 03. Experimental Results

### Experimental setup

- **Simulation** — Random maps at five obstacle densities from 0.20 to 0.40 obstacles/m². The simulator supplied noisy depth images and ground-truth motion estimates.
- **Real-world experiments** — A quadrotor with an Intel RealSense D435 and an onboard Intel Core i7-8550U built its map during flight. The team tested hidden obstacles indoors, then flew in cluttered rooms and forests.

### Baselines

<div data-grid="1" style="overflow-x:auto;max-width:100%"><table data-studio="table" data-widths="38.5,61.5" style="display: table; table-layout: fixed; width: 100%; min-width: 198px;"><colgroup><col style="width: 38.5%;"><col style="width: 61.5%;"></colgroup><tbody><tr><th><p>Comparison</p></th><th><p>What changed?</p></th></tr><tr><td><p>Safe Local Exploration (SLE)</p></td><td><p>Both strategies used the same underlying route planner. SLE chose intermediate goals in known free space.</p></td></tr><tr><td><p>FASTER, EWOK, RE Traj.</p></td><td><p>The authors compared complete replanning systems.</p></td></tr><tr><td><p>Four real-world configurations</p></td><td><p>The team switched risk-aware path refinement and active yaw on or off independently.</p></td></tr></tbody></table></div>

### Key metrics

<div data-grid="1" style="overflow-x:auto;max-width:100%"><table data-studio="table" data-widths="50,50" style="display: table; table-layout: fixed; width: 100%; min-width: 152px;"><colgroup><col style="width: 50%;"><col style="width: 50%;"></colgroup><tbody><tr><th><p>Method</p></th><th><p>Metric</p></th></tr><tr><td><p>RAPTOR vs. SLE</p></td><td><p>Successful flights and flight time across five densities</p></td></tr><tr><td><p>RAPTOR vs. three full planners</p></td><td><p>Flight distance, flight time, integrated squared jerk, time per replan, and successes</p></td></tr><tr><td><p>Four real-world configurations</p></td><td><p>Successful flights out of three per scene</p></td></tr></tbody></table></div>

### Result figures

#### A. Simulation — Does targeted observation help?

<div data-grid="1" style="overflow-x:auto;max-width:100%"><table data-studio="table" data-widths="20,16,24,16.5,23.5" style="display: table; table-layout: fixed; width: 100%; min-width: 475px;"><colgroup><col style="width: 20%;"><col style="width: 16%;"><col style="width: 24%;"><col style="width: 16.5%;"><col style="width: 23.5%;"></colgroup><tbody><tr><th style="text-align: center;"><p>Obstacles/m²</p></th><th style="text-align: center;"><p>SLE successes</p></th><th style="text-align: center;"><p>RAPTOR successes</p></th><th style="text-align: center;"><p>SLE time (s)</p></th><th style="text-align: center;"><p>RAPTOR time (s)</p></th></tr><tr><td style="text-align: center;"><p>0.20</p></td><td style="text-align: center;"><p>10</p></td><td style="text-align: center;"><p>10</p></td><td style="text-align: center;"><p>20.012</p></td><td style="text-align: center;"><p>16.608</p></td></tr><tr><td style="text-align: center;"><p>0.25</p></td><td style="text-align: center;"><p>10</p></td><td style="text-align: center;"><p>10</p></td><td style="text-align: center;"><p>20.593</p></td><td style="text-align: center;"><p>19.338</p></td></tr><tr><td style="text-align: center;"><p>0.30</p></td><td style="text-align: center;"><p>9</p></td><td style="text-align: center;"><p>10</p></td><td style="text-align: center;"><p>22.316</p></td><td style="text-align: center;"><p>19.483</p></td></tr><tr><td style="text-align: center;"><p>0.35</p></td><td style="text-align: center;"><p>9</p></td><td style="text-align: center;"><p>10</p></td><td style="text-align: center;"><p>23.577</p></td><td style="text-align: center;"><p>22.050</p></td></tr><tr><td style="text-align: center;"><p>0.40</p></td><td style="text-align: center;"><p>8</p></td><td style="text-align: center;"><p>10</p></td><td style="text-align: center;"><p>27.903</p></td><td style="text-align: center;"><p>23.639</p></td></tr></tbody></table></div>

At the highest density, RAPTOR recorded **10 successes versus 8** and a shorter flight time. At the two lowest densities, the success counts were identical.

#### B. Simulation — How did the full planner compare?

<figure data-studio="image" data-scale="100" data-align="center" style="max-width:100%;width:100%;margin:1.4em auto">
<img src="/assets/images/posts/2026/raptor-robust-and-perception-aware-trajectory-replanning-for-quadrotor-fast/74004f35aad8aa82760b4988ffd937ff6930852446d7f22016d2bc1c51c7766b.png" alt="">
</figure>

*Figure 21. Compare RAPTOR in red with FASTER, EWOK, and RE Traj. Read flight time in (b), replanning time in (d), and successful flights in (e). [Source, p. 12](https://arxiv.org/pdf/2007.03465v1#page=12)*

At 0.40 obstacles/m², RAPTOR recorded 10 successful flights, FASTER 9, EWOK 4, and RE Traj. 8. RE Traj. spent less time per replan than RAPTOR at this density, yet took longer to finish the flight.

#### C. Real-World Experiments — Which component prevented the crash?

The researchers tested four configurations three times in each scene, with limits of 3 m/s and 2.5 m/s².

- **Scene 1** — A front row of boxes hid a second row.
- **Scene 2** — A wall hid an obstacle just beyond a right turn.

<div data-grid="1" style="overflow-x:auto;max-width:100%"><table data-studio="table" data-widths="25,30.5,19.5,25" style="display: table; table-layout: fixed; width: 100%; min-width: 390px;"><colgroup><col style="width: 25%;"><col style="width: 30.5%;"><col style="width: 19.5%;"><col style="width: 25%;"></colgroup><tbody><tr><th style="text-align: center;"><p>Position planning</p></th><th style="text-align: center;"><p>Yaw planning</p></th><th style="text-align: center;"><p>Hidden boxes</p></th><th style="text-align: center;"><p>Blind corner</p></th></tr><tr><td style="text-align: center;"><p>Optimistic</p></td><td style="text-align: center;"><p>Face travel direction</p></td><td style="text-align: center;"><p>0/3</p></td><td style="text-align: center;"><p>0/3</p></td></tr><tr><td style="text-align: center;"><p>Optimistic</p></td><td style="text-align: center;"><p>Look actively</p></td><td style="text-align: center;"><p>0/3</p></td><td style="text-align: center;"><p>0/3</p></td></tr><tr><td style="text-align: center;"><p>Risk-aware</p></td><td style="text-align: center;"><p>Face travel direction</p></td><td style="text-align: center;"><p>2/3</p></td><td style="text-align: center;"><p>0/3</p></td></tr><tr><td style="text-align: center;"><p><strong>Risk-aware</strong></p></td><td style="text-align: center;"><p><strong>Look actively</strong></p></td><td style="text-align: center;"><p><strong>3/3</strong></p></td><td style="text-align: center;"><p><strong>3/3</strong></p></td></tr></tbody></table></div>

<figure data-studio="image" data-scale="100" data-align="center" style="max-width:100%;width:100%;margin:1.4em auto">
<img src="/assets/images/posts/2026/raptor-robust-and-perception-aware-trajectory-replanning-for-quadrotor-fast/3d73aea97c512ccc6567ba9d067d5a66966be7de212f1ba2bf80e2e4fc9f8b1c.png" alt="">
</figure>

*Figure 18. In (a–b), the drone turns too late to avoid the obstacle. In (c–d), it clears the corner. [Source, p. 12](https://arxiv.org/pdf/2007.03465v1#page=12)*

<figure data-studio="image" data-scale="100" data-align="center" style="max-width:100%;width:100%;margin:1.4em auto">
<img src="/assets/images/posts/2026/raptor-robust-and-perception-aware-trajectory-replanning-for-quadrotor-fast/6fe768e299b9d84e8a5cb11b24e7ab7ee3388f1b76ea0a021c9462dae2e93bd9.png" alt="">
</figure>

*Figure 20. In (a), the camera follows the direction of travel. In (b), the drone turns its camera right sooner. Look for the obstacle inside the dashed red outline. [Source, p. 12](https://arxiv.org/pdf/2007.03465v1#page=12)*

**Why did both changes matter?** Turning the camera could not reveal a box through a wall. Flying wider opened the view, yet the camera could still face away. Only the combined approach succeeded at the blind corner.

#### D. Real-World Experiments — Indoor and forest flights

The team also flew through three indoor layouts and three outdoor scenarios in two forests. Indoors, neighboring obstacles were roughly one meter apart. The drone replanned over a 7 m section toward a goal 14 m away.

<figure data-studio="image" data-scale="100" data-align="center" style="max-width:100%;width:100%;margin:1.4em auto">
<img src="/assets/images/posts/2026/raptor-robust-and-perception-aware-trajectory-replanning-for-quadrotor-fast/8b78b6970273c8039c4b550ceefb5f85ca338effd95fc2c5b1ef98937c2e9395.png" alt="">
</figure>

_Figure 23. The drone clears a horizontal board, turns around obstacles, and passes through narrow gaps._

| Reported flight | Distance | Time | Average speed | Peak speed |
|---|---:|---:|---:|---:|
| Indoor example | 14.12 m | 8.00 s | 1.77 m/s | 2.90 m/s |
| Forest 1 | 40.78 m | 17.83 s | 2.29 m/s | 3.19 m/s |
| Uphill, two goals | 48.71 m | 23.19 s | — | — |
| Forest 2 | 46.85 m | 21.91 s | 2.14 m/s | 3.41 m/s |

<figure data-studio="image" data-scale="100" data-align="center" style="max-width:100%;width:100%;margin:1.4em auto">
<img src="/assets/images/posts/2026/raptor-robust-and-perception-aware-trajectory-replanning-for-quadrotor-fast/1a86b01a667881dbef85a06866651da2a784b5e8af0997f8743da085af9127e7.png" alt="">
</figure>

_Figure 27. Red lines trace the actual flights. Map colors indicate height. In (b), the drone climbs to the green marker before continuing toward its second goal._

## 04. Limitations

### Authors’ limitations

The authors describe two practical constraints in the method sections.

-   **Route search has a time budget.** The planner limits sampling and keeps only a subset of the shorter routes for optimization.
    
-   **The best viewing time is expensive to optimize.** RAPTOR selects a viewing time from the initial trajectory before refining its shape.

### Additional considerations

- Three trials per configuration show what happened at this corner. They provide limited evidence about other layouts.
- The indoor and forest examples report individual flight speeds and distances. They do not establish an overall success rate for those demonstrations.
- A hidden box stays in place. The experiments leave open how the method would handle an obstacle that moves after the drone sees it.

<p class="insight"><strong>Final insight</strong> At the blind corner, the risk-aware path alone succeeded in 0 of 3 flights. Adding active yaw raised that count to 3 of 3. Flying wider opened a line of sight past the wall. Turning the camera early brought the obstacle into view while the drone still had room to react.</p>


<style data-pang="paper12">.paper-note .paper-meta nav {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 14px 0 22px;
  font-size: 0;
}
.paper-note .paper-meta nav a {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
  word-break: keep-all;
  overflow-wrap: normal;
  padding: 6px 11px;
  border: 1px solid var(--edge);
  border-radius: 7px;
  min-height: 35px;
  font:
    520 13px/1.45 Inter,
    sans-serif;
  text-decoration: none;
}
.paper-note .paper-meta nav a:after {
  content: '↗';
  font-size: 13px;
}
.paper-note .paper-meta nav a:hover {
  background: var(--surface);
  border-color: var(--accent);
}
.paper-note .author-fold {
  display: none;
}
.paper-note .prose :is(.takeaway, .insight) {
  font:
    400 17px/1.7 Inter,
    sans-serif;
  letter-spacing: normal;
  color: var(--ink);
  margin: 28px 0;
  padding: 24px;
  border-radius: 8px;
  background: #f6f8fb;
  border-left: 3px solid #24466b;
}
.paper-note .prose .takeaway {
  background: #f1f7f8;
  border-color: #267275;
}
.paper-note .prose :is(.insight, .takeaway) :is(p, li) {
  font: inherit;
  letter-spacing: inherit;
  margin: 0;
}
.paper-note .prose :is(.insight, .takeaway) p + p {
  margin-top: 14px;
}
.paper-note .prose .insight strong {
  display: inline;
  font: inherit;
  font-weight: 650;
  letter-spacing: normal;
  text-transform: none;
  color: inherit;
}
.paper-note .prose :is(.insight > strong:first-child, .takeaway > span:first-child) {
  display: block;
  font:
    650 12px/1.5 Inter,
    sans-serif;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #24466b;
  margin: 0 0 9px;
}
.paper-note .prose .takeaway > span:first-child {
  color: #21696c;
}
[data-theme='dark'] .paper-note .prose .insight {
  background: #101e33;
  border-color: #86b7f2;
  color: #edf3fc;
}
[data-theme='dark'] .paper-note .prose .takeaway {
  background: #0d242e;
  border-color: #75c7cb;
  color: #edf3fc;
}
[data-theme='dark'] .paper-note .prose :is(.insight > strong:first-child, .takeaway > span:first-child) {
  color: #acd4ff;
}
[data-theme='dark'] .paper-note .prose .takeaway > span:first-child {
  color: #96dfdc;
}
.paper-note :is([data-grid], mjx-container[display='true'], [data-type='block-math']) {
  max-width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
}
.paper-note :is(.prose, .adjacent a, dd, details) {
  min-width: 0;
  overflow-wrap: anywhere;
}
.paper-note .prose table :is(td, th) {
  white-space: normal !important;
  overflow-wrap: anywhere;
}
.paper-note .prose figure {
  max-width: 100% !important;
}
@media (max-width: 768px) {
  #main.wrap:has(article.paper-note) {
    width: 100%;
    max-width: none;
    padding-inline: clamp(18px, 5vw, 22px);
  }
  #main article.paper-note {
    margin: 22px auto;
    max-width: 100%;
  }
  #main .paper-note h1 {
    font-size: clamp(25px, 6.8vw, 28px);
    font-weight: 500;
    letter-spacing: -0.024em;
    line-height: 1.26;
    text-wrap: pretty;
    overflow-wrap: anywhere;
  }
  #main .paper-note .prose {
    font-size: 16.5px;
    line-height: 1.7;
  }
  #main .paper-note .prose h2 {
    font-size: 23px;
    line-height: 1.3;
  }
  #main .paper-note .prose :is(h3, h4) {
    font-size: 19px;
    line-height: 1.4;
  }
  #main .paper-note :is(.metadata, .paper-meta) {
    font-size: 13.5px;
    line-height: 1.5;
  }
  #main .paper-note .paper-meta :is([data-paper-field='0'], .author-fold) {
    font-size: 14.5px;
    line-height: 1.5;
  }
  #main .paper-note .paper-meta .author-fold {
    display: block;
    margin: 0 0 6px;
    border: none;
    padding: 0;
    color: var(--ink);
  }
  #main .paper-note .author-fold + p[data-paper-field='0'] {
    display: none;
  }
  #main .paper-note .author-fold summary {
    display: block;
    cursor: pointer;
    list-style: none;
    padding: 0;
    font-weight: 400;
  }
  .author-fold summary::-webkit-details-marker {
    display: none;
  }
  .author-fold summary:after {
    content: 'Show all ＋';
    display: inline-block;
    margin-left: 7px;
    color: var(--accent);
    font-size: 13px;
    white-space: nowrap;
  }
  .author-fold[open] summary span {
    display: none;
  }
  .author-fold[open] summary:after {
    content: 'Show less −';
    margin: 0;
  }
  #main .paper-note .prose :is(.takeaway, .insight) {
    font-size: 16px;
    padding: 18px;
    margin: 22px 0;
  }
  #main .paper-note .glance dl {
    grid-template-columns: 1fr;
    gap: 2px;
  }
  #main .paper-note .glance dd {
    margin: 0 0 12px;
  }
  #main .paper-note .prose table:not([data-studio]) {
    display: block;
    overflow: auto;
  }
  #main .paper-note .prose :is(figure img, figure) {
    max-width: 100% !important;
  }
}
</style>
