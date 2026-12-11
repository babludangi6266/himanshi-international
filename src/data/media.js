import captions from './photos.json';
const files = import.meta.glob('../assets/photos/*.{jpg,jpeg,png,webp}', { eager: true, import: 'default' });
const byName = Object.fromEntries(Object.entries(files).map(([k, v]) => [k.split('/').pop().replace(/\.\w+$/, ''), v]));

export const photo = (slug, n = 1) => byName[`${slug}-${n}`];
export const caption = (slug, n = 1) => captions[slug]?.[n - 1]?.[1] ?? slug;
export const position = (slug, n = 1) => captions[slug]?.[n - 1]?.[2] ?? 'center';
