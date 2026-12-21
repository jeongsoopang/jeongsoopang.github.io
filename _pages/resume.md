---
layout: portfolio
title: Resume
section: Resume
permalink: /resume/
---
<div class="cv">
<header class="cv-head" aria-label="Profile">
<div>
<h1>Jeongsoo Pang</h1>
<p class="role">Graduate Student in Robotics<span> · </span><b>Founder of Creo Labs</b></p>
<p>I study autonomous flight at Shanghai Jiao Tong University’s Intelligent Robotics and Machine Vision Laboratory. At Creo Labs, I build mobile apps for learning Chinese and Korean.</p>
<div class="links">{% include contact.html %}</div>
</div>
{% include portrait.html %}
</header>

<section><h2>Education</h2><div>
<div class="entry">
<h3><img class="seal" src="/assets/v31/sjtu.ico" alt="">Shanghai Jiao Tong University</h3><time>2026 – Present</time>
<p>M.Sc. in Control Science and Intelligent Sensing</p>
</div>
<div class="entry"><h3>UM–SJTU Joint Institute</h3><time>2019 – 2025</time>
<p>University of Michigan–Shanghai Jiao Tong University Joint Institute<br>B.Sc. in Electrical and Computer Engineering, minor in Data Science</p></div>
</div></section>

<section><h2>Experience</h2><div>
<div class="entry"><h3>SJTU · IRMV Laboratory</h3><span class="period">Current</span>
<p class="position">Graduate Researcher</p>
<p>I study how quadrotors navigate around stationary and moving obstacles.</p></div>
<div class="entry"><h3>Creo Labs</h3><span class="period">Current</span>
<p class="position">Founder &amp; App Developer</p>
<p>I founded Creo Labs and developed <a href="/ios-android/hanziary/">Hanziary</a> and <a href="/ios-android/hangeulon/">HangeulON</a>. I released both apps on iOS and Android.</p></div>
<div class="entry"><h3><img class="seal" src="/assets/v31/cercare.png" alt="">Cercare Medical</h3><time>2024</time>
<p class="position">Machine Learning Research Intern · Denmark</p>
<p>I built a DICOM preprocessing and classification pipeline for medical images with obscured header fields. {% if site.preview_metrics %}It identified {{ site.preview_metrics.mr_types }} MR and {{ site.preview_metrics.ct_types }} CT series types. External validation on partner hospital data showed <strong>{{ site.preview_metrics.mr }} MR accuracy</strong> and <strong>{{ site.preview_metrics.ct }} CT accuracy</strong>. {% endif %}The system flagged low-confidence predictions for radiologist review.</p></div>
</div></section>

<section><h2>Selected Engineering Projects</h2><div>
<div class="entry"><h3><a href="/projects/Remote-Feeling-Mimicking-Chair/">Remote Feeling Mimicking Chair</a></h3><time>2025</time>
<p>I built a three-actuator motion platform with vibration feedback for the UM–SJTU Joint Institute Design Expo.</p>
<dl class="spec"><dt>Motion</dt><dd>15° tilt · 84 mm/s actuator speed · 500 N load</dd>
<dt>Control</dt><dd>Inverse kinematics · ESP32 · BTS7960 motor drivers</dd></dl></div>
<div class="entry"><h3><a href="/projects/ML-Based-Series-Type-Detection/">Medical image series classification</a></h3><time>2024</time>
<p>I designed the classifier to support new MR and CT series types as imaging protocols change.</p></div>
<div class="entry"><h3><a href="/projects/Anti-Drone-FMCW/">Drone detection from radar signals</a></h3><time>2023</time>
<p>I compared machine learning models on radio-frequency signals, micro-Doppler signatures and radar images.</p></div>
</div></section>

<section><h2>Technical Skills</h2>
<dl class="skills">
<dt>Programming</dt><dd>Python, C++</dd>
<dt>AI &amp; Machine Learning</dt><dd>Deep learning, image classification, data analysis</dd>
<dt>Robotics &amp; Control</dt><dd>Quadrotor navigation, inverse kinematics, motor control</dd>
<dt>Mobile Development</dt><dd>iOS, Android, React Native, Expo</dd>
<dt>Engineering Tools</dt><dd>ESP32, BTS7960 motor drivers, Bluetooth Low Energy</dd>
</dl></section>

<section><h2>Awards &amp; Honors</h2><div class="compact">
<div class="entry"><h3>AI Capacity Competition · Talent Award, third place nationally</h3><time>2023</time></div>
<div class="entry"><h3>Four-year scholarship · UM–SJTU Joint Institute</h3><span class="period">Undergraduate</span></div>
<div class="entry"><h3>U.S. President’s Education Award</h3><time>2019</time></div>
<div class="entry"><h3>ACSI Distinguished Student Award</h3><time>2019</time></div>
<div class="entry"><h3>Lynchburg Youth of the Month</h3><time>2018</time></div>
</div></section>

<section><h2>Additional Training</h2><div class="compact">
<div class="entry"><h3>Expert-Level AI Course · Kakao Enterprise</h3><time>2022 – 2023</time></div>
<div class="entry"><h3>AI Object Recognition · Korea Standards Association</h3><time>2022 – 2023</time></div>
<div class="entry"><h3>C++ Game Development · SBS Game Academy</h3><time>2021 – 2022</time></div>
</div></section>
</div>
