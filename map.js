  // Leaflet map (centered on Center City Philadelphia)
  (function initMap(){
    const el = document.getElementById('leafletMap');
    if (!el || typeof L === 'undefined') return;

    const centerCity = [39.9526, -75.1652];

    const map = L.map('leafletMap', {
      scrollWheelZoom: false,
      zoomSnap: 0.25,
      zoomDelta: 0.25,
      zoomControl: false,
      attributionControl: true,
    }).setView(centerCity, 12.5);

    // Put zoom controls top-right to keep the page's left rail clean
    L.control.zoom({ position: 'topright' }).addTo(map);

    // OSM-derived grayscale basemap, minimal labels (CARTO light_nolabels)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png', {
      subdomains: 'abcd',
      maxZoom: 20,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, &copy; <a href="https://carto.com/attributions">CARTO</a>'
    }).addTo(map);

    // Custom label pane (so labels sit above vectors but below pins/tooltips)
    map.createPane('labelPane');
    map.getPane('labelPane').style.zIndex = 450;

    const makeTextLabel = (text, className = 'mapLabel') => L.divIcon({
      className,
      html: text,
      iconSize: null,
    });

    // Minimal context labels (avoid clutter)
    const contextLabels = [
      { text: 'Philadelphia',        latlng: [39.9526, -75.1652], cls: 'mapLabel mapLabel--city' },
      { text: 'North Philadelphia',  latlng: [39.9950, -75.1540], cls: 'mapLabel mapLabel--region' },
      { text: 'West Philadelphia',   latlng: [39.9580, -75.2240], cls: 'mapLabel mapLabel--region' },
      { text: 'South Philadelphia',  latlng: [39.9150, -75.1650], cls: 'mapLabel mapLabel--region' },
      { text: 'Camden',              latlng: [39.9445, -75.1196], cls: 'mapLabel mapLabel--region' },
    ];

    contextLabels.forEach((l) => {
      L.marker(l.latlng, {
        icon: makeTextLabel(l.text, l.cls),
        pane: 'labelPane',
        interactive: false,
        keyboard: false,
      }).addTo(map);
    });

    const scrollToTarget = (selector) => {
      const target = document.querySelector(selector);
      if (!target) return;
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    // Properties (driven by data/properties.js)
    const props = (window.BYRNE_PROPERTIES || []).map((p) => ({
      id: p.sectionId,
      label: p.address,
      latlng: p.latlng,
    }));

    // Use a corrected icon so the tooltip tip is centered over the pin.
    const pinIcon = new L.Icon.Default({
      popupAnchor: [0, -34],
      tooltipAnchor: [0, -28],
    });

    props.forEach((p) => {
      const m = L.marker(p.latlng, { title: p.label, icon: pinIcon }).addTo(map);
      m.bindTooltip(p.label, { direction: 'top', offset: [0, -8], opacity: 0.9 });
      m.on('click', () => scrollToTarget('#' + p.id));
    });
  })();
