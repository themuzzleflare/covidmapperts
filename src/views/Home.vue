<!-- Copyright © 2021-2022 Paul Tavitian -->

<template>
  <div class="home">
    <div id="map"/>
    <button id="homeButton" @click="homeButtonClicked">
      <font-awesome-icon :icon="['fas', 'home']"/>
    </button>
    <div id="risk-legend" class="legend">
      <h4>Risk</h4>
      <div><span style="background-color: limegreen"></span>Very Low</div>
      <div><span style="background-color: blue"></span>Low</div>
      <div><span style="background-color: yellow"></span>Medium</div>
      <div><span style="background-color: red"></span>High</div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';

import mapboxgl, { EventData, LngLatBoundsLike } from 'mapbox-gl';
import MapboxGeocoder from '@mapbox/mapbox-gl-geocoder';
import { MapboxInfoBoxControl } from 'mapbox-gl-infobox';
import { GeoJsonProperties } from 'geojson';
import { library } from '@fortawesome/fontawesome-svg-core';
import { faHome } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';

library.add(faHome);

export default defineComponent({
  name: 'Home',
  components: { FontAwesomeIcon },
  data() {
    return {
      map: {} as mapboxgl.Map,
      hoveredLgaId: undefined,
      accessToken:
        'pk.eyJ1IjoidGhlbXV6emxlZmxhcmUiLCJhIjoiY2tzY2ZhdHd5MGc2NTJ1cGkzYzZpN255YSJ9.lqNNVVAqWI6rTyv-30NlPg',
      NSW_BOUNDS: [
        [140, -38],
        [157, -27],
      ] as LngLatBoundsLike,
    };
  },
  methods: {
    configureMap() {
      mapboxgl.accessToken = this.accessToken;

      this.map = new mapboxgl.Map({
        container: 'map',
        style: 'mapbox://styles/themuzzleflare/ckw2rrzzx8u2j14nxn8vy121v',
        zoom: 0,
        center: [150.91, -33.3],
        pitchWithRotate: false,
        dragRotate: false,
        maxBounds: this.NSW_BOUNDS,
        attributionControl: false,
      });

      const layerId = 'lga-fill';

      const formatter = (properties: GeoJsonProperties): string => (properties
        ? `<b>LGA:</b> ${properties.lgaName}`
        + `<br> <b>Weekly Case Count:</b> ${properties.weeklyCaseCount}`
        + `<br> <b>% Population Fully Vaccinated:</b> ${properties.percPopFullyVaccinated}`
        : '');

      this.map.addControl(
        new MapboxInfoBoxControl({
          layerId,
          formatter,
        }),
      );

      this.map.addControl(
        new MapboxGeocoder({
          accessToken: mapboxgl.accessToken,
          zoom: 0,
          countries: 'au',
          placeholder: 'Search Postcode, Suburb',
          bbox: [139.965, -38.03, 155.258, -27.839],
          types: 'locality, postcode',
          limit: 10,
          marker: {
            color: 'black',
          } as unknown as mapboxgl.Marker,
          filter(item) {
            return item.context.some((i) => (
              i.id.split('.').shift() === 'region'
              && i.text === 'New South Wales'
            ));
          },
          mapboxgl: mapboxgl as unknown as mapboxgl.Map,
        }),
      );

      this.map.addControl(
        new mapboxgl.NavigationControl({ showCompass: false }),
      );

      this.initHomeButton();

      this.map.on('load', () => {
        this.map.addSource('lgas', {
          type: 'geojson',
          data: 'https://api.covidmapper.tavitian.net.au/api/lgas',
        });

        this.map.addLayer(
          {
            id: 'lga-outline',
            type: 'line',
            source: 'lgas',
            layout: {},
            paint: {
              'line-color': 'black',
              'line-width': 1,
            },
          },
          'admin-1-boundary-bg',
        );

        this.map.addLayer(
          {
            id: 'lga-fill',
            type: 'fill',
            source: 'lgas',
            layout: {},
            paint: {
              'fill-color': [
                'match',
                ['get', 'risk'],
                1,
                'blue',
                2,
                'yellow',
                3,
                'red',
                'limegreen',
              ],
              'fill-outline-color': 'black',
              'fill-opacity': [
                'case',
                ['boolean', ['feature-state', 'hover'], false],
                0.8,
                0.5,
              ],
            },
          },
          'admin-1-boundary-bg',
        );

        this.map.on('mousemove', 'lga-fill', (ev: EventData) => {
          if (ev.features.length > 0) {
            if (this.hoveredLgaId !== undefined) {
              this.map.setFeatureState(
                { source: 'lgas', id: this.hoveredLgaId },
                { hover: false },
              );
            }
            this.hoveredLgaId = ev.features[0].id;
            this.map.setFeatureState(
              { source: 'lgas', id: this.hoveredLgaId },
              { hover: true },
            );
          }
        });

        this.map.on('mouseenter', 'lga-fill', () => {
          this.map.getCanvas().style.cursor = 'pointer';
        });

        this.map.on('mouseleave', 'lga-fill', () => {
          this.map.getCanvas().style.cursor = '';
          if (this.hoveredLgaId !== undefined) {
            this.map.setFeatureState(
              { source: 'lgas', id: this.hoveredLgaId },
              { hover: false },
            );
          }
          this.hoveredLgaId = undefined;
        });
      });
    },
    initHomeButton() {
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      const navigationControl = document.querySelector(
        '.mapboxgl-ctrl-top-right .mapboxgl-ctrl-group',
      )!;
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      const homeButton = document.getElementById('homeButton')!;
      navigationControl.appendChild(homeButton);
    },
    homeButtonClicked() {
      this.map.fitBounds(this.NSW_BOUNDS);
    },
  },
  mounted() {
    this.configureMap();
  },
});
</script>

<style lang="scss">
@import "~mapbox-gl/dist/mapbox-gl.css";
@import "~@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";
@import "~mapbox-gl-infobox/styles.css";
@import url("https://fonts.googleapis.com/css2?family=Rubik:ital,wght@0,400;0,700;1,400;1,700&display=swap");

#map {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  width: 100%;
}

.mapboxgl-info-box-ctrl {
  padding: 10px;
  border-radius: 3px !important;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1) !important;
  font-family: "Rubik", sans-serif;
}

.mapboxgl-ctrl-geocoder--input {
  font-size: small;
}

.mapboxgl-ctrl-logo {
  display: none !important;
}

.legend {
  background-color: white;
  border-radius: 3px;
  bottom: 30px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  font-family: "Rubik", sans-serif;
  padding: 10px;
  position: absolute;
  right: 10px;
  z-index: 1;
}

.legend h4 {
  margin: 0 0 10px;
}

.legend div span {
  border-radius: 50%;
  display: inline-block;
  height: 10px;
  margin-right: 5px;
  width: 10px;
}
</style>
