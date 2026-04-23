import { useState, useEffect } from 'react';
import TopBar from '../../components/layout/TopBar';
import api from '../../services/api';

const STATUT_COLORS: Record<string, string> = {
  BROUILLON: 'bg-slate-800 text-slate-400',
  ENVOYE: 'bg-blue-950 text-blue-400',
  ACCEPTE: 'bg-green-950 text-green-400',
  REFUSE: 'bg-red-950 text-red-400',
  EXPIRE: 'bg-orange-950 text-orange-400',
};

export default function Devis() {
  const [devis, setDevis] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [produits, setProduits] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ clientId: '', lignes: [{ produitId: '', quantite: 1 }] });

  useEffect(() => {
    fetchDevis();
    api.get('/clients').then(r => setClients(r.data)).catch(() => {});
    api.get('/produits').then(r => setProduits(r.data)).catch(() => {});
  }, []);

  const fetchDevis = () => {
    api.get('/devis').then(r => setDevis(r.data)).catch(() => setDevis([]));
  };

  const addLigne = () => setForm({ ...form, lignes: [...form.lignes, { produitId: '', quantite: 1 }] });
  const removeLigne = (i: number) => setForm({ ...form, lignes: form.lignes.filter((_, idx) => idx !== i) });
  const updateLigne = (i: number, key: string, value: any) => {
    const lignes = [...form.lignes];
    lignes[i] = { ...lignes[i], [key]: value };
    setForm({ ...form, lignes });
  };

  const handleSubmit = async () => {
    await api.post('/devis', form);
    setShowForm(false);
    setForm({ clientId: '', lignes: [{ produitId: '', quantite: 1 }] });
    fetchDevis();
  };

  const handleStatut = async (id: string, statut: string) => {
    await api.patch(`/devis/${id}`, { statut });
    fetchDevis();
  };

  const filtered = devis.filter(d =>
    (d.client?.user?.nom || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full">
      <TopBar title="Devis" />
      <div className="flex-1 overflow-y-auto p-6">

        <div className="flex items-center justify-between mb-6">
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher un devis..."
            className="bg-[#161b27] border border-[#2d3348] rounded-lg px-4 py-2 text-sm text-slate-300 w-72 focus:outline-none focus:border-indigo-500" />
          <button onClick={() => setShowForm(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm px-4 py-2 rounded-lg transition-colors">
            + Nouveau devis
          </button>
        </div>

        <div className="bg-[#161b27] border border-[#2d3348] rounded-xl overflow-hidden">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="border-b border-[#2d3348]">
                {['#', 'Client', 'Date', 'Montant TTC', 'Statut', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-[11px] text-slate-500 font-normal">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((d: any, i) => (
                <tr key={d.id} className="border-b border-[#1a2035] last:border-0 hover:bg-[#1a2035] transition-colors">
                  <td className="px-4 py-3 text-slate-500">#{String(i + 1).padStart(3, '0')}</td>
                  <td className="px-4 py-3 text-slate-200 font-medium">{d.client?.user?.nom} {d.client?.user?.prenom}</td>
                  <td className="px-4 py-3 text-slate-400">{d.dateDevis ? new Date(d.dateDevis).toLocaleDateString('fr-FR') : '—'}</td>
                  <td className="px-4 py-3 text-slate-300">
                    {d.lignes ? (d.lignes.reduce((sum: number, l: any) => sum + (l.quantite * l.prixUnitaireSnapshot), 0) * 1.2).toLocaleString() : '—'} MAD
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${STATUT_COLORS[d.statut] || 'bg-slate-800 text-slate-400'}`}>
                      {d.statut}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1 flex-wrap">
                      {d.statut === 'ENVOYE' && (
                        <>
                          <button onClick={() => handleStatut(d.id, 'ACCEPTE')} className="text-green-400 text-[10px] px-2 py-0.5 rounded border border-green-900 hover:border-green-700 transition-colors">Accepter</button>
                          <button onClick={() => handleStatut(d.id, 'REFUSE')} className="text-red-400 text-[10px] px-2 py-0.5 rounded border border-red-900 hover:border-red-700 transition-colors">Refuser</button>
                        </>
                      )}
                      {d.statut === 'BROUILLON' && (
                        <button onClick={() => handleStatut(d.id, 'ENVOYE')} className="text-blue-400 text-[10px] px-2 py-0.5 rounded border border-blue-900 hover:border-blue-700 transition-colors">Envoyer</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-slate-500 text-[12px]">Aucun devis trouvé</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-[#161b27] border border-[#2d3348] rounded-xl p-6 w-[560px] max-h-[90vh] overflow-y-auto">
            <h2 className="text-slate-200 font-semibold mb-4">Nouveau devis</h2>
            <div className="space-y-4">
              <div>
                <label className="text-[11px] text-slate-400 mb-1 block">Client</label>
                <select value={form.clientId} onChange={e => setForm({ ...form, clientId: e.target.value })}
                  className="w-full bg-[#0f1420] border border-[#2d3348] rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-indigo-500">
                  <option value="">Sélectionner un client</option>
                  {clients.map((c: any) => <option key={c.id} value={c.id}>{c.user?.nom} {c.user?.prenom}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[11px] text-slate-400 mb-2 block">Lignes de devis</label>
                {form.lignes.map((l, i) => (
                  <div key={i} className="flex gap-2 mb-2">
                    <select value={l.produitId} onChange={e => updateLigne(i, 'produitId', e.target.value)}
                      className="flex-1 bg-[#0f1420] border border-[#2d3348] rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-indigo-500">
                      <option value="">Produit</option>
                      {produits.map((p: any) => <option key={p.id} value={p.id}>{p.nom} — {p.prixUnitaire} MAD</option>)}
                    </select>
                    <input type="number" min={1} value={l.quantite} onChange={e => updateLigne(i, 'quantite', Number(e.target.value))}
                      className="w-20 bg-[#0f1420] border border-[#2d3348] rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-indigo-500" />
                    {form.lignes.length > 1 && (
                      <button onClick={() => removeLigne(i)} className="text-red-400 hover:text-red-300 text-[11px] px-2 rounded border border-red-900">✕</button>
                    )}
                  </div>
                ))}
                <button onClick={addLigne} className="text-indigo-400 text-[11px] hover:text-indigo-300 mt-1">+ Ajouter une ligne</button>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowForm(false)} className="flex-1 border border-[#2d3348] text-slate-400 text-sm py-2 rounded-lg hover:bg-[#1a2035] transition-colors">Annuler</button>
              <button onClick={handleSubmit} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-sm py-2 rounded-lg transition-colors">Créer devis</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}