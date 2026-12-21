---
layout: single
title: Flying in Highly Dynamic Environments With End-to-End Learning Approach
lang: en
date: 2026-10-09 14:44:00 +0900
permalink: /drone-papers/temporal-lidar/
categories:
- drone-papers
header:
  teaser: /assets/images/reading/temporal-lidar/overview.svg
excerpt: "Stacking laser scans turns motion into a pattern that a drone can use to dodge a thrown ball or hold its position."
author_profile: true
sidebar:
  nav: sidebar
classes: wide
source_url: https://doi.org/10.1109/LRA.2025.3547306
tags:
- Agile Flight
- Paper Notes
paper_year: 2026
---

**Xiyu Fan, Minghao Lu, Bowen Xu and Peng Lu**<br>
*IEEE Robotics and Automation Letters, 2025*<br>
[DOI 10.1109/LRA.2025.3547306](https://doi.org/10.1109/LRA.2025.3547306) · [Full text](https://arxiv.org/pdf/2503.14352)

A ball appears two metres to the left of a hovering drone. It might be falling away, coming straight at the propellers or passing safely behind. A single range reading barely distinguishes those cases. Fan and colleagues arrange a short history of laser measurements into a picture in which the shape of a streak carries information about motion.

<figure>
  <img src="/assets/images/reading/temporal-lidar/overview.svg" alt="Four successive views put a ball progressively closer to a hovering drone." style="width:100%;height:auto">
  <figcaption>Conceptual sequence. Each panel is a later observation of the same encounter.</figcaption>
</figure>

## 1. Problem

Stand beside a football pitch and close one eye. A photograph tells you roughly where a ball is. A few successive glimpses tell you whether to duck. For a small flying robot, obtaining those glimpses and converting them into action before impact is a demanding part of obstacle avoidance.

One common design separates the world into moving objects, tracks each object's location, forecasts its path and searches for a route around those predictions. That decomposition is useful when the system can reliably tell which measurements belong to which object. A small fast ball may return very few laser points. Missing it for a scan complicates matching it to its earlier position.

A second design trains a neural network to choose an action from current sensor data. That avoids a long chain of calculations but discards a clue that matters particularly when the aircraft is stationary. Objects can move even when the drone has no intention of travelling.

This paper studies a narrower task that makes the sensing problem manageable. The quadrotor holds a flight level and can move horizontally. It must approach a target or hover near it, yield to threats and resume its task once the threat passes.

## 2. Proposed Method

### Turn a cloud of points into a ring

LiDAR sends out pulses of light and measures their return times to estimate ranges. A scan is a collection of three-dimensional points. A sliding window retains recent returns so a small object missed in part of a scan has another chance to appear.

The preprocessing step selects points near the current flight altitude. In the physical deployment the vertical band extends one metre above and below the vehicle. This removes many floor and ceiling returns that would otherwise appear close to an aircraft moving horizontally.

Look down at the aircraft and divide the circle around it into 36 equal sectors. Each sector spans ten degrees. Keep the closest valid return in each direction and divide its distance by the 10 m sensing limit used in the representation. A sector with no qualifying return receives a value of one.

<figure>
  <img src="/assets/images/reading/temporal-lidar/range.svg" alt="Two points fall inside one sector and the nearer orange point determines its short bar." style="width:100%;height:auto">
  <figcaption>Illustrative subset of sectors. Bar length encodes range.</figcaption>
</figure>

For example, a return at 2 m becomes 0.2, while one at 8 m becomes 0.8. These illustrative numbers show both the convenience and the cost of compression. One fixed-length vector represents a crowded room or an empty one. Two objects aligned in the same sector collapse to the closer measurement.

### Give the second image axis to time

The controller receives a 36 × 36 obstacle map. One direction through this array runs through angles and the other through recent observations. A nearby return produces a darker entry in the paper's visualization. When an obstacle crosses several directions, that entry moves across successive rows. An object approaching head-on can stay in the same column and grow darker.

The map records **relative motion**. A wall can appear to approach because the drone accelerated toward it. The network also receives current horizontal velocity and the preceding acceleration command. These clues help distinguish changes associated with the drone's own motion from changes in the outside world.

A residual neural network processes the array. Small filters look for patterns across neighbouring angles and times, while shortcut connections carry earlier features into deeper layers. The result is a compact description that can influence steering without assigning a permanent identity and a predicted track to each ball.

### Teach the drone when to leave its target

The other input is the target's horizontal displacement from the aircraft. For a hover command that displacement can be almost zero. A rule that only minimizes distance to the target would then resist the very movement needed to dodge.

The authors train in Unity using reinforcement learning. A policy tries actions and receives scores for their consequences. Proximal policy optimization adjusts the probabilities of the actions using accumulated rewards, limiting the size of successive changes to keep training stable.

The reward includes progress toward the destination, speed regulation, clearance and a term for maintaining a hover near the goal. It also accounts for acceleration and penalizes collisions. The distinctive dynamic term increases the importance of clearance along an obstacle's direction of motion. During training the simulator knows how obstacles move. That information shapes the score even though the deployed controller must read movement from its observations.

<figure>
  <img src="/assets/images/reading/temporal-lidar/history.svg" alt="A sloping streak crosses directions while a second streak stays at a fixed bearing." style="width:100%;height:auto">
  <figcaption>Conceptual temporal map. The small grid illustrates the two axes of the full 36 by 36 input.</figcaption>
</figure>

### From a streak to a sideways acceleration

Suppose the target is directly ahead and an incoming ball sweeps from left to right across the intended route. The network combines the changing ranges with the drone's velocity and target displacement. Its output is a pair of horizontal acceleration commands. The PX4 flight controller changes tilt and thrust to realize them.

A sideways acceleration changes velocity gradually. The next decision sees both the new range pattern and the previous request. Once the ball passes, accelerating back toward the target becomes attractive again. In a hover task the target stays where it was. In a navigation task the same mechanism lets the drone resume forward progress. The policy learns the whole response through repeated trials.

## 3. Experimental Results

### How does clutter affect navigation?

Section IV-A uses five simulated 20 × 20 m arenas with ten random targets per scenario. Moving obstacles change direction and speed within a 0–4 m/s range. Success requires reaching the target without colliding. Table III gives these examples, with processing time reported for the learned method.

| Moving / fixed objects | Success | Inference | Mean speed |
|---|---:|---:|---:|
| 10 / 10 | 100% | 3.4 ms | 4.1 m/s |
| 20 / 20 | 70% | 3.8 ms | 4.5 m/s |
| 40 / 30 | 50% | 5.2 ms | 3.8 m/s |
| 40 / 0 | 80% | 3.5 ms | 3.8 m/s |

With 40 moving and 30 fixed objects the optimization baseline cited as reference 15 reached 30%, compared with 50% here. Its 35 ms figure combines perception and planning. The learned timing measures inference, so dividing those times would overstate what we know about complete system speed.

### Does the motion-sensitive reward help?

<figure>
  <img src="/assets/images/reading/temporal-lidar/results.svg" alt="Success in simulation increases from 20 to 40 percent with the dynamic term." style="width:100%;height:auto">
  <figcaption>Redrawn from Table IV. The speed belongs to the obstacles.</figcaption>
</figure>

Table IV repeats the third scenario with a modified reward. At a mean obstacle speed of 1 m/s, success rose from 50% to 60% with the dynamic term. At 2 m/s it rose from 30% to 50%, and at 3 m/s from 20% to 40%. The last comparison is a 20 percentage point gain. The remaining failures show how difficult the dense case still is.

### Whose speed was 6 m/s?

In Figure 6 the **ball** travelled up to 6 m/s in an avoidance demonstration. The researchers also threw two balls toward a hovering aircraft. In a separate moving demonstration the drone travelled toward its goal at 2 m/s while avoiding balls. Figure 7e reports the **drone** reaching 6 m/s in a different course with sparse obstacles. Combining those observations into one high-speed encounter would misrepresent the evidence.

## 4. Limitations

### Limitations Reported by the Authors

The acceleration commands can fluctuate frequently. The policy also operates within a horizontal plane. A climbing manoeuvre or an obstacle dropping through several flight levels would require a richer representation and action space.

### Additional Technical Considerations

A thin obstacle can disappear behind a nearer return in the same sector. A longer history may retain its earlier motion but also keep obsolete evidence. Ten target trials per layout give a fairly coarse success measure, and the physical demonstrations do not establish a collision probability for arbitrary throws.

### Implications for Future Research

An adaptive history window could emphasize recent measurements during a rapid crossing and retain more evidence during slow hovering. A useful test would compare that design with fixed windows while measuring missed detections, peak acceleration and the time needed to settle back at the hover point.
