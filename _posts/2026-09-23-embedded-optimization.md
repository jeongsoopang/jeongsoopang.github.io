---
layout: single
title: Dynamically Feasible Trajectory Generation With Optimization-Embedded Networks for Autonomous Flight
lang: en
date: 2026-09-23 11:37:00 +0900
permalink: /drone-papers/embedded-optimization/
categories:
- drone-papers
header:
  teaser: /assets/images/reading/embedded-optimization/overview.svg
excerpt: "A network finds room for manoeuvre in a depth image. An optimizer decides how to use that room without asking the aircraft to turn too sharply."
author_profile: true
sidebar:
  nav: sidebar
classes: wide
source_url: https://doi.org/10.1109/LRA.2025.3595077
tags:
- Agile Flight
- Paper Notes
paper_year: 2025
---

**Zhichao Han, Long Xu, Liuao Pei and Fei Gao**  
*IEEE Robotics and Automation Letters, 2025*  
[DOI 10.1109/LRA.2025.3595077](https://doi.org/10.1109/LRA.2025.3595077) · [Technical report](https://arxiv.org/abs/2405.07736) · [Project and flights](https://zju-fast-lab.github.io/e2e_opt/)

If a drone can see a gap between two trees, why can't a neural network simply draw the route through it? The same bend might be comfortable at walking speed and physically impossible a second later at racing speed. Han and colleagues let a network describe where a curve may go and give a numerical solver responsibility for its shape and timing.

<figure>
  <img src="/assets/images/reading/embedded-optimization/overview.svg" alt="A smooth curve through pale squares arcs around a circular obstacle." style="width:100%;height:auto">
  <figcaption>Conceptual slice through predicted 3D regions. The line shows one possible solution.</figcaption>
</figure>

## 1. Problem

Imagine drawing a winding road on a sheet of paper. Trace it slowly with your finger. Now try to follow exactly the same line in half the time. Each bend requires a much quicker change of direction. For a vehicle following a circular bend, doubling speed requires four times the sideways acceleration at the same radius.

A quadrotor accelerates by changing its tilt and the combined thrust of four rotors. Those changes have limits. A geometrically clear path becomes a usable trajectory only when the drone can reach each point at the proposed time. Engineers call that property **dynamic feasibility**.

Traditional systems turn sensor measurements into a map, search for open space and then solve for a feasible trajectory. That division allows explicit motion limits but requires several computations before each update. A network trained to predict the whole trajectory directly can be fast. Yet a small error in predicted positions can become a large acceleration error when points are close together in time.

The authors ask which part of the problem benefits most from learning. Recognizing a passable corridor in a noisy image is difficult to write as a set of rules. Calculating how acceleration changes with travel time is much better understood.

## 2. Proposed Method

### Build a vocabulary of possible routes

The input includes a depth image, which measures distances to surfaces, the aircraft's initial state and its intended destination. The image alone cannot say which opening is useful. A route toward a target on the left may demand hard braking if the drone is already flying to the right.

The technical report describes a library built from tens of thousands of trajectories produced by classical navigation algorithms. Each is sampled at a common number of points and expressed in local aircraft coordinates. Normalizing endpoint distance and direction removes many variations that represent essentially the same shape.

A grouping algorithm called k-means repeatedly assigns similar examples to groups and updates each group's representative. About a hundred representative motions remain. These *primitives* give the network useful starting shapes and keep the library small enough to search repeatedly.

<figure>
  <img src="/assets/images/reading/embedded-optimization/library.svg" alt="A fan of possible routes includes highlighted upper and lower representatives." style="width:100%;height:auto">
  <figcaption>Conceptual library construction. The training set contains many more variations.</figcaption>
</figure>

### Predict regions around a candidate

Convolutional layers extract spatial patterns from the depth image. Other layers encode the starting and ending conditions. The network combines them and assigns probabilities to the library entries. A scene with a tree in the middle can support both a left bend and a right bend. Retaining several likely entries allows several optimizations to run in parallel. This is the source of the method's multimodal behaviour.

For each selected primitive the next network stage adjusts the sample locations and predicts how much room surrounds them. The report uses cubes, each described by its centre and side length. A string of these regions tells the optimizer where selected points along the trajectory should lie. A generous region permits a wide bend. A tight region directs the curve through a particular opening.

This representation changes the meaning of an error. If a network guesses an intermediate point slightly too far left but the predicted region still includes a good trajectory, the solver can correct the position. If the region itself lies inside a trunk, the solver has no independent reason to reject the false description of free space.

### Choose space and time together

The technical report uses MINCO, a family of smooth piecewise polynomial trajectories. A polynomial describes each stretch using powers of time. MINCO lets the solver work with intermediate positions and durations and reconstruct the curve coefficients from them. That keeps the number of independent choices manageable.

The objective balances a measure of motion effort against time. Constraints express permitted motion and the predicted spatial regions. A numerical optimizer changes the intermediate points and the time assigned to each piece. More time can reduce acceleration in a tight turn. Moving a point within a cube may remove the need to slow down. Optimizing both gives the algorithm access to either remedy.

<figure>
  <img src="/assets/images/reading/embedded-optimization/training.svg" alt="The solved path supplies a loss that trains the corridor predictor." style="width:100%;height:auto">
  <figcaption>Conceptual training loop. Orange links are used during learning.</figcaption>
</figure>

### Let the final flight teach the perception network

Suppose two predicted corridors both miss the tree. One forces an abrupt reversal. The other lets the drone arc gently around it. Labeling both simply “clear” throws away the lesson supplied by the final motion.

The authors make the optimization **differentiable**. During training they ask how a small change to a predicted cube would change the solved trajectory and, in turn, the training loss. A gradient summarizes those sensitivities. Passing it back through the network encourages future corridors that admit better motion.

One could store every step of the solver and trace those changes backward. The report instead differentiates the conditions that hold at a solution, called the Karush–Kuhn–Tucker conditions. Think of a bend pressed against the side of a cube. Moving that active boundary may change the bend immediately. Moving a remote boundary may do nothing. Solving a local system of equations estimates this effect without retaining the entire solver history.

Onboard, the network proposes regions, the solver constructs timed trajectories and the aircraft begins following a selected motion. New depth measurements let the system revise the decision. The backward calculation that trained the network stays off the flight computer.

## 3. Experimental Results

The numerical tables below come from the authors' 2024 technical report, version 4, under the earlier title *Learning to Plan Maneuverable and Agile Flight Trajectory with Optimization Embedded Networks*. The later project page separately documents physical flight.

### Does the optimization change what the network learns?

Table 1 uses more than 10,000 test items. Contact between a guidance region's edge and an obstacle counts as unsafe. The effort metric integrates squared jerk over time. Jerk measures how quickly acceleration changes, so a sudden correction carries a substantial cost.

| Training variant | Safe regions | Mean effort |
|---|---:|---:|
| Without embedded optimization | 82.1% | 7.262 |
| With embedded optimization | 85.2% | 5.285 |

The 3.1 percentage point increase concerns predicted regions. It gives no direct estimate of how often a real aircraft reaches its destination. The reduction in effort also describes the curve, rather than battery consumption.

### Planning on a desktop

<figure>
  <img src="/assets/images/reading/embedded-optimization/results.svg" alt="Mean processing falls from 24.33 milliseconds to 3.49 milliseconds." style="width:100%;height:auto">
  <figcaption>Simulation, redrawn from technical report Table 2. Bars show reported means.</figcaption>
</figure>

The simulated aircraft repeatedly replanned across a 50 × 50 m environment containing columns and loops with known localization. Table 2 reports more than 4,000 comparisons on an i9-10900K and RTX 3070 Ti.

| Method | Objective value | Processing latency |
|---|---:|---:|
| EGO-Planner | 61.65 ± 11.73 | 24.33 ± 16.58 ms |
| Embedded optimizer | 59.90 ± 8.71 | 3.49 ± 0.73 ms |

The mean objective values are relatively close compared with their spread. The larger separation is in processing time, where the ratio of the reported means is about seven.

### Forest demonstrations

The project page shows onboard flights through trees and a blurred-camera example. The listed hardware test limits are 5 m/s and 6 m/s². These are settings for the demonstrations. They cannot establish the mean achieved speed or the success rate across all attempts.

## 4. Limitations

### Limitations Reported by the Authors

The report discusses the memory cost and potential instability of differentiating through many solver iterations. Its alternative assumes a suitable optimized solution. The report also identifies high-speed testing and wider comparison as further work. The later forest demonstrations extend that initial evidence.

### Additional Technical Considerations

Constraints at sampled positions deserve scrutiny between samples. A continuous curve can pass through two acceptable boxes yet graze an intervening branch. The predicted corridor and the motion model each need their own validation. A faster solver cannot repair missing visual evidence.

### Implications for Future Research

An adaptive planner could request extra checks where a predicted corridor narrows or the curve bends sharply. Comparing continuous clearance and computation time under controlled depth errors would show where another geometric check offers more benefit than another candidate motion.
