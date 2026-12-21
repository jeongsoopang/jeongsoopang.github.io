---
layout: single
title: 'Agile in the Face of Delay: Asynchronous End-to-End Learning for Real-World Aerial Navigation'
lang: en
date: 2026-10-09 18:10:00 +0900
permalink: /drone-papers/async-delay/
categories:
- drone-papers
header:
  teaser: /assets/images/reading/async-delay/overview.svg
excerpt: "An old laser scan can still guide a fast control loop if the drone knows when that scan was taken."
author_profile: true
sidebar:
  nav: sidebar
classes: wide
source_url: https://arxiv.org/abs/2509.13816
tags:
- Agile Flight
- Paper Notes
paper_year: 2026
---

**Yude Li, Zhexuan Zhou, Huizhe Li, Youmin Gong and Jie Mei**<br>
*IEEE International Conference on Robotics and Automation (ICRA), 2026*<br>
[Paper](https://arxiv.org/abs/2509.13816) · [DOI 10.1109/ICRA57385.2026.11695903](https://doi.org/10.1109/ICRA57385.2026.11695903) · [Project](https://hitsz-mas.github.io/Agile-Asynch-Nav/)

Between two laser scans a flying robot may need to make ten steering decisions. Should it wait for another picture of the world, repeat its last command, or reconsider the old picture in light of how far it has moved? Li and colleagues teach a controller to use a small but surprisingly useful piece of information alongside the picture. They tell it how old the picture is.

<figure>
  <img src="/assets/images/reading/async-delay/overview.svg" alt="Three scans at 0, 100 and 200 milliseconds align with a control update every ten milliseconds." style="width:100%;height:auto">
  <figcaption>Idealized timeline at the reported rates. Transmission and processing delays are omitted.</figcaption>
</figure>

## 1. Problem

Imagine cycling through trees while a friend reads out distances every tenth of a second. You can feel yourself lean and accelerate between reports. If the last report said “one metre ahead”, it matters whether you heard it just now or before you began braking.

A laser scanner called LiDAR measures distance by timing the return of light. The measurements form a cloud of points around the vehicle. Producing a new scan takes time. Meanwhile, an inertial measurement unit senses acceleration and rotation much more frequently. The computer can update its estimate of the aircraft's motion several times while the external scene remains unchanged in memory.

A synchronous system couples these jobs. If every new decision requires a new scan, the slower device sets the pace. Running both parts at high frequency can work in simulation, but the scanner and onboard computer must then support that workload. Simply copying old features into a faster controller creates another ambiguity. Two identical inputs can stand for different physical distances if their timestamps differ.

The paper asks whether one learned navigation system can use slow environmental sensing while retaining a fast response to its own motion. It also asks whether timing information contributes anything beyond separating the two loops.

## 2. Proposed Method

### Turn a scan into reusable features

Think of marking directions on the inside of a globe centred on the drone. One angle goes around the horizon and another measures elevation. Sorting laser returns into angular bins turns an irregular cloud into a rectangular array. Each bin stores the nearest return or the sensor range limit if empty. Nearby cells usually represent nearby viewing directions, which makes it practical to detect spatial patterns using small sliding filters.

A convolutional neural network applies those filters and produces a compact list of 32 numbers. These learned features summarize aspects of the scene relevant to steering. They need to be recomputed only when the perception side receives new data. The faster control side reuses the latest result and keeps its measurement time.

<figure>
  <img src="/assets/images/reading/async-delay/bins.svg" alt="Laser returns are grouped by direction into a grid of features." style="width:100%;height:auto">
  <figcaption>Conceptual encoding. Each cell corresponds to a range of angles.</figcaption>
</figure>

### Put a timestamp into the decision

**Age of Information** is the time of a decision minus the time of the underlying measurement. Suppose a scan is captured at 1.000 seconds, finishes processing at 1.020 and informs a decision at 1.090. Its age is 90 milliseconds. Measuring from processing completion would miss 20 milliseconds of motion.

At an illustrative constant speed of 3 m/s the drone covers 27 cm in those 90 milliseconds. The same feature vector could now describe a much nearer tree. A turn makes the geometry more complicated still. The drone's current rotation and speed provide clues about what changed.

The Temporal Encoding Module converts elapsed time into a set of sine and cosine values at different frequencies. Think of several clock hands turning at different rates. A rapidly rotating hand distinguishes nearby instants, while slower hands help distinguish longer intervals. Together they give the learning system a recognizable pattern for each age encountered in practice.

The encoding carries no measurement of a newly arrived obstacle. Its value comes from combining the age with motion and the previous scene. The network learns how much to trust or adjust a response from experience.

<figure>
  <img src="/assets/images/reading/async-delay/age.svg" alt="The scan arrives after 20 milliseconds and is used at 90 milliseconds." style="width:100%;height:auto">
  <figcaption>Illustrative elapsed times in milliseconds. Processing consumes part of the observation age.</figcaption>
</figure>

### Make a fresh decision with an old observation

At each control update the input includes the saved features, their encoded age, relative goal position, orientation, linear and angular velocity, previous action and desired speed. A stack of connected neural layers mixes these signals. The actor, the part responsible for choosing an action, describes a distribution over bounded commands using a Beta distribution. Its bounded range makes it convenient to represent permitted target velocities.

The output specifies desired linear velocity relative to the aircraft. A lower-level controller works out how to change attitude and thrust to approach it. Thus a new navigation command every ten milliseconds can coexist with much older scene information.

Imagine the aircraft entering a bend. A scan reveals a trunk near its right side. Several control updates later the vehicle has already begun moving left. Its motion estimate and previous command have changed. So has the age input. The policy can ease off the correction before the next scan arrives, then reassess clearance using fresh evidence.

### Learn navigation before introducing delay

Training uses reinforcement learning in NVIDIA Isaac Sim. The simulated aircraft receives feedback for how it moves toward its goal and keeps away from obstacles. Penalties discourage excessive tilt and altitude excursions. Reaching the target earns a terminal reward, while a collision or departure from the permitted area is costly.

A critic estimates likely future reward from the present situation. Proximal policy optimization (PPO) uses differences between expected and observed outcomes to improve the actor while discouraging drastic changes to its behaviour in one update.

In the first stage every observation is current. This gives the policy an easier problem while it learns basic navigation. In the second stage the simulator supplies lower-frequency observations with varying age. Starting from a competent pilot makes it easier to isolate when an old scan should change a decision. The deployed controller needs the learned actor and the time encoding, without a simulator or a reward signal.

## 3. Experimental Results

### Reaching the goal in simulation

The benchmark describes 2,000 trials per method in randomized obstacle fields at 0.2 obstacles per square metre. The target average velocity was 2.5 m/s. Table I compares goal-reaching percentages with the control rate held at 100 Hz.

| System | 100 Hz sensing | 10 Hz sensing |
|---|---:|---:|
| NavRL | 86.96% | 75.37% |
| YOPO | 67.71% | 58.51% |
| EGO-Planner-v2 | 79.87% | 76.71% |
| Authors' synchronous / asynchronous variants | 93.67% | 91.08% |

The last row changes architecture with sensing rate. The difference is 2.59 percentage points. Both variants averaged 2.54 m/s, so the slow-sensing result cannot be explained by a large drop in average speed.

<figure>
  <img src="/assets/images/reading/async-delay/results.svg" alt="Goal rates range from 58.51 percent for YOPO to 91.08 for the asynchronous model." style="width:100%;height:auto">
  <figcaption>Simulation, redrawn from Table I. Every method uses a 100 Hz control rate.</figcaption>
</figure>

Figure 4 isolates the time encoding more directly. Removing it cost 8.4 percentage points at the highest tested speed and 9.7 at the greatest tested density. These are separate stress tests. One varies speed with density fixed and the other varies density at 4 m/s.

### What ran on the aircraft?

The authors transferred the policy without further training to indoor clutter and a forest (Fig. 5). The Livox Mid-360 supplied 10 Hz scans and the control loop ran at 100 Hz. Reported speed averaged 1.3 m/s and peaked at 2.0 m/s. Perception age frequently exceeded 100 ms. These flights demonstrate operation with stale observations at more modest speeds than the simulation stress test.

Table II gives 1.15 ms for perception and 0.27 ms for the policy on the onboard Intel CPU. The corresponding Jetson GPU figures were 3.99 and 1.72 ms. These measurements exclude transmission and input/output overhead. Fast computation alone cannot make the next laser scan arrive sooner.

## 4. Limitations

### Limitations Reported by the Authors

The policy reacts without explicitly forecasting fast moving agents. The authors also describe increasing differences between simulated and real aircraft dynamics as flight speed rises. The physical experiments leave that high-speed transfer question open.

### Additional Technical Considerations

An accurate age depends on synchronized clocks and a clear definition of measurement time. A scan itself spans an interval. Different points can have different ages even when software supplies one timestamp. This matters during rapid turns.

### Implications for Future Research

One experiment could vary scan loss independently of rotation speed and measure when age-aware steering becomes unreliable. A future controller might slow down or aim its sensor toward a blind region when the expected value of another observation exceeds the value of continued acceleration.
