---
layout: single
title: Bootstrapping Reinforcement Learning with Imitation for Vision-Based Agile Flight
lang: en
date: 2026-10-08 17:48:00 +0900
permalink: /drone-papers/bootstrap-rl/
categories:
- drone-papers
header:
  teaser: /assets/images/reading/bootstrap-rl/overview.svg
excerpt: "A racing drone first learns to copy a better-informed pilot. Carefully controlled practice then teaches it to recover when its view changes."
author_profile: true
sidebar:
  nav: sidebar
classes: wide
source_url: https://proceedings.mlr.press/v270/xing25a.html
tags:
- Agile Flight
- Paper Notes
paper_year: 2024
---

**Jiaxu Xing, Angel Romero, Leonard Bauersfeld and Davide Scaramuzza**  
*Conference on Robot Learning 2024, PMLR 270 (2025)*  
[Paper](https://proceedings.mlr.press/v270/xing25a.html) · [Project](https://bootstrap-rl-with-il.github.io/)

A trainee racing pilot may know what to do when a gate is centred in the camera. What happens when a gust pushes the aircraft sideways and half the gate disappears? Xing and colleagues use imitation to get a visual controller through its first laps. Then they let the controller improve by experiencing the consequences of its own decisions.

<figure>
  <img src="/assets/images/reading/bootstrap-rl/overview.svg" alt="A full-state teacher guides a student before reward-based practice." style="width:100%;height:auto">
  <figcaption>Conceptual training sequence. Only the student policy pilots the aircraft at test time.</figcaption>
</figure>

## 1. Problem

Imagine learning a racecourse by watching recordings of a champion. The recordings show almost perfect approaches. Your own first lap might put you close to the outside of every bend. The views you need most are the ones the champion rarely encountered.

This is **distribution shift**. A small action error changes the next image, which can trigger a larger error. A policy trained only to reproduce recorded commands has little reason to know how to recover from a situation missing from its lessons.

Reinforcement learning offers a way to practise recovery. A simulated drone receives rewards for progress and successful gate crossings. But a beginner choosing actions directly from images must discover how to stay upright, recognize the course and steer through an opening before it regularly earns a crossing reward. Crashing early deprives it of practice on every later gate.

The paper tackles both problems with a sequence of teachers and feedback signals. It also studies a less obvious danger. Switching a competent imitator to reinforcement learning can destroy the very skill that made further practice possible.

## 2. Proposed Method

### First teach a pilot that can see the simulator state

A policy maps observations to actions. The first policy has access to quantities such as orientation, velocity, rotational speed and the relative position of the next gate. These variables are available in simulation even when a real camera cannot observe them directly.

The action consists of collective thrust and three body rates. Thrust is the combined push of all four rotors. Body rates specify how quickly the vehicle should roll, pitch and turn about its own axes. The low-level controller handles the rotors.

The teacher learns by proximal policy optimization (PPO). It tries actions and gradually increases the likelihood of choices that did better than expected. The reward values progress and passing a gate, penalizes crashes and discourages abrupt action changes and high rotation rates. Pointing the camera toward the next gate also earns credit. A teacher that routinely faces away from its target would be hard for a camera-based student to follow.

### Transfer the skill to a student with memory

The student has two alternative ways to see. One uses the image coordinates of gate corners. The other uses a pretrained ResNet-50 network to turn each colour image into a list of 128 features. Both variants need history. A gate that doubles in apparent size between views suggests a very different approach from one that stays the same size.

<figure>
  <img src="/assets/images/reading/bootstrap-rl/history.svg" alt="Three views show the gate expanding as the aircraft approaches." style="width:100%;height:auto">
  <figcaption>Illustrative image history. Temporal filters can detect the rate of change.</figcaption>
</figure>

A temporal convolutional network slides filters along the sequence of observations. A filter can respond to a pattern such as the left edge moving outward while the right edge barely moves. Connected layers convert the resulting features to thrust and body rates.

The student tries to match the teacher's commands by reducing squared action differences. In interactive imitation, commonly called DAgger, the learner visits states through its own actions and the teacher supplies corrections there. That directly addresses some of the mismatch between expert demonstrations and student flights. The student's incomplete observations can still make two situations look identical despite needing different commands.

### Protect the skill during fine-tuning

Reinforcement learning uses an **actor** to choose an action and a **critic** to estimate future reward. After imitation, the actor can already fly. A newly initialized critic may give poor advice. Immediately applying large updates on the basis of those estimates can make a successful pilot crash.

The method first freezes the actor and trains the critic on experience from the existing pilot. The critic can also see privileged simulator state. That extra information helps it judge a recovery even if the gate is temporarily invisible. The deployed actor remains visual. This difference is called an asymmetric actor–critic design.

<figure>
  <img src="/assets/images/reading/bootstrap-rl/critic.svg" alt="The actor receives visual history and the training critic has extra state information." style="width:100%;height:auto">
  <figcaption>Conceptual asymmetric training. The critic estimates the value of a situation.</figcaption>
</figure>

Algorithm 1 periodically compares the reward from recent flights with the starting performance. When performance improves sufficiently, the schedule permits larger policy updates and a wider PPO clipping range. Clipping limits how much incentive a single batch gives the actor to change its action probabilities. The critic's learning rate also changes. This ties the transition to observed performance instead of assuming every pilot is ready after the same number of lessons.

### Recover from a missed observation

Consider a left turn where the next frame goes black. The history still contains the direction the corners were moving. The actor can carry that evidence into its command. During training, the critic sees whether that choice leads toward the gate or sends the aircraft wider. A successful recovery can earn more reward than a literal imitation of the teacher's action from a visually ambiguous state. The next practice session reinforces the recovery.

## 3. Experimental Results

### Starting from scratch versus starting from imitation

Table 1 of the conference paper averages over observation histories. The following percentages are simulated success rates for the image-based policies. Figure 8 in this table's first column name refers to the shape of a course.

| Training | Figure-eight | Split-S | Kidney |
|---|---:|---:|---:|
| Behaviour cloning | 0% | 0% | 0% |
| Direct visual RL | 0% | 0% | 0% |
| DAgger | 63% | 57% | 64% |
| Adaptive fine-tuning | 85% | 76% | 82% |

The zeroes describe these specific training budgets and inputs. The teacher learned successfully with more informative state. Appendix Table 5 shows why history also matters. At eight observations, image-based success was 28% for DAgger and 84% after fine-tuning. At 32 observations both reached 100%, though mean gate error still differed.

### Recovery under disturbance

<figure>
  <img src="/assets/images/reading/bootstrap-rl/results.svg" alt="With five percent blackout probability success rises from 33 to 91 percent." style="width:100%;height:auto">
  <figcaption>Simulation, redrawn from Table 2 at 5% perceptual disturbance probability.</figcaption>
</figure>

In Table 2 a 5% probability of random frame blackouts reduced imitation-only success to 33%. The fine-tuned policy reached 91%. With random position jumps at the same probability the comparison was 64% versus 97%. The jumps simulate disturbance. They do not reproduce the aerodynamics of a measured gust.

Figure 5 also varies how ten million samples are divided between preparation and further learning. Reward peaked around a 60% pretraining share in this experiment. That gives evidence for reserving substantial practice after imitation.

### Physical flight with simulated perception

The hardware-in-the-loop experiments used a real aircraft and VICON motion capture to provide perception inputs. Table 3 reports the following Split-S results for the image representation.

| Policy | Mean gate error | Lap time |
|---|---:|---:|
| DAgger | 0.48 m | 8.06 s |
| Fine-tuned | 0.31 m | 7.67 s |

The faster lap also brought the drone closer to gate centres. The setup tests physical control while retaining a controlled source of visual observations.

## 4. Limitations

### Limitations Reported by the Authors

The authors identify controlled laboratory conditions and unfamiliar visual environments as important limits. Their general-purpose pretrained image encoder leaves room for a representation trained on more varied flight imagery.

### Additional Technical Considerations

A longer history can supply missing motion cues but also includes older, potentially misleading observations. Blackouts sampled at random may be easier to handle than repeated losses during exactly the fastest turn. A single average success rate can hide that dependence.

### Implications for Future Research

A future policy could learn when the history no longer supports a reliable estimate and deliberately turn to reacquire a gate. Testing long bursts of missing frames at specific course locations would help distinguish visual recovery from memorization of familiar turns.
