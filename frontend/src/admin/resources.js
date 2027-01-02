import { formatDateTime, formatPrice } from '../lib/format.js';
import { fromLocalInput, toLocalInput } from '../lib/datetime.js';

// Camp optional: text gol -> null, ca API-ul sa goleasca valoarea.
const optional = (value) => {
  const text = String(value ?? '').trim();
  return text === '' ? null : text;
};
const text = (value) => String(value ?? '').trim();
const number = (value) => Number(value);
const orEmpty = (value) => (value === null || value === undefined ? '' : String(value));

// Descrierea fiecarei resurse administrabile: de aici se construiesc tabelul si formularul.
//  - singular / definite / gender: pentru texte corecte gramatical (ex. "Am adăugat camera.")
//  - path: adresa din API; listKey: cheia din raspunsul listei
//  - fields: campurile formularului; toPayload: corpul trimis la API
//  - columns: coloanele tabelului (refs = { chains, hotels } pentru a afisa nume in loc de id)
export const RESOURCES = {
  chains: {
    title: 'Lanțuri hoteliere',
    singular: 'lanț',
    gender: 'm',
    definite: 'lanțul',
    path: '/chains',
    listKey: 'chains',
    fields: [
      { name: 'name', label: 'Nume', type: 'text', required: true, maxLength: 100 },
      { name: 'description', label: 'Descriere', type: 'textarea', maxLength: 1000 },
    ],
    columns: [
      { label: 'Nume', value: (item) => item.name },
      { label: 'Descriere', value: (item) => item.description ?? '–' },
    ],
    initial: () => ({ name: '', description: '' }),
    fromItem: (item) => ({ name: item.name, description: orEmpty(item.description) }),
    toPayload: (v) => ({ name: text(v.name), description: optional(v.description) }),
  },

  hotels: {
    title: 'Hoteluri',
    singular: 'hotel',
    gender: 'm',
    definite: 'hotelul',
    path: '/hotels',
    listKey: 'hotels',
    fields: [
      { name: 'name', label: 'Nume', type: 'text', required: true, maxLength: 100 },
      { name: 'chainId', label: 'Lanț', type: 'select', optionsFrom: 'chains', required: true },
      { name: 'city', label: 'Oraș', type: 'text', required: true, maxLength: 100 },
      { name: 'country', label: 'Țară', type: 'text', required: true, maxLength: 100 },
      { name: 'address', label: 'Adresă', type: 'text', required: true, maxLength: 200 },
      { name: 'description', label: 'Descriere', type: 'textarea', maxLength: 1000 },
    ],
    columns: [
      { label: 'Nume', value: (item) => item.name },
      { label: 'Oraș', value: (item) => item.city },
      { label: 'Lanț', value: (item, refs) => refs.chainName(item.chainId) },
    ],
    initial: () => ({
      name: '',
      chainId: '',
      city: '',
      country: 'România',
      address: '',
      description: '',
    }),
    fromItem: (item) => ({
      name: item.name,
      chainId: String(item.chainId),
      city: item.city,
      country: item.country,
      address: item.address,
      description: orEmpty(item.description),
    }),
    toPayload: (v) => ({
      name: text(v.name),
      chainId: number(v.chainId),
      city: text(v.city),
      country: text(v.country),
      address: text(v.address),
      description: optional(v.description),
    }),
  },

  rooms: {
    title: 'Camere',
    singular: 'cameră',
    gender: 'f',
    definite: 'camera',
    path: '/rooms',
    listKey: 'rooms',
    fields: [
      { name: 'hotelId', label: 'Hotel', type: 'select', optionsFrom: 'hotels', required: true },
      { name: 'type', label: 'Tip cameră', type: 'text', required: true, maxLength: 50 },
      {
        name: 'price',
        label: 'Preț pe noapte (RON)',
        type: 'number',
        step: '0.01',
        min: '0.01',
        required: true,
      },
      { name: 'description', label: 'Descriere', type: 'textarea', maxLength: 1000 },
    ],
    columns: [
      { label: 'Hotel', value: (item, refs) => refs.hotelName(item.hotelId) },
      { label: 'Tip', value: (item) => item.type },
      { label: 'Preț / noapte', value: (item) => formatPrice(item.price) },
    ],
    initial: () => ({ hotelId: '', type: '', price: '', description: '' }),
    fromItem: (item) => ({
      hotelId: String(item.hotelId),
      type: item.type,
      price: String(item.price),
      description: orEmpty(item.description),
    }),
    toPayload: (v) => ({
      hotelId: number(v.hotelId),
      type: text(v.type),
      price: number(v.price),
      description: optional(v.description),
    }),
  },

  services: {
    title: 'Servicii',
    singular: 'serviciu',
    gender: 'm',
    definite: 'serviciul',
    path: '/services',
    listKey: 'services',
    fields: [
      { name: 'name', label: 'Nume', type: 'text', required: true, maxLength: 100 },
      { name: 'chainId', label: 'Lanț', type: 'select', optionsFrom: 'chains', required: true },
      {
        name: 'price',
        label: 'Preț (RON, gol = gratuit)',
        type: 'number',
        step: '0.01',
        min: '0.01',
      },
      { name: 'icon', label: 'Iconiță (opțional)', type: 'text', maxLength: 50 },
      { name: 'description', label: 'Descriere', type: 'textarea', maxLength: 1000 },
      {
        name: 'hotelIds',
        label: 'Hoteluri care oferă serviciul',
        type: 'hotels',
        dependsOn: 'chainId',
      },
    ],
    columns: [
      { label: 'Serviciu', value: (item) => item.name },
      { label: 'Lanț', value: (item, refs) => refs.chainName(item.chainId) },
      { label: 'Preț', value: (item) => (item.price ? formatPrice(item.price) : 'gratuit') },
      {
        label: 'Hoteluri',
        value: (item) => item.hotels?.map((hotel) => hotel.name).join(', ') || '–',
      },
    ],
    initial: () => ({ name: '', chainId: '', price: '', icon: '', description: '', hotelIds: [] }),
    fromItem: (item) => ({
      name: item.name,
      chainId: String(item.chainId),
      price: item.price ? String(item.price) : '',
      icon: orEmpty(item.icon),
      description: orEmpty(item.description),
      hotelIds: (item.hotels ?? []).map((hotel) => hotel.id),
    }),
    toPayload: (v) => ({
      name: text(v.name),
      chainId: number(v.chainId),
      price: optional(v.price) === null ? null : number(v.price),
      icon: optional(v.icon),
      description: optional(v.description),
      hotelIds: v.hotelIds,
    }),
  },

  offers: {
    title: 'Oferte',
    singular: 'ofertă',
    gender: 'f',
    definite: 'oferta',
    path: '/offers',
    listKey: 'offers',
    fields: [
      { name: 'title', label: 'Titlu', type: 'text', required: true, maxLength: 100 },
      { name: 'chainId', label: 'Lanț', type: 'select', optionsFrom: 'chains', required: true },
      {
        name: 'oldPrice',
        label: 'Preț vechi (RON)',
        type: 'number',
        step: '0.01',
        min: '0.01',
        required: true,
      },
      {
        name: 'discountPercent',
        label: 'Reducere (%)',
        type: 'number',
        step: '1',
        min: '1',
        max: '99',
        required: true,
      },
      { name: 'promoCode', label: 'Cod promoțional (opțional)', type: 'text', maxLength: 20 },
      { name: 'description', label: 'Descriere', type: 'textarea', maxLength: 1000 },
    ],
    hint: 'Prețul nou se calculează automat din prețul vechi și procent.',
    columns: [
      { label: 'Titlu', value: (item) => item.title },
      { label: 'Lanț', value: (item, refs) => refs.chainName(item.chainId) },
      { label: 'Reducere', value: (item) => `-${item.discountPercent}%` },
      { label: 'Preț nou', value: (item) => formatPrice(item.newPrice) },
      { label: 'Cod', value: (item) => item.promoCode ?? '–' },
    ],
    initial: () => ({
      title: '',
      chainId: '',
      oldPrice: '',
      discountPercent: '',
      promoCode: '',
      description: '',
    }),
    fromItem: (item) => ({
      title: item.title,
      chainId: String(item.chainId),
      oldPrice: String(item.oldPrice),
      discountPercent: String(item.discountPercent),
      promoCode: orEmpty(item.promoCode),
      description: orEmpty(item.description),
    }),
    toPayload: (v) => ({
      title: text(v.title),
      chainId: number(v.chainId),
      oldPrice: number(v.oldPrice),
      discountPercent: number(v.discountPercent),
      promoCode: optional(v.promoCode),
      description: optional(v.description),
    }),
  },

  events: {
    title: 'Evenimente',
    singular: 'eveniment',
    gender: 'm',
    definite: 'evenimentul',
    path: '/events',
    listKey: 'events',
    fields: [
      { name: 'title', label: 'Titlu', type: 'text', required: true, maxLength: 150 },
      { name: 'chainId', label: 'Lanț', type: 'select', optionsFrom: 'chains', required: true },
      { name: 'startsAt', label: 'Data și ora', type: 'datetime', required: true },
      { name: 'location', label: 'Locație (opțional)', type: 'text', maxLength: 200 },
      { name: 'description', label: 'Descriere', type: 'textarea', maxLength: 2000 },
    ],
    columns: [
      { label: 'Titlu', value: (item) => item.title },
      { label: 'Lanț', value: (item, refs) => refs.chainName(item.chainId) },
      { label: 'Data', value: (item) => formatDateTime(item.startsAt) },
      { label: 'Locație', value: (item) => item.location ?? '–' },
    ],
    initial: () => ({ title: '', chainId: '', startsAt: '', location: '', description: '' }),
    fromItem: (item) => ({
      title: item.title,
      chainId: String(item.chainId),
      startsAt: toLocalInput(item.startsAt),
      location: orEmpty(item.location),
      description: orEmpty(item.description),
    }),
    toPayload: (v) => ({
      title: text(v.title),
      chainId: number(v.chainId),
      startsAt: fromLocalInput(v.startsAt),
      location: optional(v.location),
      description: optional(v.description),
    }),
  },

  gallery: {
    title: 'Galerie',
    singular: 'imagine',
    gender: 'f',
    definite: 'imaginea',
    path: '/gallery',
    listKey: 'images',
    fields: [
      { name: 'hotelId', label: 'Hotel', type: 'select', optionsFrom: 'hotels', required: true },
      { name: 'imageName', label: 'Nume imagine', type: 'text', required: true, maxLength: 100 },
      {
        name: 'imagePath',
        label: 'Calea imaginii',
        type: 'text',
        required: true,
        maxLength: 500,
        placeholder: '/images/hotel.jpg sau https://...',
      },
    ],
    columns: [
      { label: 'Hotel', value: (item, refs) => refs.hotelName(item.hotelId) },
      { label: 'Nume', value: (item) => item.imageName },
      { label: 'Cale', value: (item) => item.imagePath },
    ],
    initial: () => ({ hotelId: '', imageName: '', imagePath: '' }),
    fromItem: (item) => ({
      hotelId: String(item.hotelId),
      imageName: item.imageName,
      imagePath: item.imagePath,
    }),
    toPayload: (v) => ({
      hotelId: number(v.hotelId),
      imageName: text(v.imageName),
      imagePath: text(v.imagePath),
    }),
  },
};

// Acordul in gen: acest lanț / această cameră, niciun hotel / nicio ofertă.
export const demonstrative = (resource) => (resource.gender === 'f' ? 'această' : 'acest');
export const none = (resource) => (resource.gender === 'f' ? 'nicio' : 'niciun');
export const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

export const RESOURCE_KEYS = Object.keys(RESOURCES);
