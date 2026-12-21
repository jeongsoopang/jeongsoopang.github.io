---
layout: single
title: Learning Vision-Based Agile Flight via Differentiable Physics
lang: ko
date: 2026-09-18 18:38:00 +0900
permalink: /drone-papers/differentiable-flight/
categories:
- drone-papers
header:
  teaser: /assets/images/reading/differentiable-flight.png
excerpt: 시뮬레이터의 운동 방정식을 미분하면 나중에 생긴 오차가 이전 제어 명령에 얼마나 민감했는지 계산할 수 있다.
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

**Yuang Zhang 외** · Nature Machine Intelligence · 2025

## 충돌하기 전 어느 순간의 행동을 바꿔야 할까?

시뮬레이터의 운동 방정식을 미분하면 나중에 생긴 오차가 이전 제어 명령에 얼마나 민감했는지 계산할 수 있다.

![위쪽은 명령에 따른 상태 전개, 아래쪽은 학습 시 손실에서 이전 행동으로 흐르는 기울기다.](/assets/images/reading/differentiable-flight.png)

*개념도 · 위쪽은 명령에 따른 상태 전개, 아래쪽은 학습 시 손실에서 이전 행동으로 흐르는 기울기다.*

나무 바로 앞에서 피하려다 부딪혔다. 마지막에 더 많이 꺾는 것과 그보다 일찍 옆으로 움직이는 것 중 어느 쪽이 더 유리했을까? 학습에서 필요한 것은 과거 행동을 어느 방향으로 수정할지에 대한 단서다.

## 어떻게 풀었나

**앞으로 비행한다.** 정책이 관측에서 명령을 만들면 단순화한 질점 모델이 다음 위치와 속도를 계산한다. 이 과정을 반복해 목표 진행과 장애물 접근에 대한 손실을 구한다.

**거꾸로 학습한다.** 운동 계산을 따라 손실의 기울기를 이전 명령과 네트워크까지 전달한다. 학습이 끝난 기체는 비행 중 매번 이 역전파를 수행할 필요가 없다.

## 실험에서 확인한 것

저널 논문은 단일 기체의 복잡한 미지 환경 평가에서 성공률 90%, 실제 숲에서 최고 20 m/s를 보고했다. 다중 기체 실험에서는 통신이나 중앙 계획 없이 협력 행동을 보였다.

**해석할 때 주의할 점**  
두 수치는 같은 조건의 기록으로 결합할 수 없다. 단순화한 모델의 기울기가 실제 모터 지연이나 포화까지 정확히 설명하는 것도 아니다.

## 내 연구에 적용한다면

학습 모델과 다른 지연이나 추력 한계를 넣었을 때 성공률과 최저 여유 거리가 함께 유지되는지 확인해 보자.

---

[논문 원문](https://doi.org/10.1038/s42256-025-01048-0) · [arXiv 공개본](https://arxiv.org/abs/2407.10648)
