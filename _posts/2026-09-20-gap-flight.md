---
layout: single
title: Precise Aggressive Aerial Maneuvers with Sensorimotor Policies
lang: en
date: 2026-09-20 18:02:00 +0900
permalink: /drone-papers/gap-flight/
categories:
- drone-papers
header:
  teaser: /assets/images/reading/gap-flight/overview.svg
excerpt: "A quadrotor can hit a narrow frame even when its centre passes straight through. A simulator teaches it when to tilt and how to recover."
author_profile: true
sidebar:
  nav: sidebar
classes: wide
source_url: https://doi.org/10.1126/scirobotics.aeb0180
tags:
- Agile Flight
- Paper Notes
paper_year: 2026
---

**Tianyue Wu, Guangtong Xu, Zihan Wang, Junxiao Lin, Tianyang Chen, Yuze Wu, Zhichao Han, Zhiyang Liu and Fei Gao**<br>
*Science Robotics, 2026*<br>
[DOI 10.1126/scirobotics.aeb0180](https://doi.org/10.1126/scirobotics.aeb0180) · [Full text](https://arxiv.org/pdf/2604.05828) · [Research data](https://doi.org/10.5281/zenodo.18005929)

Threading a needle would be much harder if tilting the needle also changed the direction your hand accelerated. A quadrotor faces exactly this coupling. Wu and colleagues teach a simulated aircraft how to line up its entire body with a narrow opening, then teach another controller to reproduce the manoeuvre from a camera and onboard measurements.

<figure>
  <img src="/assets/images/reading/gap-flight/overview.svg" alt="A level aircraft intersects a sloping frame. A banked aircraft fits the same opening." style="width:100%;height:auto">
  <figcaption>Conceptual front view. Both aircraft centres follow the same line through the gap.</figcaption>
</figure>

## 1. Problem

Picture carrying a wide table through a narrow doorway. You might rotate it onto its side, move forward and lower it again. The middle of the table follows a simple path. Its corners determine whether the move works.

A quadrotor's propellers sweep out discs far from the centre. To decide whether they fit, we need its location and its **attitude**, the orientation of its body. Together they specify a rigid pose. Engineers call the space of these poses SE(3). Three numbers describe translation, and three independent rotations describe orientation.

For a drone the timing also matters. Rolling onto one side redirects the force produced by the propellers. At a 90-degree roll that force points sideways. Gravity keeps pulling down. The drone must arrive with enough vertical motion to get through and enough room to recover. A path for a single point misses both the swept volume and the change in lift.

One approach estimates the gap's exact pose, calculates a trajectory and asks a controller to track it. A small estimation error can consume the available clearance. Planning for a particular rectangle also requires new work for an unfamiliar shape. Learning a direct response to observations presents its own difficulty. Almost every random sequence of motor commands hits the frame. How can a learner discover the rare sequences that deserve repeating?

## 2. Proposed Method

### Start practice in useful places

The researchers use a policy, a function that chooses an action from observations. In reinforcement learning, the policy tries actions in simulated flights and receives numerical rewards. A reward for clearing the frame is valuable only if the learner sometimes gets there.

A model-based planner first uses the vehicle's equations of motion to construct candidate manoeuvres. During training the simulator can start a flight partway along one of these trajectories. The paper calls this an **informed reset**. A learner that begins just before a difficult roll gets repeated practice adjusting the timing. If every lesson begins across the room, most attempts may end before the roll even starts.

<figure>
  <img src="/assets/images/reading/gap-flight/reset.svg" alt="A practice episode begins near the opening on a candidate flight curve." style="width:100%;height:auto">
  <figcaption>Conceptual side view. A model supplies starting states for exploration.</figcaption>
</figure>

The reference determines useful starting conditions. The learner can depart from it and discover a different recovery. This freedom matters for a sequence of gaps where a fast first crossing may leave too little room to change direction.

### Give the first controller a better view

The teacher receives points describing the opening relative to the aircraft, body-relative velocity, roll and pitch and the previous command. Some of these quantities are available exactly inside a simulator and difficult to measure directly in flight. They are called **privileged information**. Points can represent different boundaries without requiring a separate set of geometric rules for each opening.

The teacher produces collective thrust, the total push of the rotors, and three body rates, the requested speeds of rotation around the aircraft's axes. The low-level flight controller distributes those demands among motors. The learned policy can therefore time the roll without learning every electrical detail of a motor.

The reward promotes traversal, smooth control and behaviour that the camera-based learner can reproduce, with a further cost for excessive speed. Proximal policy optimization (PPO) updates an action network using the results of many trials. A separate critic estimates how promising a situation is. PPO limits the incentive for a large change in action probabilities from one update to the next, helping preserve behaviour that already works.

### Teach the camera-based student

The deployed student sees a 320 × 256 mask highlighting the gap. Removing texture reduces the difference between a simulated image and a real one. A convolutional network detects spatial patterns in the mask. A gated recurrent unit combines these features with roll, pitch and the preceding action, retaining useful information across frames. An expanding opening can signal approach. A shifting opening can indicate sideways motion.

<figure>
  <img src="/assets/images/reading/gap-flight/student.svg" alt="Teacher commands supervise a student using a sequence of images." style="width:100%;height:auto">
  <figcaption>Conceptual training diagram. Both controllers also receive attitude and previous commands.</figcaption>
</figure>

During **policy distillation**, the student flies in simulation and the teacher supplies the action it would choose at each visited state. The paper uses a variant of the interactive imitation method DAgger with samples from the current policy. When the student drifts left, it learns what to do from that unfamiliar position. A collection of perfect teacher flights could contain few such recoveries.

Training varies simulated conditions and adds disturbances. This exposes the student to changes in relative motion even with a stationary training target. The 60 Hz observation stream gives fewer views per metre as speed rises. A separate prediction indicates whether the entire aircraft has crossed, allowing recovery control to take over.

### Two tilted openings in a row

Consider a first frame tilted left with the next one displaced right. The student uses the first mask to time its roll. It must reduce speed early enough to redirect its thrust between openings. The visual input focuses on one gap at a time, switching when the preceding target disappears. The recurrent state helps bridge that transition. The authors specifically train on multiple openings for this task. Their moving single-gap demonstrations ask a different question about transfer to unexpected motion.

## 3. Experimental Results

### Does a better starting point help?

Figure 7A compares simulated training with a budget of one billion samples. For a single rectangular gap the average success rate reached about 96% with informed resets and about 70% without them. On the staggered three-gap Track 5, training without the resets failed to discover a successful second traversal. Slowing down before that crossing conflicts with the immediate incentive to advance.

### Physical gaps

The opening in Figure 2 measured 20 × 60 cm. An aligned aircraft 10 cm high has only 5 cm above and below when centred. The results below separate rotation about the forward axis (roll) from pitching the opening.

| Physical test | Attempts | Success |
|---|---:|---:|
| Roll up to 60° | 30 | 29 of 30 |
| Roll above 60° | 30 | 27 of 30 |
| Pitch 30° | 15 | 100% |
| Pitch 45° | 15 | 80% |
| Pitch 60° | 15 | 73.3% |

<figure>
  <img src="/assets/images/reading/gap-flight/results.svg" alt="Success decreases from 100 to 80 to 73.3 percent." style="width:100%;height:auto">
  <figcaption>Redrawn from the physical pitch trials described with Fig. 2. Each row represents 15 attempts.</figcaption>
</figure>

The pitch trials used a separately trained policy. The frame could disappear from the camera during braking because of its limited vertical field of view. The larger pitch angles were harder in these trials. With fifteen attempts per setting, one outcome changes the percentage by nearly seven points. That limits the precision of comparisons between nearby angles.

### Moving and consecutive targets

Figure 3A shows real handheld moving frames even though training used static gaps. Figure 3C separately varies target speed in simulation to test randomization. Figure 4 includes physical aircraft experiments with synthetic visual input generated from measured motion. This hardware-in-the-loop arrangement lets researchers test a difficult sequence without destroying propellers. It cannot establish the reliability of detecting three real frames under changing light.

## 4. Limitations

### Limitations Reported by the Authors

The experiment relies on extracting masks from artificial landmarks. Finding a real passable region among branches remains open. The supplementary discussion also identifies the shrinking correction window at higher speeds. At a fixed 60 Hz observation rate the aircraft travels farther between views as speed rises.

### Additional Technical Considerations

A disappearing mask can mean successful passage or an occluded target. Those interpretations demand different actions. The cost of an early recovery command depends on whether the rear propellers have cleared the frame. That makes the timing of the traversal prediction worth measuring independently.

### Implications for Future Research

A useful next experiment would hide part of the second opening for controlled intervals and measure both clearance and the decision to continue. A short-term world model could preserve a belief about unseen edges, while an uncertainty estimate could trigger a slower approach when the predicted opening becomes unreliable.
