function coordinates(gps) {
  if (!Array.isArray(gps) || gps.length !== 2 || !gps.every(Number.isFinite)) return '';
  const [lat, lon] = gps;
  return Math.abs(lat) <= 90 && Math.abs(lon) <= 180 ? gps.join(',') : '';
}

function drivingLinks(gps, address) {
  const point = coordinates(gps);
  const target = point || address?.trim();
  if (!target) return null;

  const links = document.createElement('div');
  links.className = 'directions';
  const destination = encodeURIComponent(target);
  const urls = {
    Waze: 'https://www.waze.com/ul?' + (point ? 'll=' : 'q=') + destination + '&navigate=yes',
    'Google Maps': 'https://www.google.com/maps/dir/?api=1&destination=' + destination + '&travelmode=driving&dir_action=navigate'
  };
  for (const [label, url] of Object.entries(urls)) {
    const link = document.createElement('a');
    link.textContent = label;
    link.href = url;
    links.append(link);
  }
  return links;
}

function renderDirections(config) {
  const venue = document.querySelector('.venue');
  const address = venue.querySelector('address').textContent;
  const venueLinks = drivingLinks(config.venue, address);
  document.querySelector('#venue-route').replaceChildren(venueLinks);

  const parking = coordinates(config.parking);
  document.querySelector('#parking-route').replaceChildren(
    parking ? drivingLinks(config.parking) : venueLinks.cloneNode(true)
  );
  document.querySelector('[data-text="parkingPending"]').hidden = Boolean(parking);

  const hotels = document.querySelector('#hotels');
  hotels.replaceChildren();
  for (const hotel of config.hotels) {
    const links = drivingLinks(hotel.gps, hotel.address);
    if (!hotel.name || !links) continue;
    const block = document.createElement('div');
    block.className = 'destination';
    const name = document.createElement('strong');
    name.textContent = hotel.name;
    block.append(name);
    if (hotel.address) {
      const location = document.createElement('address');
      location.textContent = hotel.address;
      block.append(location);
    }
    block.append(links);
    hotels.append(block);
  }
  document.querySelector('[data-text="stayInfo"]').hidden = hotels.childElementCount > 0;
}

renderDirections(pins);
