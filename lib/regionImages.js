const regionImages = {
  Europe: '/images/london.jpg',
  Asia: '/images/tokyo.jpg',
  'North America': '/images/newyork.jpg',
  MENA: '/images/dubai.jpg',
  'Middle East': '/images/dubai.jpg',
  Africa: '/images/africa.jpg',
  'South America': '/images/south-america.jpg',
  Oceania: '/images/sydney.jpg',
  Global: '/images/world-map.jpg',
}

export const getRegionImage = (name) => regionImages[name] || regionImages.Global
