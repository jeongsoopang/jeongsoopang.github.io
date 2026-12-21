---
layout: single
title: Learning Vision-Based Agile Flight via Differentiable Physics
lang: en
date: 2026-09-18 18:38:00 +0900
permalink: /drone-papers/differentiable-flight/
categories:
- drone-papers
header:
  teaser: /assets/images/reading/differentiable-flight/overview.svg
excerpt: "A simulated collision can teach a drone which earlier command should have changed. The key is tracing consequences backward through the equations of motion."
author_profile: true
sidebar:
  nav: sidebar
classes: wide
source_url: https://doi.org/10.1038/s42256-025-01048-0
tags:
- Agile Flight
- Paper Notes
paper_year: 2025
---

**Yuang Zhang, Yu Hu, Yunlong Song, Danping Zou and Weiyao Lin**<br>
*Nature Machine Intelligence 7, 954–966, 2025*<br>
[DOI 10.1038/s42256-025-01048-0](https://doi.org/10.1038/s42256-025-01048-0) · [Full text](https://arxiv.org/pdf/2407.10648) · [Code](https://github.com/HenryHuYu/DiffPhysDrone)

A drone clips a branch. Was the last steering correction too small, or should the drone have started turning half a second earlier? A simulator normally tells us what happened after each command. Zhang and colleagues build one that can also estimate how changing an earlier command would change a later near miss. That extra information becomes a teaching signal for a visual pilot.

<figure>
  <img src="/assets/images/reading/differentiable-flight/overview.svg" alt="Forward motion leads toward an obstacle and a reverse arrow returns learning feedback." style="width:100%;height:auto">
  <figcaption>Conceptual training loop. The backward arrow carries derivatives, not reverse flight.</figcaption>
</figure>

## 1. Problem

Imagine learning to throw a ball through a hoop. After each throw you get either a point or nothing. You could eventually improve by trying many variations. Now imagine seeing how much higher the ball would have passed if you had released it a little faster. That clue gives you a direction for the next attempt.

A common form of reinforcement learning works through repeated trials. A policy chooses an action, observes what happens and uses rewards to make promising actions more likely. It can learn without knowing the equations inside the environment. Even with rewards along the way, estimating which early action helped can require many samples.

For vision-based flight the problem is compounded by the number of possible scenes. A network must learn how apparent distance, closing speed and the vehicle's ability to turn interact. Copying a planner is another option, but it requires a source of demonstrations and inherits choices made by that planner.

The paper uses a fact about flight. We already know quite a lot about the relationship between force and motion. If the simulator exposes that relationship during training, it can give a more specific correction than an overall flight score.

## 2. Proposed Method

### Run the flight forward

The simulator treats the drone's translation as the motion of a point mass. This means keeping track of position and velocity while approximating how commanded thrust changes acceleration. A full model of every motor and spinning propeller would introduce many more interacting quantities. The simpler model still includes gravity, air resistance and a delayed response to commands.

A depth camera gives the distance to visible surfaces. The training system renders these observations from simulated geometry. A nearby obstacle should remain prominent even after shrinking the image, so the authors invert depth and keep local maxima. In this representation a closer return has a larger value. The network receives a compact 16 × 12 image.

Convolutional filters detect patterns across neighbouring pixels. The network combines their output with a target velocity, estimated attitude and, in some configurations, an estimate of current velocity. A gated recurrent unit maintains a memory across frames. It can use the growing size of an obstacle as evidence that the vehicle is closing in.

The network predicts desired thrust acceleration and an estimate of velocity. The forward simulator applies the command, updates motion and produces the next observation. Repeating those steps creates a flight history.

### See why an early correction matters

Suppose the aircraft has no sideways velocity and can apply an additional lateral acceleration of 2 m/s². Hold it for half a second. Sideways velocity rises from zero to 1 m/s, averaging 0.5 m/s over the interval. The vehicle moves 25 cm sideways.

Wait until only a quarter second remains and apply the same acceleration. The final sideways speed is now 0.5 m/s and the displacement only 6.25 cm. A branch requiring 15 cm of extra clearance separates the outcomes. This classroom example ignores drag and actuator lag. It illustrates how a small timing change can decide the outcome.

<figure>
  <img src="/assets/images/reading/differentiable-flight/timing.svg" alt="An early turn clears a 15 centimetre threshold while a later turn falls short." style="width:100%;height:auto">
  <figcaption>Illustrative constant acceleration calculation. Both curves use 2 metres per second squared.</figcaption>
</figure>

### Convert the history into a learning signal

A **loss** is a score the network tries to reduce. The authors penalize disagreement with the requested velocity, dangerous approaches to obstacles, large accelerations and rapid changes of acceleration. The last quantity is jerk. These terms keep the easy solution of simply stopping from being uniformly attractive and discourage a succession of violent corrections.

The obstacle term accounts for closing speed. A nearby wall becomes urgent when the vehicle is heading into it. Moving away from that same wall should leave the pilot free to concentrate on the next threat.

Now run the reasoning backward. The simulator knows how the loss changes with final position, how position changes with velocity and how velocity changes with earlier thrust. Combining these small sensitivities gives a **gradient**, a direction in which changing the network parameters would change the flight cost. Following this chain across successive time steps is called backpropagation through time.

<figure>
  <img src="/assets/images/reading/differentiable-flight/derivative.svg" alt="Thrust affects velocity and position. The gradient follows those links in reverse." style="width:100%;height:auto">
  <figcaption>Conceptual dependency chain through the simulator.</figcaption>
</figure>

Repeatedly multiplying sensitivities can make a distant signal overwhelmingly large. The authors reduce the weight of gradients propagated over long time intervals. This temporal decay makes the optimization more stable while keeping a useful link to recent actions. It also means the learner receives less direct pressure to solve distant consequences in a single update.

### From one pilot to several

During deployment the vehicle runs the forward network. It has no need to replay the flight backward. Low-level control translates the thrust request into aircraft motion. The aircraft described in the manuscript uses a RealSense D435i at 15 Hz and an 11 g single-board computer (Hardware setup). The real vehicle's drag and response differ from an ideal point, so the authors calibrate the model and vary conditions during training.

Other aircraft can appear in the depth observations as moving obstacles. Imagine two vehicles attempting to use the same opening. Moving forward becomes costly for one as the other approaches. Slowing down can reduce the immediate collision cost while allowing progress soon afterward. Waiting and following can therefore emerge without a central scheduler assigning passage times.

## 3. Experimental Results

### Learning efficiency in simulation

The figure numbers here follow the linked public manuscript, *Back to Newton's Laws*, version 2. Figure 8 includes two distinct comparisons. The first measures navigation success during learning. The second asks how many simulation samples are needed to attain a reward level.

| Test | Differentiable training | Comparison |
|---|---:|---:|
| Success at iteration 1,000, average speed 5 m/s | 100% | Agile, 20% |
| Samples to reach the PPO reference reward | About 10% | PPO, 100% reference |

<figure>
  <img src="/assets/images/reading/differentiable-flight/results.svg" alt="The comparison reports 20 percent for Agile and 100 percent for differentiable training." style="width:100%;height:auto">
  <figcaption>Simulation, redrawn from the public manuscript discussion of Fig. 8. Average speed was 5 m/s.</figcaption>
</figure>

PPO stands for proximal policy optimization, the reinforcement learning baseline used here. The sample comparison concerns matching its maximum reward in this setup. It cannot tell us that every training run takes one tenth of the wall-clock time. Computing derivatives also takes work.

The ablation in the same section found poorer performance without temporal gradient decay. Higher-resolution training images helped during training but yielded worse test performance in this comparison. The authors suggest sensitivity to depth quality and overfitting as possible explanations.

### Forest flights and shared openings

The published paper reports real forest speeds up to **20 m/s**. The public manuscript shows that run in Figure 5F. Separate dense-obstacle examples in Figures 5C–D show 7 m/s. The peak in one setting is a poor guide to the speed sustainable through every stand of trees.

Figure 6 describes six physical drones crossing a narrow opening. Success required all vehicles to finish within 1.2 m of their goals without collision. The authors observed waiting, following and retreating. Motion capture supplied reference directions and velocity estimates in this test. The vehicles did not exchange their individual states with each other.

## 4. Limitations

### Limitations Reported by the Authors

The authors describe unstable gradients in the unmodified simulator and the need to calibrate drag and control response. They also discuss speed limits imposed by available test space and the sensitivity of high-resolution policies to sensing conditions.

### Additional Technical Considerations

A gradient is only as accurate as the model along the simulated flight. A propeller striking a twig or a sudden loss of depth measurements can change behaviour abruptly. A smooth local sensitivity may miss that change. Observed cooperation also leaves open how often equally matched aircraft might both wait at a doorway.

### Implications for Future Research

A future experiment could vary response delay during training and test whether the policy begins turning earlier under uncertainty. A short predictive world model could also estimate which nearby aircraft will cross first. Measuring waiting time alongside collisions would reveal whether such predictions improve cooperation.
