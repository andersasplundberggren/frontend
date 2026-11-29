import { LIGHT, DARK } from './map'
import { LS } from './storage'

// Kartbiblioteket (Mapbox GL, ungefär tre fjärdedelar av appens kod) laddas
// i en egen fil efter att appen visats, så att kodskärmen syns direkt även på
// en långsam anslutning. loadMap() startar laddningen en gång och ger kartan.

let promise = null

export function loadMap() {
  if (!promise) {
    promise = import('mapbox-gl').then(({ default: mapboxgl }) => {
      mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN
      window.mapboxgl = mapboxgl
      window.MAP = new mapboxgl.Map({
        container: 'map',
        style: LS.get('pp_dark') ? DARK : LIGHT,
        center: [14.52, 59.33],
        zoom: 13,
        // Upphovsrätten läggs till nedan, hopfälld till en liten ⓘ.
        attributionControl: false,
        // Skicka inga prestandamätningar till Mapbox. Kvar är bara det Mapbox
        // kräver för debitering (kartladdningar och antal användare per månad).
        performanceMetricsCollection: false,
      })
      // Mapbox och OpenStreetMap kräver att upphovsrätten syns på kartan.
      window.MAP.addControl(new mapboxgl.AttributionControl({ compact: true }), 'bottom-right')
      return window.MAP
    })
    // Misslyckas laddningen (till exempel utan täckning) går det att försöka igen.
    promise.catch(() => { promise = null })
  }
  return promise
}
