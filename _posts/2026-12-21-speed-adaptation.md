---
layout: single
title: Learning Speed Adaptation for Flight in Clutter
lang: ko
date: 2026-12-21 00:04:00 +0800
permalink: /drone-papers/speed-adaptation/
categories:
- drone-papers
header:
  teaser: /assets/images/reading/speed-adaptation.png
excerpt: 보이는 공간이 짧아지면 다음 장애물을 확인하고 멈출 시간도 줄어든다. 이 연구는 상황에 따라 계획기의 속도 상한을 바꾸는 정책을 학습한다.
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

**Guangyu Zhao 외** · IEEE Robotics and Automation Letters · 2024

## 왜 빈 복도에서도 모퉁이 직전에는 감속해야 할까?

보이는 공간이 짧아지면 다음 장애물을 확인하고 멈출 시간도 줄어든다. 이 연구는 상황에 따라 계획기의 속도 상한을 바꾸는 정책을 학습한다.

![트인 직선에서는 넓은 간격, 모퉁이에서는 좁은 간격으로 같은 시간마다의 위치를 표시한 예다.](/assets/images/reading/speed-adaptation.png)

*개념도 · 트인 직선에서는 넓은 간격, 모퉁이에서는 좁은 간격으로 같은 시간마다의 위치를 표시한 예다.*

감속 능력이 일정하다면 제동 거리는 속도의 제곱에 비례한다. 속도를 두 배로 올렸을 때 멈추는 데 필요한 거리는 네 배가 된다. 여기에 센서 지연 동안 날아가는 거리도 추가된다.

## 어떻게 풀었나

**바깥쪽 정책이 상한을 정한다.** 주변 관측과 현재 운동 상태를 보고 이번에 허용할 속도 범위를 결정한다. 멀리 보이는 직선과 가려진 모퉁이에서 다른 상한을 쓸 수 있다.

**안쪽 계획기가 궤적을 만든다.** 모델 기반 계획기가 속도 제한과 장애물 조건을 고려한다. 상한이 3 m/s라도 반드시 그 속도로 날아야 하는 것은 아니다.

## 실험에서 확인한 것

시뮬레이션에서 고정 속도 제한 및 다른 적응 방식과 비행 효율과 안전성을 비교했다. 하드웨어 배치에서도 환경에 따라 속도를 조절하는 행동을 확인했다.

**해석할 때 주의할 점**  
평균 속도가 낮아지면 충돌이 줄어들 수도 있다. 동일한 완주율에서의 소요 시간 또는 동일한 시간 예산에서의 충돌률이 유용한 비교다.

## 내 연구에 적용한다면

직선과 가려진 코너로 구간을 나눠 정책이 지정한 상한과 실제 속도를 함께 기록해 보자.

---

[논문 원문](https://doi.org/10.1109/LRA.2024.3421789) · [arXiv 공개본](https://arxiv.org/abs/2403.04586)
