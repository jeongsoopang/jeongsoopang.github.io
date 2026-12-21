---
layout: single
title: Low-Latency Mapless ESDF Queries for MAV Reactive Collision Avoidance
lang: ko
date: 2026-12-21 00:15:00 +0800
permalink: /drone-papers/mapless-esdf/
categories:
- drone-papers
header:
  teaser: /assets/images/reading/mapless-esdf.png
excerpt: 짧은 순간에 몇 군데의 거리만 확인한다면, 매번 3차원 지도를 갱신하는 비용이 거리 계산 자체보다 클 수 있다.
author_profile: true
sidebar:
  nav: sidebar
classes: wide
source_url: https://doi.org/10.1109/LRA.2026.3752369
tags:
- Agile Flight
- Paper Notes
paper_year: 2026
---

**Leonard Freißmuth 외** · IEEE Robotics and Automation Letters · 2026 게재 승인

## 지도를 만들 시간을 아끼면 충돌을 더 빨리 피할 수 있을까?

짧은 순간에 몇 군데의 거리만 확인한다면, 매번 3차원 지도를 갱신하는 비용이 거리 계산 자체보다 클 수 있다.

![복셀 지도 갱신을 거치는 방식과 깊이 영상에 직접 질의하는 방식. 블록 폭은 실측 시간이 아니다.](/assets/images/reading/mapless-esdf.png)

*개념도 · 복셀 지도 갱신을 거치는 방식과 깊이 영상에 직접 질의하는 방식. 블록 폭은 실측 시간이 아니다.*

나뭇가지 사이를 비행할 때 필요한 답은 “다음 후보 위치에서 가장 가까운 표면까지 얼마나 남았나?”다. 이 거리를 부호와 함께 나타내는 표현이 ESDF다.

## 어떻게 풀었나

**비용을 둘로 나눈다.** 센서 측정값을 정리하는 시간과 후보 지점들의 거리를 구하는 시간을 더한다. 한 번 만든 지도를 얼마나 자주 쓰느냐에 따라 유리한 방식이 달라진다.

**필요한 곳만 계산한다.** 카메라 자세를 아는 깊이 영상에 GPU로 직접 질의한다. 영상 픽셀을 묶는 크기로 해상도를 조절하고 결과를 모델 예측 제어기(MPC)에 넘긴다.

## 실험에서 확인한 것

가지가 빽빽한 숲 시뮬레이션에서 충돌률은 제안법 0.4%, 비교한 최선의 복셀 방식 5.9%, 다른 무지도 방식 5.5%였다. 실제 두 숲에서는 최대 4 m/s의 속도 명령으로 시험했다.

**해석할 때 주의할 점**  
시뮬레이션의 최대 9 m/s를 실기 속도로 읽으면 안 된다. 관측하지 않은 공간이 비어 있다는 보장도 없다.

## 내 연구에 적용한다면

거리 질의 한 번의 소요 시간과 함께 깊이 영상이 들어온 순간부터 첫 회피 명령까지 걸린 시간을 재자.

---

[논문 원문](https://doi.org/10.1109/LRA.2026.3752369) · [arXiv 공개본](https://arxiv.org/abs/2610.13158)
