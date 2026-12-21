---
layout: single
title: 'TOP: Trajectory Optimization via Parallel Optimization Towards Constant Time Complexity'
lang: en
date: 2026-09-23 15:35:00 +0900
permalink: /drone-papers/top-parallel/
categories:
- drone-papers
header:
  teaser: /assets/images/reading/top-parallel/overview.svg
excerpt: "A long flight can be optimized in parallel if neighbouring sections agree on how the drone enters and leaves each one."
author_profile: true
sidebar:
  nav: sidebar
classes: wide
source_url: https://doi.org/10.1109/LRA.2025.3626237
tags:
- Agile Flight
- Paper Notes
paper_year: 2026
---

**Jiajun Yu, Nanhe Chen, Guodong Liu, Chao Xu, Fei Gao and Yanjun Cao**<br>
*IEEE Robotics and Automation Letters 10(12), 2025*<br>
[DOI 10.1109/LRA.2025.3626237](https://doi.org/10.1109/LRA.2025.3626237) · [Full text](https://arxiv.org/pdf/2507.10290)

Suppose a drone must draw a continuous picture in the sky. Hundreds of small curves describe the artwork, and a single kink can demand a violent correction. Could many processors design separate curves at the same time and still produce one smooth flight? TOP makes the joins between curves into explicit decisions that neighbouring computations must agree on.

<figure>
  <img src="/assets/images/reading/top-parallel/overview.svg" alt="Three differently coloured curve segments meet at shared boundary points." style="width:100%;height:auto">
  <figcaption>Conceptual decomposition. The dots mark interfaces that must agree.</figcaption>
</figure>

## 1. Problem

Imagine a team laying railway tracks from opposite ends of a bridge. Meeting at the same point is necessary. If one crew arrives pointing north and the other lays the continuation east, the train still cannot cross. A drone faces a more demanding version of the same problem because its speed and acceleration also have to make sense at the join.

Trajectory optimization starts with an approximate route and chooses a timed motion that minimizes a cost while satisfying constraints. A common representation joins many short polynomial curves. Each coordinate is a weighted sum of powers of time. The weights determine how the aircraft moves within one piece.

One large optimization can enforce all the connections simultaneously. Efficient methods already exploit the fact that a piece interacts most strongly with its immediate neighbours. Even a calculation whose work grows linearly with the number of pieces, however, takes on substantially more work when a path grows from ten pieces to a thousand.

Splitting the problem naively introduces another difficulty. A processor cannot choose the best exit velocity for its piece in isolation because that velocity sets the next piece's starting conditions. TOP addresses that dependency through repeated negotiation at the boundaries.

## 2. Proposed Method

### Give every piece a local problem

The formulation starts with a specified duration for each piece, endpoint conditions and local constraints. In the quadrotor experiments the authors optimize position while keeping yaw, the heading rotation, fixed. The decision variables describe the polynomial coefficients of each piece.

A useful cost measures the accumulated square of a chosen derivative of position. Velocity is the first derivative, acceleration the second and jerk the third. Penalizing the square makes a sudden large change more expensive than several small ones. The integral over time adds the cost throughout the piece.

The cost of the complete curve is a sum. If the conditions at the ends were known, each processor could work on its own term. TOP therefore gives adjacent pieces local descriptions of their shared boundary and introduces a common target for those descriptions.

<figure>
  <img src="/assets/images/reading/top-parallel/join.svg" alt="The end of one polynomial misses the beginning of the next." style="width:100%;height:auto">
  <figcaption>Illustrative mismatch before consensus. Matching position alone would still allow a kink.</figcaption>
</figure>

### Reach agreement through consensus ADMM

The alternating direction method of multipliers (ADMM) breaks a coupled optimization into simpler updates. In its consensus form the local solutions must eventually agree on shared quantities. Here those quantities include position and the derivatives required for smooth joining.

Imagine the left piece proposing a crossing speed of 3 m/s and the right piece asking for 1 m/s. With equal weights and no previous correction, 2 m/s would be a natural first compromise. This is an illustrative negotiation. Each piece must still account for its own constraints, so the first compromise need not solve the problem.

**Update the pieces.** Each processor minimizes its local motion cost plus a charge for disagreeing with the current boundary target. It also receives a correction from previous rounds. All processors can use the preceding round's data at once.

**Update the joins.** Combine the neighbouring proposals and their corrections to form new shared values. A join depends on the two sides that touch it. Separate joins can therefore be processed concurrently.

**Remember disagreement.** The multiplier update accumulates the remaining discrepancy. A piece that repeatedly chooses a locally attractive but incompatible exit gets a growing incentive to change. The algorithm repeats until two tests are satisfied. The primal residual measures remaining disagreement. The dual residual reflects how much the shared solution is still changing.

<figure>
  <img src="/assets/images/reading/top-parallel/consensus.svg" alt="Local curves update shared joins, then disagreement feeds into the next round." style="width:100%;height:auto">
  <figcaption>Conceptual update order. Different pieces within a stage run in parallel.</figcaption>
</figure>

A penalty weight controls how strongly disagreement affects each local calculation. If that weight is too low, pieces may remain inconsistent. If too high, pieces can agree early on a poor target and move it painfully slowly. TOP adjusts the weight using the relative sizes of the two residuals.

### What happens inside each processor?

For suitable linear and convex quadratic inequalities, auxiliary variables and projections allow closed-form updates. A projection finds the nearest allowed value to a proposed one. Clipping an excessive scalar speed to a limit is a simple example. With a fixed number of coefficients, the same small calculation can be repeated across many pieces.

More general convex inequalities can require numerical optimization. The authors use L-BFGS, which estimates how the objective bends from recent changes in slope. It takes repeated local steps. Even a smaller number of consensus rounds can then take longer if each round involves substantial local work.

### What can be constant?

Consider doubling a route from 100 pieces to 200. If there are enough workers for every local problem and every join, and their sizes stay fixed, the parallel depth of one ideal update can remain roughly constant. The total amount of work still increases. A graphics processor can run many similar calculations simultaneously but has a finite number of execution units and finite memory bandwidth.

The complete solve also depends on the number of rounds needed for convergence. A change near the start may influence distant pieces through successive joins. This is why the phrase “towards constant time” needs both a hardware assumption and a distinction between one iteration and an entire solve.

## 3. Experimental Results

### CPU benchmark

The authors implemented the comparison in C++ on an AMD Threadripper Pro 5995WX. Table I reports average optimization times below, rounded to two decimals. The sequential and parallel versions use the same TOP formulation.

| Pieces | Parallel TOP | Sequential TOP | GCOPTER |
|---|---:|---:|---:|
| 30–39 | 78.29 ms | 235.10 ms | 557.30 ms |
| 40–49 | 88.98 ms | 315.62 ms | 745.70 ms |
| 50–59 | 108.86 ms | 485.66 ms | 877.00 ms |
| 60–69 | 118.40 ms | 564.63 ms | 1288.80 ms |

<figure>
  <img src="/assets/images/reading/top-parallel/results.svg" alt="Parallel TOP takes 118.4 milliseconds compared with 564.63 sequentially and 1288.8 for GCOPTER." style="width:100%;height:auto">
  <figcaption>Mean solve times redrawn from Table I. The GPU experiment uses another workload.</figcaption>
</figure>

In the last group the ratio is about 4.8 against sequential TOP and 10.9 against GCOPTER. Only the first comparison isolates parallel execution within the same algorithm. Both TOP variants reported mean objective cost 64.3979 in that group. Runtime still grew across the CPU rows.

### What makes a round expensive?

Table II reports 416 iterations with adaptive weighting versus 607 with a fixed weight of one and 23,778 with a fixed weight of 100. In Table III the closed-form variant averaged 230.9 rounds and 88.63 ms. The numerical version needed only 157.2 rounds but took 1169.77 ms. Counting rounds alone would reverse the performance ranking.

### GPU and flight tests

The separate Python experiment on an RTX 4060 Laptop GPU found relatively flat runtime across the tested segment counts (Fig. 5). The authors also measured similarity to a reference curve because speed alone cannot establish geometric fidelity.

In the forest demonstration an offline point cloud supplied the map and RRT* supplied the route. Figure 6 shows a collision-free traversal with a planned maximum of 5 m/s and tracking errors around 15 cm. A separate aerial drawing used 1,000 segments over 538.14 m and took 0.037 seconds to compute (Section IV-B). That time describes trajectory generation.

## 4. Limitations

### Limitations Reported by the Authors

The paper discusses limited CPU parallelism and finite gaps at joins when optimization terminates. In the flight test the gaps were smaller than spacing between sampled states. The authors also identify adaptive splitting and merging as future work.

### Additional Technical Considerations

Small position mismatches deserve separate checks from mismatched acceleration or thrust. A payload sensitive to vibration could reveal a defect invisible in a plot of the path. Constraints coupling distant pieces could also complicate the local update structure.

### Implications for Future Research

A replanner could divide a route more finely near difficult corners and merge open stretches. Measuring worst-case update time, residuals and actual tracking at a fixed processor budget would test whether that flexibility improves flight under a deadline.
