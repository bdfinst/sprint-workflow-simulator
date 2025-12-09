Role

Act as an expert React and Tailwind CSS developer.

Objective

Build a "Sprint Workflow Simulator" web application to visualize and compare the efficiency of "Push" (Pre-assigned) versus "Pull" (Agile) workflows, with an added layer for simulating Code Integration and Review costs.

Core Requirements

1. Simulation Parameters

Team Composition: 8 Developers total.

2 Seniors (Speed: 1.5x)

4 Mid-level (Speed: 1.0x)

2 Juniors (Speed: 0.7x)

Sprint Duration: 10 days (2 weeks).

Work Day: 8 hours per day.

Backlog: Default to 50 items (configurable by user).

Item Size: Default average of 2 days (16 hours), configurable by user.

Variance: Every item must vary in size by +/- 50% to simulate estimation uncertainty.

2. Workflow Modes (Toggleable)

Push Mode (Assignment): At the start of the simulation, all backlog items are distributed evenly (round-robin) to developers' personal queues. Developers only work on their assigned queue. If they finish, they go idle.

Pull Mode (Agile): Items remain in a global backlog. When a developer finishes a task, they "pull" the next available item. Faster developers naturally pick up more work.

3. Integration & Review Logic (Toggleable)

The user must be able to select between two integration frequencies:

Option A: "On Completion": Developers integrate code only when a task is 100% complete.

Option B: "Daily (CI)": Developers integrate code every 8 hours of work, regardless of task completion status.

Review Consequence:

When a developer integrates (either due to completion or the daily timer), they must perform a Code Review.

Cost: Code review takes 0.5 days (4 hours).

Blocking: During this 4-hour review period, the developer cannot work on their main task. Their status must change to "Reviewing".

4. UI & Visualization

Layout:

Controls: Play, Pause, Reset, Mode Toggles (Push/Pull, Integration Freq), Inputs for Backlog Size/Avg Days.

Left Panel (Team): A list of all 8 developers. Each row should show:

Avatar/Name/Role.

Current Status (Coding, Reviewing, or Idle).

Current Task Progress Bar (% complete).

(Push Mode only) Personal Queue count.

Right Panel (Stats):

Sprint Timeline (Progress bar for the 2 weeks).

Counters: Backlog, In Progress, Done.

Global "Pending Reviews" counter (if applicable).

List of currently active work items.

5. Technical Stack

React (Functional components, Hooks).

Tailwind CSS for styling (make it clean, modern, and professional).

Lucide React for icons.

Use setInterval for the simulation loop (e.g., 1 tick = 1 hour).

Key Behavior to Demonstrate

The simulation should clearly show how "Push" systems create bottlenecks (Juniors overwhelmed, Seniors idle) and how "Daily Integration" creates significant drag on throughput due to the frequent context switching and review costs.
