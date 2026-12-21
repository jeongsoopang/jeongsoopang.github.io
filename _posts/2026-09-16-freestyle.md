---
layout: single
title: 'Unlocking Aerobatic Potential of Quadcopters: Autonomous Freestyle Flight Generation and Execution'
lang: en
date: 2026-09-16 15:26:00 +0900
permalink: /drone-papers/freestyle/
categories:
- drone-papers
header:
  teaser: /assets/images/reading/freestyle/overview.svg
excerpt: "How do you ask a quadcopter to fly upside down at just the right part of a loop? The planner needs a description of the manoeuvre as well as a route."
author_profile: true
sidebar:
  nav: sidebar
classes: wide
source_url: https://doi.org/10.1126/scirobotics.adp9905
tags:
- Agile Flight
- Paper Notes
paper_year: 2025
---

**Mingyang Wang, Qianhao Wang, Ze Wang, Yuman Gao, Jingping Wang, Can Cui, Yuan Li, Ziming Ding, Kaiwei Wang, Chao Xu and Fei Gao**<br>
*Science Robotics 10(101), eadp9905, 2025*<br>
[DOI 10.1126/scirobotics.adp9905](https://doi.org/10.1126/scirobotics.adp9905) · [Author code](https://github.com/ZJU-FAST-Lab/Aerobatic-Planner)

An aircraft can arrive at the right place at the right time and still miss the point of a freestyle manoeuvre. The pilot may want the vehicle inverted above a gate, upright on exit and ready for another loop. Wang and colleagues investigate how to express those intentions precisely enough for a computer to turn them into an executable flight.

<figure>
  <img src="/assets/images/reading/freestyle/overview.svg" alt="An aircraft passes a gate, pitches upward and is inverted near the top of a loop." style="width:100%;height:auto">
  <figcaption>Conceptual side view of a power loop. Coloured rotor marks show body orientation.</figcaption>
</figure>

## 1. Problem

Imagine drawing a loop around a horizontal beam. Your pencil describes the route, but it says nothing about which side of the drone faces the ground at the top. Two flights can follow similar lines and look dramatically different.

A quadcopter has four rotors that push in a direction fixed to the body. Its **attitude** describes how that body is oriented. Flying upside down reverses the direction in which ordinary positive thrust acts relative to gravity. The pilot must arrange the approach speed, the rotation and the recovery together. A drone cannot simply pause upside down at a waypoint and wait for the next instruction.

One way to automate a trick is to design a specific sequence of commands for a particular flip. Connecting that move to another manoeuvre in a crowded setting is harder. The speed and orientation at the end of the first trick must be suitable for entering the next. A general route planner can avoid obstacles but has no reason to preserve the defining rotation of a trick.

The challenge is to let a person specify the features that matter artistically while leaving room for the computer to find a physically realistic way to perform them.

## 2. Proposed Method

### Describe a trick with a few intentions

The operator works with a previously scanned environment. The map supplies obstacles and landmarks for planning and helps the vehicle estimate its location during flight. A visual interface lets the operator place intentions and preview the resulting motion.

The first kind of intention gives a position. An ordered series describes the **topology** of the flight, meaning distinctions such as going through a gate, passing above it and returning on a particular side. Many curves can follow that same sequence.

The other two kinds add attitude information. One lets the optimizer choose where the desired orientation is achieved. The more restrictive version asks for that orientation near a nominated location. This distinction matters when a pilot cares about being inverted during the loop but has no strong preference about the precise centimetre at which it happens.

<figure>
  <img src="/assets/images/reading/freestyle/intentions.svg" alt="A point sets location, an inclined aircraft indicates attitude, and a shaded region couples the two." style="width:100%;height:auto">
  <figcaption>Conceptual examples of the three intention types in Fig. 5.</figcaption>
</figure>

Consider a power loop around a gate. Mark the passage through the opening and the return above it. Specify an inverted attitude near the top. Leave room to shift the onset of rotation. The optimizer can now use a more generous approach if the drone needs time to pitch over, while keeping the recognizable sequence intact.

### Move the curve and the clock together

The mapped free space provides a corridor for motion. The aircraft's position is described by a series of polynomial pieces, smooth curves whose coefficients determine position over time. The MINCO representation calculates those coefficients from intermediate waypoints, segment durations and endpoint conditions. This lets the solver concentrate on a smaller collection of meaningful choices.

The authors also optimize the instants at which the requested attitudes should occur. Moving an intention earlier changes how much time remains to recover. Moving its position changes the curvature and acceleration needed to reach it. Fixing either too early can force the other part of the solution to work unnecessarily hard.

The objective balances control effort, duration, agreement with intentions, the intended corridor and physical feasibility. Some requirements are built into the choice of variables. Others become penalties that grow with violations. A numerical optimizer called L-BFGS uses the local slope and a short memory of previous steps to improve the solution. A successful numerical solve still needs checks against physical limits.

### Recover the orientation from motion

**Differential flatness** is a property that allows the planner to reconstruct a vehicle's state and commands from a small collection of output curves and their rates of change. To see why that helps, imagine computing the acceleration along the loop. Gravity already supplies part of it. The remaining acceleration tells us how much thrust is needed and which way it must point.

That direction fixes the drone's thrust axis. One rotational freedom remains around that axis. A heading choice completes the picture. Changes in the resulting attitude determine how rapidly the aircraft must turn. A smooth drawing can therefore be rejected if it requires impossible angular speed.

<figure>
  <img src="/assets/images/reading/freestyle/thrust.svg" alt="Gravity always points downward while positive thrust rotates with the vehicle." style="width:100%;height:auto">
  <figcaption>Conceptual force directions. Arrow lengths are schematic.</figcaption>
</figure>

### Why a smooth angle can produce a sudden spin

Near ordinary level flight, the extra angle in the paper's flatness calculation behaves much like familiar yaw, the direction the nose faces on a horizontal compass. At extreme tilts the two can differ sharply. A tiny change in the inputs can produce a huge change in reconstructed heading. At a mathematical *singularity* the chosen conversion may even be undefined.

The authors introduce yaw compensation mapping (YCM). They specify a physical heading direction first and calculate the internal angle required by the flatness conversion. In the demonstrations the desired direction comes from trajectory velocity. The internal angle is allowed to change rapidly when that is what keeps the physical heading smooth.

The flight controller then compares measured position and velocity with the plan and adjusts the requested attitude. That distinction helps diagnose a difficult loop. A deviation from the original attitude can reflect a deliberate position correction or an imperfect response to that correction.

## 3. Experimental Results

### Did the aircraft follow the manoeuvre?

In the large-scale demonstration (Fig. 3D), planning limited thrust per unit mass to 1.5 times gravitational acceleration and angular velocity to 4 radians per second. During the highlighted manoeuvres at 2–4, 8–10 and 16–18 seconds, position error stayed within 15 cm and attitude error within 12°. Figure 4 separately shows a confined sequence repeated eight times, with tracking evaluated at intention points.

### Linking six power loops

Figure 6 compares a human pilot with the autonomous system. Ten successful single-loop examples illustrate the shape of the motion. The more demanding test required six successive loops through parallel gates.

| Six-loop sequence | Successful attempts | Attempts | Fraction |
|---|---:|---:|---:|
| Human pilot | 3 | 24 | 12.5% |
| Autonomous system | 5 | 5 | 100% |

<figure>
  <img src="/assets/images/reading/freestyle/results.svg" alt="The pilot completed three of twenty-four attempts and the system five of five." style="width:100%;height:auto">
  <figcaption>Physical trials, calculated from Fig. 6C and its accompanying discussion. Attempt counts differ.</figcaption>
</figure>

The paper's success definition includes dangerous attempts when the pilot recovered and continued. The human percentage above is calculated from the counts. The small and unequal samples support a comparison of this particular sequence. Five completions give limited evidence about reliability across pilots, courses or vehicles.

### What did the two design changes contribute?

Figure 7A examines the computed command without compensation. Holding the internal angle at zero produced an unwanted 360° heading change within 80 ms and a peak calculated angular speed near 200 rad/s. This was an infeasible command in the analysis. YCM allowed the internal angle to change through a full turn while avoiding the extra physical spin.

Figure 7B compares three optimization strategies over three manoeuvres with ten generated variations per condition. Fixing positions increased effort. Fixing the timing could distort the shape despite low effort. Joint optimization gave the best combined effort and time cost while preserving the intentions.

## 4. Limitations

### Limitations Reported by the Authors

The demonstrations rely on known maps, prescribed intentions and a heading aligned with motion. The authors discuss extending the heading choice and improving aerodynamic modelling. YCM addresses sensitivity near a singularity. The underlying mathematical singularities still require explicit handling.

### Additional Technical Considerations

A mapped gate can shift after scanning. An error near the top of a loop may also have consequences several seconds later because the recovery determines the next entry. Evaluating each intention independently could miss that dependence.

### Implications for Future Research

A perception-aware extension could estimate whether the next gate will remain observable during inversion. A replanner might then adjust the recovery timing while preserving the requested topology, or abandon the next trick if its entrance can no longer be verified.
