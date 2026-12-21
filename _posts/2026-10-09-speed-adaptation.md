---
layout: single
title: Learning Speed Adaptation for Flight in Clutter
lang: en
date: 2026-10-09 15:46:00 +0900
permalink: /drone-papers/speed-adaptation/
categories:
- drone-papers
header:
  teaser: /assets/images/reading/speed-adaptation/overview.svg
excerpt: "A drone should slow before a blind corner even when its map shows no obstacle ahead. A learned speed limit gives the planner time to see."
author_profile: true
sidebar:
  nav: sidebar
classes: wide
source_url: https://doi.org/10.1109/LRA.2024.3421789
tags:
- Agile Flight
- Paper Notes
paper_year: 2024
---

**Guangyu Zhao, Tianyue Wu, Yeke Chen and Fei Gao**<br>
*IEEE Robotics and Automation Letters, 2024*<br>
[DOI 10.1109/LRA.2024.3421789](https://doi.org/10.1109/LRA.2024.3421789) · [Full text](https://arxiv.org/pdf/2403.04586)

A drone approaches the end of a wall. The space beside it looks clear, yet the camera cannot see around the corner. By the time a hidden pillar appears, the aircraft may have too little room to brake. Zhao and colleagues ask whether a pilot can learn to recognize that uncertainty and temporarily lower the speed available to a conventional planner.

<figure>
  <img src="/assets/images/reading/speed-adaptation/overview.svg" alt="A wall hides a pillar until the drone moves beyond its edge." style="width:100%;height:auto">
  <figcaption>Conceptual top view. The grey region represents missing information.</figcaption>
</figure>

## 1. Problem

Think about the difference between driving along an empty straight road and passing a parked van near a pedestrian crossing. The distance to the nearest visible object may be similar. Your ability to see what could enter your path is very different.

A drone's depth camera measures distance within a limited field of view. A nearby tree hides the branches behind it. Turning the aircraft also turns the camera, so a region important to the next manoeuvre can remain unseen. After a measurement arrives the computer still has to update the map, plan a curve and begin changing the drone's motion.

A fixed speed limit forces a compromise across the entire flight. Set it low enough for the worst blind corner and the drone wastes time in open space. Raise it for the straight stretches and the planner may eventually need a sharper turn than the controller can execute.

One could write a rule that slows down near obstacles. But distance alone misses the effects of visibility, processing delays and the way a particular aircraft follows commands. This paper learns a single decision that can account for all three. How much speed should the trajectory planner be allowed to use right now?

## 2. Proposed Method

### Separate permission from motion

The system has two nested decision makers. An outer policy, learned through simulated experience, sets a speed constraint. The inner EGO-Planner uses a model of motion, a local map and a target to generate a timed curve under that constraint. A tracking controller turns deviations from the curve into corrections.

A speed constraint is an upper bound requested from the planner. If it is 3 m/s, the planner might choose 1 m/s while turning or zero at the destination. Lowering the bound also cannot instantly remove momentum. The measured speed can briefly exceed a new request as the aircraft slows.

<figure>
  <img src="/assets/images/reading/speed-adaptation/limit.svg" alt="The speed limit changes in steps while the actual speed responds gradually." style="width:100%;height:auto">
  <figcaption>Illustrative profiles without experimental values. A raised limit permits acceleration.</figcaption>
</figure>

This separation gives the learning problem a small action space. The network need only choose how much speed to permit. The existing planner still determines the route, and the tracking controller handles the detailed corrections.

### Show the policy where the planner wants to go

A map full of nearby trees can be harmless if the route leads away from them. To show the policy which areas matter, the system first plans a provisional trajectory using the previous speed constraint and the latest observations. This preview is an input to the decision. It is never sent directly for execution.

The method draws that preview onto a local three-dimensional occupancy map. Each small map cell has one of four labels. It is free, occupied, unknown or on the trajectory. The distinction between unknown and free is crucial. A camera that cannot see behind a wall provides no evidence that the hidden floor space is clear.

The system samples the provisional curve at time intervals and takes horizontal slices of the map at the corresponding heights. This reduces the volume of data while retaining the surroundings relevant to the upcoming motion. A convolutional encoder learns patterns in the slices. Additional inputs include current velocity, the previous constraint and tracking error, the difference between actual and desired position.

<figure>
  <img src="/assets/images/reading/speed-adaptation/map.svg" alt="A dashed provisional route goes around a wall toward unknown cells." style="width:100%;height:auto">
  <figcaption>Conceptual horizontal slice. The preview tells the policy which part of the map matters.</figcaption>
</figure>

### Learn from both ordinary turns and rare failures

Training uses soft actor–critic, a reinforcement learning algorithm. An actor proposes a speed limit and a critic estimates how valuable that choice will be over future decisions. The algorithm encourages trying different actions while learning which ones tend to lead to good outcomes.

A problem with rewarding speed alone is that acceleration pays immediately while a collision may come many updates later. The authors begin with frequent guidance. They combine obstacle distance, volume and count into a rough estimate of danger. In risky situations the reward encourages restraint. Elsewhere it encourages progress. That provides useful practice before the policy understands delayed consequences.

During the second stage the visual encoder is frozen. The policy is fine-tuned with a speed reward proportional to actual speed. Failures still end an episode. Collisions, emergency stops and a planning calculation that misses its usable time window all matter. A replay mechanism gives informative past transitions more opportunities to influence learning.

The simulator runs 30 environments in parallel. Its clock keeps moving during mapping and planning. Sensor information arrives asynchronously. The aircraft also has to follow the path using a feedback controller. Those details allow the learner to experience what happens when a geometrically sound plan arrives late.

### Turn the blind corner

A depth update shows a wall with unexplored space beside it. The provisional trajectory bends toward that space. The policy sees the bend, the unknown cells and the aircraft's current motion. Lowering the speed limit gives the drone time to see around the corner. When the pillar appears, the planner can bend around it. Once the view opens up the policy can relax the limit.

The reported system updates depth at 15 Hz, evaluates the outer policy at 10 Hz and tracks position at 50 Hz. A change between −0.3 and +0.5 m/s leaves replanning to the planner's usual rules (Section VI-A). This avoids forcing another expensive solve for every small adjustment.

## 3. Experimental Results

### Completing an unfamiliar course

Figures 5 and 6 compare fixed limits, the two individual training stages and the complete approach. Each setting received 50 simulation trials. Success means completing the whole course. Average traversal speed uses successful runs alone. A failed run that ended early therefore cannot raise the reported speed by finishing quickly.

The two-stage policy achieved a completion rate similar to the conservative 1.5 m/s limit while moving faster on successful runs. Raising a fixed bound toward 4 m/s increased speed at the expense of completion. Figure 6 also places both single-stage alternatives below the combined policy in success. The preliminary reward helps learning, but keeping that hand-designed judgement throughout training limits the final result.

### Comparing two adaptive strategies

<figure>
  <img src="/assets/images/reading/speed-adaptation/results.svg" alt="Mean speeds are 1.69 and 2.21 metres per second." style="width:100%;height:auto">
  <figcaption>Simulation, redrawn from Fig. 7 over 30 trials. These are achieved speeds.</figcaption>
</figure>

The separate comparison in Figure 7 uses 30 trials and reports average velocities. EVA-Planner adjusts behaviour through a hand-designed cost.

| Method | Reported average velocity |
|---|---:|
| EVA-Planner | 1.69 m/s |
| Learned speed adaptation | 2.21 m/s |

The difference was 0.52 m/s. The authors observed larger changes in velocity with the learned policy. They excluded EVA-Planner from Figure 6 because trajectory generation was unreliable on that particular course. The two figures answer different questions.

### Physical flights

The aircraft carried a RealSense D430 and a Jetson Orin NX. Indoor tests used motion capture. Outdoor tests combined camera and inertial information to estimate motion. Figure 9 compares fixed limits of 2.5 and 3.5 m/s with adaptation around a hidden pillar. Even a planned curve free of collisions could demand a turn too abrupt to track.

In the artificial clutter of Figure 10, the fixed 2.5 m/s configuration failed in half the trials. The authors describe almost all adaptive flights as successful without giving an exact percentage there. Figure 1 shows outdoor examples including a narrow passage between trunks.

## 4. Limitations

### Limitations Reported by the Authors

The inner planner chooses which side of an obstacle to pass. A poor route choice can leave little opportunity to accelerate, however well the outer policy works. The authors also acknowledge that simulated processing delays only approximate the deployed computer.

### Additional Technical Considerations

Completing a course quickly and keeping commands smooth are separate goals. Repeated changes in the bound could be undesirable for a drone carrying a camera. Comparing acceleration and image blur alongside completion time would help evaluate that application.

### Implications for Future Research

A future policy could compare slowing down with turning the camera earlier. Measuring how much unknown space becomes visible before braking is necessary would help explain whether a speed reduction buys useful perception or simply postpones a difficult decision.
