---
layout: single
title: A Benchmark Comparison of Learned Control Policies for Agile Quadrotor Flight
lang: ko
date: 2026-12-21 00:03:00 +0800
permalink: /drone-papers/control-benchmark/
categories:
- drone-papers
header:
  teaser: /assets/images/reading/control-benchmark.png
excerpt: 정책의 출력 단위를 바꾸면 신경망이 직접 해결할 문제와 기존 제어기가 처리할 문제가 달라진다.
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

**Elia Kaufmann 외** · ICRA · 2022

## 강화학습 정책에 모터 네 개를 모두 맡기는 게 좋을까?

정책의 출력 단위를 바꾸면 신경망이 직접 해결할 문제와 기존 제어기가 처리할 문제가 달라진다.

![학습 정책이 각 방식에서 지정하는 물리량을 비교한 그림이다.](/assets/images/reading/control-benchmark.png)

*개념도 · 학습 정책이 각 방식에서 지정하는 물리량을 비교한 그림이다.*

“오른쪽으로 가라”와 “기체를 이 속도로 기울여라”는 다른 수준의 명령이다. 앞의 명령은 해석할 제어 계층이 더 필요하고, 뒤의 명령은 정책이 기체 운동을 더 잘 이해해야 한다.

## 어떻게 풀었나

**세 가지 출력을 비교했다.** LV는 이동 속도, CTBR은 총추력과 기체 각속도, SRT는 모터별 추력이다. SRT에 가까워질수록 모터 특성과 모델 오차를 정책이 직접 감당해야 한다.

**현실로 옮길 때를 시험했다.** 같은 계열의 비행 과제에서 명령 지연과 물리 모델의 차이가 성능에 주는 영향을 보았다. CTBR에서는 빠른 내부 각속도 제어기가 남아 있다.

## 실험에서 확인한 것

실기로 옮길 때 CTBR은 개별 모터 추력을 직접 출력하는 정책보다 강건했다. 연구진은 강화학습 정책을 이용해 실제 기체에서 45 km/h를 넘는 비행을 보였다.

**해석할 때 주의할 점**  
이 벤치마크가 모든 기체에서 CTBR이 최적이라는 결론을 주지는 않는다. 다항식 궤적이나 가속도 묶음 출력은 이 세 가지의 직접 비교에 포함되지 않았다.

## 내 연구에 적용한다면

출력 형식을 비교할 때 제어 주기와 지연, 내부 제어기, 추력 한계를 함께 기록해야 비교 결과를 해석할 수 있다.

---

[논문 원문](https://arxiv.org/abs/2202.10796) · [저자 공개본](https://rpg.ifi.uzh.ch/docs/ICRA22_Kaufmann.pdf)
