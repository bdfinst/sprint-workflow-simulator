# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Sprint Workflow Simulator web application that visualizes and compares the efficiency of "Push" (Pre-assigned) versus "Pull" (Agile) workflows, with simulation of code integration and review costs.

The simulator demonstrates how different workflow patterns affect team productivity:
- **Push Mode**: Tasks are pre-assigned to developers at sprint start (round-robin), leading to potential bottlenecks when juniors are overwhelmed and seniors sit idle
- **Pull Mode**: Tasks remain in a shared backlog, allowing developers to pull work as they finish, naturally balancing workload based on speed
- **Integration Frequency**: Toggle between "On Completion" (integrate only when tasks finish) vs "Daily CI" (integrate every 8 hours), showing the context-switching cost of frequent code reviews

## Technology Stack

- **React 18**: Functional components with Hooks
- **Vite**: Build tool and dev server
- **Tailwind CSS**: Utility-first styling
- **Lucide React**: Icon library
- **Simulation**: setInterval-based timer (1 tick = 1 hour of sprint time)

## Development Commands

```bash
# Install dependencies
npm install

# Start development server (default: http://localhost:5173)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run ESLint
npm run lint
```

## Project Structure

```
src/
├── App.jsx       # Main simulator component with all simulation logic
├── main.jsx      # React entry point
└── index.css     # Tailwind directives
```

## Simulation Architecture

The application is a single-component simulator (`App.jsx`) that manages:

**Team Configuration:**
- 2 Senior devs (1.5x speed)
- 4 Mid-level devs (1.0x speed)
- 2 Junior devs (0.7x speed)
- Sprint: 10 days (80 hours)

**State Management:**
- `developers`: Array of 8 dev objects tracking current task, status (coding/reviewing/idle), queue (push mode), and integration timer
- `items`: Backlog items with randomized size (±50% variance from avg), status (backlog/in-progress/done), and assigned developer
- `sprintTime`: Current hour in sprint (0-80)
- `pendingReviews`: Global counter of code reviews waiting to be performed

**Simulation Loop (tick function):**
1. Check if developer is reviewing (blocks all other work for 4 hours)
2. Assign work if developer is idle:
   - Pull mode: Grab next available backlog item
   - Push mode: Take next item from personal queue
3. Work on current task (progress = 1 hour × developer speed)
4. Trigger integration when:
   - Task completes (both modes), OR
   - 8 hours of work accumulated (daily CI mode only)
5. On integration: Add to global review queue and immediately perform one review (4-hour block)

**Key Behavior:**
- Code reviews block all coding work for 4 hours
- Daily CI creates significant drag due to frequent 4-hour review interruptions
- Push mode shows seniors going idle while juniors have large queues
- Pull mode naturally load-balances based on developer speed
