---
layout: single
title: Flying in Highly Dynamic Environments With End-to-End Learning Approach
lang: ko
date: 2026-12-21 00:12:00 +0800
permalink: /drone-papers/temporal-lidar/
categories:
- drone-papers
header:
  teaser: /assets/images/reading/temporal-lidar.png
excerpt: 과거 라이다 스캔을 현재 관측과 함께 제공하면, 정책은 장애물까지의 거리가 변하는 패턴을 보고 회피 가속도를 결정할 수 있다.
author_profile: true
sidebar:
  nav: sidebar
classes: wide
source_url: https://doi.org/10.1109/LRA.2025.3547306
tags:
- Agile Flight
- Paper Notes
paper_year: 2026
---

**Xiyu Fan 외** · IEEE Robotics and Automation Letters · 2025년 4월호

## 공이 다가오는지 멀어지는지 한 장의 스캔으로 알 수 있을까?

과거 라이다 스캔을 현재 관측과 함께 제공하면, 정책은 장애물까지의 거리가 변하는 패턴을 보고 회피 가속도를 결정할 수 있다.

![두 공의 현재 위치는 같다. 과거 위치를 함께 볼 때 접근과 이탈을 구분할 수 있다.](/assets/images/reading/temporal-lidar.png)

*개념도 · 두 공의 현재 위치는 같다. 과거 위치를 함께 볼 때 접근과 이탈을 구분할 수 있다.*

지금 3 m 앞에 공이 있다. 직전 거리가 4 m였다면 다가오고 있고 2 m였다면 멀어지고 있다. 이 예시는 기체가 정지한 경우다.

## 어떻게 풀었나

**시간 변화를 보존한다.** 라이다 포인트를 방향별 거리로 압축한 뒤 여러 시점의 기록을 쌓아 36×36 장애물 지도를 만든다.

**가속도를 출력한다.** 네트워크가 지도와 기체 상태를 보고 움직임의 단서를 추출한다. 같은 정책이 목적지로 비행하거나 제자리에서 접근 물체를 피한다.

## 실험에서 확인한 것

실기에서 최대 6 m/s로 접근하는 공을 피한 사례와 비행 중 여러 공을 회피한 사례를 보였다. 논문 그림 6에 해당한다.

**해석할 때 주의할 점**  
6 m/s는 공의 속도다. 거리 변화에는 기체 자신의 이동도 섞이므로, 거리 감소만으로 장애물 자체의 속도를 단정할 수 없다.

## 내 연구에 적용한다면

현재 스캔은 같고 과거 움직임만 반대인 두 장면에서 제어 명령이 달라지는지 확인하자.

---

[논문 원문](https://doi.org/10.1109/LRA.2025.3547306) · [arXiv 공개본](https://arxiv.org/abs/2503.14352)
