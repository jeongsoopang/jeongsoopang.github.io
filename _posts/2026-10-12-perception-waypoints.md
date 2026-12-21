---
layout: single
title: Perception-Aware Time-Optimal Planning for Quadrotor Waypoint Flight
lang: en
date: 2026-10-12 12:21:00 +0900
permalink: /drone-papers/perception-waypoints/
categories:
- drone-papers
header:
  teaser: /assets/images/reading/perception-waypoints/overview.svg
excerpt: "A racing drone can save time by turning away from its next gate. What does that shortcut cost when the camera has to locate the aircraft?"
author_profile: true
sidebar:
  nav: sidebar
classes: wide
source_url: https://arxiv.org/abs/2603.04305
tags:
- Agile Flight
- Paper Notes
paper_year: 2026
---

**Chao Qin, Jiaxu Xing, Rudolf Reiter, Angel Romero, Yifan Lin, Hugh H.-T. Liu and Davide Scaramuzza**<br>
*arXiv preprint 2603.04305, 2026*<br>
[Paper](https://arxiv.org/abs/2603.04305)

A racing drone can fly sideways, even backward, while its camera points somewhere else. That freedom creates an unusual choice. Should the camera face the next gate, point along the future path, or look back at landmarks that help locate the drone? Qin and colleagues give those choices different mathematical meanings and test what happens when the controller has to fly with imperfect information.

<figure>
  <img src="/assets/images/reading/perception-waypoints/overview.svg" alt="Two cameras face a gate and a future location respectively." style="width:100%;height:auto">
  <figcaption>Conceptual views from above. The orange point represents a future position on the course.</figcaption>
</figure>

## 1. Problem

Imagine running down a staircase while looking through a cardboard tube. A glimpse of the next step helps you place your foot. Seeing the handrail and a corner of the landing might tell you more about your position in the stairwell. Looking along your intended path serves yet another purpose when the stairs turn.

A quadrotor has four propellers. Their combined push points along an axis fixed to the aircraft. To accelerate sideways, the aircraft tilts. A rigidly attached camera tilts with it. Even if a racing gate lies directly ahead of the direction of travel, the gate can leave the camera's **field of view**, the cone of directions it can see.

Traditional time-optimal planning asks for the shortest physically possible completion time through an ordered list of locations. It can exploit large rotations and every available bit of thrust. A mathematically fast trajectory may spend crucial moments looking at a blank wall. A controller guessing its position poorly can then miss the opening.

Adding a rule that the next gate must stay visible helps with one problem. It leaves another question open. How precisely can the drone locate itself from the features it sees? Several corners clustered in a small patch of the image may provide surprisingly weak evidence about distance.

## 2. Proposed Method

### Decide what counts as passing a gate

The planner takes a course description, the vehicle's physical parameters and a model of the camera. In waypoint mode the drone must visit specified points. In gate mode the crossing point can move within an opening. During a sharp turn, clipping the inside of a generous opening can save considerable travel.

The quantities to choose include how long each section lasts, the aircraft's position and orientation through time, its linear and rotational velocities and the individual rotor inputs. The motion equations account for gravity, drag and the turning effects of unequal rotor thrusts. The limits on thrust and rotation prevent the optimizer from solving a corner with an impossible instantaneous turn.

### Three ways to value an image

**Look-Ahead (LA)** asks where the drone will be after a fixed interval. Draw an arrow from its current location to that future point. The cost grows when the camera points away from that arrow. On a sweeping bend this anticipates the turn. On a tight reversal the future point might lie far from the next gate.

**Sequential field-of-view constraints (FOV)** project selected landmarks into the camera as the drone advances from gate to gate. Horizontal and vertical angle limits describe the visible window. A depth condition keeps points in front. The optimizer can pay a penalty for small violations through extra variables called slack. Increasing the price of slack makes keeping the target visible more important.

<figure>
  <img src="/assets/images/reading/perception-waypoints/landmarks.svg" alt="Four tightly clustered image points and four widely separated ones." style="width:100%;height:auto">
  <figcaption>Conceptual camera images. A count alone cannot describe the information available for localization.</figcaption>
</figure>

**Position Uncertainty Minimization (PUM)** asks what a small pixel error would do to the estimated position. Imagine tracing a line from each known gate corner through its measured image location. If a small camera movement barely changes the image, many positions are plausible. Observations from well-separated directions can narrow the possibilities.

The authors approximate how those projections change with position. They combine information from visible landmarks into a covariance estimate, a description of how widely position errors could spread along different directions. Charging for that spread encourages viewing geometry that gives a more precise estimate. A gate behind the direction of travel can be valuable if it provides an otherwise missing angle.

### Find a solution in stages

Trying every possible crossing time and camera direction from a poor initial guess can strand the solver in a slow local solution. Figure 9 describes a staged approach. First fit a smooth polynomial path through the gates. Next add enough curve pieces to express sharper changes and refine where the trajectory crosses each opening. Finally break the flight into short intervals, simulate motion through each and require adjacent solutions to meet. This last technique is called direct multiple shooting.

The nonlinear solver IPOPT uses derivatives supplied through CasADi to adjust the candidate. At this stage the perception costs compete against time. These are offline calculations for a known track. They can take minutes.

<figure>
  <img src="/assets/images/reading/perception-waypoints/tracking.svg" alt="A displacement from the curve is resolved along its tangent and perpendicular to it." style="width:100%;height:auto">
  <figcaption>Local illustration of contour tracking. The orange point is the aircraft and the dark point is the reference.</figcaption>
</figure>

### Follow the curve without cutting the corner

Suppose a gust leaves the drone slightly late before the downward turn of a Split-S course. A controller trying to reach the exact point scheduled for the next instant may cut across the bend. Model predictive contour-tracking control (MPCTC) predicts a short sequence of future motions and separates sideways displacement from error along the reference. The controller can give higher priority to staying on the curve while recovering lost progress.

The planner supplies the timing reference. The tracking controller repeatedly updates its commands using the estimated state. In our bend, the trajectory might turn the camera sideways to obtain a useful view, take a little longer, then let the controller recover timing while preserving room around the gate.

## 3. Experimental Results

### Offline planning and simulated execution

Table III reports a 14.22 s Split-S plan through fixed waypoints without perception costs. Allowing free gate crossings reduced the planned duration to 13.33 s. With the waypoints fixed, PUM increased duration to 14.94 s and planning computation from 79.37 to 267.67 s. These figures describe two very different clocks.

The closed-loop simulation used RotorS, noisy inertial readings and camera pose estimates from projecting known points into the image. A filter fused the measurements and fed the resulting state back into control. Table VI reports the following results over the authors' 20-test evaluation.

| Objective | Position uncertainty | Tracking error | Success |
|---|---:|---:|---:|
| Time only | 0.3590 m | 0.4192 m | 55% |
| LA | 0.3541 m | 0.4612 m | 67% |
| FOV | 0.4634 m | 0.3577 m | 71% |
| PUM | 0.2228 m | 0.3239 m | 100% |

<figure>
  <img src="/assets/images/reading/perception-waypoints/results.svg" alt="Simulated success was 55, 67, 71 and 100 percent respectively." style="width:100%;height:auto">
  <figcaption>Redrawn from Table VI. All four use feedback from simulated sensors.</figcaption>
</figure>

Tracking error here is the root mean square distance error, which gives large misses extra weight. PUM improved success by 45 percentage points over time alone. FOV improved success despite higher predicted uncertainty. Seeing a gate and estimating position precisely can help in different ways.

### Indoor flights

The real aircraft used motion capture for online state feedback. Figure 19 reports average MPCTC tracking error around 7 cm, with peak error around 23 cm at speeds reaching 9.8 m/s. The authors separately assessed images from the onboard camera. In Figure 22, FOV left no gate visible for 12.1% of the evaluated interval. Combining FOV and PUM reduced that to 7.7%. The simulated navigation success rate should stay separate from this hardware evidence.

## 4. Limitations

### Limitations Reported by the Authors

The uncertainty calculation assumes reliable orientation. A drifting heading can invalidate that assumption, especially with distant landmarks. The controller also trades progress against tracking accuracy. Pushing harder to recover time can erode the margin at a small opening.

### Additional Technical Considerations

A geometric projection can put a corner within the image even when motion blur prevents detection. An informative planned view may therefore deliver a poor observation. Hardware testing with visual feedback alone would help establish how much of the simulated advantage survives that feedback loop.

### Implications for Future Research

An adaptive planner could compare predicted visibility with the corners actually detected. If two expected landmarks disappear, it could briefly favour a wider view before accelerating. The useful outcome would be fewer missed gates per completed lap at a measured time cost.
