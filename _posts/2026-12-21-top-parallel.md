---
layout: single
title: 'TOP: Trajectory Optimization via Parallel Optimization Towards Constant Time Complexity'
lang: ko
date: 2026-12-21 00:13:00 +0800
permalink: /drone-papers/top-parallel/
categories:
- drone-papers
header:
  teaser: /assets/images/reading/top-parallel.png
excerpt: 여러 구간을 동시에 계산하되, 서로 맞닿는 끝점에서 같은 상태를 갖도록 반복해서 조정한다.
author_profile: true
sidebar:
  nav: sidebar
classes: wide
source_url: https://doi.org/10.1109/LRA.2025.3626237
tags:
- Agile Flight
- Paper Notes
paper_year: 2026
---

**Jiajun Yu 외** · IEEE Robotics and Automation Letters · 2025년 12월호

## 긴 궤적을 여러 조각으로 풀면 경계는 어떻게 이어질까?

여러 구간을 동시에 계산하되, 서로 맞닿는 끝점에서 같은 상태를 갖도록 반복해서 조정한다.

![구간별 계산은 동시에 진행하고 두 경계의 상태를 맞춘다. 주황색 점선은 두 구간이 공유하는 경계다.](/assets/images/reading/top-parallel.png)

*개념도 · 구간별 계산은 동시에 진행하고 두 경계의 상태를 맞춘다. 주황색 점선은 두 구간이 공유하는 경계다.*

세 사람이 한 구간씩 경로를 그렸다고 하자. 앞사람은 빠르게 도착하도록 그렸는데 다음 사람은 정지 상태에서 출발하도록 그리면, 위치가 같아도 실제로는 이어지지 않는다.

## 어떻게 풀었나

**구간별로 나눈다.** 각 구간이 자기 비용과 제약을 계산한다. 조건이 맞으면 닫힌 형태의 해를 사용하고 더 일반적인 제약에는 수치 해법을 쓴다.

**경계에서 합의한다.** Consensus ADMM은 이웃 구간이 공유해야 할 경계 상태를 갱신하고 차이가 줄어들도록 구간 문제를 다시 푼다. 독립적인 계산은 병렬로 처리한다.

## 실험에서 확인한 것

저자들은 100개 구간을 사용하는 대규모 사례에서 비교 방식 대비 10배가 넘는 속도 향상을 보고했다.

**해석할 때 주의할 점**  
O(1)은 병렬 자원이 충분할 때 구간 수에 대한 한 번의 반복 비용이다. 전체 수렴 시간, 메모리 사용량, 고정 GPU에서의 실행 시간이 모두 일정하다는 뜻은 아니다.

## 내 연구에 적용한다면

구간 수를 늘리면서 반복당 시간과 수렴까지 필요한 반복 수를 따로 그려 보면 실제 병목이 보인다.

---

[논문 원문](https://doi.org/10.1109/LRA.2025.3626237) · [arXiv 공개본](https://arxiv.org/abs/2507.10290)
