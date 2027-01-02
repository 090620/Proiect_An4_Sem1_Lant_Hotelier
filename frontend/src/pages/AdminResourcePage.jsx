import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { RESOURCES, demonstrative, none } from '../admin/resources.js';
import AdminForm from '../components/AdminForm.jsx';
import FormError from '../components/FormError.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { EmptyState, Loading } from '../components/StateMessage.jsx';
import { useApi } from '../hooks/useApi.js';

export default function AdminResourcePage() {
  const { resource: key } = useParams();
  const resource = RESOURCES[key];

  if (!resource) {
    return (
      <section>
        <PageHeader title="Pagină inexistentă" />
        <Link to="/admin" className="back-link">
          ← Administrare
        </Link>
      </section>
    );
  }
  // `key` reseteaza starea (formular deschis, erori) la trecerea de la o resursa la alta.
  return <ResourceManager key={key} resource={resource} />;
}

function ResourceManager({ resource }) {
  const listApi = useApi(resource.path);
  const chainsApi = useApi('/chains');
  const hotelsApi = useApi('/hotels');
  // null = formular inchis, 'new' = adaugare, altfel obiectul modificat
  const [editing, setEditing] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [notice, setNotice] = useState('');

  const items = listApi.data?.[resource.listKey] ?? [];
  const chains = chainsApi.data?.chains ?? [];
  const hotels = hotelsApi.data?.hotels ?? [];
  const refs = {
    chains,
    hotels,
    chainName: (id) => chains.find((chain) => chain.id === id)?.name ?? '–',
    hotelName: (id) => hotels.find((hotel) => hotel.id === id)?.name ?? '–',
  };
  const loading = listApi.loading || chainsApi.loading || hotelsApi.loading;
  const error = listApi.error || chainsApi.error || hotelsApi.error;

  async function save(payload) {
    if (editing === 'new') {
      await api(resource.path, { method: 'POST', body: payload });
      setNotice(`Am adăugat ${resource.definite}.`);
    } else {
      await api(`${resource.path}/${editing.id}`, { method: 'PUT', body: payload });
      setNotice('Modificările au fost salvate.');
    }
    setEditing(null);
    listApi.reload();
    // Listele de lanturi si hoteluri alimenteaza campurile de selectie, deci se reincarca si ele.
    chainsApi.reload();
    hotelsApi.reload();
  }

  async function remove(item) {
    if (!window.confirm(`Sigur vrei să ștergi ${demonstrative(resource)} ${resource.singular}?`)) {
      return;
    }
    setActionError(null);
    setNotice('');
    try {
      await api(`${resource.path}/${item.id}`, { method: 'DELETE' });
      setNotice(`Am șters ${resource.definite}.`);
      listApi.reload();
      chainsApi.reload();
      hotelsApi.reload();
    } catch (err) {
      setActionError(err);
    }
  }

  return (
    <section>
      <Link to="/admin" className="back-link">
        ← Administrare
      </Link>
      <div className="admin-head">
        <PageHeader title={resource.title} />
        {!editing && !loading && (
          <button
            type="button"
            className="button button-accent"
            onClick={() => {
              setNotice('');
              setEditing('new');
            }}
          >
            Adaugă {resource.singular}
          </button>
        )}
      </div>

      {notice && !editing && <p className="form-success">{notice}</p>}
      <FormError error={error} />
      <FormError error={actionError} />
      {loading && !error && <Loading />}

      {editing && (
        <AdminForm
          key={editing === 'new' ? 'new' : editing.id}
          resource={resource}
          editing={editing !== 'new'}
          initialValues={editing === 'new' ? resource.initial() : resource.fromItem(editing)}
          references={refs}
          onSubmit={save}
          onCancel={() => setEditing(null)}
        />
      )}

      {!loading && !error && items.length === 0 && (
        <EmptyState>
          Nu există {none(resource)} {resource.singular}.
        </EmptyState>
      )}
      {items.length > 0 && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                {resource.columns.map((column) => (
                  <th key={column.label}>{column.label}</th>
                ))}
                <th aria-label="Acțiuni" />
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  {resource.columns.map((column) => (
                    <td key={column.label}>{column.value(item, refs)}</td>
                  ))}
                  <td>
                    <div className="row-actions">
                      <button
                        type="button"
                        className="button button-outline"
                        onClick={() => {
                          setNotice('');
                          setEditing(item);
                        }}
                      >
                        Modifică
                      </button>
                      <button
                        type="button"
                        className="button button-danger"
                        onClick={() => remove(item)}
                      >
                        Șterge
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
