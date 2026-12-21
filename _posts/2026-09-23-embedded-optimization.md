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

**Zhichao Han, Long Xu, Liuao Pei and Fei Gao**<br>
*IEEE Robotics and Automation Letters, 2025*<br>
[DOI 10.1109/LRA.2025.3595077](https://doi.org/10.1109/LRA.2025.3595077) · [Technical report](https://arxiv.org/abs/2405.07736) · [Project and flights](https://zju-fast-lab.github.io/e2e_opt/)

If a drone can see a gap between two trees, why can't a neural network simply draw the route through it? The same bend might be comfortable at walking speed and physically impossible a second later at racing speed. Han and colleagues let a network describe where a curve may go and give a numerical solver responsibility for its shape and timing.

<figure>
  <img src="/assets/images/reading/embedded-optimization/overview.svg" alt="A smooth curve through pale discs arcs around a circular obstacle." style="width:100%;height:auto">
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

The published paper describes a library built from about 300,000 trajectories produced by classical navigation algorithms. Each is sampled at a common number of points and expressed in local aircraft coordinates. Normalizing endpoint distance and direction removes many variations that represent essentially the same shape.

A grouping algorithm called k-means repeatedly assigns similar examples to groups and updates each group's representative. Thirty representative motions remain. These *primitives* give the network useful starting shapes and keep the library small enough to search repeatedly.

<figure>
  <img src="/assets/images/reading/embedded-optimization/library.svg" alt="A fan of possible routes includes highlighted upper and lower representatives." style="width:100%;height:auto">
  <figcaption>Conceptual library construction. The training set contains many more variations.</figcaption>
</figure>

### Predict regions around a candidate

Residual convolutional layers extract spatial patterns from ten depth frames, clipped at ten metres. Other layers encode the starting and ending conditions and ten recent estimates of the vehicle’s motion. The network combines them and assigns probabilities to the library entries. A scene with a tree in the middle can support both a left bend and a right bend. Retaining several likely entries allows several optimizations to run in parallel. This is the source of the method's multimodal behaviour.

For each selected primitive the next network stage adjusts the sample locations and predicts how much room surrounds them. The published network uses spheres, each described by its centre and radius. A string of these regions tells the optimizer where selected points along the trajectory should lie. A generous region permits a wide bend. A tight region directs the curve through a particular opening.

This representation changes the meaning of an error. If a network guesses an intermediate point slightly too far left but the predicted region still includes a good trajectory, the solver can correct the position. If the region itself lies inside a trunk, the solver has no independent reason to reject the false description of free space.

### Choose space and time together

The final paper uses time-uniform MINCO, a family of smooth piecewise polynomial trajectories. A polynomial describes each stretch using powers of time. MINCO lets the solver work with intermediate positions and a total duration and reconstruct the curve coefficients from them. That keeps the number of independent choices manageable.

The objective balances a measure of motion effort against time. Constraints express permitted motion and the predicted spatial regions. The authors turn violations into smooth penalties. A numerical solver called L-BFGS uses changes in the slope of this objective to adjust intermediate points and total duration. The pieces share that duration equally. More time can reduce acceleration in a tight turn. Moving a point within a sphere may remove the need to slow down. Optimizing both gives the algorithm access to either remedy.

<figure>
  <img src="/assets/images/reading/embedded-optimization/training.svg" alt="The solved path supplies a loss that trains the corridor predictor." style="width:100%;height:auto">
  <figcaption>Conceptual training loop. Orange links are used during learning.</figcaption>
</figure>

### Let the final flight teach the perception network

Suppose two predicted corridors both miss the tree. One forces an abrupt reversal. The other lets the drone arc gently around it. Labeling both simply “clear” throws away the lesson supplied by the final motion.

The authors make the optimization **differentiable**. During training they ask how a small change to a predicted sphere would change the solved trajectory and, in turn, the training loss. A gradient summarizes those sensitivities. Passing it back through the network encourages future corridors that admit better motion.

One could store every step of the solver and trace those changes backward. The authors instead differentiate the condition that the slope of the penalized objective vanishes at a local optimum (Eqs. 15–18). Think of a bend close to the side of a sphere. Moving that active boundary may change the bend immediately. Moving a remote boundary may do nothing. Solving a local system of equations estimates this effect without retaining the entire solver history.

The training objective also penalizes regions that intersect obstacles and asks the predicted spheres to accommodate the optimized points. Training begins with reference primitives and gradually reduces reliance on those demonstrations. This matters because the offline planner occasionally produces unsafe local solutions.

Onboard, the network proposes regions, the solver constructs timed trajectories and the aircraft begins following a selected motion. New depth measurements let the system revise the decision. The backward calculation that trained the network stays off the flight computer.

## 3. Experimental Results

### Which planner finishes the task?

Table I of the 2025 journal paper compares 200 navigation tasks per setting in previously unseen simulation environments. Each task covers about 70 metres. The planners replan at 10 Hz. The column headings give the velocity limits. The corresponding acceleration limits are 3, 6 and 10 m/s².

| Planner | 2 m/s | 5 m/s | 8 m/s |
|---|---:|---:|---:|
| Fast | 92.5% | 88.0% | 75.0% |
| EGO | 100% | 91.0% | 78.0% |
| IPlanner | 93.0% | 90.5% | 71.5% |
| Proposed | 100% | 97.5% | 93.0% |

<figure>
  <img src="/assets/images/reading/embedded-optimization/results.svg" alt="The proposed system reaches 93 percent success against 75, 78 and 71.5 percent." style="width:100%;height:auto">
  <figcaption>Simulation, redrawn from Table I of the final journal article. The horizontal bars show success rates.</figcaption>
</figure>

At the highest setting IPlanner had a shorter mean flight duration, 9.28 seconds versus 10.13. But its peak acceleration reached 44.3 m/s² against a limit of 10. The proposed method peaked at 8.5 m/s². These are maxima across tasks. The averages of individual flight maxima were 6.8 and 6.5 m/s² respectively. Averaging alone would conceal that extreme command.

### Does the policy transfer?

In Section VI-B the authors evaluated 100 start–goal pairs in each new environment. With the original forest training, success was 90% in a noisy forest and 79% in a cave-like setting. Retraining in the new environments raised those numbers to 98% and 90%. This comparison isolates a practical cost of changing scenery.

### Forest flights

The team conducted ten physical flights with a RealSense D430 and a Jetson Orin NX. Table II describes the particular flight in Figure 5. The goal was more than 50 metres away.

| Measured quantity | Mean | Maximum | Limit |
|---|---:|---:|---:|
| Speed | 3.7 m/s | 5.0 m/s | 5 m/s |
| Acceleration | 1.6 m/s² | 5.6 m/s² | 6 m/s² |

The peak speed reached the configured ceiling. These measurements describe one illustrated case and provide no aggregate success percentage for the ten flights.

## 4. Limitations

### Limitations Reported by the Authors

The authors acknowledge reduced performance on unfamiliar obstacle shapes. They also describe missing depth pixels caused by a dirty or blurred lens. Filling holes in the depth image improved stability in their demonstration (Fig. 6), but reconstructing missing values depends on surrounding measurements.

### Additional Technical Considerations

Constraints at sampled positions deserve scrutiny between samples. A continuous curve can pass through two acceptable spheres yet graze an intervening branch. The predicted corridor and the motion model each need their own validation. A faster solver cannot repair missing visual evidence.

### Implications for Future Research

An adaptive planner could request extra checks where a predicted corridor narrows or the curve bends sharply. Comparing continuous clearance and computation time under controlled depth errors would show where another geometric check offers more benefit than another candidate motion.
