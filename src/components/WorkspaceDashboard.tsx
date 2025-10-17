import { useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { DragDropContext, Draggable, Droppable, type DropResult } from '@hello-pangea/dnd'
import FullCalendar, {
  type EventClickArg,
  type EventDropArg,
  type EventInput,
} from '@fullcalendar/react'
import interactionPlugin from '@fullcalendar/interaction'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import '@fullcalendar/core/index.css'
import '@fullcalendar/daygrid/index.css'
import '@fullcalendar/timegrid/index.css'

export type TaskStatus = 'Backlog' | 'In Progress' | 'Review' | 'Done'
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Critical'

interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  dueDate: string
  tags: string[]
  assignee: string
  priority: TaskPriority
  estimate: number
  progress: number
  order: number
  updatedAt: string
  createdAt: string
  focus: 'Deep Work' | 'Collaboration' | 'Review'
}

interface FilterState {
  search: string
  tags: string[]
  statuses: TaskStatus[]
  assignees: string[]
  priorities: TaskPriority[]
  due: 'all' | 'overdue' | 'today' | 'week'
}

interface SavedFilter {
  id: string
  name: string
  createdAt: string
  filter: FilterState
}

interface Comment {
  id: string
  taskId: string
  authorId: string
  body: string
  createdAt: string
  mentions: string[]
}

interface TeamMember {
  id: string
  name: string
  role: string
  color: string
  focus: string
}

interface PresenceRecord {
  userId: string
  name: string
  color: string
  status: string
  lastSeen: number
}

type BroadcastMessage =
  | { type: 'TASKS_SYNC'; payload: Task[]; origin: string }
  | { type: 'COMMENTS_SYNC'; payload: Comment[]; origin: string }
  | { type: 'FILTER_SYNC'; payload: FilterState; origin: string }
  | { type: 'SAVED_FILTERS_SYNC'; payload: SavedFilter[]; origin: string }
  | { type: 'REQUEST_SYNC'; origin: string }
  | { type: 'PRESENCE_PING'; payload: PresenceRecord; origin: string }
  | { type: 'PRESENCE_LEAVE'; payload: { userId: string }; origin: string }

const STATUSES: TaskStatus[] = ['Backlog', 'In Progress', 'Review', 'Done']
const PRIORITIES: TaskPriority[] = ['Low', 'Medium', 'High', 'Critical']

const DAY = 24 * 60 * 60 * 1000
const now = new Date()
const toISO = (date: Date) => new Date(date.getTime()).toISOString()
const inDays = (delta: number) => toISO(new Date(now.getTime() + delta * DAY))

const TEAM_MEMBERS: TeamMember[] = [
  { id: 'alex', name: 'Alex Chen', role: 'Product Designer', color: '#6366F1', focus: 'Crafting delightful first impressions' },
  { id: 'bri', name: 'Bri Martinez', role: 'Frontend Engineer', color: '#EC4899', focus: 'Design systems & micro-interactions' },
  { id: 'casey', name: 'Casey Patel', role: 'Backend Engineer', color: '#22C55E', focus: 'Resilient services & APIs' },
  { id: 'dana', name: 'Dana Rivers', role: 'QA Lead', color: '#F97316', focus: 'Quality signals & release readiness' },
  { id: 'eli', name: 'Eli Novak', role: 'Product Manager', color: '#0EA5E9', focus: 'Strategic prioritisation' },
  { id: 'fin', name: 'Fin Osei', role: 'Data Analyst', color: '#14B8A6', focus: 'Turning signals into insights' },
]

const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Map customer journey touchpoints',
    description: 'Audit activation funnel and identify friction moments for first-time users.',
    status: 'Backlog',
    dueDate: inDays(7),
    tags: ['research', 'experience'],
    assignee: 'Eli Novak',
    priority: 'Medium',
    estimate: 5,
    progress: 15,
    order: 0,
    updatedAt: inDays(-2),
    createdAt: inDays(-14),
    focus: 'Collaboration',
  },
  {
    id: 'task-2',
    title: 'Implement drag-and-drop board refinements',
    description: 'Add tactile feedback, haptics, and keyboard accessibility for Kanban.',
    status: 'In Progress',
    dueDate: inDays(2),
    tags: ['frontend', 'ux', 'accessibility'],
    assignee: 'Bri Martinez',
    priority: 'High',
    estimate: 8,
    progress: 60,
    order: 0,
    updatedAt: inDays(-1),
    createdAt: inDays(-9),
    focus: 'Deep Work',
  },
  {
    id: 'task-3',
    title: 'Launch advanced filter builder',
    description: 'Compose multi-dimensional filters with AI-assisted presets and roll-out plan.',
    status: 'In Progress',
    dueDate: inDays(1),
    tags: ['frontend', 'ai', 'product'],
    assignee: 'Alex Chen',
    priority: 'Critical',
    estimate: 6,
    progress: 45,
    order: 1,
    updatedAt: inDays(-1),
    createdAt: inDays(-6),
    focus: 'Deep Work',
  },
  {
    id: 'task-4',
    title: 'Calendar sync QA sweep',
    description: 'Cross-browser regression test for recurring events, drag interactions, and timezones.',
    status: 'Review',
    dueDate: inDays(0),
    tags: ['qa', 'release'],
    assignee: 'Dana Rivers',
    priority: 'High',
    estimate: 4,
    progress: 80,
    order: 0,
    updatedAt: inDays(-1),
    createdAt: inDays(-5),
    focus: 'Review',
  },
  {
    id: 'task-5',
    title: 'Realtime presence edge cases',
    description: 'Handle rapid connect/disconnect, offline fallbacks, and status transitions.',
    status: 'Review',
    dueDate: inDays(3),
    tags: ['realtime', 'frontend'],
    assignee: 'Casey Patel',
    priority: 'Medium',
    estimate: 3,
    progress: 90,
    order: 1,
    updatedAt: inDays(-2),
    createdAt: inDays(-8),
    focus: 'Collaboration',
  },
  {
    id: 'task-6',
    title: 'Insight dashboard narratives',
    description: 'Craft storytelling cards around burn-down, flow efficiency, and focus time.',
    status: 'Backlog',
    dueDate: inDays(9),
    tags: ['analytics', 'product'],
    assignee: 'Fin Osei',
    priority: 'Medium',
    estimate: 3,
    progress: 10,
    order: 1,
    updatedAt: inDays(-3),
    createdAt: inDays(-4),
    focus: 'Deep Work',
  },
  {
    id: 'task-7',
    title: 'Mentions and notifications polish',
    description: 'Improve comment composer hints, presence badges, and actionable notifications.',
    status: 'Done',
    dueDate: inDays(-1),
    tags: ['collaboration', 'frontend'],
    assignee: 'Alex Chen',
    priority: 'High',
    estimate: 5,
    progress: 100,
    order: 0,
    updatedAt: inDays(-1),
    createdAt: inDays(-10),
    focus: 'Collaboration',
  },
  {
    id: 'task-8',
    title: 'Pipeline reliability scorecard',
    description: 'Automate daily health summary with failure trends and action items.',
    status: 'Done',
    dueDate: inDays(-5),
    tags: ['analytics', 'ops'],
    assignee: 'Casey Patel',
    priority: 'Medium',
    estimate: 4,
    progress: 100,
    order: 1,
    updatedAt: inDays(-4),
    createdAt: inDays(-16),
    focus: 'Deep Work',
  },
]

const INITIAL_COMMENTS: Comment[] = [
  {
    id: 'comment-1',
    taskId: 'task-3',
    authorId: 'eli',
    body: 'Can we surface the "Recent filters" insight from last week and tie it into the builder onboarding? @Alex maybe you can mock a tooltip state.',
    createdAt: inDays(-1),
    mentions: ['alex'],
  },
  {
    id: 'comment-2',
    taskId: 'task-2',
    authorId: 'bri',
    body: 'Keyboard re-ordering is ✅ — @Dana would love a quick accessibility sweep before merge.',
    createdAt: inDays(-2),
    mentions: ['dana'],
  },
  {
    id: 'comment-3',
    taskId: 'task-5',
    authorId: 'casey',
    body: 'Broadcast fallback is green locally. Flagging that Safari still drops presence after ~40m idle. Logging follow-up.',
    createdAt: inDays(-3),
    mentions: [],
  },
]

const DEFAULT_FILTER: FilterState = {
  search: '',
  tags: [],
  statuses: [...STATUSES],
  assignees: [],
  priorities: [...PRIORITIES],
  due: 'all',
}

const DEFAULT_SAVED_FILTERS: SavedFilter[] = [
  {
    id: 'saved-1',
    name: 'Needs review',
    createdAt: inDays(-5),
    filter: { ...DEFAULT_FILTER, statuses: ['Review'] },
  },
  {
    id: 'saved-2',
    name: 'Due this week',
    createdAt: inDays(-3),
    filter: { ...DEFAULT_FILTER, due: 'week', priorities: ['High', 'Critical'] },
  },
  {
    id: 'saved-3',
    name: 'Focus time',
    createdAt: inDays(-2),
    filter: { ...DEFAULT_FILTER, statuses: ['In Progress'], tags: ['frontend', 'analytics'] },
  },
]

const STORAGE_KEY_FILTERS = 'workspace.savedFilters'
const STORAGE_KEY_USER = 'workspace.activeUser'

const shimmerArray = (length: number) => Array.from({ length }, (_, index) => index)

const extractMentions = (body: string) => {
  const matches = body.match(/@([a-z0-9]+)/gi) ?? []
  return Array.from(new Set(matches.map((item) => item.replace('@', '').toLowerCase())))
}

const formatDate = (value: string, withTime = false) => {
  const date = new Date(value)
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    ...(withTime ? { hour: 'numeric', minute: '2-digit' } : {}),
  }).format(date)
}

const timeAgo = (value: string) => {
  const diff = Date.now() - new Date(value).getTime()
  const minutes = Math.round(diff / (1000 * 60))
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  if (days < 7) return `${days}d ago`
  const weeks = Math.round(days / 7)
  return `${weeks}w ago`
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

const generateClientId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `client-${Math.random().toString(36).slice(2, 10)}`
}

const getTeamMemberByName = (name: string) => TEAM_MEMBERS.find((member) => member.name === name)

const getWeekNumber = (date: Date) => {
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNr = (target.getUTCDay() + 6) % 7
  target.setUTCDate(target.getUTCDate() - dayNr + 3)
  const firstThursday = new Date(Date.UTC(target.getUTCFullYear(), 0, 4))
  const weekNumber =
    1 + Math.round(((target.getTime() - firstThursday.getTime()) / DAY - 3) / 7)
  return `W${weekNumber}`
}

const summariseStatus = (tasks: Task[]) =>
  STATUSES.map((status) => ({
    status,
    value: tasks.filter((task) => task.status === status).length,
  }))

const buildVelocityData = (tasks: Task[]) => {
  const nowDate = new Date()
  const completedTasks = tasks
    .filter((task) => task.status === 'Done')
    .sort(
      (a, b) => new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime(),
    )

  return Array.from({ length: 4 }, (_, index) => {
    const anchor = new Date(nowDate.getTime() - (3 - index) * 7 * DAY)
    const spanEnd = new Date(anchor.getTime() + 7 * DAY)
    const label = `${getWeekNumber(anchor)}`
    const completed = completedTasks.filter((task) => {
      const closed = new Date(task.updatedAt)
      return closed >= anchor && closed < spanEnd
    }).length
    const scope = tasks.filter((task) => {
      const due = new Date(task.dueDate)
      return due >= anchor && due < spanEnd
    }).length

    return {
      week: label,
      completed,
      scope: Math.max(scope, completed + 1),
    }
  })
}

const buildBurnDownData = (tasks: Task[]) => {
  const horizon = 7
  const today = new Date()
  const total = tasks.length

  return Array.from({ length: horizon }, (_, index) => {
    const day = new Date(today.getTime() + index * DAY)
    const label = new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
    }).format(day)
    const remaining = tasks.filter((task) => {
      if (task.status === 'Done') {
        return new Date(task.updatedAt) > day
      }
      return new Date(task.dueDate) >= day
    }).length
    return {
      day: label,
      remaining,
      ideal: Math.max(total - (index * total) / (horizon - 1), 0),
    }
  })
}

const buildProductivityData = (tasks: Task[]) => {
  const members = TEAM_MEMBERS
  return members.map((member) => {
    const assigned = tasks.filter((task) => task.assignee === member.name)
    const completed = assigned.filter((task) => task.status === 'Done').length
    const inProgress = assigned.filter((task) => task.status === 'In Progress').length
    const overdue = assigned.filter(
      (task) => task.status !== 'Done' && new Date(task.dueDate) < new Date(),
    ).length

    return {
      member: member.name.split(' ')[0],
      completed,
      inProgress,
      overdue,
    }
  })
}

const CHANNEL_NAME = 'workspace-sync-channel'

export function WorkspaceDashboard() {
  const [clientId] = useState(() => generateClientId())
  const [isLoading, setIsLoading] = useState(true)
  const [tasks, setTasks] = useState<Task[]>([])
  const [filter, setFilter] = useState<FilterState>(DEFAULT_FILTER)
  const [savedFilters, setSavedFilters] = useState<SavedFilter[]>(() => {
    if (typeof window === 'undefined') return DEFAULT_SAVED_FILTERS
    const stored = window.localStorage.getItem(STORAGE_KEY_FILTERS)
    if (!stored) return DEFAULT_SAVED_FILTERS
    try {
      const parsed = JSON.parse(stored) as SavedFilter[]
      return parsed.length ? parsed : DEFAULT_SAVED_FILTERS
    } catch (error) {
      console.warn('Failed to parse saved filters', error)
      return DEFAULT_SAVED_FILTERS
    }
  })
  const [activeSavedFilterId, setActiveSavedFilterId] = useState<string | null>(null)
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [presenceMap, setPresenceMap] = useState<Record<string, PresenceRecord>>({})
  const [viewMode, setViewMode] = useState<'overview' | 'kanban' | 'calendar' | 'analytics' | 'collaboration'>(
    'overview',
  )

  const channelRef = useRef<BroadcastChannel | null>(null)
  const suppressTaskBroadcast = useRef(false)
  const suppressCommentBroadcast = useRef(false)
  const suppressFilterBroadcast = useRef(false)
  const suppressSavedFilterBroadcast = useRef(false)

  const currentUser = useMemo(() => {
    const storedUser =
      typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY_USER) : null
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser) as TeamMember
        return parsed
      } catch (error) {
        console.warn('Failed to restore user, generating a new identity', error)
      }
    }

    const candidate = TEAM_MEMBERS[Math.floor(Math.random() * TEAM_MEMBERS.length)]
    const identity = { ...candidate, id: `${candidate.id}-${clientId.slice(0, 6)}` }
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(identity))
    }
    return identity
  }, [clientId])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setTasks(INITIAL_TASKS)
      setComments(INITIAL_COMMENTS)
      setSelectedTaskId(INITIAL_TASKS.find((task) => task.status === 'In Progress')?.id ?? 'task-2')
      setIsLoading(false)
    }, 750)

    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    window.localStorage.setItem(STORAGE_KEY_FILTERS, JSON.stringify(savedFilters))
  }, [savedFilters])

  useEffect(() => {
    if (typeof window === 'undefined' || !('BroadcastChannel' in window)) {
      return
    }

    const channel = new BroadcastChannel(CHANNEL_NAME)
    channelRef.current = channel

    const handleMessage = (event: MessageEvent<BroadcastMessage>) => {
      const message = event.data
      if (!message || message.origin === clientId) return

      switch (message.type) {
        case 'TASKS_SYNC': {
          suppressTaskBroadcast.current = true
          setTasks(message.payload)
          break
        }
        case 'COMMENTS_SYNC': {
          suppressCommentBroadcast.current = true
          setComments(message.payload)
          break
        }
        case 'FILTER_SYNC': {
          suppressFilterBroadcast.current = true
          setFilter(message.payload)
          setActiveSavedFilterId(null)
          break
        }
        case 'SAVED_FILTERS_SYNC': {
          suppressSavedFilterBroadcast.current = true
          setSavedFilters(message.payload)
          break
        }
        case 'REQUEST_SYNC': {
          channel.postMessage({ type: 'TASKS_SYNC', payload: tasks, origin: clientId })
          channel.postMessage({ type: 'COMMENTS_SYNC', payload: comments, origin: clientId })
          channel.postMessage({ type: 'FILTER_SYNC', payload: filter, origin: clientId })
          channel.postMessage({
            type: 'SAVED_FILTERS_SYNC',
            payload: savedFilters,
            origin: clientId,
          })
          break
        }
        case 'PRESENCE_PING': {
          setPresenceMap((prev) => ({
            ...prev,
            [message.payload.userId]: {
              ...message.payload,
              lastSeen: Date.now(),
            },
          }))
          break
        }
        case 'PRESENCE_LEAVE': {
          setPresenceMap((prev) => {
            const { [message.payload.userId]: _removed, ...rest } = prev
            return rest
          })
          break
        }
        default:
          break
      }
    }

    channel.addEventListener('message', handleMessage)
    channel.postMessage({ type: 'REQUEST_SYNC', origin: clientId })

    return () => {
      channel.postMessage({ type: 'PRESENCE_LEAVE', payload: { userId: currentUser.id }, origin: clientId })
      channel.removeEventListener('message', handleMessage)
      channel.close()
    }
  }, [clientId, comments, currentUser.id, filter, savedFilters, tasks])

  useEffect(() => {
    if (!channelRef.current || suppressTaskBroadcast.current) {
      suppressTaskBroadcast.current = false
      return
    }
    if (isLoading) return
    channelRef.current.postMessage({ type: 'TASKS_SYNC', payload: tasks, origin: clientId })
  }, [tasks, clientId, isLoading])

  useEffect(() => {
    if (!channelRef.current || suppressCommentBroadcast.current) {
      suppressCommentBroadcast.current = false
      return
    }
    if (isLoading) return
    channelRef.current.postMessage({ type: 'COMMENTS_SYNC', payload: comments, origin: clientId })
  }, [comments, clientId, isLoading])

  useEffect(() => {
    if (!channelRef.current || suppressFilterBroadcast.current) {
      suppressFilterBroadcast.current = false
      return
    }
    if (isLoading) return
    channelRef.current.postMessage({ type: 'FILTER_SYNC', payload: filter, origin: clientId })
  }, [filter, clientId, isLoading])

  useEffect(() => {
    if (!channelRef.current || suppressSavedFilterBroadcast.current) {
      suppressSavedFilterBroadcast.current = false
      return
    }
    if (isLoading) return
    channelRef.current.postMessage({
      type: 'SAVED_FILTERS_SYNC',
      payload: savedFilters,
      origin: clientId,
    })
  }, [savedFilters, clientId, isLoading])

  useEffect(() => {
    if (!channelRef.current) return
    const channel = channelRef.current
    const sendPresence = () => {
      channel.postMessage({
        type: 'PRESENCE_PING',
        origin: clientId,
        payload: {
          userId: currentUser.id,
          name: currentUser.name,
          color: currentUser.color,
          status: presenceStatusCopy(viewMode),
          lastSeen: Date.now(),
        },
      })
    }

    sendPresence()
    const interval = window.setInterval(sendPresence, 4000)
    return () => window.clearInterval(interval)
  }, [clientId, currentUser.color, currentUser.id, currentUser.name, viewMode])

  useEffect(() => {
    const interval = window.setInterval(() => {
      setPresenceMap((prev) => {
        const entries = Object.entries(prev).filter(([, value]) => Date.now() - value.lastSeen < 10000)
        return Object.fromEntries(entries)
      })
    }, 3000)

    return () => window.clearInterval(interval)
  }, [])

  const availableTags = useMemo(() => {
    const fromTasks = new Set<string>()
    tasks.forEach((task) => task.tags.forEach((tag) => fromTasks.add(tag)))
    return Array.from(fromTasks)
  }, [tasks])

  const availableAssignees = useMemo(() => {
    const names = new Set(tasks.map((task) => task.assignee))
    return Array.from(names)
  }, [tasks])

  const filteredTasks = useMemo(() => {
    const lowerSearch = filter.search.toLowerCase().trim()
    return tasks.filter((task) => {
      if (!filter.statuses.includes(task.status)) return false
      if (!filter.priorities.includes(task.priority)) return false
      if (filter.tags.length && !filter.tags.some((tag) => task.tags.includes(tag))) return false
      if (filter.assignees.length && !filter.assignees.includes(task.assignee)) return false

      if (filter.due !== 'all') {
        const dueDate = new Date(task.dueDate)
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const tomorrow = new Date(today.getTime() + DAY)
        const inSeven = new Date(today.getTime() + 7 * DAY)

        if (filter.due === 'overdue' && !(task.status !== 'Done' && dueDate < today)) return false
        if (filter.due === 'today' && !(dueDate >= today && dueDate < tomorrow)) return false
        if (filter.due === 'week' && !(dueDate >= today && dueDate < inSeven)) return false
      }

      if (lowerSearch) {
        const haystack = `${task.title} ${task.description} ${task.tags.join(' ')} ${task.assignee}`.toLowerCase()
        if (!haystack.includes(lowerSearch)) return false
      }

      return true
    })
  }, [filter, tasks])

  const groupedTasks = useMemo(() => {
    return STATUSES.reduce<Record<TaskStatus, Task[]>>((acc, status) => {
      const columnTasks = filteredTasks
        .filter((task) => task.status === status)
        .sort((a, b) => a.order - b.order)
      acc[status] = columnTasks
      return acc
    }, {
      Backlog: [],
      'In Progress': [],
      Review: [],
      Done: [],
    })
  }, [filteredTasks])

  const calendarEvents = useMemo<EventInput[]>(() => {
    return tasks.map((task) => ({
      id: task.id,
      title: task.title,
      start: task.dueDate,
      extendedProps: {
        status: task.status,
        priority: task.priority,
        assignee: task.assignee,
      },
      backgroundColor: colourForPriority(task.priority, task.status === 'Done'),
      borderColor: colourForPriority(task.priority, task.status === 'Done'),
    }))
  }, [tasks])

  const statusSummary = useMemo(() => summariseStatus(tasks), [tasks])
  const velocityData = useMemo(() => buildVelocityData(tasks), [tasks])
  const burnDownData = useMemo(() => buildBurnDownData(tasks), [tasks])
  const productivityData = useMemo(() => buildProductivityData(tasks), [tasks])

  const selectedTask = useMemo(() => tasks.find((task) => task.id === selectedTaskId) ?? null, [selectedTaskId, tasks])

  const overdueCount = useMemo(
    () =>
      tasks.filter((task) => task.status !== 'Done' && new Date(task.dueDate) < new Date()).length,
    [tasks],
  )

  const suggestionCards = useMemo(() => {
    const suggestions: Array<{
      id: string
      title: string
      description: string
      onApply: () => void
    }> = []

    const overdue = tasks.filter((task) => task.status !== 'Done' && new Date(task.dueDate) < new Date())
    if (overdue.length) {
      suggestions.push({
        id: 'overdue-focus',
        title: `Prioritise ${overdue.length} overdue ${overdue.length === 1 ? 'task' : 'tasks'}`,
        description: 'Highlight overdue work in the board and calendar to align on corrective action.',
        onApply: () => {
          setFilter((prev) => ({ ...prev, due: 'overdue', statuses: ['In Progress', 'Review', 'Backlog'] }))
          setActiveSavedFilterId(null)
        },
      })
    }

    const heavyReview = groupedTasks.Review.length
    if (heavyReview >= 2) {
      suggestions.push({
        id: 'review-lane',
        title: 'Unblock review lane',
        description: 'Re-route reviewers and update expectations so work keeps flowing.',
        onApply: () => {
          setFilter((prev) => ({ ...prev, statuses: ['Review'], due: 'week' }))
          setActiveSavedFilterId(null)
        },
      })
    }

    const focusCandidates = tasks.filter((task) => task.status === 'In Progress' && task.progress < 50)
    if (focusCandidates.length) {
      suggestions.push({
        id: 'deep-work',
        title: 'Create a deep focus session',
        description: 'Bundle similar tasks and mute notifications to give builders uninterrupted time.',
        onApply: () => {
          setSelectedTaskId(focusCandidates[0].id)
          setViewMode('kanban')
        },
      })
    }

    return suggestions
  }, [groupedTasks, tasks])

  const presenceList = useMemo(() => {
    const entries = Object.values(presenceMap)
    const self: PresenceRecord = {
      userId: currentUser.id,
      name: currentUser.name,
      color: currentUser.color,
      status: presenceStatusCopy(viewMode),
      lastSeen: Date.now(),
    }
    const unique = [self, ...entries.filter((presence) => presence.userId !== currentUser.id)]
    return unique.sort((a, b) => b.lastSeen - a.lastSeen)
  }, [currentUser.color, currentUser.id, currentUser.name, presenceMap, viewMode])

  const teamRoster = useMemo(() => {
    const rosterMap = new Map<string, TeamMember>()
    TEAM_MEMBERS.forEach((member) => rosterMap.set(member.id, member))
    rosterMap.set(currentUser.id, currentUser)
    Object.values(presenceMap).forEach((presence) => {
      if (!rosterMap.has(presence.userId)) {
        rosterMap.set(presence.userId, {
          id: presence.userId,
          name: presence.name,
          role: 'Collaborator',
          color: presence.color,
          focus: 'Live collaboration',
        })
      }
    })
    return Array.from(rosterMap.values())
  }, [currentUser, presenceMap])

  const handleDragEnd = (result: DropResult) => {
    const { source, destination, draggableId } = result
    if (!destination) return

    const sourceStatus = source.droppableId as TaskStatus
    const destinationStatus = destination.droppableId as TaskStatus

    setTasks((prev) => {
      const board = STATUSES.reduce<Record<TaskStatus, Task[]>>((acc, status) => {
        acc[status] = prev
          .filter((task) => task.status === status)
          .sort((a, b) => a.order - b.order)
          .map((task) => ({ ...task }))
        return acc
      }, {
        Backlog: [],
        'In Progress': [],
        Review: [],
        Done: [],
      })

      const sourceColumn = board[sourceStatus]
      const destinationColumn = board[destinationStatus]
      const [moved] = sourceColumn.splice(source.index, 1)
      if (!moved) {
        return prev
      }

      moved.status = destinationStatus
      destinationColumn.splice(destination.index, 0, moved)

      return STATUSES.flatMap((status) =>
        board[status].map((task, index) => ({ ...task, status, order: index })),
      )
    })

    if (selectedTaskId === draggableId && destinationStatus === 'Done') {
      setViewMode('analytics')
    }
  }

  const updateTask = (taskId: string, updates: Partial<Task>) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === taskId
          ? {
              ...task,
              ...updates,
              updatedAt: toISO(new Date()),
            }
          : task,
      ),
    )
  }

  const handleCalendarDrop = (arg: EventDropArg) => {
    const newDate = arg.event.start
    if (!newDate) return
    updateTask(arg.event.id, { dueDate: newDate.toISOString() })
  }

  const handleCalendarClick = (arg: EventClickArg) => {
    setSelectedTaskId(arg.event.id)
    setViewMode('collaboration')
  }

  const handleAddComment = (body: string) => {
    if (!selectedTask) return
    const mentions = extractMentions(body)
    const comment: Comment = {
      id: `comment-${Date.now()}`,
      taskId: selectedTask.id,
      authorId: currentUser.id,
      body,
      createdAt: toISO(new Date()),
      mentions,
    }
    setComments((prev) => [...prev, comment])
  }

  const visibleComments = useMemo(() => {
    if (!selectedTask) return []
    return comments
      .filter((comment) => comment.taskId === selectedTask.id)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
  }, [comments, selectedTask])

  const statusPulse = overdueCount > 0 ? 'alert' : groupedTasks['In Progress'].length > 3 ? 'warn' : 'ok'

  return (
    <div className="workspace">
      <header className="workspace__header">
        <div className="workspace__title">
          <div>
            <p className="workspace__eyebrow">Unified delivery board</p>
            <h1>Delivery control centre</h1>
          </div>
          <div className={`workspace__status workspace__status--${statusPulse}`}>
            <span className="dot" />
            {statusPulse === 'alert'
              ? `${overdueCount} overdue ${overdueCount === 1 ? 'task' : 'tasks'}`
              : statusPulse === 'warn'
                ? 'High throughput — keep eyes on allocations'
                : 'Flow looks healthy today'}
          </div>
        </div>

        <nav className="workspace__nav" aria-label="Workspace views">
          {(['overview', 'kanban', 'calendar', 'analytics', 'collaboration'] as const).map((mode) => (
            <button
              key={mode}
              className={mode === viewMode ? 'workspace__nav-btn is-active' : 'workspace__nav-btn'}
              onClick={() => setViewMode(mode)}
              type="button"
            >
              {mode === 'overview'
                ? 'Overview'
                : mode === 'kanban'
                  ? 'Kanban board'
                  : mode === 'calendar'
                    ? 'Calendar'
                    : mode === 'analytics'
                      ? 'Analytics'
                      : 'Collaboration'}
            </button>
          ))}
        </nav>

        <div className="workspace__presence" aria-label="Live collaborators">
          {presenceList.map((presence) => (
            <div className="presence" key={presence.userId} title={`${presence.name} — ${presence.status}`}>
              <span className="presence__avatar" style={{ background: presence.color }}>
                {presence.name
                  .split(' ')
                  .map((part) => part[0])
                  .join('')}
              </span>
              <span className="presence__name">{presence.name}</span>
            </div>
          ))}
        </div>
      </header>

      <section className="workspace__filters" aria-label="Advanced filters">
        <div className="filter-search">
          <input
            type="search"
            value={filter.search}
            placeholder="Search tasks, contributors, or tags"
            onChange={(event) => {
              setFilter((prev) => ({ ...prev, search: event.target.value }))
              setActiveSavedFilterId(null)
            }}
          />
          {filter.search ? (
            <button
              type="button"
              className="ghost"
              onClick={() => {
                setFilter((prev) => ({ ...prev, search: '' }))
                setActiveSavedFilterId(null)
              }}
            >
              Clear
            </button>
          ) : null}
        </div>

        <div className="filter-group">
          <span className="filter-label">Statuses</span>
          <div className="chip-row">
            {STATUSES.map((status) => (
              <button
                key={status}
                type="button"
                className={filter.statuses.includes(status) ? 'chip is-active' : 'chip'}
                onClick={() => {
                  setFilter((prev) => {
                    const set = new Set(prev.statuses)
                    if (set.has(status)) {
                      set.delete(status)
                    } else {
                      set.add(status)
                    }
                    const next = set.size
                      ? STATUSES.filter((item) => set.has(item))
                      : [...STATUSES]
                    return { ...prev, statuses: next }
                  })
                  setActiveSavedFilterId(null)
                }}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-group">
          <span className="filter-label">Tags</span>
          <div className="chip-row">
            {availableTags.map((tag) => (
              <button
                key={tag}
                type="button"
                className={filter.tags.includes(tag) ? 'chip is-active' : 'chip'}
                onClick={() => {
                  setFilter((prev) => {
                    const exists = prev.tags.includes(tag)
                    const tags = exists ? prev.tags.filter((item) => item !== tag) : [...prev.tags, tag]
                    return { ...prev, tags }
                  })
                  setActiveSavedFilterId(null)
                }}
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-group">
          <span className="filter-label">Owners</span>
          <div className="chip-row">
            {availableAssignees.map((assignee) => (
              <button
                key={assignee}
                type="button"
                className={filter.assignees.includes(assignee) ? 'chip is-active' : 'chip'}
                onClick={() => {
                  setFilter((prev) => {
                    const exists = prev.assignees.includes(assignee)
                    const next = exists
                      ? prev.assignees.filter((item) => item !== assignee)
                      : [...prev.assignees, assignee]
                    return { ...prev, assignees: next }
                  })
                  setActiveSavedFilterId(null)
                }}
              >
                {assignee}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-group">
          <span className="filter-label">Priorities</span>
          <div className="chip-row">
            {PRIORITIES.map((priority) => (
              <button
                key={priority}
                type="button"
                className={filter.priorities.includes(priority) ? 'chip is-active' : 'chip'}
                onClick={() => {
                  setFilter((prev) => {
                    const exists = prev.priorities.includes(priority)
                    const next = exists
                      ? prev.priorities.filter((item) => item !== priority)
                      : [...prev.priorities, priority]
                    return { ...prev, priorities: next.length ? next : [...PRIORITIES] }
                  })
                  setActiveSavedFilterId(null)
                }}
              >
                {priority}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-group">
          <span className="filter-label">Schedule</span>
          <div className="chip-row">
            {(['all', 'overdue', 'today', 'week'] as const).map((option) => (
              <button
                key={option}
                type="button"
                className={filter.due === option ? 'chip is-active' : 'chip'}
                onClick={() => {
                  setFilter((prev) => ({ ...prev, due: option }))
                  setActiveSavedFilterId(null)
                }}
              >
                {option === 'all'
                  ? 'All'
                  : option === 'overdue'
                    ? 'Overdue'
                    : option === 'today'
                      ? 'Due today'
                      : 'Due this week'}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-saved">
          <div className="filter-saved__list">
            {savedFilters.map((saved) => (
              <button
                key={saved.id}
                type="button"
                className={saved.id === activeSavedFilterId ? 'chip is-active' : 'chip'}
                onClick={() => {
                  setFilter(saved.filter)
                  setActiveSavedFilterId(saved.id)
                }}
              >
                {saved.name}
              </button>
            ))}
          </div>
          <div className="filter-saved__actions">
            <button
              type="button"
              className="workspace__nav-btn"
              onClick={() => {
                const name = window.prompt('Name this filter')
                if (!name) return
                const filterEntry: SavedFilter = {
                  id: `filter-${Date.now()}`,
                  name,
                  createdAt: toISO(new Date()),
                  filter,
                }
                setSavedFilters((prev) => [filterEntry, ...prev])
                setActiveSavedFilterId(filterEntry.id)
              }}
            >
              Save current filter
            </button>
            <button
              type="button"
              className="ghost"
              onClick={() => {
                setFilter(DEFAULT_FILTER)
                setActiveSavedFilterId(null)
              }}
            >
              Reset filters
            </button>
          </div>
        </div>
      </section>

      <main className={`workspace__layout layout--${viewMode}`}>
        {(viewMode === 'overview' || viewMode === 'kanban') && (
          <section className="workspace__kanban" aria-label="Kanban board">
            {isLoading ? (
              <KanbanSkeleton />
            ) : (
              <DragDropContext onDragEnd={handleDragEnd}>
                <div className="kanban">
                  {STATUSES.map((status) => (
                    <Droppable droppableId={status} key={status}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.droppableProps}
                          className={`kanban__column ${snapshot.isDraggingOver ? 'is-over' : ''}`}
                        >
                          <header className="kanban__column-header">
                            <span className="kanban__column-title">{status}</span>
                            <span className="kanban__column-count">{groupedTasks[status].length}</span>
                          </header>
                          <div className="kanban__list">
                            {groupedTasks[status].map((task, index) => (
                              <Draggable draggableId={task.id} index={index} key={task.id}>
                                {(providedDrag, snapshotDrag) => (
                                  <article
                                    ref={providedDrag.innerRef}
                                    {...providedDrag.draggableProps}
                                    {...providedDrag.dragHandleProps}
                                    className={`task-card ${selectedTaskId === task.id ? 'is-selected' : ''} ${snapshotDrag.isDragging ? 'is-dragging' : ''}`}
                                    onClick={() => setSelectedTaskId(task.id)}
                                  >
                                    <header className="task-card__header">
                                      <span className={`pill pill--${task.priority.toLowerCase()}`}>
                                        {task.priority}
                                      </span>
                                      <time>{formatDate(task.dueDate)}</time>
                                    </header>
                                    <h3>{task.title}</h3>
                                    <p>{task.description}</p>
                                    <footer>
                                      <div className="task-card__tags">
                                        {task.tags.map((tag) => (
                                          <span key={tag} className="task-card__tag">
                                            #{tag}
                                          </span>
                                        ))}
                                      </div>
                                      <div className="task-card__meta">
                                        <span className="assignee" style={{ background: getTeamMemberByName(task.assignee)?.color }}>
                                          {task.assignee
                                            .split(' ')
                                            .map((part) => part[0])
                                            .join('')}
                                        </span>
                                        <div className="progress">
                                          <div className="progress__bar">
                                            <span style={{ width: `${clamp(task.progress, 0, 100)}%` }} />
                                          </div>
                                          <span className="progress__label">{task.progress}%</span>
                                        </div>
                                      </div>
                                    </footer>
                                  </article>
                                )}
                              </Draggable>
                            ))}
                            {provided.placeholder}
                          </div>
                        </div>
                      )}
                    </Droppable>
                  ))}
                </div>
              </DragDropContext>
            )}
          </section>
        )}

        {(viewMode === 'overview' || viewMode === 'calendar') && (
          <section className="workspace__calendar" aria-label="Delivery calendar">
            {isLoading ? (
              <CalendarSkeleton />
            ) : (
              <FullCalendar
                plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                initialView="timeGridWeek"
                headerToolbar={{ left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,timeGridDay' }}
                events={calendarEvents}
                eventDrop={handleCalendarDrop}
                editable
                eventClick={handleCalendarClick}
                height="auto"
              />
            )}
          </section>
        )}

        {(viewMode === 'overview' || viewMode === 'analytics') && (
          <section className="workspace__analytics" aria-label="Analytics">
            {isLoading ? (
              <AnalyticsSkeleton />
            ) : (
              <>
                <div className="analytics-grid">
                  <article className="card">
                    <header>
                      <h3>Status distribution</h3>
                      <p>Track the shape of flow and spot bottlenecks instantly.</p>
                    </header>
                    <ResponsiveContainer width="100%" height={240}>
                      <PieChart>
                        <Pie data={statusSummary} dataKey="value" nameKey="status" innerRadius={50} outerRadius={100}>
                          {statusSummary.map((entry) => (
                            <Cell key={entry.status} fill={statusColour(entry.status)} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </article>

                  <article className="card">
                    <header>
                      <h3>Sprint velocity</h3>
                      <p>Delivery pulse for the last month.</p>
                    </header>
                    <ResponsiveContainer width="100%" height={240}>
                      <LineChart data={velocityData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="week" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="scope" stroke="#94a3b8" strokeWidth={2} dot />
                        <Line type="monotone" dataKey="completed" stroke="#6366f1" strokeWidth={3} dot />
                      </LineChart>
                    </ResponsiveContainer>
                  </article>

                  <article className="card">
                    <header>
                      <h3>Burn-down forecast</h3>
                      <p>Projected flow for the next seven days.</p>
                    </header>
                    <ResponsiveContainer width="100%" height={240}>
                      <AreaChart data={burnDownData}>
                        <defs>
                          <linearGradient id="burn" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#22c55e" stopOpacity={0.8} />
                            <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="4 4" />
                        <XAxis dataKey="day" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Legend />
                        <Area type="monotone" dataKey="ideal" stroke="#94a3b8" strokeWidth={2} fillOpacity={0.15} />
                        <Area type="monotone" dataKey="remaining" stroke="#ef4444" fill="url(#burn)" strokeWidth={3} dot />
                      </AreaChart>
                    </ResponsiveContainer>
                  </article>

                  <article className="card">
                    <header>
                      <h3>Personal productivity</h3>
                      <p>Balance focus, review, and throughput.</p>
                    </header>
                    <ResponsiveContainer width="100%" height={240}>
                      <BarChart data={productivityData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="member" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="completed" stackId="a" fill="#6366f1" />
                        <Bar dataKey="inProgress" stackId="a" fill="#38bdf8" />
                        <Bar dataKey="overdue" stackId="a" fill="#f97316" />
                      </BarChart>
                    </ResponsiveContainer>
                  </article>
                </div>
              </>
            )}
          </section>
        )}

        {(viewMode === 'overview' || viewMode === 'collaboration') && (
          <aside className="workspace__collaboration" aria-label="Collaboration">
            {selectedTask ? (
              <div className="task-spotlight">
                <header>
                  <h3>{selectedTask.title}</h3>
                  <div className="task-spotlight__meta">
                    <span className={`pill pill--${selectedTask.priority.toLowerCase()}`}>
                      {selectedTask.priority}
                    </span>
                    <span className="spotlight-status">{selectedTask.status}</span>
                  </div>
                </header>
                <p>{selectedTask.description}</p>
                <dl>
                  <div>
                    <dt>Due</dt>
                    <dd>{formatDate(selectedTask.dueDate, true)}</dd>
                  </div>
                  <div>
                    <dt>Owner</dt>
                    <dd>{selectedTask.assignee}</dd>
                  </div>
                  <div>
                    <dt>Focus</dt>
                    <dd>{selectedTask.focus}</dd>
                  </div>
                </dl>
              </div>
            ) : (
              <div className="empty">Select a task to see collaboration context.</div>
            )}

            <CommentComposer
              comments={visibleComments}
              onAddComment={handleAddComment}
              teamMembers={teamRoster}
              currentUser={currentUser}
            />

            {suggestionCards.length ? (
              <section className="suggestions" aria-label="AI suggestions">
                <header>
                  <h3>AI nudges</h3>
                  <p>Live insights keep the team aligned.</p>
                </header>
                <div className="suggestions__list">
                  {suggestionCards.map((suggestion) => (
                    <article key={suggestion.id} className="suggestion">
                      <h4>{suggestion.title}</h4>
                      <p>{suggestion.description}</p>
                      <button type="button" onClick={suggestion.onApply}>
                        Apply suggestion
                      </button>
                    </article>
                  ))}
                </div>
              </section>
            ) : null}
          </aside>
        )}
      </main>
    </div>
  )
}

function colourForPriority(priority: TaskPriority, isComplete: boolean) {
  if (isComplete) return '#94a3b8'
  switch (priority) {
    case 'Critical':
      return '#ef4444'
    case 'High':
      return '#f97316'
    case 'Medium':
      return '#6366f1'
    case 'Low':
    default:
      return '#22c55e'
  }
}

function statusColour(status: TaskStatus) {
  switch (status) {
    case 'Backlog':
      return '#c4b5fd'
    case 'In Progress':
      return '#38bdf8'
    case 'Review':
      return '#f97316'
    case 'Done':
    default:
      return '#22c55e'
  }
}

function presenceStatusCopy(mode: 'overview' | 'kanban' | 'calendar' | 'analytics' | 'collaboration') {
  switch (mode) {
    case 'kanban':
      return 'Refining the board'
    case 'calendar':
      return 'Scheduling work'
    case 'analytics':
      return 'Reviewing insights'
    case 'collaboration':
      return 'Collaborating on updates'
    default:
      return 'Exploring delivery overview'
  }
}

interface CommentComposerProps {
  comments: Comment[]
  onAddComment: (body: string) => void
  teamMembers: TeamMember[]
  currentUser: TeamMember
}

function CommentComposer({ comments, onAddComment, teamMembers, currentUser }: CommentComposerProps) {
  const [value, setValue] = useState('')
  const [mentionQuery, setMentionQuery] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)

  const mentionMatches = useMemo(() => {
    if (!mentionQuery) return []
    const search = mentionQuery.toLowerCase()
    return teamMembers.filter((member) => member.name.toLowerCase().includes(search)).slice(0, 4)
  }, [mentionQuery, teamMembers])

  const resetMention = () => setMentionQuery('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!value.trim()) return
    onAddComment(value.trim())
    setValue('')
    resetMention()
  }

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const nextValue = event.target.value
    setValue(nextValue)

    const caretPosition = event.target.selectionStart || nextValue.length
    const uptoCaret = nextValue.slice(0, caretPosition)
    const match = uptoCaret.match(/@([a-z0-9]*)$/i)
    if (match) {
      setMentionQuery(match[1])
    } else {
      resetMention()
    }
  }

  const insertMention = (member: TeamMember) => {
    const textarea = textareaRef.current
    if (!textarea) return
    const caret = textarea.selectionStart || value.length
    const leading = value.slice(0, caret)
    const trailing = value.slice(caret)
    const replaced = leading.replace(/@([a-z0-9]*)$/i, `@${member.name.split(' ')[0]} `)
    const nextValue = `${replaced}${trailing}`
    setValue(nextValue)
    resetMention()
    queueMicrotask(() => {
      const position = replaced.length
      textarea.focus()
      textarea.setSelectionRange(position, position)
    })
  }

  return (
    <section className="comments" aria-label="Comments">
      <header>
        <h3>Thread</h3>
        <span className="comments__count">{comments.length} update{comments.length === 1 ? '' : 's'}</span>
      </header>

      <div className="comments__list">
        {comments.map((comment) => {
          const author = teamMembers.find((member) => member.id === comment.authorId)
          return (
            <article key={comment.id} className="comment">
              <span className="comment__avatar" style={{ background: author?.color }}>
                {(author?.name ?? '?')
                  .split(' ')
                  .map((part) => part[0])
                  .join('')}
              </span>
              <div className="comment__body">
                <header>
                  <strong>{author?.name ?? 'Teammate'}</strong>
                  <time>{timeAgo(comment.createdAt)}</time>
                </header>
                <p dangerouslySetInnerHTML={{ __html: renderMentions(comment.body) }} />
              </div>
            </article>
          )
        })}
        {!comments.length ? <p className="comments__empty">No updates yet. Kick off the conversation.</p> : null}
      </div>

      <form className="comments__composer" onSubmit={handleSubmit}>
        <label htmlFor="comment-input" className="sr-only">
          Add a comment
        </label>
        <textarea
          id="comment-input"
          ref={textareaRef}
          value={value}
          onChange={handleChange}
          placeholder="Share an update, add blockers, or @mention a teammate"
          rows={3}
        />
        <div className="comments__actions">
          <div>
            <span className="mention-hint">@ mention to loop teammates in</span>
            {mentionMatches.length ? (
              <div className="mentions">
                {mentionMatches.map((member) => (
                  <button key={member.id} type="button" onClick={() => insertMention(member)}>
                    <span className="mentions__avatar" style={{ background: member.color }}>
                      {member.name
                        .split(' ')
                        .map((part) => part[0])
                        .join('')}
                    </span>
                    {member.name}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          <button type="submit" className="primary">
            Share update as {currentUser.name.split(' ')[0]}
          </button>
        </div>
      </form>
    </section>
  )
}

function renderMentions(value: string) {
  return value.replace(/@([a-z0-9]+)/gi, '<span class="mention">@$1</span>')
}

function KanbanSkeleton() {
  return (
    <div className="kanban kanban--skeleton">
      {STATUSES.map((status) => (
        <div className="kanban__column" key={status}>
          <div className="skeleton skeleton--title" />
          <div className="skeleton skeleton--pill" />
          {shimmerArray(3).map((item) => (
            <div key={item} className="skeleton skeleton--card" />
          ))}
        </div>
      ))}
    </div>
  )
}

function CalendarSkeleton() {
  return (
    <div className="calendar-skeleton">
      <div className="skeleton skeleton--toolbar" />
      {shimmerArray(5).map((row) => (
        <div key={row} className="skeleton skeleton--row" />
      ))}
    </div>
  )
}

function AnalyticsSkeleton() {
  return (
    <div className="analytics-grid">
      {shimmerArray(4).map((item) => (
        <div key={item} className="card skeleton skeleton--analytics" />
      ))}
    </div>
  )
}
