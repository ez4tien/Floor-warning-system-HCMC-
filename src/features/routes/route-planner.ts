import { alerts } from '../alerts/alert-data'
import type { FloodAlert } from '../alerts/alert-data'

export type Coordinate = { lat: number; lng: number }

export type RouteOption = {
  id: string
  name: string
  distanceKm: number
  durationMinutes: number
  path: Coordinate[]
}

export type DemoTrip = {
  id: string
  origin: { id: string; label: string }
  destination: { id: string; label: string }
  options: RouteOption[]
}

export type RouteAssessment = {
  critical: FloodAlert[]
  warnings: FloodAlert[]
  watch: FloodAlert[]
  addedMinutes: number
}

export const demoTrips: DemoTrip[] = [
  {
    id: 'nhc-landmark',
    origin: { id: 'nguyen-huu-canh', label: 'Nguyễn Hữu Cảnh, Bình Thạnh' },
    destination: { id: 'landmark-81', label: 'Landmark 81' },
    options: [
      {
        id: 'direct',
        name: 'Tuyến ngắn nhất',
        distanceKm: 2.1,
        durationMinutes: 9,
        path: [
          { lat: 10.7878, lng: 106.7165 },
          ...alerts[0].path,
          { lat: 10.7948, lng: 106.7245 },
        ],
      },
      {
        id: 'detour',
        name: 'Tuyến tránh ngập',
        distanceKm: 3.4,
        durationMinutes: 15,
        path: [
          { lat: 10.7878, lng: 106.7165 },
          { lat: 10.7868, lng: 106.7174 },
          { lat: 10.7857, lng: 106.7205 },
          { lat: 10.7861, lng: 106.7235 },
          { lat: 10.7898, lng: 106.7258 },
          { lat: 10.7948, lng: 106.7245 },
        ],
      },
    ],
  },
  {
    id: 'ung-van-khiem-mien-dong',
    origin: { id: 'ung-van-khiem', label: 'Ung Văn Khiêm, Bình Thạnh' },
    destination: { id: 'ben-xe-mien-dong', label: 'Bến xe Miền Đông cũ' },
    options: [
      {
        id: 'direct',
        name: 'Tuyến ngắn nhất',
        distanceKm: 2.6,
        durationMinutes: 11,
        path: [
          { lat: 10.8018, lng: 106.7112 },
          ...alerts[1].path,
          { lat: 10.8101, lng: 106.7192 },
        ],
      },
      {
        id: 'detour',
        name: 'Tuyến tránh ngập',
        distanceKm: 3.8,
        durationMinutes: 17,
        path: [
          { lat: 10.8018, lng: 106.7112 },
          { lat: 10.804, lng: 106.7102 },
          { lat: 10.8088, lng: 106.7105 },
          { lat: 10.8112, lng: 106.7134 },
          { lat: 10.8101, lng: 106.7192 },
        ],
      },
    ],
  },
  {
    id: 'xo-viet-ba-chieu',
    origin: { id: 'xo-viet-nghe-tinh', label: 'Xô Viết Nghệ Tĩnh, Bình Thạnh' },
    destination: { id: 'cho-ba-chieu', label: 'Chợ Bà Chiểu' },
    options: [
      {
        id: 'direct',
        name: 'Tuyến ngắn nhất',
        distanceKm: 1.7,
        durationMinutes: 8,
        path: [
          { lat: 10.7949, lng: 106.7048 },
          ...alerts[2].path,
          { lat: 10.802, lng: 106.7132 },
        ],
      },
      {
        id: 'detour',
        name: 'Tuyến tránh ngập',
        distanceKm: 2.9,
        durationMinutes: 14,
        path: [
          { lat: 10.7949, lng: 106.7048 },
          { lat: 10.7932, lng: 106.7075 },
          { lat: 10.7934, lng: 106.7116 },
          { lat: 10.7978, lng: 106.7147 },
          { lat: 10.802, lng: 106.7132 },
        ],
      },
    ],
  },
]

function project(point: Coordinate, latitudeReference: number) {
  const longitudeScale = 111_320 * Math.cos((latitudeReference * Math.PI) / 180)
  return { x: point.lng * longitudeScale, y: point.lat * 110_540 }
}

function pointToSegmentDistance(point: Coordinate, start: Coordinate, end: Coordinate) {
  const referenceLatitude = (point.lat + start.lat + end.lat) / 3
  const p = project(point, referenceLatitude)
  const a = project(start, referenceLatitude)
  const b = project(end, referenceLatitude)
  const dx = b.x - a.x
  const dy = b.y - a.y
  const lengthSquared = dx * dx + dy * dy
  const projection = lengthSquared === 0
    ? 0
    : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lengthSquared))
  return Math.hypot(p.x - (a.x + projection * dx), p.y - (a.y + projection * dy))
}

function orientation(a: Coordinate, b: Coordinate, c: Coordinate) {
  const referenceLatitude = (a.lat + b.lat + c.lat) / 3
  const pa = project(a, referenceLatitude)
  const pb = project(b, referenceLatitude)
  const pc = project(c, referenceLatitude)
  return (pb.x - pa.x) * (pc.y - pa.y) - (pb.y - pa.y) * (pc.x - pa.x)
}

function segmentsIntersect(a: Coordinate, b: Coordinate, c: Coordinate, d: Coordinate) {
  const o1 = orientation(a, b, c)
  const o2 = orientation(a, b, d)
  const o3 = orientation(c, d, a)
  const o4 = orientation(c, d, b)
  const epsilon = 1e-8
  const onSegment = (start: Coordinate, point: Coordinate, end: Coordinate) =>
    point.lng >= Math.min(start.lng, end.lng) - epsilon
    && point.lng <= Math.max(start.lng, end.lng) + epsilon
    && point.lat >= Math.min(start.lat, end.lat) - epsilon
    && point.lat <= Math.max(start.lat, end.lat) + epsilon

  if (Math.abs(o1) <= epsilon && onSegment(a, c, b)) return true
  if (Math.abs(o2) <= epsilon && onSegment(a, d, b)) return true
  if (Math.abs(o3) <= epsilon && onSegment(c, a, d)) return true
  if (Math.abs(o4) <= epsilon && onSegment(c, b, d)) return true
  return (o1 > 0) !== (o2 > 0) && (o3 > 0) !== (o4 > 0)
}

function segmentDistance(a: Coordinate, b: Coordinate, c: Coordinate, d: Coordinate) {
  if (segmentsIntersect(a, b, c, d)) return 0
  return Math.min(
    pointToSegmentDistance(a, c, d),
    pointToSegmentDistance(b, c, d),
    pointToSegmentDistance(c, a, b),
    pointToSegmentDistance(d, a, b),
  )
}

export function distanceToAlert(routePath: Coordinate[], alertPath: Coordinate[]) {
  let minimum = Number.POSITIVE_INFINITY
  for (let routeIndex = 0; routeIndex < routePath.length - 1; routeIndex += 1) {
    for (let alertIndex = 0; alertIndex < alertPath.length - 1; alertIndex += 1) {
      minimum = Math.min(
        minimum,
        segmentDistance(
          routePath[routeIndex],
          routePath[routeIndex + 1],
          alertPath[alertIndex],
          alertPath[alertIndex + 1],
        ),
      )
    }
  }
  return minimum
}

export function assessRoute(route: RouteOption): RouteAssessment {
  const assessment: RouteAssessment = { critical: [], warnings: [], watch: [], addedMinutes: 0 }

  alerts.forEach((alert) => {
    const distance = distanceToAlert(route.path, alert.path)
    if (alert.severity === 'critical' && distance <= 90) assessment.critical.push(alert)
    if (alert.severity === 'warning' && distance <= 75) {
      assessment.warnings.push(alert)
      assessment.addedMinutes += 8
    }
    if (alert.severity === 'watch' && distance <= 55) {
      assessment.watch.push(alert)
      assessment.addedMinutes += 3
    }
  })

  return assessment
}

export function chooseRecommendedRoute(options: RouteOption[]) {
  return [...options].sort((a, b) => {
    const riskScore = (route: RouteOption) => {
      const assessment = assessRoute(route)
      return assessment.critical.length * 10_000
        + assessment.warnings.length * 1_000
        + assessment.watch.length * 100
        + assessment.addedMinutes
        + route.durationMinutes
    }
    return riskScore(a) - riskScore(b)
  })[0]
}

export function getNearbyAlerts(paths: Coordinate[][], radiusMeters = 500) {
  return alerts.filter((alert) =>
    paths.some((path) => distanceToAlert(path, alert.path) <= radiusMeters),
  )
}
