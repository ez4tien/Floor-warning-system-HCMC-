export type Severity = 'critical' | 'warning' | 'watch'

export type FloodAlert = {
  id: number
  title: string
  address: string
  severity: Severity
  depth: number
  updated: string
  lat: number
  lng: number
  path: { lat: number; lng: number }[]
}

export const alerts: FloodAlert[] = [
  {
    id: 1,
    title: 'Ngập sâu, không thể lưu thông',
    address: 'Đường Nguyễn Hữu Cảnh, Bình Thạnh',
    severity: 'critical',
    depth: 48,
    updated: '2 phút trước',
    lat: 10.790169,
    lng: 106.719281,
    path: [
      { lat: 10.788788, lng: 106.718103 },
      { lat: 10.790169, lng: 106.719281 },
      { lat: 10.792774, lng: 106.721461 },
    ],
  },
  {
    id: 2,
    title: 'Nước đang dâng nhanh',
    address: 'Ung Văn Khiêm, Bình Thạnh',
    severity: 'warning',
    depth: 31,
    updated: '5 phút trước',
    lat: 10.806005,
    lng: 106.714974,
    path: [
      { lat: 10.803197, lng: 106.713073 },
      { lat: 10.806005, lng: 106.714974 },
      { lat: 10.808266, lng: 106.716933 },
    ],
  },
  {
    id: 3,
    title: 'Ngập nhẹ, di chuyển chậm',
    address: 'Xô Viết Nghệ Tĩnh, Bình Thạnh',
    severity: 'watch',
    depth: 16,
    updated: '8 phút trước',
    lat: 10.798669,
    lng: 106.708869,
    path: [
      { lat: 10.79677, lng: 106.707054 },
      { lat: 10.798669, lng: 106.708869 },
      { lat: 10.800187, lng: 106.711143 },
    ],
  },
]

export const severityMeta: Record<Severity, { label: string; color: string }> = {
  critical: { label: 'Nguy hiểm', color: '#e3382f' },
  warning: { label: 'Cảnh báo', color: '#f18b2b' },
  watch: { label: 'Theo dõi', color: '#f3bd35' },
}
