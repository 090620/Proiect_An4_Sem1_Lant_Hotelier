import { useState } from 'react';
import FormError from '../components/FormError.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { EmptyState, Loading } from '../components/StateMessage.jsx';
import { useApi } from '../hooks/useApi.js';
import { formatPrice } from '../lib/format.js';

export default function OffersPage() {
  const offersApi = useApi('/offers');
  const chainsApi = useApi('/chains');
  const [chainId, setChainId] = useState('');

  const loading = offersApi.loading || chainsApi.loading;
  const error = offersApi.error || chainsApi.error;
  const chains = chainsApi.data?.chains ?? [];
  const offers = (offersApi.data?.offers ?? []).filter(
    (offer) => !chainId || offer.chainId === Number(chainId),
  );

  return (
    <section>
      <PageHeader title="Oferte" subtitle="Reduceri și coduri promoționale ale lanțurilor." />
      <div className="toolbar">
        <select
          className="field"
          aria-label="Filtrează după lanț"
          value={chainId}
          onChange={(event) => setChainId(event.target.value)}
        >
          <option value="">Toate lanțurile</option>
          {chains.map((chain) => (
            <option key={chain.id} value={chain.id}>
              {chain.name}
            </option>
          ))}
        </select>
      </div>
      <FormError error={error} />
      {loading && !error && <Loading label="Se încarcă ofertele..." />}
      {!loading && !error && offers.length === 0 && <EmptyState>Nu există oferte.</EmptyState>}
      <div className="offer-grid">
        {offers.map((offer) => (
          <article key={offer.id} className="card offer-card">
            <div className="offer-top">
              <span className="badge badge-accent">{offer.chain?.name ?? 'Lanț hotelier'}</span>
              <span className="discount">-{offer.discountPercent}%</span>
            </div>
            <h2>{offer.title}</h2>
            {offer.description && <p className="muted">{offer.description}</p>}
            <div className="offer-prices">
              <span className="price-new">{formatPrice(offer.newPrice)}</span>
              <s className="price-old">{formatPrice(offer.oldPrice)}</s>
            </div>
            {offer.promoCode && (
              <p className="promo-code">
                Cod promoțional: <strong>{offer.promoCode}</strong>
              </p>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
