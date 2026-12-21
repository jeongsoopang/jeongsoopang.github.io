---
layout: single
title: A Benchmark Comparison of Learned Control Policies for Agile Quadrotor Flight
lang: en
date: 2026-10-09 16:44:00 +0900
permalink: /drone-papers/control-benchmark/
categories:
- drone-papers
header:
  teaser: /assets/images/reading/control-benchmark/overview.svg
excerpt: "Should a neural pilot choose flight velocity, command the aircraft to rotate, or set the thrust of every rotor? Delay changes the ranking."
author_profile: true
sidebar:
  nav: sidebar
classes: wide
source_url: https://arxiv.org/abs/2202.10796
tags:
- Agile Flight
- Paper Notes
paper_year: 2022
---

**Elia Kaufmann, Leonard Bauersfeld and Davide Scaramuzza**<br>
*IEEE International Conference on Robotics and Automation (ICRA), 2022*<br>
[Paper](https://arxiv.org/abs/2202.10796) · [DOI 10.1109/ICRA46639.2022.9811564](https://doi.org/10.1109/ICRA46639.2022.9811564) · [Flight video](https://youtu.be/zqdfVq2uWUA)

A learned pilot can ask a drone to move left, tell it how quickly to bank, or change the thrust of each propeller. All three requests could start the same turn. They leave very different amounts of work to the onboard electronics. Kaufmann and colleagues compare these interfaces under accurate simulation, unexpected delays and real flight conditions.

<figure>
  <img src="/assets/images/reading/control-benchmark/overview.svg" alt="Velocity commands enter a full controller, body rates enter a rate loop and rotor commands go directly to the thrust interface." style="width:100%;height:auto">
  <figcaption>Conceptual interfaces. Each row begins with four numbers.</figcaption>
</figure>

## 1. Problem

Imagine trying to balance a broom on your palm while a friend tells you where to walk. You can correct a small tilt with your wrist before your friend finishes speaking. Now imagine your friend must also tell you every wrist movement through a delayed phone connection. The same delay has become much more consequential.

A quadrotor uses four spinning rotors to support its weight. Differences between rotor forces also rotate its body. A small unwanted rotation tilts the total force, changing the direction of acceleration. A correction that arrives too late may increase the tilt it was supposed to remove.

In reinforcement learning a policy is a function that chooses an action from observations. The **action space** specifies what commands the policy can issue. Many comparisons change the network, training task and action space together, making it difficult to tell which decision mattered.

This benchmark fixes a concrete task. Given a desired motion over time, how accurately can a learned pilot follow it? The researchers vary where the neural pilot hands responsibility to conventional control. They then ask whether an interface that works well with a faithful model remains effective when the aircraft responds differently.

## 2. Proposed Method

### Three ways to command the same aircraft

All three policies return four numbers. The difference lies in what those numbers mean. A body rate is a rotation speed around an axis attached to the vehicle. Yaw describes turning about its vertical body axis in level flight.

| Interface | Four requested quantities | Work left to conventional control |
|---|---|---|
| Linear velocity (LV) | Three velocity components and yaw rate | Estimate motion, track velocity, choose attitude and generate rotor thrusts |
| Collective thrust and body rates (CTBR) | Total thrust and three rotation rates | Track rotational speed using inertial measurements and allocate rotor thrusts |
| Single-rotor thrust (SRT) | One thrust request per rotor | Apply individual thrust requests for the control step |

Suppose the reference bends left. LV asks for a new velocity. Its controller must convert a velocity error into acceleration and tilt. CTBR can request the roll directly while adjusting total thrust to support altitude. A rate controller measures how rapidly the vehicle actually rolls and corrects the difference. SRT must choose the rotor imbalance that initiates the roll and later choose when to remove it.

<figure>
  <img src="/assets/images/reading/control-benchmark/forces.svg" alt="One panel shows combined thrust and weight. The second separates two unequal rotor forces." style="width:100%;height:auto">
  <figcaption>Conceptual side view. Unequal forces can change rotation as well as total lift.</figcaption>
</figure>

A direct rotor command gives the network considerable freedom. It also puts the learned policy inside a very fast stabilization task. CTBR retains a short feedback loop close to the inertial sensor. LV delegates still more decisions, including how quickly to chase a velocity target. Those extra stages can matter when a reference changes rapidly.

### Give every pilot a memory and a preview

The observations include ten steps of history describing altitude, velocity, orientation, body rates and earlier actions. Ten future reference states describe where the aircraft should go. Position and velocity targets are expressed relative to current values. The pilot can see that a fast turn is coming before a large position error develops.

Orientation is represented by a rotation matrix. Picture three perpendicular arrows attached to the vehicle. Recording their directions avoids the numerical jump that a wrapped angle can show when it crosses from 179 degrees to minus 179 degrees.

Separate neural encoders process history and reference. Each has three hidden layers of 64 units. Their outputs are combined and processed by two layers of 128 units. Keeping the structure comparable makes the meaning of the output a central experimental variable.

### Train under uncertainty

The researchers use proximal policy optimization (PPO). An actor selects commands. A critic estimates expected future reward and helps judge which attempted commands were better than expected. PPO discourages a single training update from changing the policy too drastically. During training the critic can see physical parameters unavailable to the deployed actor.

The reward penalizes differences between actual and desired state, deviations from reference commands and crashes. Simulation allows millions of practice steps without damaging hardware. In randomized training, mass and rotational inertia can each vary by 30% around nominal values (Table II). A rotor difference that turns a light aircraft quickly may turn a heavier configuration too slowly.

<figure>
  <img src="/assets/images/reading/control-benchmark/preview.svg" alt="A decision boundary separates past observations from upcoming reference states." style="width:100%;height:auto">
  <figcaption>Conceptual input window, following Table I and Section IV-A.</figcaption>
</figure>

### Change the model and the delay

A second simulator uses a more detailed aerodynamic model that estimates forces on parts of the propeller blades. Its 20 ms control delay equals one update interval of a 50 Hz learned policy. In a separate sweep the authors change delay to isolate its effect.

For intuition, an aircraft travelling at 12 m/s covers 24 cm in 20 ms. This illustrative calculation measures travel along the path. Tracking error depends on how the aircraft responds. A controller that anticipates motion can partly compensate, while one correcting a rapidly changing attitude from stale feedback may struggle even during a small displacement.

## 3. Experimental Results

### Simulation with and without mismatch

Tables V and VI report average position errors across ten trained policies. The selected rows below use centimetres. The nominal test uses policies trained without randomization. The more realistic test uses randomized training, different aerodynamics and delay. Figure 4 provides the separate delay study.

| Reference and test | LV | CTBR | SRT |
|---|---:|---:|---:|
| Hover, nominal | 7.0 | 0.6 | 1.0 |
| Split-S, nominal | 92.1 | 6.6 | 3.5 |
| Race C, nominal | 197.9 | 12.3 | 9.2 |
| Hover, mismatch | 6.7 | 0.6 | 11.3 |
| Split-S, mismatch | 83.8 | 6.9 | Crash |
| Race C, mismatch | 176.7 | 14.9 | Crash |

SRT had the smallest learned tracking error on the nominal Split-S. Under mismatch it lost that advantage. The authors mark a crash when even one tested policy crashes, so the label does not specify the fraction that failed. CTBR retained centimetre-scale accuracy across those cases.

Figure 3 compares learning over 50 million interactions. SRT learned more slowly with randomized dynamics and showed high early variation. Figure 4 also shows why hovering is an inadequate stress test. A delay tolerated in hover could cause a crash on a racing reference.

### Physical aircraft

The real system had a 60 ms communication delay. The authors withheld SRT from flight because of its sensitivity. Table VII compares five trained policies per learned interface with a model predictive controller (MPC), which repeatedly predicts motion and optimizes commands over a short horizon.

| Physical tracking error | LV | CTBR | MPC-CTBR |
|---|---:|---:|---:|
| Hover | 6.2 cm | 4.4 cm | 3.0 cm |
| Circle | 170.7 cm | 31.8 cm | 25.0 cm |
| Racing | 200.8 cm | 53.0 cm | 20.0 cm |

<figure>
  <img src="/assets/images/reading/control-benchmark/results.svg" alt="Mean racing position error was 200.8, 53 and 20 centimetres respectively." style="width:100%;height:auto">
  <figcaption>Physical flights, redrawn from Table VII. SRT was withheld from hardware tests.</figcaption>
</figure>

The learned CTBR policies reached speeds beyond 45 km/h and accelerations up to three times gravity across the tested flights. These peaks demonstrate agility. The conventional predictive controller still recorded smaller racing error. The benchmark also used different update rates, 50 Hz for learned policies and 100 Hz for conventional controllers.

## 4. Limitations

### Limitations Reported by the Authors

The authors identify changing battery voltage, imperfect thrust calibration and torque imbalance from uneven mass distribution as contributors to hardware error. The absence of physical SRT results limits the three-way comparison to simulation.

### Additional Technical Considerations

Each interface inherits the quality of its underlying controller. A faster or differently tuned velocity loop could change the ranking. The task also supplies a reference trajectory, leaving obstacle detection and route selection outside the benchmark. Conclusions apply to the three evaluated interfaces and tracking setup.

### Implications for Future Research

A useful follow-up would vary command delay and local feedback rate independently. Measuring the time to recover from a sudden tilt as well as average position error could reveal which corrections need to stay onboard when a visual planner updates slowly.
