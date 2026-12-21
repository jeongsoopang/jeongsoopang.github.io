---
layout: single
title: Dynamically Feasible Trajectory Generation With Optimization-Embedded Networks for Autonomous Flight
lang: ko
date: 2026-12-21 00:09:00 +0800
permalink: /drone-papers/embedded-optimization/
categories:
- drone-papers
header:
  teaser: /assets/images/reading/embedded-optimization.png
excerpt: 깊이 영상에서 이동할 공간의 제약을 학습하고, 그 제약 안에서 기체가 감당할 수 있는 궤적과 시간을 계산한다.
author_profile: true
sidebar:
  nav: sidebar
classes: wide
source_url: https://doi.org/10.1109/LRA.2025.3595077
tags:
- Agile Flight
- Paper Notes
paper_year: 2025
---

**Zhichao Han 외** · IEEE Robotics and Automation Letters · 2025

## 신경망이 고른 경로를 드론이 실제로 따라갈 수 있을까?

깊이 영상에서 이동할 공간의 제약을 학습하고, 그 제약 안에서 기체가 감당할 수 있는 궤적과 시간을 계산한다.

![후보 통로 안에서 곡선을 정하고 지점 사이 통과 시간도 맞춘다. 아래 화살표는 학습 중 손실이 전달되는 방향이다.](/assets/images/reading/embedded-optimization.png)

*개념도 · 후보 통로 안에서 곡선을 정하고 지점 사이 통과 시간도 맞춘다. 아래 화살표는 학습 중 손실이 전달되는 방향이다.*

장애물 왼쪽이 비어 있더라도 아주 짧은 시간에 옆으로 이동하려면 큰 가속도가 필요하다. 경로가 비어 있는지와 그 시간 안에 움직일 수 있는지를 모두 살펴야 한다.

## 어떻게 풀었나

**공간을 예측한다.** 압축된 궤적 라이브러리를 이용해 서로 다른 방향의 선택지를 유지한다. 네트워크는 영상에서 각 후보에 필요한 공간 제약을 추출한다.

**최적화 과정을 학습에 포함한다.** 궤적의 모양과 구간 시간을 함께 결정한다. 이 계산을 미분할 수 있게 만들어 최종 궤적에서 발생한 손실이 앞단의 예측에도 전달된다.

## 실험에서 확인한 것

저자들은 벤치마크에서 궤적의 부드러움, 성공률, 제약 충족 여부를 평가했고 실제 숲에서 온보드 비행을 시연했다.

**해석할 때 주의할 점**  
최적화가 만족시키는 것은 입력으로 받은 제약이다. 영상에서 안전 영역을 잘못 추정하면 계산이 정확해도 실제 장애물과 충돌할 수 있다.

## 내 연구에 적용한다면

같은 경로의 실행 시간만 바꿔 속도·가속도 한계 위반이 어떻게 달라지는지 살펴보자.

---

[논문 원문](https://doi.org/10.1109/LRA.2025.3595077)
