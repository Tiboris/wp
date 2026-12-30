// GPS format: [latitude, longitude] in decimal degrees. Leave unknown pins null.
// Hotels can use an address, GPS, or both. GPS takes priority.
const pins = {
  venue: [49.8674327, 18.2656791],
  parking: [49.8677229, 18.2632598],
  hotels: [
    { name: 'Apartmány Liběna v ředitelské vilce', gps: [49.868159, 18.2631974] },
    { name: 'Green Hotel', gps: [49.867165, 18.253088] }
  ]
};
