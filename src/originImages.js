const originImages = [
  { match: ['guji','borena','bale'], image: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1200&q=85' },
  { match: ['sidama','sidamo'], image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=85' },
  { match: ['yirgacheffe','gedeo'], image: 'https://images.unsplash.com/photo-1511537190424-bbbab87ac5eb?auto=format&fit=crop&w=1200&q=85' },
  { match: ['limu','jimma','kaffa','bench'], image: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1200&q=85' },
  { match: ['harar','hararghe'], image: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=85' },
];
export function getOriginImage(name) {
  const value = String(name || '').toLowerCase();
  return originImages.find((entry) => entry.match.some((part) => value.includes(part)))?.image || 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1200&q=85';
}
