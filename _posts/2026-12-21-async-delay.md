---
layout: single
title: 'Agile in the Face of Delay: Asynchronous End-to-End Learning for Real-World Aerial Navigation'
lang: ko
date: 2026-12-21 00:14:00 +0800
permalink: /drone-papers/async-delay/
categories:
- drone-papers
header:
  teaser: /assets/images/reading/async-delay.png
excerpt: 느린 센서와 빠른 제어기를 따로 돌리면서, 마지막 장면이 얼마나 오래됐는지를 제어 정책에 알려 준다.
author_profile: true
sidebar:
  nav: sidebar
classes: wide
source_url: https://arxiv.org/abs/2509.13816
tags:
- Agile Flight
- Paper Notes
paper_year: 2026
---

**Yude Li 외** · ICRA 2026 · 사전 공개 2025

## 100 Hz로 제어해도 장애물 정보는 100 ms 전 것일 수 있다

느린 센서와 빠른 제어기를 따로 돌리면서, 마지막 장면이 얼마나 오래됐는지를 제어 정책에 알려 준다.

![10 Hz 관측 사이에 100 Hz 명령이 여러 번 나온다. 새 관측이 들어오는 순간 정보의 나이가 다시 줄어든다.](/assets/images/reading/async-delay.png)

*개념도 · 10 Hz 관측 사이에 100 Hz 명령이 여러 번 나온다. 새 관측이 들어오는 순간 정보의 나이가 다시 줄어든다.*

라이다가 초당 10번, 제어기가 초당 100번 갱신된다고 하자. 새로운 스캔 한 장을 기다리는 동안 제어기는 약 열 번 행동해야 한다. 기체가 움직이면 같은 스캔의 의미도 달라진다.

## 어떻게 풀었나

**빠른 경로와 느린 경로를 분리한다.** 새 라이다 관측이 들어올 때만 환경 특징을 계산한다. 제어 시점마다 그 특징에 최신 관성 센서 정보를 결합한다.

**관측의 나이를 입력한다.** 시간 인코딩 모듈(TEM)이 측정 시점과 제어 시점의 차이를 표현한다. 두 단계로 학습해 정책이 지연된 정보에 적응하도록 한다.

## 실험에서 확인한 것

온보드 NUC에서 추가 실기 학습 없이 100 Hz 제어를 유지했다. 이는 제어 명령의 갱신 주기이며, 매번 새로운 라이다 장면을 얻었다는 뜻은 아니다.

**해석할 때 주의할 점**  
시간 정보만으로 가려진 장애물의 현재 위치를 알아낼 수는 없다. 센서 누락이 길어졌을 때의 행동은 별도로 확인해야 한다.

## 내 연구에 적용한다면

같은 정책에서 지연 시간을 고정하거나 무작위로 바꿔 보고, 관측 나이 입력을 뺀 경우와 비교하자.

---

[논문 원문](https://arxiv.org/abs/2509.13816)
