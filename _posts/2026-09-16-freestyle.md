---
layout: single
title: 'Unlocking Aerobatic Potential of Quadcopters: Autonomous Freestyle Flight Generation and Execution'
lang: ko
date: 2026-09-16 15:26:00 +0900
permalink: /drone-papers/freestyle/
categories:
- drone-papers
header:
  teaser: /assets/images/reading/freestyle.png
excerpt: 곡예 비행은 지나갈 위치뿐 아니라 어느 구간에서 어떤 자세 변화를 만들지도 지정해야 한다.
author_profile: true
sidebar:
  nav: sidebar
classes: wide
source_url: https://doi.org/10.1126/scirobotics.adp9905
tags:
- Agile Flight
- Paper Notes
paper_year: 2025
---

**Mingyang Wang 외** · Science Robotics · 2025

## 같은 길을 날아도 플립과 평범한 비행이 갈리는 이유

곡예 비행은 지나갈 위치뿐 아니라 어느 구간에서 어떤 자세 변화를 만들지도 지정해야 한다.

![같은 위치 경로에 서로 다른 회전 지시를 준 예. 아래 줄의 기체는 진행하며 한 바퀴 회전한다.](/assets/images/reading/freestyle.png)

*개념도 · 같은 위치 경로에 서로 다른 회전 지시를 준 예. 아래 줄의 기체는 진행하며 한 바퀴 회전한다.*

같은 두 기둥 사이를 통과하는 두 드론을 생각해 보자. 하나는 수평을 유지하고 다른 하나는 한 바퀴 돈다. 위에서 본 이동 경로만 저장하면 두 동작을 구별하기 어렵다.

## 어떻게 풀었나

**동작의 의도를 표현한다.** 구조물의 어느 쪽을 어떤 순서로 지나는지와 기체의 자세를 어떻게 바꾸는지 분리해 기록한다. 이 단위를 이어 복잡한 동작을 표현한다.

**공간과 시간을 함께 푼다.** 충돌과 동역학 제약을 만족하도록 궤적과 시간을 조절한다. 특정 자세 부근에서 작은 변화가 큰 요 회전으로 이어질 수 있어 이를 보정한다.

## 실험에서 확인한 것

저자들은 공간·시간 공동 최적화와 요 보정을 각각 제거하는 비교 실험을 진행하고, 시뮬레이션과 실제 기체에서 동작의 실행 가능성을 검증했다.

**해석할 때 주의할 점**  
이 기획 방식은 원하는 동작과 주변 구조를 표현할 수 있어야 한다. 처음 보는 장애물 사이에서 목표만 주어진 자율 항법과는 평가 조건이 다르다.

## 내 연구에 적용한다면

위치 오차가 작아도 의도한 회전이 빠졌을 수 있다. 자세 오차, 각속도, 회전 방향과 통과 시점을 함께 확인하자.

---

[논문 원문](https://doi.org/10.1126/scirobotics.adp9905)
