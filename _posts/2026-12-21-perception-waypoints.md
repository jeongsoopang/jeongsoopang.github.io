---
layout: single
title: Perception-Aware Time-Optimal Planning for Quadrotor Waypoint Flight
lang: ko
date: 2026-12-21 00:16:00 +0800
permalink: /drone-papers/perception-waypoints/
categories:
- drone-papers
header:
  teaser: /assets/images/reading/perception-waypoints.png
excerpt: 같은 게이트를 보고 있어도 카메라 각도와 거리에 따라 내 위치를 추정하기 쉬운 정도가 달라진다. 이 논문은 그 차이까지 비행 경로에 반영한다.
author_profile: true
sidebar:
  nav: sidebar
classes: wide
source_url: https://arxiv.org/abs/2603.04305
tags:
- Agile Flight
- Paper Notes
paper_year: 2026
---

**Chao Qin 외** · arXiv · 2026

## 다음 게이트를 화면에 넣으면 충분할까?

같은 게이트를 보고 있어도 카메라 각도와 거리에 따라 내 위치를 추정하기 쉬운 정도가 달라진다. 이 논문은 그 차이까지 비행 경로에 반영한다.

![같은 게이트를 비스듬히 보거나 정면에서 볼 때의 차이. 아래 타원은 위치 불확실성의 개념도다.](/assets/images/reading/perception-waypoints.png)

*개념도 · 같은 게이트를 비스듬히 보거나 정면에서 볼 때의 차이. 아래 타원은 위치 불확실성의 개념도다.*

게이트를 비스듬히 바라보면 가느다란 선처럼 보인다. 화면에 들어와도 드론이 게이트에서 얼마나 떨어져 있는지 알아내기 어려울 수 있다.

## 어떻게 풀었나

**보는 방법을 세 가지로 나눴다.** 다음 게이트 쪽을 바라보는 방식, 순서대로 시야 안에 두는 방식, 영상으로 추정한 위치의 불확실성을 줄이는 방식(PUM)을 비교했다.

**비행 시간과 함께 계산한다.** 모터 추력과 변화율, 공기 저항, 게이트 형상을 포함해 경로를 정한다. 추종 제어기는 경로 옆으로 벗어난 오차와 경로를 따라 앞서거나 뒤진 오차를 분리한다.

## 실험에서 확인한 것

어려운 Split-S 코스의 폐루프 평가에서 기준 방식 55%, PUM 100%의 성공률을 보고했다. 실기 실험의 최고 속도는 9.8 m/s, 평균 추종 오차는 0.07 m였다.

**해석할 때 주의할 점**  
폐루프 성공률과 실기의 최고 속도는 서로 다른 지표다. 9.8 m/s로 모든 코스를 완주한 비율이라는 뜻은 아니다.

## 내 연구에 적용한다면

시야 안에 목표가 있었던 시간과 실제 위치 추정 오차를 함께 기록하면, 카메라가 유용한 정보를 얻은 순간을 구분할 수 있다.

---

[논문 원문](https://arxiv.org/abs/2603.04305)
