import {
  AlertCircle,
  GitPullRequest,
  Pause,
  Play,
  RotateCcw,
  Settings,
  User,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

const SprintSimulator = () => {
  // --- Configuration Constants ---
  const SENIOR_SPEED = 1.5
  const MID_SPEED = 1.0
  const JUNIOR_SPEED = 0.7
  const HOURS_PER_DAY = 8
  const SPRINT_DAYS = 10
  const TOTAL_SPRINT_HOURS = SPRINT_DAYS * HOURS_PER_DAY

  // --- State ---
  const [isRunning, setIsRunning] = useState(false)
  const [sprintTime, setSprintTime] = useState(0)
  const [mode, setMode] = useState('pull')
  const [showSettings, setShowSettings] = useState(false)

  // Settings
  const [backlogSize, setBacklogSize] = useState(50)
  const [avgItemSizeDays, setAvgItemSizeDays] = useState(2)
  const [reviewDurationHours, setReviewDurationHours] = useState(4)
  const [integrationFreq, setIntegrationFreq] = useState('complete') // 'complete' or 'daily'

  // Data
  const [developers, setDevelopers] = useState([])
  const [items, setItems] = useState([])
  const [pendingReviews, setPendingReviews] = useState(0)

  const timerRef = useRef(null)

  // --- Initialization ---

  const initDevelopers = () => {
    return [
      {
        id: 1,
        name: 'Alice (Sr)',
        role: 'Senior',
        speed: SENIOR_SPEED,
        currentItemId: null,
        queue: [],
        status: 'coding',
        reviewTimeLeft: 0,
        workSinceIntegration: 0,
      },
      {
        id: 2,
        name: 'Bob (Sr)',
        role: 'Senior',
        speed: SENIOR_SPEED,
        currentItemId: null,
        queue: [],
        status: 'coding',
        reviewTimeLeft: 0,
        workSinceIntegration: 0,
      },
      {
        id: 3,
        name: 'Charlie',
        role: 'Mid',
        speed: MID_SPEED,
        currentItemId: null,
        queue: [],
        status: 'coding',
        reviewTimeLeft: 0,
        workSinceIntegration: 0,
      },
      {
        id: 4,
        name: 'Diana',
        role: 'Mid',
        speed: MID_SPEED,
        currentItemId: null,
        queue: [],
        status: 'coding',
        reviewTimeLeft: 0,
        workSinceIntegration: 0,
      },
      {
        id: 5,
        name: 'Evan',
        role: 'Mid',
        speed: MID_SPEED,
        currentItemId: null,
        queue: [],
        status: 'coding',
        reviewTimeLeft: 0,
        workSinceIntegration: 0,
      },
      {
        id: 6,
        name: 'Fiona',
        role: 'Mid',
        speed: MID_SPEED,
        currentItemId: null,
        queue: [],
        status: 'coding',
        reviewTimeLeft: 0,
        workSinceIntegration: 0,
      },
      {
        id: 7,
        name: 'George (Jr)',
        role: 'Junior',
        speed: JUNIOR_SPEED,
        currentItemId: null,
        queue: [],
        status: 'coding',
        reviewTimeLeft: 0,
        workSinceIntegration: 0,
      },
      {
        id: 8,
        name: 'Hannah (Jr)',
        role: 'Junior',
        speed: JUNIOR_SPEED,
        currentItemId: null,
        queue: [],
        status: 'coding',
        reviewTimeLeft: 0,
        workSinceIntegration: 0,
      },
    ]
  }

  const generateItems = (count, avgDays) => {
    const newItems = []
    const avgHours = avgDays * HOURS_PER_DAY

    for (let i = 0; i < count; i++) {
      const variation = Math.random() * 1.0 - 0.5
      const totalEffort = Math.round(avgHours * (1 + variation))

      newItems.push({
        id: `T-${100 + i}`,
        effortTotal: totalEffort,
        effortCompleted: 0,
        status: 'backlog',
        assignedToDevId: null,
      })
    }
    return newItems
  }

  const resetSimulation = () => {
    setIsRunning(false)
    setSprintTime(0)
    setPendingReviews(0)
    if (timerRef.current) clearInterval(timerRef.current)

    let initialDevs = initDevelopers()
    let initialItems = generateItems(backlogSize, avgItemSizeDays)

    if (mode === 'push') {
      initialItems = initialItems.map((item, index) => {
        const devIndex = index % initialDevs.length
        const devId = initialDevs[devIndex].id
        initialDevs[devIndex].queue.push(item.id)
        return { ...item, assignedToDevId: devId }
      })
    }

    setDevelopers(initialDevs)
    setItems(initialItems)
  }

  useEffect(() => {
    resetSimulation()
  }, [])

  useEffect(() => {
    resetSimulation()
  }, [backlogSize, avgItemSizeDays, reviewDurationHours, mode, integrationFreq])

  // --- Simulation Loop ---

  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        tick()
      }, 100)
    } else {
      clearInterval(timerRef.current)
    }
    return () => clearInterval(timerRef.current)
  }, [isRunning, items, developers, sprintTime, pendingReviews])

  const tick = () => {
    if (sprintTime >= TOTAL_SPRINT_HOURS) {
      setIsRunning(false)
      return
    }

    setSprintTime(prev => prev + 1)

    let nextItems = [...items]
    let nextDevs = developers.map(d => ({ ...d }))
    let currentPendingReviews = pendingReviews

    nextDevs.forEach(dev => {
      // HANDLE REVIEWING STATE
      if (dev.status === 'reviewing') {
        dev.reviewTimeLeft -= 1
        if (dev.reviewTimeLeft <= 0) {
          dev.status = 'coding'
          dev.reviewTimeLeft = 0
        }
        return // Dev is blocked, cannot work
      }

      // HANDLE CODING STATE

      // 1. Assign Work if needed
      if (!dev.currentItemId && dev.status === 'coding') {
        if (mode === 'pull') {
          const nextItemIndex = nextItems.findIndex(
            i => i.status === 'backlog' && !i.assignedToDevId
          )
          if (nextItemIndex !== -1) {
            nextItems[nextItemIndex].status = 'in-progress'
            nextItems[nextItemIndex].assignedToDevId = dev.id
            dev.currentItemId = nextItems[nextItemIndex].id
          }
        } else if (mode === 'push') {
          const nextIdInQueue = dev.queue.find(itemId => {
            const item = nextItems.find(i => i.id === itemId)
            return item.status === 'backlog'
          })
          if (nextIdInQueue) {
            const itemIndex = nextItems.findIndex(i => i.id === nextIdInQueue)
            if (itemIndex !== -1) {
              nextItems[itemIndex].status = 'in-progress'
              dev.currentItemId = nextItems[itemIndex].id
            }
          }
        }
      }

      // 2. Do Work
      let didIntegrate = false

      if (dev.currentItemId && dev.status === 'coding') {
        const itemIndex = nextItems.findIndex(i => i.id === dev.currentItemId)

        if (itemIndex !== -1) {
          const item = nextItems[itemIndex]
          const workDone = 1 * dev.speed
          item.effortCompleted += workDone
          dev.workSinceIntegration += workDone

          const isItemComplete = item.effortCompleted >= item.effortTotal
          const isDailyIntegrationDue =
            integrationFreq === 'daily' && dev.workSinceIntegration >= 8

          // Check Integration Triggers
          if (isItemComplete || isDailyIntegrationDue) {
            didIntegrate = true
            dev.workSinceIntegration = 0 // Reset counter

            // Completion Logic
            if (isItemComplete) {
              item.status = 'done'
              item.effortCompleted = item.effortTotal
              dev.currentItemId = null
            }
          }
        }
      }

      // 3. Handle Integration & Review Trigger
      if (didIntegrate) {
        // Add a new review request to the global pile
        currentPendingReviews++

        // Because I integrated, I MUST perform a review now (if one exists, including my own)
        if (currentPendingReviews > 0) {
          currentPendingReviews--
          dev.status = 'reviewing'
          dev.reviewTimeLeft = reviewDurationHours
        }
      }
    })

    setPendingReviews(currentPendingReviews)
    setItems(nextItems)
    setDevelopers(nextDevs)
  }

  const getProgressPercentage = item => {
    return Math.min(
      100,
      Math.round((item.effortCompleted / item.effortTotal) * 100)
    )
  }

  const getDevColor = role => {
    if (role === 'Senior')
      return 'bg-purple-100 text-purple-800 border-purple-200'
    if (role === 'Junior')
      return 'bg-orange-100 text-orange-800 border-orange-200'
    return 'bg-blue-100 text-blue-800 border-blue-200'
  }

  const backlogCount = items.filter(i => i.status === 'backlog').length
  const inProgressCount = items.filter(i => i.status === 'in-progress').length
  const doneCount = items.filter(i => i.status === 'done').length

  return (
    <div className="flex flex-col h-screen bg-gray-50 text-gray-800 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 p-4 shadow-sm z-10">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <Settings size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                Workflow Simulator
              </h1>
              <p className="text-xs text-gray-500">
                Push vs Pull & Integration Costs
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-gray-100 p-2 rounded-lg">
            <div className="flex flex-col px-2">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Assignment
              </span>
              <div className="flex bg-white rounded-md shadow-sm p-1 mt-1">
                <button
                  onClick={() => !isRunning && setMode('push')}
                  disabled={isRunning}
                  className={`px-3 py-1 text-xs font-bold rounded-sm transition-colors ${
                    mode === 'push'
                      ? 'bg-red-100 text-red-700 shadow-sm'
                      : 'text-gray-400 hover:bg-gray-50'
                  }`}
                >
                  PUSH
                </button>
                <button
                  onClick={() => !isRunning && setMode('pull')}
                  disabled={isRunning}
                  className={`px-3 py-1 text-xs font-bold rounded-sm transition-colors ${
                    mode === 'pull'
                      ? 'bg-green-100 text-green-700 shadow-sm'
                      : 'text-gray-400 hover:bg-gray-50'
                  }`}
                >
                  PULL
                </button>
              </div>
            </div>

            <div className="h-8 w-px bg-gray-300"></div>

            <div className="flex flex-col px-2">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Integration
              </span>
              <div className="flex bg-white rounded-md shadow-sm p-1 mt-1">
                <button
                  onClick={() => !isRunning && setIntegrationFreq('complete')}
                  disabled={isRunning}
                  className={`px-3 py-1 text-xs font-bold rounded-sm transition-colors ${
                    integrationFreq === 'complete'
                      ? 'bg-indigo-100 text-indigo-700 shadow-sm'
                      : 'text-gray-400 hover:bg-gray-50'
                  }`}
                >
                  ON DONE
                </button>
                <button
                  onClick={() => !isRunning && setIntegrationFreq('daily')}
                  disabled={isRunning}
                  className={`px-3 py-1 text-xs font-bold rounded-sm transition-colors ${
                    integrationFreq === 'daily'
                      ? 'bg-orange-100 text-orange-700 shadow-sm'
                      : 'text-gray-400 hover:bg-gray-50'
                  }`}
                >
                  DAILY (CI)
                </button>
              </div>
            </div>

            <div className="h-8 w-px bg-gray-300"></div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsRunning(!isRunning)}
                className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium text-white transition-all ${
                  isRunning
                    ? 'bg-amber-500 hover:bg-amber-600'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {isRunning ? <Pause size={16} /> : <Play size={16} />}
              </button>
              <button
                onClick={resetSimulation}
                className="p-2 text-gray-500 hover:bg-gray-200 rounded-md"
              >
                <RotateCcw size={18} />
              </button>
              <button
                onClick={() => setShowSettings(!showSettings)}
                className={`p-2 rounded-md transition-colors ${
                  showSettings
                    ? 'bg-blue-100 text-blue-600'
                    : 'text-gray-500 hover:bg-gray-200'
                }`}
              >
                <Settings size={18} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Settings Panel */}
      {showSettings && (
        <div className="bg-white border-b border-gray-200 shadow-sm">
          <div className="max-w-7xl mx-auto p-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Configuration</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex flex-col">
                <label className="text-xs text-gray-500 font-semibold mb-1">
                  Backlog Size
                </label>
                <input
                  type="number"
                  value={backlogSize}
                  onChange={e => setBacklogSize(Number(e.target.value))}
                  disabled={isRunning}
                  min="1"
                  max="200"
                  className="border border-gray-300 rounded px-3 py-2 text-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
              </div>
              <div className="flex flex-col">
                <label className="text-xs text-gray-500 font-semibold mb-1">
                  Avg Task Size (days)
                </label>
                <input
                  type="number"
                  value={avgItemSizeDays}
                  onChange={e => setAvgItemSizeDays(Number(e.target.value))}
                  disabled={isRunning}
                  min="0.5"
                  max="10"
                  step="0.5"
                  className="border border-gray-300 rounded px-3 py-2 text-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
              </div>
              <div className="flex flex-col">
                <label className="text-xs text-gray-500 font-semibold mb-1">
                  Review Duration (hours)
                </label>
                <input
                  type="number"
                  value={reviewDurationHours}
                  onChange={e => setReviewDurationHours(Number(e.target.value))}
                  disabled={isRunning}
                  min="0.5"
                  max="16"
                  step="0.5"
                  className="border border-gray-300 rounded px-3 py-2 text-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={() => {
                    setBacklogSize(50)
                    setAvgItemSizeDays(2)
                    setReviewDurationHours(4)
                  }}
                  disabled={isRunning}
                  className="w-full px-3 py-2 text-xs font-semibold text-gray-600 bg-gray-100 hover:bg-gray-200 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Reset to Defaults
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 overflow-hidden flex flex-col md:flex-row max-w-7xl mx-auto w-full p-4 gap-4">
        {/* Left Column: Developers */}
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col overflow-hidden">
          <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
            <h2 className="font-semibold text-gray-700 flex items-center gap-2">
              <User size={18} /> Team Activity
            </h2>
            {pendingReviews > 0 && (
              <div className="flex items-center gap-1 text-xs font-bold text-orange-600 bg-orange-100 px-2 py-1 rounded-full">
                <AlertCircle size={12} />
                {pendingReviews} Pending Reviews
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {developers.map(dev => {
              const currentItem = items.find(i => i.id === dev.currentItemId)
              const queueCount = dev.queue.filter(qid => {
                const qItem = items.find(i => i.id === qid)
                return qItem && qItem.status === 'backlog'
              }).length

              return (
                <div
                  key={dev.id}
                  className={`flex items-center gap-4 p-3 rounded-lg border shadow-sm transition-all bg-white ${
                    dev.status === 'reviewing'
                      ? 'border-orange-300 ring-2 ring-orange-100'
                      : 'border-gray-100'
                  }`}
                >
                  {/* Avatar / Info */}
                  <div className="flex items-center gap-3 w-40 flex-shrink-0">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold border-2 ${getDevColor(
                        dev.role
                      )}`}
                    >
                      {dev.name.charAt(0)}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-gray-800">
                        {dev.name}
                      </div>
                      <div className="text-xs text-gray-500 flex items-center gap-1">
                        {dev.status === 'reviewing' ? (
                          <span className="text-orange-600 font-bold flex items-center gap-1">
                            <GitPullRequest size={10} /> Reviewing
                          </span>
                        ) : (
                          <span>{dev.role} Dev</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Work Area */}
                  <div className="flex-1">
                    {dev.status === 'reviewing' ? (
                      <div className="w-full">
                        <div className="flex justify-between text-xs mb-1 text-orange-600">
                          <span className="font-bold">
                            Performing Code Review
                          </span>
                          <span>
                            {(reviewDurationHours - dev.reviewTimeLeft).toFixed(1)} / {reviewDurationHours} hrs
                          </span>
                        </div>
                        <div className="w-full bg-orange-100 rounded-full h-3 overflow-hidden">
                          <div
                            className="bg-orange-500 h-3 rounded-full transition-all duration-300 striped-bar"
                            style={{
                              width: `${((reviewDurationHours - dev.reviewTimeLeft) / reviewDurationHours) * 100}%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    ) : currentItem ? (
                      <div className="w-full">
                        <div className="flex justify-between text-xs mb-1">
                          <span className="font-semibold text-gray-700">
                            {currentItem.id}{' '}
                            <span className="text-gray-400 font-normal ml-1">
                              ({currentItem.effortTotal.toFixed(1)} hrs)
                            </span>
                          </span>
                          <span className="text-blue-600 font-bold">
                            {getProgressPercentage(currentItem)}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                          <div
                            className="bg-blue-500 h-3 rounded-full transition-all duration-300"
                            style={{
                              width: `${getProgressPercentage(currentItem)}%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    ) : (
                      <div className="h-full flex items-center text-sm text-gray-400 italic">
                        {mode === 'push' &&
                        queueCount === 0 &&
                        sprintTime < TOTAL_SPRINT_HOURS ? (
                          <span className="text-red-400">
                            Idle - Queue Empty
                          </span>
                        ) : sprintTime >= TOTAL_SPRINT_HOURS ? (
                          <span>Sprint Ended</span>
                        ) : (
                          <span>Looking for work...</span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Queue Indicator (Push Mode Only) */}
                  {mode === 'push' && (
                    <div className="w-16 flex flex-col items-end border-l pl-3">
                      <span className="text-xs text-gray-400 uppercase font-bold">
                        Q
                      </span>
                      <span
                        className={`text-lg font-bold ${
                          queueCount > 3 ? 'text-red-500' : 'text-gray-700'
                        }`}
                      >
                        {queueCount}
                      </span>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Right Column: Stats & Backlog */}
        <div className="w-full md:w-80 flex flex-col gap-4">
          {/* Sprint Progress */}
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
            <div className="flex justify-between items-end mb-2">
              <h3 className="text-sm font-semibold text-gray-500">
                Sprint Timeline
              </h3>
              <span className="text-2xl font-bold text-gray-800">
                {Math.floor(sprintTime / HOURS_PER_DAY)}
                <span className="text-sm text-gray-400 font-normal">
                  /{SPRINT_DAYS} days
                </span>
              </span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2">
              <div
                className="bg-indigo-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(sprintTime / TOTAL_SPRINT_HOURS) * 100}%` }}
              ></div>
            </div>
            <div className="text-xs text-gray-400 mt-1 text-right">
              Day {Math.ceil((sprintTime + 0.1) / HOURS_PER_DAY)} - Hour{' '}
              {sprintTime % HOURS_PER_DAY}
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center">
              <div className="text-xs font-bold text-gray-400 uppercase">
                Backlog
              </div>
              <div className="text-xl font-bold text-gray-600 mt-1">
                {backlogCount}
              </div>
            </div>
            <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center">
              <div className="text-xs font-bold text-blue-400 uppercase">
                In Prog
              </div>
              <div className="text-xl font-bold text-blue-600 mt-1">
                {inProgressCount}
              </div>
            </div>
            <div className="bg-white p-3 rounded-xl border border-gray-200 shadow-sm flex flex-col items-center">
              <div className="text-xs font-bold text-green-400 uppercase">
                Done
              </div>
              <div className="text-xl font-bold text-green-600 mt-1">
                {doneCount}
              </div>
            </div>
          </div>

          {/* Efficiency Metric */}
          <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">
              Simulation Settings
            </h3>
            <div className="text-sm space-y-2 text-gray-600">
              <p className="flex justify-between">
                <span>Integration:</span>
                <span className="font-bold text-indigo-600">
                  {integrationFreq === 'daily'
                    ? 'Daily (High Cost)'
                    : 'On Complete'}
                </span>
              </p>
              <p className="flex justify-between">
                <span>Review Cost:</span>
                <span className="font-bold">{reviewDurationHours} hours</span>
              </p>
              <div className="pt-2 border-t mt-2 text-xs italic text-gray-500">
                {integrationFreq === 'daily'
                  ? 'Daily integration forces devs to stop coding and review code every 8 hours, significantly reducing coding throughput.'
                  : 'Integration on completion only triggers reviews when a task is finished, reducing overhead but potentially delaying feedback.'}
              </div>
            </div>
          </div>

          {/* Active Work Items List */}
          <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col overflow-hidden min-h-[200px]">
            <div className="p-3 bg-gray-50 border-b border-gray-100 font-semibold text-gray-700 text-sm">
              Active Work
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-2">
              {items.filter(i => i.status === 'in-progress').length === 0 && (
                <div className="text-center text-gray-400 text-xs py-4">
                  No active development
                </div>
              )}
              {items
                .filter(i => i.status === 'in-progress')
                .map(item => (
                  <div
                    key={item.id}
                    className="text-xs border rounded p-2 bg-blue-50 border-blue-100"
                  >
                    <div className="flex justify-between font-bold text-gray-700">
                      <span>{item.id}</span>
                      <span>{getProgressPercentage(item)}%</span>
                    </div>
                    <div className="mt-1 flex justify-between text-gray-500">
                      <span>
                        Owner:{' '}
                        {
                          developers
                            .find(d => d.id === item.assignedToDevId)
                            ?.name.split(' ')[0]
                        }
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </main>

      <style>{`
        .striped-bar {
          background-image: linear-gradient(45deg,rgba(255,255,255,.15) 25%,transparent 25%,transparent 50%,rgba(255,255,255,.15) 50%,rgba(255,255,255,.15) 75%,transparent 75%,transparent);
          background-size: 1rem 1rem;
        }
      `}</style>
    </div>
  )
}

export default SprintSimulator
