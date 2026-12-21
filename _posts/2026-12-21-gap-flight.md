---
layout: single
title: Precise Aggressive Aerial Maneuvers with Sensorimotor Policies
lang: ko
date: 2026-12-21 00:18:00 +0800
permalink: /drone-papers/gap-flight/
categories:
- drone-papers
header:
  teaser: /assets/images/reading/gap-flight.png
excerpt: 기체 중심을 구멍 가운데로 보내도 프로펠러가 걸릴 수 있다. 중요한 건 중심이 틈을 지나는 그 순간, 기체가 얼마나 기울어져 있느냐다.
author_profile: true
sidebar:
  nav: sidebar
classes: wide
source_url: https://doi.org/10.1126/scirobotics.aeb0180
tags:
- Agile Flight
- Paper Notes
paper_year: 2026
---

**Tianyue Wu 외** · Science Robotics · 2026.06.10

## 드론보다 좁은 틈을 어떻게 통과할까?

기체 중심을 구멍 가운데로 보내도 프로펠러가 걸릴 수 있다. 중요한 건 중심이 틈을 지나는 그 순간, 기체가 얼마나 기울어져 있느냐다.

![정면에서 본 통과 자세. 같은 중심점에서도 기체를 회전하면 틈을 가로지르는 폭이 달라진다.](/assets/images/reading/gap-flight.png)

*개념도 · 정면에서 본 통과 자세. 같은 중심점에서도 기체를 회전하면 틈을 가로지르는 폭이 달라진다.*

문을 통과할 때 긴 책상을 옆으로 돌리는 장면을 떠올려 보자. 드론은 기울이는 순간 추력 방향도 바뀐다. 따라서 틈 바로 앞에서 기울이면 이미 늦을 수 있다.

## 어떻게 풀었나

**성공 경험을 먼저 만든다.** 모델 기반 계획기가 계산한 경로 주변에서 훈련을 시작한다. 무작위 행동으로는 거의 만나지 못할 통과 직전의 상태를 정책이 경험한다.

**기체 센서로 재현하는 법을 배운다.** 시뮬레이터 정보를 쓰는 교사의 행동을 영상과 기체 자체 센서 정보를 받는 학생에게 전달한다. 학생은 총추력과 세 축의 회전 속도를 명령한다.

## 실험에서 확인한 것

실제 비행에서 여유 간격 5 cm인 직사각형 틈과 최대 90°로 기울어진 틈을 다뤘다. 움직이는 틈으로 학습하지 않은 정책이 움직이는 틈에도 반응했다.

**해석할 때 주의할 점**  
움직이는 틈을 따라간 결과를 일반적인 동적 장애물 회피 성능으로 확대하면 안 된다. 여기서는 통과할 표적이 보인다.

## 내 연구에 적용한다면

틈과 기체 중심의 거리뿐 아니라, 통과 순간 기체 외곽과 프레임 사이의 최소 거리도 기록해 보자.

---

[논문 원문](https://doi.org/10.1126/scirobotics.aeb0180) · [arXiv 공개본](https://arxiv.org/abs/2604.05828)
