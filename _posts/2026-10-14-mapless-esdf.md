---
layout: single
title: Low-Latency Mapless ESDF Queries for MAV Reactive Collision Avoidance
lang: en
date: 2026-10-14 17:47:00 +0900
permalink: /drone-papers/mapless-esdf/
categories:
  - drone-papers
header:
  teaser: /assets/images/posts/2026/mapless-esdf/9fe43d5d0496274c458ca91785c5555292fe5ddbd0c8f249c16a242f2312fc5c.png
excerpt: How can a drone dodge branches without building a 3D map? A look at
  depth images, rapid distance queries and the difference between stopping
  safely and reaching a goal.
author_profile: true
sidebar:
  nav: sidebar
classes: wide
source_url: https://doi.org/10.1109/LRA.2026.3752369
tags:
  - Agile Flight
  - Paper Notes
  - Mapless Navigation
  - ESDF
  - Model Predictive Control
paper_year: 2026
mathjax: true
---
## Key Takeaway

A drone may need only a few hundred clearance checks before its camera sees something new. This method answers those questions directly from recent depth images. In simulated branches, **0.4% of runs ended in collision** and **47.1% reached the goal**. The rest ended in safe stops.

## At a Glance

<div data-grid="1" style="overflow-x:auto;max-width:100%"><table data-studio="table" data-widths="22.5,77.5" style="display: table; table-layout: fixed; width: 100%; min-width: 338px;"><colgroup><col style="width: 22.5%;"><col style="width: 77.5%;"></colgroup><tbody><tr style="height: 45.951088px;"><th style="text-align: center;"><p>Item</p></th><th style="text-align: center;"><p>Description</p></th></tr><tr><td style="text-align: center;"><p>Problem</p></td><td style="text-align: center;"><p>Updating a detailed 3D map takes time while the drone keeps moving.</p></td></tr><tr><td style="text-align: center;"><p>Main idea</p></td><td style="text-align: center;"><p>Compute clearance only where the planner asks.</p></td></tr><tr><td style="text-align: center;"><p>Input</p></td><td style="text-align: center;"><p>Recent depth images, camera positions and orientations, and proposed 3D positions.</p></td></tr><tr><td style="text-align: center;"><p>Output</p></td><td style="text-align: center;"><p>A signed distance and a direction of increasing clearance at each position.</p></td></tr><tr><td style="text-align: center;"><p>Key result</p></td><td style="text-align: center;"><p>6.2 ms for the latest frame update and 400 checks at full resolution on a Jetson Orin NX.</p></td></tr><tr><td style="text-align: center;"><p>Main limitation</p></td><td style="text-align: center;"><p>The method assumes obstacles stay still while the images remain in memory.</p></td></tr></tbody></table></div>

## 01. Problem

### Will the drone fit between two trees?

A camera sees a thin branch ahead. The planner wants to move right.

- How far would the propellers pass from the branch?
- Would moving a little farther right help?
- Can the drone calculate this before it is too late?
A Euclidean Signed Distance Field (ESDF) provides the distance to the nearest boundary of free space.

| Value | Meaning in the conservative model |
|---|---|
| Positive | Observed free space |
| Zero | Boundary of free space |
| Negative | Unknown space |

The gradient tells the drone which direction increases clearance.

### Why do existing methods struggle?

<div data-grid="1" style="overflow-x:auto;max-width:100%"><table data-studio="table" data-widths="28.5,71.5" style="display: table; table-layout: fixed; width: 100%; min-width: 267px;"><colgroup><col style="width: 28.5%;"><col style="width: 71.5%;"></colgroup><tbody><tr><th><p>Existing Approach</p></th><th><p>Limitation</p></th></tr><tr><td><p>Voxel-based ESDF</p></td><td><p>Updating a detailed 3D grid requires computation and memory.</p></td></tr><tr><td><p>KD-tree</p></td><td><p>Organizing new 3D points introduces preprocessing latency.</p></td></tr><tr><td><p>Mesh-based methods</p></td><td><p>Building acceleration structures delays collision queries.</p></td></tr></tbody></table></div>

**Core Question**

> If a drone only needs a few hundred collision checks before receiving its next depth image, is building a complete map worth the computational cost?

## 02. Proposed Method

### Keep the views. Check the path.

The drone remembers what it saw and where its camera was. It searches those views only when the planner asks about a position.

<figure data-studio="image" data-scale="100" data-align="center" style="max-width:100%;width:100%;margin:1.4em auto">
<img src="/assets/images/posts/2026/mapless-esdf/3a46eb59b16fd69d44c51c0141b6eea2f5495ff1c326debb31f2264b697b593e.png" alt="">
</figure>

*[Figure 1, p. 1](https://arxiv.org/pdf/2610.13158v2#page=1) shows how several views contribute to one local path.*

### Step 1. Keep useful viewpoints

- Store the latest depth image.
- Retain four selected previous views.
- Record the camera position and orientation of each image.
- Divide images into 32 × 16 pixel blocks.
Each block stores its minimum and maximum depth, allowing the system to skip irrelevant regions during a search.

### Step 2. Search near each proposed position

Imagine drawing a sphere around a position that the drone wants to visit.

1. Project the sphere onto each depth image.
2. Eliminate image blocks outside the search region.
3. Eliminate blocks whose depth ranges cannot intersect the sphere.
4. Search the remaining pixels in parallel on the GPU.

<figure data-studio="image" data-scale="100" data-align="center" style="max-width:100%;width:100%;margin:1.4em auto">
<img src="/assets/images/posts/2026/mapless-esdf/4ffd7cfe3c2d52f1ec728c8bb952532259cce40fbb6701cc471bfbb42150a0d5.png" alt="">
</figure>

[Figure 3, p. 3](https://arxiv.org/pdf/2610.13158v2#page=3) · Follow the shrinking search area in (a–c), then compare the overlapping views in (d).

### Step 3. Combine the views and adjust the path

The system accounts for uncertainty in camera poses and combines the distance estimates from multiple views.

The resulting distances and gradients are provided to a Model Predictive Controller (MPC).

<div data-grid="1" style="overflow-x:auto;max-width:100%"><table data-studio="table" data-widths="50,50" style="display: table; table-layout: fixed; width: 100%; min-width: 152px;"><colgroup><col style="width: 50%;"><col style="width: 50%;"></colgroup><tbody><tr><th style="text-align: center;"><p>Parameter</p></th><th style="text-align: center;"><p>Configuration</p></th></tr><tr><td style="text-align: center;"><p>Prediction horizon</p></td><td style="text-align: center;"><p>2.0 s</p></td></tr><tr><td style="text-align: center;"><p>Time step</p></td><td style="text-align: center;"><p>0.1 s</p></td></tr><tr><td style="text-align: center;"><p>Predicted positions</p></td><td style="text-align: center;"><p>20</p></td></tr><tr><td style="text-align: center;"><p>Maximum optimization rounds</p></td><td style="text-align: center;"><p>20</p></td></tr><tr><td style="text-align: center;"><p>Maximum queries per update</p></td><td style="text-align: center;"><p>400</p></td></tr></tbody></table></div>

### <span style="color: rgb(0, 0, 0);">What makes this method different?</span>

<div data-grid="1" style="overflow-x:auto;max-width:100%"><table data-studio="table" data-widths="27.5,30,42.5" style="display: table; table-layout: fixed; width: 100%; min-width: 277px;"><colgroup><col style="width: 27.5%;"><col style="width: 30%;"><col style="width: 42.5%;"></colgroup><tbody><tr><th style="text-align: center;"><p>Aspect</p></th><th style="text-align: center;"><p>Voxel-based ESDF</p></th><th style="text-align: center;"><p>Proposed Method</p></th></tr><tr><td style="text-align: center;"><p>Representation</p></td><td style="text-align: center;"><p>3D grid</p></td><td style="text-align: center;"><p>Posed depth images</p></td></tr><tr><td style="text-align: center;"><p>Resolution</p></td><td style="text-align: center;"><p>Voxel size</p></td><td style="text-align: center;"><p>Depth image resolution and pooling</p></td></tr><tr><td style="text-align: center;"><p>Preprocessing</p></td><td style="text-align: center;"><p>Map integration</p></td><td style="text-align: center;"><p>Block depth ranges</p></td></tr><tr><td style="text-align: center;"><p>Distance calculation</p></td><td style="text-align: center;"><p>Grid lookup</p></td><td style="text-align: center;"><p>Direct pixel search</p></td></tr><tr><td style="text-align: center;"><p>Suitable workload</p></td><td style="text-align: center;"><p>Many repeated queries</p></td><td style="text-align: center;"><p>Short-horizon reactive planning</p></td></tr></tbody></table></div>

<details data-studio="rich">
<summary>Technical Details 01 - Which way increases clearance</summary>
<ul><li><p>ESDF Gradient — Equation (1)</p></li><li><p>Closest Boundary Point</p></li><li><p>MPC Linearized Collision Constraint</p></li></ul>
<div data-latex="\nabla\phi(\mathbf q)=
\operatorname{sgn}(\phi(\mathbf q))
\frac{\mathbf q-\mathbf p^*(\mathbf q)}
{\|\mathbf q-\mathbf p^*(\mathbf q)\|_2}" data-type="block-math">$$\nabla\phi(\mathbf q)=
\operatorname{sgn}(\phi(\mathbf q))
\frac{\mathbf q-\mathbf p^*(\mathbf q)}
{\|\mathbf q-\mathbf p^*(\mathbf q)\|_2}$$</div>
<p>이 수식은 드론이 어느 방향으로 이동하면 장애물로부터 더 멀어질 수 있는지 설명하는 핵심 수식이야.</p>
</details>

<details data-studio="rich">
<summary>Technical Details 02 - Why reduce clearance before merging views</summary>
<ul><li><p>Camera Pose Uncertainty — Equation (2)</p></li><li><p>Covariance-based Safety Margin — Equation (3)</p></li><li><p>Multi-view Distance Merging</p><div data-latex="\rho_t(\mathbf q)=
c\sqrt{
\lambda_{\max}
(\mathbf J_t\boldsymbol\Sigma_t\mathbf J_t^\top)
}" data-type="block-math">$$\rho_t(\mathbf q)=
c\sqrt{
\lambda_{\max}
(\mathbf J_t\boldsymbol\Sigma_t\mathbf J_t^\top)
}$$</div></li></ul>
</details>

## 03. Experimental Results

### A. <span style="color: rgb(0, 0, 0);">Computational Performance</span>

<div data-grid="1" style="overflow-x:auto;max-width:100%"><table data-studio="table" data-widths="50,50" style="display: table; table-layout: fixed; width: 100%; min-width: 152px;"><colgroup><col style="width: 50%;"><col style="width: 50%;"></colgroup><tbody><tr style="height: 45.951088px;"><th style="text-align: center;"><p>Method</p></th><th style="text-align: center;"><p>Total latency ↓</p></th></tr><tr><td style="text-align: center;"><p><strong>Proposed — Full resolution</strong></p></td><td style="text-align: center;"><p><strong>6.2 ms</strong></p></td></tr><tr><td style="text-align: center;"><p>NVBlox — 2 cm</p></td><td style="text-align: center;"><p>199 ms</p></td></tr><tr><td style="text-align: center;"><p>NVBlox — 20 cm</p></td><td style="text-align: center;"><p>11 ms</p></td></tr></tbody></table></div>

_Source — Figure 4(b–c), p. 4 and Section IV-B, p. 5._

The proposed method achieves low latency while preserving fine image details.

However, at approximately matched 10 cm resolution, NVBlox becomes competitive around 9,300 queries.

**The number of queries matters.**

### B. <span style="color: rgb(0, 0, 0);">Closed-loop Simulation</span>

| Configuration | Value |
|---|---|
| Environment | Laser-scanned forests |
| Forest size | 40 × 40 m |
| Trees per environment | 50 |
| Commanded speeds | 1, 3, 5, 7, 9 m/s |
| Depth resolution | 640 × 480 |
| Depth frequency | 15 Hz |
| Maximum depth | 10 m |
| Trials | 200 per configuration per speed |

#### Dense Branches

<div data-grid="1" style="overflow-x:auto;max-width:100%"><table data-studio="table" data-widths="33.333333333333336,33.333333333333336,33.333333333333336" style="display: table; table-layout: fixed; width: 100%; min-width: 228px;"><colgroup><col style="width: 33.333333%;"><col style="width: 33.333333%;"><col style="width: 33.333333%;"></colgroup><tbody><tr><th style="text-align: center;"><p>Method</p></th><th style="text-align: center;"><p>Collision Rate ↓</p></th><th style="text-align: center;"><p>Goal Rate ↑</p></th></tr><tr><td style="text-align: center;"><p><strong>Proposed</strong></p></td><td style="text-align: center;"><p><strong>0.4%</strong></p></td><td style="text-align: center;"><p>47.1%</p></td></tr><tr><td style="text-align: center;"><p>KD-tree</p></td><td style="text-align: center;"><p>5.5%</p></td><td style="text-align: center;"><p>4.5%</p></td></tr><tr><td style="text-align: center;"><p>Mesh</p></td><td style="text-align: center;"><p>9.8%</p></td><td style="text-align: center;"><p>8.6%</p></td></tr><tr><td style="text-align: center;"><p>FIESTA</p></td><td style="text-align: center;"><p>5.9%</p></td><td style="text-align: center;"><p><strong>69.2%</strong></p></td></tr></tbody></table></div>

_Source — Figure 6 and Section IV-C1, p. 6._

### What do these results actually mean?

The proposed method achieves the lowest collision rate. However, many trials end in a safe stop.

FIESTA reaches more goals because it maintains a larger map and treats unobserved space as free. This also increases its exposure to collisions.

**Collision avoidance and successful navigation are different objectives.**

### C. Ablation Study — Does latency really matter?

The researchers repeat the simulations while removing computational delays.

Under these conditions, the full-resolution KD-tree and mesh methods match the proposed method's performance.

This experiment demonstrates how computational delay can reduce flight performance even when the underlying geometric representation is accurate.

<figure data-studio="image" data-scale="100" data-align="center" style="max-width:100%;width:100%;margin:1.4em auto">
<img src="/assets/images/posts/2026/mapless-esdf/68b21e143c613283133b899bf299a3d87b326138aea8ed3f4d6ab941074a56c1.png" alt="">
</figure>

### D. <span style="color: rgb(0, 0, 0);">Real-world Experiments</span>

<div data-grid="1" style="overflow-x:auto;max-width:100%"><table data-studio="table" data-widths="50,50" style="display: table; table-layout: fixed; width: 100%; min-width: 152px;"><colgroup><col style="width: 50%;"><col style="width: 50%;"></colgroup><tbody><tr><th style="text-align: center;"><p>Metric</p></th><th style="text-align: center;"><p>Result</p></th></tr><tr><td style="text-align: center;"><p>Real-world flights</p></td><td style="text-align: center;"><p>10</p></td></tr><tr><td style="text-align: center;"><p>Forest locations</p></td><td style="text-align: center;"><p>2</p></td></tr><tr><td style="text-align: center;"><p>Successful flights</p></td><td style="text-align: center;"><p>10/10</p></td></tr><tr><td style="text-align: center;"><p>Maximum commanded speed</p></td><td style="text-align: center;"><p>4 m/s</p></td></tr><tr><td style="text-align: center;"><p>Median measured speed</p></td><td style="text-align: center;"><p>2.5 m/s</p></td></tr><tr><td style="text-align: center;"><p>Median latency — Trunks</p></td><td style="text-align: center;"><p>14.8 ms</p></td></tr><tr><td style="text-align: center;"><p>Median latency — Branches</p></td><td style="text-align: center;"><p>34.1 ms</p></td></tr></tbody></table></div>

<figure data-studio="image" data-scale="100" data-align="center" style="max-width:100%;width:100%;margin:1.4em auto">
<img src="/assets/images/posts/2026/mapless-esdf/f976928651a07d9ae88cacc23e2acc91400dd3cd8bd48ee482ec2332eea02584.png" alt="">
</figure>

All ten flights reach their goals without collisions or operator intervention.04. Limitations

<div data-grid="1" style="overflow-x:auto;max-width:100%"><table data-studio="table" data-widths="38,62" style="display: table; table-layout: fixed; width: 100%; min-width: 200px;"><colgroup><col style="width: 38%;"><col style="width: 62%;"></colgroup><tbody><tr><th style="text-align: center;"><p>Limitation</p></th><th style="text-align: center;"><p>Why It Matters</p></th></tr><tr><td style="text-align: center;"><p>Static environment assumption</p></td><td style="text-align: center;"><p>Previous observations may become inaccurate when obstacles move.</p></td></tr><tr><td style="text-align: center;"><p>Pose estimation uncertainty</p></td><td style="text-align: center;"><p>Incorrect camera poses can produce unsafe clearance estimates.</p></td></tr><tr><td style="text-align: center;"><p>Limited observation history</p></td><td style="text-align: center;"><p>Older environmental information disappears from the buffer.</p></td></tr><tr><td style="text-align: center;"><p>Query scalability</p></td><td style="text-align: center;"><p>Building a map can become more efficient for sufficiently large workloads.</p></td></tr></tbody></table></div>

## Final Insight

<span style="color: rgb(0, 0, 0);">The experiment I would keep is the one that sets computation time to zero. A planner can receive an accurate answer too late to use it. Comparing both timing conditions reveals which failures come from delay and which remain even when computation is free.</span>

### Open Question

Could a drone use immediate depth checks to brake, then build a wider map only when it needs a detour?
