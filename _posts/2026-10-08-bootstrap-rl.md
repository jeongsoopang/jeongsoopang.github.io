---
layout: single
title: Bootstrapping Reinforcement Learning with Imitation for Vision-Based Agile Flight
lang: ko
date: 2026-10-08 17:48:00 +0900
permalink: /drone-papers/bootstrap-rl/
categories:
- drone-papers
header:
  teaser: /assets/images/reading/bootstrap-rl.png
excerpt: 정확한 상태를 아는 교사에게서 먼저 완주 동작을 배우고, 영상으로 비행하는 학생이 자신의 실수를 직접 경험하며 개선한다.
author_profile: true
sidebar:
  nav: sidebar
classes: wide
source_url: https://proceedings.mlr.press/v270/xing25a.html
tags:
- Agile Flight
- Paper Notes
paper_year: 2024
---

**Jiaxu Xing 외** · CoRL 2024 · PMLR 270, 2025 출간

## 카메라만 보고 첫 게이트를 통과하기도 어렵다면?

정확한 상태를 아는 교사에게서 먼저 완주 동작을 배우고, 영상으로 비행하는 학생이 자신의 실수를 직접 경험하며 개선한다.

![학습은 상태 기반 교사에서 영상 기반 학생으로 이어진다. 최종 비행에서는 학생이 영상으로 행동한다.](/assets/images/reading/bootstrap-rl.png)

*개념도 · 학습은 상태 기반 교사에서 영상 기반 학생으로 이어진다. 최종 비행에서는 학생이 영상으로 행동한다.*

초보 드론이 첫 게이트에서 계속 실패하면 두 번째 게이트를 연습할 기회조차 없다. 반대로 교사만 따라 하면 교사가 거의 가지 않는 위치에서 복구하는 법을 놓칠 수 있다.

## 어떻게 풀었나

**교사와 학생을 나눈다.** 정확한 상태를 관측하는 교사를 강화학습으로 훈련한다. 학생은 카메라 영상에서 교사와 비슷한 명령을 내도록 모방학습한다.

**학생이 스스로 개선한다.** 모방으로 얻은 정책을 시작점으로 삼아 강화학습으로 미세 조정한다. 학생 자신이 방문하는 상태에서도 과제의 보상을 직접 받는다.

## 실험에서 확인한 것

시뮬레이션과 실기 경주에서 검증했다. 처음부터 영상 기반 강화학습을 하면 실패한 조건에서도 학습이 가능했고 모방학습만 사용했을 때보다 강건성과 성능이 개선됐다.

**해석할 때 주의할 점**  
초기 교사의 역할과 마지막 미세 조정의 역할이 다르다. 최종 성공률만으로 어느 단계가 회복 능력을 만들었는지 알기 어렵다.

## 내 연구에 적용한다면

같은 출발 상태에서 교사, 모방 직후 학생, 미세 조정 후 학생을 비교하자. 첫 게이트 통과율과 경로 이탈 후 복귀율을 따로 본다.

---

[논문 원문](https://proceedings.mlr.press/v270/xing25a.html) · [arXiv 공개본](https://arxiv.org/abs/2403.12203)
