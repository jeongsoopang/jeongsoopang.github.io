---
layout: single
title: Low-Latency Mapless ESDF Queries for MAV Reactive Collision Avoidance
lang: en
date: 2026-10-14 17:47:00 +0900
permalink: /drone-papers/mapless-esdf/
categories:
- drone-papers
header:
  teaser: /assets/images/reading/mapless-esdf/comparison.svg
excerpt: How can a drone dodge branches without building a 3D map? A look at depth images, rapid distance queries and the difference between stopping safely and reaching a goal.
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
---

## 1. Problem

Imagine a drone flying between two trees. The gap looks wide enough until a thin branch emerges from behind the nearer trunk. The drone needs to answer three questions. Will its propellers clear the branch? Which way would give it more room? Can it still turn or brake in time?

Consider a drone moving at 8 metres per second. During a 50-millisecond delay it travels **40 centimetres**. That's 8 metres multiplied by 0.05 seconds, before allowing any distance for braking. This is an illustrative calculation. The experiments below measure several different delays.

A **depth image** records how far away the visible surface is at each pixel. A conventional mapping system combines successive images in a grid of tiny 3D boxes called **voxels**. It can then compute a Euclidean signed distance field (**ESDF**). Think of asking for the shortest straight-line distance from any position to the edge of free space. The sign tells you which side of that edge you're on. In this paper's conservative model, positive means observed free space and negative means unknown. Zero marks the boundary.

<figure>
  <img src="/assets/images/reading/mapless-esdf/comparison.svg" alt="A path crosses a grid of shaded cells on the left. On the right, points along the path are checked against depth samples." style="width:100%;height:auto">
  <figcaption>Conceptual comparison. A voxel system updates a region of space. The mapless system evaluates clearance at selected positions.</figcaption>
</figure>

When a new observation changes a surface, the distances stored in surrounding cells may also need updating. This **preprocessing** makes later lookups inexpensive. A planner comparing millions of positions can spread that cost across many decisions. But what if a drone only needs a few hundred answers before another image arrives? Freißmuth and colleagues ask how much work the drone can postpone until it knows exactly where to look.

## 2. Proposed Method

### From pixels to a short visual memory

A pixel alone can't tell the drone where a branch is in the forest. The camera's **pose** gives its position and orientation when the shutter fired. Combining the pose with depth and the camera's viewing geometry places the measured surface in a shared 3D coordinate system. The result is a *posed depth image*.

<figure>
  <img src="/assets/images/reading/mapless-esdf/depth.svg" alt="Seven depth readings include two near returns at two metres. A query lies between the camera and a trunk that hides part of a farther surface." style="width:100%;height:auto">
  <figcaption>Conceptual slice through a 3D scene. The numbers illustrate depth along the camera axis. A pixel sees the first surface along its viewing direction.</figcaption>
</figure>

A rolling buffer holds the newest image plus selected older views called **keyframes**. With five slots, four can preserve other viewpoints. Once the camera moves or turns sufficiently, or enough time passes, a new keyframe replaces the oldest. A sideways glance can therefore remain useful after the drone turns forward again.

Before storage, optional **minimum pooling** replaces each square patch of pixels with its nearest depth. A narrow twig can survive this reduction because its depth wins over the distant background. It may also appear thicker, making a tight gap look impassable.

<figure>
  <img src="/assets/images/reading/mapless-esdf/pipeline.svg" alt="Depth and pose enter a frame buffer. GPU searches return distance and gradient to a predictive planner whose path the flight controller tracks." style="width:100%;height:auto">
  <figcaption>Conceptual data flow. The controller repeats this process as new observations arrive.</figcaption>
</figure>

### How the search stays small

The planner supplies candidate 3D positions. For each one, imagine drawing a sphere around it. Beyond a chosen radius the answer is capped, so distant surfaces cannot improve it. The system projects the sphere into each image and draws a rectangle around its outline.

Each 32-by-16-pixel block already has a recorded minimum and maximum depth. The search skips blocks outside the rectangle and blocks whose depth ranges miss the sphere entirely. The graphics processing unit (**GPU**) can check many remaining pixels and views simultaneously. It converts candidate pixels back into 3D points and retains the closest one, along with its distance (paper Fig. 3).

An **optimistic** search stops at observed surfaces. A **conservative** search also considers where visibility ends, including the camera's viewing limits and the shadow behind a foreground object. At sudden depth changes, it tests segments along viewing rays between neighbouring depths. An unseen region can thus limit clearance even if the nearest visible surface is farther away.

Across images, the largest signed distance wins. A clear view around a trunk can overrule another view in which the same spot was hidden. Before choosing, the algorithm subtracts a margin based on uncertainty in each camera pose relative to the latest one. This reduces the influence of less reliable views.

### Turning clearance into motion

<figure>
  <img src="/assets/images/reading/mapless-esdf/gradient.svg" alt="A line measures clearance from the trunk to the query point. An arrow points away from the trunk toward increasing clearance." style="width:100%;height:auto">
  <figcaption>Conceptual cross-section in free space. The gradient gives a local direction, while the line length gives distance.</figcaption>
</figure>

Where there is a unique nearest boundary point and the distance is uncapped, the **gradient** points in the direction of steepest increase in signed distance. If the branch is on the left, a small move right might improve clearance. The drone still needs to check whether that move brings it closer to another tree.

**Model Predictive Control (MPC)** predicts two seconds of motion in 20 steps. It sends all 20 positions for checking together, then uses the distances and gradients to adjust the path while accounting for how the drone can accelerate and turn. Up to 20 rounds give at most 400 queries per update. A lower-level controller tracks the resulting path while the planner prepares the next one.

| Decision | Voxel ESDF | Proposed mapless method |
|---|---|---|
| What persists? | Grid cells and distances | Recent views and depth ranges |
| When a frame arrives | Integrate measurements and update affected cells | Select views, optionally pool pixels and record ranges |
| When asked about a point | Read nearby cells | Search relevant pixels and combine views |
| What sets detail? | Cell size | Pixel footprint, which grows with range, and pooling |

### Which clock is running?

**Preprocessing latency** measures how long it takes to incorporate one frame. **Query latency** measures how long the requested searches take. The benchmark's **total computational latency** covers both, from starting the latest integration to receiving the last answer. The flight tests additionally time planning until a plan is released. **Perception-to-actuation latency** would also account for sensor capture, data transfer, command delivery and motor response. Neither reported interval measures that entire chain.

## 3. Experimental Results

### A. Computational Performance

On an NVIDIA Jetson Orin NX, the authors tested recorded forest images at 640 × 480 pixels. With five frames and 400 queries, the proposed method took **3.3–6.2 ms** across pooling settings, including median preprocessing of 0.26–0.37 ms per frame. Full resolution took 6.2 ms. NVBlox, a GPU voxel system, took 199 ms with 2 cm cells and 11 ms with 20 cm cells (Fig. 4b).

| Measurement (Fig. 4a, d) | Proposed, full resolution | NVBlox, 2 cm |
|---|---:|---:|
| Median absolute distance error, one frame | 0.41 mm | 7.9 mm |
| Representation memory, five frames | 5.9 MiB | 66 MiB |

The error test compared five million random positions against a detailed surface reconstructed from the same depth data. It measures agreement with that reference, so a 0.41 mm error doesn't imply the camera can locate real branches that precisely. At roughly matched 10 cm detail, NVBlox became competitive around 9,300 queries (Fig. 4c). Workload matters.

### B. Simulation Experiments

Each virtual 40 × 40 m plot contained 50 laser-scanned trees. The researchers removed twigs thinner than 1 cm and rendered noise-free depth at 15 frames per second out to 10 m. They ran 200 trials per configuration at each commanded speed of **1, 3, 5, 7 and 9 m/s**. Every straight reference path intersected an obstacle. There was no global route planner.

Contact within a 0.4 m radius counted as a collision. Moving below 0.1 m/s for three seconds counted as stopping. Reaching the opposite side counted as success. The following comparison includes measured onboard computing delays (Figs. 5–6).

<figure>
  <img src="/assets/images/reading/mapless-esdf/outcomes.svg" alt="Branch trials, goal, stop and collision percentages respectively. Proposed 47.1, 52.5, 0.4. KD-tree 4.5, 90.0, 5.5. Mesh 8.6, 81.6, 9.8. FIESTA 69.2, 24.9, 5.9." style="width:100%;height:auto">
  <figcaption>Simulation only. Original chart using Section IV-C and Fig. 6, averaged across speeds. Stop rates are calculated by subtracting goal and collision percentages from 100%.</figcaption>
</figure>

Among branches, **0.4%** collided with the proposed method, compared with **5.5%** for the strongest full-resolution mapless alternative, a KD-tree that indexes 3D points, and **5.9%** for the best voxel baseline, FIESTA at 20 cm. FIESTA reached more goals. Its larger map and willingness to enter unseen space allowed more progress at greater risk. With the proposed method, over half the runs ended in a safe stop. Among bare trunks, it reached 97.0% of goals with no collisions.

When the simulation removed computing delays, the KD-tree caught up, while voxel errors persisted (Fig. 7). Adding artificial delays to the proposed method increased stops from 50 ms onward (Fig. 8). In a separate noisy test, at 4 cm position and 0.4° orientation root-mean-square error, the uncertainty margin reduced branch collisions from 38.2% to 21.1% (Fig. 9).

### C. Real-World Flight Experiments

The team flew five times at each of two forest sites, one with trunks and one with bushes and branches. A RealSense D455 supplied depth up to 5 m, reduced to 160 × 120 pixels by 4 × 4 pooling. **All ten flights reached the goal without collision or operator intervention.** Commands reached 4 m/s. Median actual speed was 2.5 m/s (Fig. 10).

Across 1,240 planning loops, median time to release a plan was 14.8 ms among trunks and 34.1 ms among branches. Respectively, 0.8% and 6.0% missed the 66.7 ms camera interval, so the controller continued tracking the previous plan. The extra time largely went into repeated path adjustments (Fig. 11).

## 4. Limitations

**What the authors report.** The buffer assumes a stationary scene. A moving object can enter a gap that an earlier frame marked free. Limited camera coverage and occlusion also leave unknown regions. Conservative handling can stop the drone at a blind corner. Underestimated pose errors can let a misaligned observation win, and the margin cannot correct the planner's own position estimate.

**Independent assessment.** The GPU timings may change on smaller computers or when other tasks compete for processing time. A two-second controller can brake safely yet repeatedly miss a detour that begins farther back. Ten flights at two sites offer limited evidence about moving crowds, rain or faster outdoor flight. The simulated 9 m/s commands deserve particular caution given the shorter sensing range in the field.

### Implications for Future Research

For agile autonomous flight, an active camera could look toward a blind opening before the drone commits to turning. Perception-aware replanning could compare the value of another observation with the braking distance lost while waiting. A world model might predict where a moving obstacle will be when the drone arrives and let confidence in older observations decay. Such time-dependent collision risk estimates are research possibilities beyond the experiments reported here.

---

**Reference**

L. Freißmuth, C. Le Gentil, H. Oleynikova, and S. Leutenegger, “Low-Latency Mapless ESDF Queries for MAV Reactive Collision Avoidance,” *IEEE Robotics and Automation Letters*, accepted 2026. [DOI 10.1109/LRA.2026.3752369](https://doi.org/10.1109/LRA.2026.3752369) · [arXiv:2610.13158](https://arxiv.org/abs/2610.13158) · [Full paper (PDF)](https://arxiv.org/pdf/2610.13158)
