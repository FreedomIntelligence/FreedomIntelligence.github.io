---
layout: post
title: "从语言智能到物理智能：大模型怎样接过机器人的手？"
title_en: "From Language Intelligence to Physical Intelligence: How Does a Language Model Take Control of a Robot’s Hand?"
date: 2026-12-09
author: 王本友
author_en: Benyou Wang
description: "同一套双臂，用示教学习拉拉链，也能让通用模型现场写代码拧开瓶盖。从七段实验与交互录像，看推理、运控与仿真怎样分工，以及怎样用一个班次的合格袋数衡量进步。"
description_en: "A learned policy zips a schoolbag. A coding agent opens a tea bottle on the same arms. Seven recordings trace the roles of reasoning, control and simulation, and what a shift of accepted bags could tell us."
default_language: zh
permalink: /blog/2026/agentic-robotics/
og_image: https://freedomintelligence.github.io/assets/video/agentic-robotics/zipper.jpg
read_time: 16
tags: embodied-ai robotics agents simulation
research: [embodied-ai]
---

<style>
.ar-essay { color:var(--global-text-color); font-size:1.06rem; line-height:1.85 }
.ar-essay p { margin:1.1rem 0 }
.ar-essay h2 { font-weight:650; font-size:clamp(1.42rem,4vw,1.95rem); line-height:1.4; margin:3rem 0 1rem; text-wrap:balance }
.ar-essay h2,.ar-essay li[id] { scroll-margin-top:6rem }
.ar-essay [data-lang] { color:inherit }
.ar-essay figure { margin:1.35rem 0 }
.ar-essay figcaption,.ar-essay .ar-credit { font-size:.89rem; line-height:1.6; color:var(--global-text-color-light) }
.ar-essay figcaption { margin-top:.55rem }
.ar-essay video { width:100%; display:block; height:auto; border-radius:.5rem; background:#151918 }
.ar-films,.ar-photos { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:1rem }
.ar-photos { gap:.55rem; margin:1.6rem 0 0 }
.ar-photos figure,.ar-films figure { min-width:0; margin:0 }
.ar-photos img { display:block; width:100%; aspect-ratio:4/3; object-fit:cover; border-radius:.35rem }
.ar-photos figcaption { margin:.18rem 0 .28rem }
.ar-films { margin:1.4rem 0; align-items:start }
.ar-table { overflow-x:auto; margin:1.5rem 0 }
.ar-table table { width:100%; border-collapse:collapse; font-size:.93rem; line-height:1.6 }
.ar-table th,.ar-table td { padding:.62rem .55rem; vertical-align:top; text-align:left; border-bottom:1px solid var(--global-divider-color) }
.ar-table thead th { border-top:2px solid var(--global-theme-color) }
.ar-table tbody th { min-width:6em; font-weight:600 }
.ar-cite { font-size:.74em; white-space:normal; margin-inline-start:.16em }
.ar-refs { padding-inline-start:1.9rem; font-size:.91rem }
.ar-refs li { margin-bottom:.52rem }
@media(max-width:640px){.ar-films { grid-template-columns:1fr }.ar-essay{font-size:1rem}.ar-table table{font-size:.88rem}}
</style>

<div class="ar-essay">

<p><span data-lang="zh">在课上，我请大家在两件事里挑一件更难的：证明一道国际数学奥林匹克竞赛的不等式，或者走进一间没见过的客厅，站稳，伸手拿起杯子。2025 年，Google DeepMind 的模型已经在当年 IMO 达到金牌分数线。拿杯子却有一条题面上写不出来的条件：杯子一旦开始滑，留给你的时间由重力决定。<sup class="ar-cite"><a href="#ar-ref-imo">[1]</a></sup></span><span data-lang="en">In a lecture I asked which was harder for AI: proving an Olympiad inequality, or walking into an unfamiliar living room, steadying itself and picking up a cup. In 2025 a Google DeepMind model met the gold-medal threshold at that year’s IMO. The cup comes with a condition that is hard to put in a problem statement. Once it slips, gravity sets the time available to respond. <sup class="ar-cite"><a href="#ar-ref-imo">[1]</a></sup></span></p>

<p><span data-lang="zh">在上一篇文章里，我讨论了为什么做大模型的人值得进入具身智能。这一篇把问题缩小到一只手：一个能理解指令、写程序、用工具的模型，究竟该接管机械臂的哪一步？在我们的 AIRBOT 双臂工位上，一套策略能沿着弯曲的书包边缘拉上拉链。换一种做法，同一套硬件也能让通用模型自己写程序拧开茶瓶，却花了近半小时。把这两段录像放在一起，就能看见语言智能进入物理世界时要付哪些代价。<sup class="ar-cite"><a href="#ar-ref-prev">[2]</a></sup></span><span data-lang="en">In an earlier essay I asked why this is a good time for people who build foundation models to enter robotics. Here I want to narrow that question to one hand. Which part of its work should a model that understands instructions, writes programs and uses tools take over? At our AIRBOT station, one policy can zip a schoolbag around its curved edge. On the same hardware, a general model wrote a program that opened a tea bottle. It took nearly half an hour. The two recordings reveal different costs of putting language intelligence to work. <sup class="ar-cite"><a href="#ar-ref-prev">[2]</a></sup></span></p>

<div class="ar-photos"><figure><img src="/assets/video/agentic-robotics/folding-photo.jpg" width="640" height="480" loading="lazy" alt="AIRBOT 双臂工位 · 叠衣 / Folding"><figcaption><span data-lang="zh">叠衣</span><span data-lang="en">Folding</span></figcaption></figure>
<figure><img src="/assets/video/agentic-robotics/bagging-photo.jpg" width="640" height="480" loading="lazy" alt="AIRBOT 双臂工位 · 装袋 / Bagging"><figcaption><span data-lang="zh">装袋</span><span data-lang="en">Bagging</span></figcaption></figure>
<figure><img src="/assets/video/agentic-robotics/zipper-photo.jpg" width="640" height="480" loading="lazy" alt="AIRBOT 双臂工位 · 拉书包拉链 / Zipping a schoolbag"><figcaption><span data-lang="zh">拉书包拉链</span><span data-lang="en">Zipping a schoolbag</span></figcaption></figure>
<figure><img src="/assets/video/agentic-robotics/lacing-photo.jpg" width="640" height="480" loading="lazy" alt="AIRBOT 双臂工位 · 穿鞋带 / Threading a shoelace"><figcaption><span data-lang="zh">穿鞋带</span><span data-lang="en">Threading a shoelace</span></figcaption></figure></div>

<h2 id="ar-language"><span data-lang="zh">语言何时真正参与了机器人的决定？</span><span data-lang="en">When does language change the robot’s decision?</span></h2>

<p><span data-lang="zh">早期机器人研究有一个很实际的分歧：在机器内部建立世界的符号表示，再推导下一步，还是让传感器和动作直接形成反馈？Brooks 的移动机器人展示了后一条路线的力量。多年后，RT-2 把视觉、文字和动作放进同一模型，演示了机器人可以借助网络上学到的语义来选择物体。今天值得追问的是，语言在一段操作中还能做什么。<sup class="ar-cite"><a href="#ar-ref-brooks">[3]</a> <a href="#ar-ref-rt2">[4]</a></sup></span><span data-lang="en">An old disagreement in robotics was practical. Should a machine build a symbolic model of its surroundings before deriving an action, or couple perception directly to action? Brooks’s mobile robots demonstrated the power of the second approach. Years later, RT-2 showed that putting vision, text and action in one model let a robot use concepts learned from the web to choose an object. What else can language do over the course of a manipulation task? <sup class="ar-cite"><a href="#ar-ref-brooks">[3]</a> <a href="#ar-ref-rt2">[4]</a></sup></span></p>

<p><span data-lang="zh">“叠这件衣服”可以只起到选择技能的作用。“先打开抽屉；如果里面没有红杯子，去另一边找，回来把抽屉关好”则要求机器人保留一个尚未完成的目标。中途看到什么，会改变下一步。现在的语言智能体可以调用工具获得新观测，也可以在困难步骤多推理几轮，再依据返回结果修改计划。把这个循环接到机器人的摄像头和执行器上，就是本文所说的智能体机器人（Agentic Robotics）。<sup class="ar-cite"><a href="#ar-ref-arl">[5]</a> <a href="#ar-ref-cap">[6]</a></sup></span><span data-lang="en">“Fold this shirt” can serve merely to select a skill. “Open the drawer. If the red cup is missing, look on the other side, then come back and close the drawer” leaves a goal pending while the robot attends to something else. What it sees changes its next action. Language agents can call a tool for a fresh observation, spend extra reasoning on a difficult step and revise a plan in light of the result. Connecting that loop to cameras and actuators is what I mean here by agentic robotics. <sup class="ar-cite"><a href="#ar-ref-arl">[5]</a> <a href="#ar-ref-cap">[6]</a></sup></span></p>

<p><span data-lang="zh">一个简单的检验是改指令，同时保持画面不变。LIBERO-PRO 研究了当前视觉–语言–动作模型（VLA）在这类变化下对训练分布的依赖。我们也在六个 RoboDojo 任务上做过一个小探查：请 π0.5 描述场景，36 个回答里有 29 个含动作 token。这是对一个模型、一套提问方式的内部观察。它提示了一个更好的测试：能否让同一只手在听到“换红杯子”时改道，并把原先伸出的手收回来？<sup class="ar-cite"><a href="#ar-ref-libero">[7]</a></sup></span><span data-lang="en">One simple test is to change the instruction while keeping the image fixed. LIBERO-PRO examined how vision-language-action models (VLAs) depend on their training distribution under such changes. We also tried a small internal probe on six RoboDojo tasks. Asked to describe scenes, π0.5 returned action tokens in 29 of 36 answers. That observation concerns one model and one prompting setup. The more interesting test is physical: when told “use the red cup instead,” can the same arm withdraw and change course? <sup class="ar-cite"><a href="#ar-ref-libero">[7]</a></sup></span></p>

<h2 id="ar-clocks"><span data-lang="zh">一只手上，有三种反应速度</span><span data-lang="en">Three clocks govern one hand</span></h2>

<p><span data-lang="zh">设想你正从书包边缘拉过一个弯。决定接下来拉哪一段，可以等一等。布料的褶皱变了，下一次抓握就要跟着变。夹爪刚刚滑脱，控制器得立即处理。我们借用 System 2、1、0 来给这三种责任命名：上层选目标，中层把目标变成连续动作，底层跟踪关节、响应接触。目标向下传，位置、接触和完成状态向上传。给哪一层多少时间，要看具体机器。</span><span data-lang="en">Imagine pulling a zipper around the corner of a schoolbag. Choosing the next stretch can wait a little. A new wrinkle changes the next grasp. A slipping gripper demands an immediate response. We use Systems 2, 1 and 0 for these responsibilities: choose a goal, turn it into motion, and track the body as it makes contact. Goals travel down. Positions, contact and completion signals travel up. The timing depends on the machine.</span></p>

<p><span data-lang="zh">Apple 的 HALO 在宇树 G1 上提供了一个清楚的实例。机器人钻过桌子时，上层约每 2 秒选择一次子任务；中层每秒约 3 次，重新生成未来 5 秒的全身运动；底层以 50 Hz 用深度和本体感觉跟踪动作。换到 Figure 的 Helix 02，中层生成全身目标的频率为 200 Hz，底层运控达到 1 kHz。两种机器的时钟不同，问法相同：上层还在想时，哪一层能对刚发生的变化负责？<sup class="ar-cite"><a href="#ar-ref-halo">[8]</a> <a href="#ar-ref-helix">[9]</a></sup></span><span data-lang="en">Apple’s HALO makes the split concrete on a Unitree G1. As it ducks under a table, its orchestrator chooses a subtask about every two seconds. A generator replans five seconds of whole-body motion about three times per second, and a 50 Hz tracker uses depth and proprioception to follow the motion. Figure reports whole-body targets at 200 Hz and motor control at 1 kHz on Helix 02. The rates differ. In each case, who can respond to a change while the planner is still thinking? <sup class="ar-cite"><a href="#ar-ref-halo">[8]</a> <a href="#ar-ref-helix">[9]</a></sup></span></p>

<p><span data-lang="zh">在招商局狮子山人工智能实验室，我们给每个任务族采集遥操作示教，分别微调 π0.5。装袋、叠衣、拉拉链、穿鞋带都需要双手配合。看拉链时，请留意固定书包的那只手：它改变了另一只手将要拉过的曲线。穿鞋带更明显，一只夹爪把带头递过去以后，另一只夹爪必须从当前画面重新找它。这些录像记录了具体动作；我们尚未为这四项演示报告成功率。<sup class="ar-cite"><a href="#ar-ref-pi">[10]</a></sup></span><span data-lang="en">At China Merchants Lion Rock AI Lab, we collected teleoperated demonstrations and fine-tuned π0.5 separately for each task family. Bagging, folding, zipping and lacing all require two arms to cooperate. In the zipper clip, watch the hand that holds the bag: it changes the curve the other hand must follow. In lacing, once one gripper passes the tip across, the other must find it again in the current view. We have not reported success rates for these four demonstrations. <sup class="ar-cite"><a href="#ar-ref-pi">[10]</a></sup></span></p>

<figure class="ar-film">
  <video controls playsinline preload="none" poster="/assets/video/agentic-robotics/dual-stations.jpg" aria-label="左边装袋，右边叠 T 恤。两个工位各自运行已微调的策略。讲稿所示为 6 倍速。 / Bagging on the left, T-shirt folding on the right. Each station runs its own fine-tuned policy. Shown at 6× in the lecture."><source src="/assets/video/agentic-robotics/dual-stations.mp4" type="video/mp4"><a href="/assets/video/agentic-robotics/dual-stations.mp4">MP4</a></video>
  <figcaption><span data-lang="zh">左边装袋，右边叠 T 恤。两个工位各自运行已微调的策略。讲稿所示为 6 倍速。</span><span data-lang="en">Bagging on the left, T-shirt folding on the right. Each station runs its own fine-tuned policy. Shown at 6× in the lecture.</span></figcaption>
</figure>

<div class="ar-films"><figure class="ar-film">
  <video controls playsinline preload="none" poster="/assets/video/agentic-robotics/zipper.jpg" aria-label="拉书包拉链。先看现场演示，再看夹爪沿曲线拉动拉头的近景。原速，无声。 / Zipping a schoolbag. The public demonstration is followed by a close view of the gripper pulling around the curve. Real time, no audio."><source src="/assets/video/agentic-robotics/zipper.mp4" type="video/mp4"><a href="/assets/video/agentic-robotics/zipper.mp4">MP4</a></video>
  <figcaption><span data-lang="zh">拉书包拉链。先看现场演示，再看夹爪沿曲线拉动拉头的近景。原速，无声。</span><span data-lang="en">Zipping a schoolbag. The public demonstration is followed by a close view of the gripper pulling around the curve. Real time, no audio.</span></figcaption>
</figure>
<figure class="ar-film">
  <video controls playsinline preload="none" poster="/assets/video/agentic-robotics/lacing.jpg" aria-label="穿鞋带。主视角下方是腕部和俯视相机，能看到带头如何从一只夹爪移交给另一只。3 倍速。 / Threading a shoelace. The wrist and overhead views below the main image show the handoff between grippers. 3× speed."><source src="/assets/video/agentic-robotics/lacing.mp4" type="video/mp4"><a href="/assets/video/agentic-robotics/lacing.mp4">MP4</a></video>
  <figcaption><span data-lang="zh">穿鞋带。主视角下方是腕部和俯视相机，能看到带头如何从一只夹爪移交给另一只。3 倍速。</span><span data-lang="en">Threading a shoelace. The wrist and overhead views below the main image show the handoff between grippers. 3× speed.</span></figcaption>
</figure></div>

<p><span data-lang="zh">我们的操作员还可以在同一回合里按键接管，纠正一次即将失败的抓取，再把控制权交回去。这样记录到的是策略自己走到的困难状态。我们逐帧标注由人还是模型控制，并保留原策略的结果，已用装袋和接管数据训练了价值函数。下一步才是用留出数据验证它的判断，再开展重训练。这里借鉴了 DAgger 让专家纠正策略所访问状态的思路，以及 π*0.6 从部署经验学习的工作。<sup class="ar-cite"><a href="#ar-ref-dagger">[11]</a> <a href="#ar-ref-recap">[12]</a></sup></span><span data-lang="en">An operator can take over within an episode, correct a grasp about to fail, then hand control back. The recorder thus captures difficult states the policy itself reached. We label each frame by who was in control, retain the policy’s own outcome and have trained a value function on bagging and intervention data. Checking its rankings on held-out episodes and using it for retraining are still ahead. The approach draws on DAgger’s insight about expert feedback on states visited by a policy and on π*0.6’s work on deployment experience. <sup class="ar-cite"><a href="#ar-ref-dagger">[11]</a> <a href="#ar-ref-recap">[12]</a></sup></span></p>

<figure class="ar-film">
  <video controls playsinline preload="none" poster="/assets/video/agentic-robotics/takeover.jpg" aria-label="人工接管工位。观察员站在主控臂旁，随时可以接手。3 倍速。 / The takeover station. Operators stand at the leader arms, ready to intervene. 3× speed."><source src="/assets/video/agentic-robotics/takeover.mp4" type="video/mp4"><a href="/assets/video/agentic-robotics/takeover.mp4">MP4</a></video>
  <figcaption><span data-lang="zh">人工接管工位。观察员站在主控臂旁，随时可以接手。3 倍速。</span><span data-lang="en">The takeover station. Operators stand at the leader arms, ready to intervene. 3× speed.</span></figcaption>
</figure>

<h2 id="ar-interfaces"><span data-lang="zh">同一个抽屉，通用模型有四种打开方式</span><span data-lang="en">Four ways a general model can open the same drawer</span></h2>

<p><span data-lang="zh">把“打开抽屉”交给一个大模型，首先得决定它能向机器人发什么。这组约定包括能看到的状态、能调用的工具、工具返回的错误和任务通过的条件，统称为运行接口（harness）。下面四种做法可以在同一任务中切换。接口越具体，模型越能控制细节，也越要自己发现和修复错误。<sup class="ar-cite"><a href="#ar-ref-cap">[6]</a> <a href="#ar-ref-aspire">[13]</a> <a href="#ar-ref-harness">[14]</a></sup></span><span data-lang="en">Before asking a model to open a drawer, decide what it can send to the robot. Its harness defines the state it sees, the tools it can call, how errors are returned and how completion is checked. A robot can switch between the following interfaces within one task. Finer-grained control gives the model more discretion and more responsibility for detecting and repairing mistakes. <sup class="ar-cite"><a href="#ar-ref-cap">[6]</a> <a href="#ar-ref-aspire">[13]</a> <a href="#ar-ref-harness">[14]</a></sup></span></p>

<div class="ar-table"><table><thead><tr><th scope="col"><span data-lang="zh">模型交付什么</span><span data-lang="en">What the agent emits</span></th><th scope="col"><span data-lang="zh">打开抽屉的一步</span><span data-lang="en">A step at the drawer</span></th><th scope="col"><span data-lang="zh">谁判断下一步</span><span data-lang="en">Who handles the next step</span></th></tr></thead><tbody><tr><th scope="row"><span data-lang="zh">末端位姿</span><span data-lang="en">End-effector pose</span></th><td><span data-lang="zh">给出夹爪位移、朝向和开合量。</span><span data-lang="en">Specify a gripper displacement, orientation and opening.</span></td><td><span data-lang="zh">运控跟踪目标；模型看下一帧后修正。</span><span data-lang="en">Motor control tracks the target. The model corrects it from the next frame.</span></td></tr><tr><th scope="row"><span data-lang="zh">单个工具调用</span><span data-lang="en">An atomic tool call</span></th><td><span data-lang="zh">先调用“移到把手”，再调用“夹紧”。</span><span data-lang="en">Call “move to handle,” then “close gripper.”</span></td><td><span data-lang="zh">每个工具返回到位或失败；模型决定是否重试。</span><span data-lang="en">Each tool reports arrival or failure. The model decides whether to retry.</span></td></tr><tr><th scope="row"><span data-lang="zh">一段技能程序</span><span data-lang="en">A skill program</span></th><td><span data-lang="zh">写下“抓住把手，拉到间隙达标为止”。</span><span data-lang="en">Write a routine to grasp and pull until the measured gap is wide enough.</span></td><td><span data-lang="zh">程序在循环中复测间隙，处理退出或重抓。</span><span data-lang="en">The routine checks the gap and decides when to exit or regrasp.</span></td></tr><tr><th scope="row"><span data-lang="zh">已学习的技能</span><span data-lang="en">A learned skill</span></th><td><span data-lang="zh">调用擅长开抽屉的 VLA。</span><span data-lang="en">Invoke a VLA trained to open drawers.</span></td><td><span data-lang="zh">VLA 管抓拉动作；上层检查是否完成，必要时换方法。</span><span data-lang="en">The VLA handles grasping and pulling. The agent checks completion and can switch methods.</span></td></tr></tbody></table></div>

<p><span data-lang="zh">我们在同一套 AIRBOT 上改接了 NVIDIA GEAR 的 ASPIRE 框架，让 GPT-6.2 Astra 开一瓶东方树叶。它通过相机观察，调用感知与逆运动学工具，编写、执行、修改技能程序。视频里值得看到最后的一步，是夹爪把瓶盖单独提起来：有了这个动作，观察者才能分清“在反复旋转”和“已经拧开”。</span><span data-lang="en">We adapted NVIDIA GEAR’s ASPIRE to the same AIRBOT station and asked GPT-6.2 Astra to open a bottle of tea. It used cameras, perception tools and inverse kinematics to write, execute and revise a skill program. Watch the final lift: seeing the cap rise separately from the bottle lets an observer distinguish repeated turning from an actual opening.</span></p>

<figure class="ar-film">
  <video controls playsinline preload="none" poster="/assets/video/agentic-robotics/bottle-cap.jpg" aria-label="同一回合的三个同步视角。32 倍速，角落时钟记录机器人实际用时。此次开瓶接近半小时。 / Three synchronized views of one run. The recording is shown at 32×. The clock in the frame measures actual robot time, nearly half an hour."><source src="/assets/video/agentic-robotics/bottle-cap.mp4" type="video/mp4"><a href="/assets/video/agentic-robotics/bottle-cap.mp4">MP4</a></video>
  <figcaption><span data-lang="zh">同一回合的三个同步视角。32 倍速，角落时钟记录机器人实际用时。此次开瓶接近半小时。</span><span data-lang="en">Three synchronized views of one run. The recording is shown at 32×. The clock in the frame measures actual robot time, nearly half an hour.</span></figcaption>
</figure>

<p><span data-lang="zh">这个任务没有采集专用示教，也没有为它训练模型权重。代价出现在机器人面前：要花时间观察、试做和返工。它和前面的拉链视频是同一硬件、不同任务的定性对照。要比较两种方法的效率，还得固定物体、初始姿态、允许的工具和重试次数。仅有这一段完整开瓶录像，无法估算成功概率。<sup class="ar-cite"><a href="#ar-ref-aspire">[13]</a></sup></span><span data-lang="en">We collected no demonstrations for this task and trained no model weights for it. The cost was paid at the robot, in observation, trials and repairs. The zipper and bottle illustrate different tasks on the same hardware. An efficiency comparison would have to fix the object, initial pose, available tools and retry budget. One documented opening supplies no estimate of the probability of success. <sup class="ar-cite"><a href="#ar-ref-aspire">[13]</a></sup></span></p>

<p><span data-lang="zh">训练、推理和数据这三笔账要分开看。PEAR 在仿真中做强化学习，原始训练约用 5 万 H100 等效 GPU 小时。迁移到真实双臂后，基础模型、仅经 LIBERO 训练、再经 RoboDojo 训练三个条件下，各做 30 次，分别成功 0、7、18 次。成功既有方块对齐，也有抓取；模型在仿真中见过这些任务类型。<sup class="ar-cite"><a href="#ar-ref-pear">[15]</a></sup></span><span data-lang="en">Training, inference and data warrant separate accounts. PEAR’s original reinforcement-learning run in simulation cost about 50,000 H100-equivalent GPU-hours. On a physical dual-arm robot, the base model succeeded in 0 of 30 trials. Training in LIBERO raised that to 7 of 30, and subsequent RoboDojo training to 18 of 30. The trials included block alignment and object pickup, task types the model had encountered in simulation. <sup class="ar-cite"><a href="#ar-ref-pear">[15]</a></sup></span></p>

<p><span data-lang="zh">Neso 用可验证的中间进度提供奖励，约 1,000 H100 等效 GPU 小时完成 27B 模型的强化学习，在真实 OpenArm 上完成 12/40 次。Fast-RUA 先学习简短专家轨迹，再花约 650 GPU 小时做强化学习，在真实 Franka 的五项任务中完成 35/50 次。它报告的“不到一秒”从提交观测算到返回完整工具调用；夹爪此时还没有做完动作。这些实验的硬件、任务、训练预算口径不同。它们共同给出的设计启发，是将示教和仿真算力花在能缩短现场试错的地方。<sup class="ar-cite"><a href="#ar-ref-neso">[16]</a> <a href="#ar-ref-rua">[17]</a></sup></span><span data-lang="en">Neso rewarded verifiable intermediate progress and spent roughly 1,000 H100-equivalent GPU-hours on RL for its 27B model. It completed 12 of 40 trials on a real OpenArm. Fast-RUA learned from short expert traces before spending about 650 GPU-hours on RL. It succeeded in 35 of 50 trials across five tasks on a physical Franka. Its subsecond figure runs from submitting an observation to receiving a complete tool call. The gripper still has to move. The hardware, tasks and compute accounting differ across studies. Together they suggest where to spend demonstrations and simulated practice to reduce experimentation on the real machine. <sup class="ar-cite"><a href="#ar-ref-neso">[16]</a> <a href="#ar-ref-rua">[17]</a></sup></span></p>

<h2 id="ar-worlds"><span data-lang="zh">能画出一个抽屉，也能让它被拉开吗？</span><span data-lang="en">What makes a simulated drawer open?</span></h2>

<p><span data-lang="zh">代码给了语言模型第二个进入物理世界的入口：它还可以写机器人的练习环境。一张厨房图可以把抽屉画得很逼真。让夹爪来拉，缺失的滑轨关节就暴露了。在仿真器里，我们可以规定抽屉沿哪个轴移动、行程有多长、何时与柜体碰撞。再把“打开”写成可执行的条件，比如实测位移超过 25 厘米。这样，换把手、换相机、改变摩擦以后，仍然可以复查同一个结果。</span><span data-lang="en">Code offers language models a second route into the physical world: writing the environment in which a robot practises. A kitchen render can make a drawer look convincing. A single pull exposes a missing sliding joint. In a simulator we can specify the axis, travel and collisions, then define an executable condition for “open,” such as measured displacement beyond 25 centimetres. We can change the handle, camera or friction and still check the same outcome.</span></p>

<p><span data-lang="zh">这是我们做 RoomHub 的起点。从一段房间视频出发，先恢复几何与空间关系，再让 Blender 智能体为活动部件装上铰链或滑轨，最后执行、检查、修正。庭院书房原型包含 12 个抽屉和 4 扇门，中岛厨房原型包含 23 个抽屉和 13 扇门。读者可以到项目页亲手打开它们。目前公开的是两个交互原型；要把任意房间视频变成满足机器人训练要求的环境，关节轴、行程和接触特性都还需要验证。<sup class="ar-cite"><a href="#ar-ref-room">[18]</a></sup></span><span data-lang="en">This is the starting point for RoomHub. We aim to recover geometry and spatial relationships from a room video, have a Blender agent fit hinges and rails, then execute, inspect and repair the result. The garden-study prototype has 12 drawers and four doors. The island kitchen has 23 drawers and 13 doors. You can open them on the project page. These are two interactive prototypes. Converting arbitrary room videos into robot-training environments still requires checks on axes, travel limits and contact behaviour. <sup class="ar-cite"><a href="#ar-ref-room">[18]</a></sup></span></p>

<div class="ar-films"><figure class="ar-film">
  <video controls playsinline preload="none" poster="/assets/video/agentic-robotics/garden-study.jpg" aria-label="庭院书房。左侧是输入视频，右侧是重建场景。观察镜头移动时家具的位置关系。 / Garden study. The input video is on the left and the reconstructed scene on the right. Follow the furniture as the viewpoint moves."><source src="/assets/video/agentic-robotics/garden-study.mp4" type="video/mp4"><a href="/assets/video/agentic-robotics/garden-study.mp4">MP4</a></video>
  <figcaption><span data-lang="zh">庭院书房。左侧是输入视频，右侧是重建场景。观察镜头移动时家具的位置关系。</span><span data-lang="en">Garden study. The input video is on the left and the reconstructed scene on the right. Follow the furniture as the viewpoint moves.</span></figcaption>
</figure>
<figure class="ar-film">
  <video controls playsinline preload="none" poster="/assets/video/agentic-robotics/island-kitchen.jpg" aria-label="中岛厨房。拉开抽屉后看它沿什么方向移动，能走多远。项目页可直接操作。 / Island kitchen. Watch which way the drawer travels and where it stops. The project page lets you operate the scene."><source src="/assets/video/agentic-robotics/island-kitchen.mp4" type="video/mp4"><a href="/assets/video/agentic-robotics/island-kitchen.mp4">MP4</a></video>
  <figcaption><span data-lang="zh">中岛厨房。拉开抽屉后看它沿什么方向移动，能走多远。项目页可直接操作。</span><span data-lang="en">Island kitchen. Watch which way the drawer travels and where it stops. The project page lets you operate the scene.</span></figcaption>
</figure></div>

<p class="ar-credit"><span data-lang="zh">两段视频均为 RoomHub 交互原型的讲稿录屏。输入影像来自 Wang 等人的 SpatialVID-HQ，此处作网页转码。</span><span data-lang="en">Both clips are lecture recordings of RoomHub prototypes using input footage from SpatialVID-HQ by Wang et al. They have been re-encoded for the web.</span> <a href="https://freedomintelligence.github.io/RoomHub/"><span data-lang="zh">操作原型</span><span data-lang="en">Try the prototypes</span></a> · <a href="https://huggingface.co/datasets/FelixYuan-YF/SpatialVID-HQ">SpatialVID-HQ</a> · <a rel="license" href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a></p>

<p><span data-lang="zh">仿真的价值最终可以回到同一台真机上量。Real2Worlds2Real 用 60 条真实示教训练初始 ACT 策略。在齿轮插入任务上，初始策略的真机成功率为 43.3%，在重建环境中细化后为 93.3%，直接在真机上细化的对照为 86.7%，每种条件 30 次。齿形和轴距会决定能否插入，桌面纹理再逼真也补不上这两处误差。这个例子给出了“现实 → 仿真 → 现实”的检验方法：从真机失败处建立仿真，再让真机裁决修正有没有用。<sup class="ar-cite"><a href="#ar-ref-r2r">[19]</a></sup></span><span data-lang="en">Real2Worlds2Real brought this question back to the same physical robot. Its initial ACT policy used 60 real demonstrations. In gear insertion it succeeded in 43.3% of hardware trials, rising to 93.3% after refinement in the reconstructed environment. Refinement on hardware reached 86.7%, with 30 trials per condition. Tooth geometry and shaft spacing affect whether the gear fits. A more lifelike tabletop texture cannot compensate for an error in either. This suggests a test for real-to-sim-to-real: reconstruct the physical failure, then return to hardware to find out whether the fix helped. <sup class="ar-cite"><a href="#ar-ref-r2r">[19]</a></sup></span></p>

<p><span data-lang="zh">模型还能写“什么值得奖励”。Eureka 让代码模型读取训练统计、反复修改奖励函数，在其覆盖 10 种机器人形态的 29 项仿真任务中，83% 的任务超过了专家手写奖励的表现。扩充环境则有另一条证据：Lin 等人采集逾 4 万条示教、完成逾 1.5 万次真机试验，在他们研究的操作任务里，同一物体和场景中反复采集的收益会递减。对下一小时的数据采集，我们会先问：是否该换一只袋子，或者把工位搬到另一种光照下？<sup class="ar-cite"><a href="#ar-ref-eureka">[20]</a> <a href="#ar-ref-scaling">[21]</a></sup></span><span data-lang="en">A model can also write the objective. Eureka let a coding model read training statistics and revise its reward functions. On 83% of 29 simulated tasks spanning ten robot morphologies, the resulting rewards outperformed expert-written ones. A separate study by Lin and colleagues collected over 40,000 demonstrations and ran over 15,000 physical trials. For the tasks they studied, collecting in the same environment with the same object eventually gave diminishing returns. Before spending another hour at our station, we would ask whether to change the bag or move to different lighting. <sup class="ar-cite"><a href="#ar-ref-eureka">[20]</a> <a href="#ar-ref-scaling">[21]</a></sup></span></p>

<h2 id="ar-body"><span data-lang="zh">哪些能力应该留在机器人身上？</span><span data-lang="en">Which decisions belong on the robot?</span></h2>

<p><span data-lang="zh">上层模型越强，越值得把快速纠错交给合适的传感器和控制器。TacPAC 给出了一个直观做法：策略在预测一段动作时也预测指尖接下来应当感受到的接触；实际触觉偏离预期，局部模块就修正后续动作。反过来，如果一只手的臂长、夹爪或相机位置让一个动作特别费力，本体本身也可以调整。Transformer Transformer 团队为甩布动作设计并制造了一套 ALOHA 双臂改型，相对原设计，轨迹跟踪误差下降 73%，峰值关节速度下降 30%。这两个数字只对应被设计和实测的那项动作。<sup class="ar-cite"><a href="#ar-ref-tac">[22]</a> <a href="#ar-ref-body">[23]</a></sup></span><span data-lang="en">A stronger planner gives us more reason to put fast correction close to the appropriate sensor and controller. TacPAC predicts the fingertip contact expected along an action sequence. When touch departs from that prediction, a local module revises the remaining actions. The body can change as well. If arm length, gripper geometry or camera placement makes a movement unnecessarily difficult, those are design variables. The Transformer Transformer team fabricated an ALOHA redesign for flinging cloth. On that motion it reduced tracking error by 73% and peak joint speed by 30% relative to the original. <sup class="ar-cite"><a href="#ar-ref-tac">[22]</a> <a href="#ar-ref-body">[23]</a></sup></span></p>

<p><span data-lang="zh">部署位置同样是控制问题。HALO 把子任务选择和全身动作生成放在机器人背负的计算机上，让机身计算单元跟踪动作。拿到一块候选芯片时，我们想测的是从相机曝光到夹爪开始修正的整段时间，尤其是最慢的那部分。量化、蒸馏、缓存复用和国产加速卡的算子适配，都要和任务成功率一起测。操作员叫停时，最直观的结果是机器人又往前走了几厘米。<sup class="ar-cite"><a href="#ar-ref-halo">[8]</a></sup></span><span data-lang="en">Compute placement is a control decision, too. HALO runs its orchestrator and motion generator on a computer carried by the robot, and its tracker on the embedded unit. On a candidate chip we want to time the full path from camera exposure to gripper correction, including the slow tail. Quantization, distillation, cache reuse and kernel adaptation for domestic accelerators all need to be measured alongside task success. When an operator asks the robot to stop, the most tangible result is the extra distance it travels. <sup class="ar-cite"><a href="#ar-ref-halo">[8]</a></sup></span></p>

<p><span data-lang="zh">工业部署还给了一个更朴素的尺度。Dyna 报告，鼎泰丰要求每台机器在 18 小时内完成 1,500 张能上桌的餐巾。按其披露的数据，Dyna-2 每小时折 95 张，93% 达到质量要求，一天交付约 1,590 张。餐巾折好后还要整齐堆进箱子，否则整理的工作仍由店员承担。这个细节决定了我们怎么为自己的第一项工作定验收标准。<sup class="ar-cite"><a href="#ar-ref-dyna">[24]</a></sup></span><span data-lang="en">Dyna reports an even more practical constraint. Din Tai Fung wanted 1,500 table-ready napkins per robot in an 18-hour shift. Dyna says its second-generation system folded 95 an hour, with 93% passing inspection, or about 1,590 accepted per day. Folded napkins also had to be stacked neatly in a bin. Otherwise staff still had to do that part of the job. That detail shaped how we want to define acceptance at our own station. <sup class="ar-cite"><a href="#ar-ref-dyna">[24]</a></sup></span></p>

<h2 id="ar-shift"><span data-lang="zh">我们准备怎样验收第一班装袋工作？</span><span data-lang="en">How will we judge a shift of bagging?</span></h2>

<p><span data-lang="zh">我们的第一个试点拟从装袋开始。它有明确的起点和终点，也允许失败以许多方式发生：袋子没撑开、物品放错了、封口不完整，或是人趁镜头外把工位复了位。固定袋型、物品组合、班次时长和复位规则以后，我们准备让每一版策略回答同样三个问题。</span><span data-lang="en">Our proposed first pilot is bagging. It has a clear beginning and end, with plenty of ways to fail in between: the bag never opens, an item is misplaced, the closure is incomplete, or a person quietly resets the station off camera. We plan to hold bag types, the item mix, shift duration and reset rules fixed, then ask three questions of each policy version.</span></p>

<div class="ar-table"><table><thead><tr><th scope="col"><span data-lang="zh">一个班次要回答的问题</span><span data-lang="en">Question over a shift</span></th><th scope="col"><span data-lang="zh">记录口径</span><span data-lang="en">How to count it</span></th></tr></thead><tbody><tr><th scope="row"><span data-lang="zh">每小时交付多少合格袋？</span><span data-lang="en">How many accepted bags per hour?</span></th><td><span data-lang="zh">内容正确、封口完整的袋数 ÷ 班次总小时数，停机和重试都计时。</span><span data-lang="en">Bags with correct contents and intact closure divided by elapsed shift hours, including stops and retries.</span></td></tr><tr><th scope="row"><span data-lang="zh">每个合格袋用掉多少人工？</span><span data-lang="en">How much human time per accepted bag?</span></th><td><span data-lang="zh">补料、清障、接管、复位的总人工分钟数 ÷ 合格袋数，包含镜头外的劳动。若零袋合格，报告原始计数。</span><span data-lang="en">Total human minutes spent loading, clearing jams, intervening and resetting, including off-camera work, divided by accepted bags. Report raw counts if none pass.</span></td></tr><tr><th scope="row"><span data-lang="zh">发生滑脱后，多少能自主补救？</span><span data-lang="en">How often does the robot recover from a slip?</span></th><td><span data-lang="zh">滑脱后无人工接管且最终通过验收的事件数 ÷ 全部滑脱事件数。没有滑脱就记“未发生”，保留分母。</span><span data-lang="en">Slips followed by an accepted bag without intervention divided by all logged slips. If there were no slips, report zero events.</span></td></tr></tbody></table></div>

<p><span data-lang="zh">这份验收单也把我们接下来的四项研究连在了一起。第一，把场景代码、仿真器、成功判定、训练器和真机接口接到同一个智能体上，让它从一次滑脱追查到应改的环境或技能。我们把这项研究称为 AgenticRSI。比较新旧环境和新旧策略的四种组合，再用留出的真机任务检验改进，才能知道收益来自哪里。</span><span data-lang="en">The shift gives four research bets a common test. First, we want one agent to use scene code, a simulator, success checks, a trainer and the robot API to trace a slip back to the environment or skill that needs fixing. We call this research direction AgenticRSI. Crossing old and new environments with old and new policies, followed by held-out hardware trials, would help identify what actually improved.</span></p>

<p><span data-lang="zh">第二，用 LightPEAR 探索更便宜的仿真后训练和按需推理，让熟悉动作少算几步，困难时再多算，并测量夹爪端的延迟。第三，把听、说、看和动作放进同一个交互循环。人说“等等，换红杯子”时，用同一时钟记录纠正指令、机械臂停稳和新任务完成，另外记录停下前的距离。MIRA 的全双工人机交互研究和智元 WITA-Omni 的有声演示，提供了可以对照的起点。<sup class="ar-cite"><a href="#ar-ref-neso">[16]</a> <a href="#ar-ref-rua">[17]</a> <a href="#ar-ref-depth">[25]</a> <a href="#ar-ref-mira">[26]</a> <a href="#ar-ref-wita">[27]</a></sup></span><span data-lang="en">Second, LightPEAR will explore cheaper simulated post-training and adaptive reasoning. Familiar movements should need fewer iterations, with extra compute available at difficult moments and latency measured at the gripper. Third, we want listening, speaking, seeing and acting in one interaction loop. When the user says “wait, use the red cup,” timestamp the correction, the actual stop and completion of the revised task on one clock. Record stopping distance as well. MIRA’s full-duplex human–robot interaction research and AGIBOT’s WITA-Omni audiovisual demos offer points of comparison. <sup class="ar-cite"><a href="#ar-ref-neso">[16]</a> <a href="#ar-ref-rua">[17]</a> <a href="#ar-ref-depth">[25]</a> <a href="#ar-ref-mira">[26]</a> <a href="#ar-ref-wita">[27]</a></sup></span></p>

<p><span data-lang="zh">第四，沿着 RoomHub 推进 Agentic3D，让智能体批量构建可交互的练习环境，用真实物体的运动来校准摩擦、关节和接触。更长远的软硬件协同设计，会在有真实任务和稳定基准后再展开。这几项都是研究计划，装袋班次的三个指标也都还有待实测。<sup class="ar-cite"><a href="#ar-ref-room">[18]</a> <a href="#ar-ref-r2r">[19]</a></sup></span><span data-lang="en">Fourth, building on RoomHub, we want Agentic3D to generate interactive practice environments at scale and use measured object motion to calibrate friction, joints and contact. Broader hardware–software co-design comes later, once we have a real job and a stable benchmark. These are research plans. The three bagging-shift measures still await physical trials. <sup class="ar-cite"><a href="#ar-ref-room">[18]</a> <a href="#ar-ref-r2r">[19]</a></sup></span></p>

<p><span data-lang="zh">再回到那只杯子。数学证明可以等写完再检查；扶住一只正在滑落的杯子，每个时刻都在接受检验。等我们的机器人在陌生工位收到一句临时更改的指令，还能及时停手、换对物品，把一个完整班次的合格袋数交出来，我们才知道，大模型学会的哪些东西，真的到了它的手上。</span><span data-lang="en">To return to the cup: a proof can be checked after it is written. A hand catching a slipping cup is being tested at every instant. When our robot can hear a revised instruction at an unfamiliar station, stop in time, choose the right item and turn in a shift’s worth of accepted bags, we will have a better answer to the question we began with. What has a language model learned that its hand can actually use?</span></p>

<p class="ar-credit"><span data-lang="zh">本文据王本友在香港中文大学（深圳）的讲稿《From Language Intelligence to Physical Intelligence: The Agentic Robotics Paradigm》整理。AIRBOT 真机照片、五段真机演示与接管记录来自 Zhixin Mai 及招商局狮子山人工智能实验室同事；RoomHub 由 FreedomIntelligence 团队提供。</span><span data-lang="en">Adapted from Benyou Wang’s lecture “From Language Intelligence to Physical Intelligence: The Agentic Robotics Paradigm” at The Chinese University of Hong Kong, Shenzhen. AIRBOT photographs, the five hardware recordings and intervention logging are credited to Zhixin Mai and colleagues at China Merchants Lion Rock AI Lab. RoomHub is work by FreedomIntelligence.</span></p>

<h2 id="ar-references"><span data-lang="zh">参考资料</span><span data-lang="en">References</span></h2><ol class="ar-refs">

<li id="ar-ref-imo">Google DeepMind. <a href="https://deepmind.google/blog/advanced-version-of-gemini-with-deep-think-officially-achieves-gold-medal-standard-at-the-international-mathematical-olympiad/">Advanced version of Gemini with Deep Think officially achieves gold-medal standard at the International Mathematical Olympiad</a>. 2025.</li>

<li id="ar-ref-prev">Benyou Wang. <a href="https://freedomintelligence.github.io/blog/2026/foundation-models-to-embodied-ai/?lang=zh">从大模型到具身智能：让通用能力在物理世界中生长</a>. FreedomIntelligence · 2026.</li>

<li id="ar-ref-brooks">Rodney Brooks. <a href="https://people.csail.mit.edu/brooks/papers/representation.pdf">Intelligence without representation</a>. Artificial Intelligence · 1991.</li>

<li id="ar-ref-rt2">Anthony Brohan et al.. <a href="https://robotics-transformer2.github.io/">RT-2: Vision-Language-Action Models Transfer Web Knowledge to Robotic Control</a>. CoRL · 2023.</li>

<li id="ar-ref-arl">Zhang et al.. <a href="https://arxiv.org/abs/2509.02547">The Landscape of Agentic Reinforcement Learning for LLMs: A Survey</a>. arXiv:2509.02547 · 2025.</li>

<li id="ar-ref-cap">Jacky Liang et al.. <a href="https://arxiv.org/abs/2209.07753">Code as Policies: Language Model Programs for Embodied Control</a>. ICRA · 2023.</li>

<li id="ar-ref-libero">Zhou et al.. <a href="https://arxiv.org/abs/2510.03827">LIBERO-PRO: Towards Robust and Fair Evaluation of Vision-Language-Action Models Beyond Memorization</a>. arXiv:2510.03827 · 2025.</li>

<li id="ar-ref-halo">Siyuan Hu et al.. <a href="https://apple-aiml-research.github.io/ml-halo/">Perceptive Humanoid Motion from Simulation</a>. Apple · 2026 · Fig. 2.</li>

<li id="ar-ref-helix">Figure. <a href="https://www.figure.ai/news/helix-02">Introducing Helix 02: Full-Body Autonomy</a>. 2026.</li>

<li id="ar-ref-pi">Physical Intelligence. <a href="https://arxiv.org/abs/2504.16054">π0.5: a Vision-Language-Action Model with Open-World Generalization</a>. CoRL · 2025.</li>

<li id="ar-ref-dagger">Stéphane Ross, Geoffrey Gordon &amp; J. Andrew Bagnell. <a href="https://arxiv.org/abs/1011.0686">A Reduction of Imitation Learning and Structured Prediction to No-Regret Online Learning</a>. AISTATS · 2011.</li>

<li id="ar-ref-recap">Physical Intelligence. <a href="https://arxiv.org/abs/2511.14759">π*0.6: a VLA That Learns From Experience</a>. arXiv:2511.14759 · 2025.</li>

<li id="ar-ref-aspire">Runyu Lu et al.. <a href="https://research.nvidia.com/labs/gear/aspire/">ASPIRE: Agentic /Skills Discovery for Robotics</a>. NVIDIA GEAR · 2026.</li>

<li id="ar-ref-harness">Yuan et al.. <a href="https://arxiv.org/abs/2611.01560">Democratizing Robot-Use Agents: A Unified Harness with Open Models</a>. arXiv:2611.01560 · 2026.</li>

<li id="ar-ref-pear">Jiaming Tang et al.. <a href="https://arxiv.org/html/2611.18562v1">Training Reasoning Models in Simulation to Natively Use Real Robots</a>. arXiv:2611.18562 · 2026 · §4.4, App. A &amp; G.</li>

<li id="ar-ref-neso">MolinX Team. <a href="https://arxiv.org/html/2612.02557v1">Neso: Unlocking Robot-Use Capability in LLMs Efficiently via Reinforcement Learning</a>. arXiv:2612.02557 · 2026 · §3.</li>

<li id="ar-ref-rua">Guo et al.. <a href="https://arxiv.org/html/2612.06021v1">Fast-RUA: Post-Training a Real-Time Robot-Use Agent</a>. arXiv:2612.06021 · 2026 · §4.2 &amp; §4.4.</li>

<li id="ar-ref-room">FreedomIntelligence. <a href="https://freedomintelligence.github.io/RoomHub/">RoomHub: From Video to Interactive Worlds</a>. 2026.</li>

<li id="ar-ref-r2r">Gu et al.. <a href="https://arxiv.org/html/2611.31098v1">Real2Worlds2Real: Scaling Self-Improving Agentic Real2Sim2Real for Robot Manipulation</a>. arXiv:2611.31098 · 2026 · §4.1, Table 1a.</li>

<li id="ar-ref-eureka">Yecheng Jason Ma et al.. <a href="https://eureka-research.github.io/">Eureka: Human-Level Reward Design via Coding Large Language Models</a>. ICLR · 2024.</li>

<li id="ar-ref-scaling">Fanqi Lin et al.. <a href="https://data-scaling-laws.github.io/">Data Scaling Laws in Imitation Learning for Robotic Manipulation</a>. ICLR · 2025.</li>

<li id="ar-ref-tac">Ma et al.. <a href="https://arxiv.org/html/2609.05266v1">TacPAC: Tactile Prediction and Real-Time Action Correction in World-Action Models for Contact-Rich Manipulation</a>. arXiv:2609.05266 · 2026.</li>

<li id="ar-ref-body">Huy Ha, C. Karen Liu &amp; Shuran Song. <a href="https://transformer-transformer.github.io/">Transformer Transformer: A Unified Model for Motion-Conditioned Robot Co-design</a>. 2026.</li>

<li id="ar-ref-dyna">Dyna Robotics. <a href="https://www.dyna.co/research/scaling-customer-deployments">Not Just a Model, But a Product</a>. 2026 · customer deployment report.</li>

<li id="ar-ref-depth">Yalcin Tur et al.. <a href="https://arxiv.org/abs/2602.07845">Recurrent-Depth VLA: Implicit Test-Time Compute Scaling of Vision-Language-Action Models via Latent Iterative Reasoning</a>. arXiv:2602.07845 · 2026.</li>

<li id="ar-ref-mira">Lin et al.. <a href="https://arxiv.org/abs/2609.24547">MIRA: Real-Time Full-Duplex Human-Robot Interaction for Embodied Companions</a>. arXiv:2609.24547 · 2026.</li>

<li id="ar-ref-wita">AGIBOT 智元. <a href="https://www.agibot.com.cn/WITA-Omni">WITA-Omni 智能交互系统</a>. 2026 · audiovisual demonstrations.</li>

</ol></div>
