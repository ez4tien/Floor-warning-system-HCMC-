import { Fragment } from 'react'
import { Circle, CircleMarker, Polyline, Tooltip } from 'react-leaflet'
import { severityMeta } from '../alerts/alert-data'
import type { FloodAlert } from '../alerts/alert-data'
import OpenStreetMapView from './OpenStreetMapView'

type FloodMapProps = {
  alerts: FloodAlert[]
  selectedAlertId: number | null
  onSelectAlert: (alert: FloodAlert) => void
}

export default function FloodMap({ alerts, selectedAlertId, onSelectAlert }: FloodMapProps) {
  const selectedAlert = alerts.find((alert) => alert.id === selectedAlertId)

  return (
    <OpenStreetMapView
      className="osm-map"
      center={[10.797, 106.714]}
      zoom={14}
      focus={selectedAlert
        ? { id: selectedAlert.id, position: [selectedAlert.lat, selectedAlert.lng], zoom: 16 }
        : undefined}
    >
      {alerts.map((alert) => {
        const color = severityMeta[alert.severity].color
        const selected = alert.id === selectedAlertId
        const path = alert.path.map(({ lat, lng }) => [lat, lng] as [number, number])
        const center: [number, number] = [alert.lat, alert.lng]

        return (
          <Fragment key={alert.id}>
            <Polyline
              positions={path}
              pathOptions={{ color: '#ffffff', opacity: 0.95, weight: selected ? 15 : 13 }}
              interactive={false}
            />
            <Polyline
              positions={path}
              pathOptions={{
                color,
                opacity: 1,
                weight: selected ? 10 : 8,
              }}
              interactive={false}
            />
            <Polyline
              positions={path}
              pathOptions={{
                className: 'flood-route-flow',
                color: 'rgba(255,255,255,.82)',
                dashArray: '2 20',
                opacity: 1,
                weight: 2,
              }}
              interactive={false}
            />
            <Circle
              center={center}
              radius={190}
              pathOptions={{
                color,
                fillColor: color,
                fillOpacity: 0.13,
                opacity: 0.35,
                weight: 1,
              }}
              interactive={false}
            />
            <CircleMarker
              center={center}
              radius={selected ? 10 : 8}
              pathOptions={{ color: '#ffffff', fillColor: color, fillOpacity: 1, weight: 3 }}
              eventHandlers={{ click: () => onSelectAlert(alert) }}
            >
              <Tooltip permanent direction="right" offset={[9, 0]} className="flood-depth-tooltip">
                {alert.depth}cm
              </Tooltip>
            </CircleMarker>
          </Fragment>
        )
      })}
    </OpenStreetMapView>
  )
}
