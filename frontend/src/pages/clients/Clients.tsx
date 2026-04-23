import { useState, useEffect } from 'react';
import TopBar from '../../components/layout/TopBar';
import api from '../../services/api';

export default function Clients() {
  const [clients, setClients] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [form, setForm] = useState({ nom: '', prenom: '', email: '', telephone: '', type: 'PARTICULIER', statut: 'ACTIF' });

  useEffect(() => { fetchClients(); }, []);

  const fetchClients = () => {
    api.get('/clients').then(r => setClients(r.data)).catch(() => setClients([]));
  };

  const handleSubmit = async () => {
    if (selected) {
      await api.patch(`/clients/${selected.id}`, form);
    } else {
      await api.post('/clients', form);
    }
    setShowForm(false);
    setSelected(null);
    setForm({ nom: '', prenom: '', email: '', telephone: '', type: 'PARTICULIER', statut: 'ACTIF' });
    fetchClients();
  };

  const handleEdit = (c: any) => {
    setSelected(c);
    setForm({ nom: c.user?.nom || '', prenom: c.user?.prenom || '', email: c.user?.email || '', telephone: c.telephone || '', type: c.type || 'PARTICULIER', statut: c.statut || 'ACTIF' });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer ce client ?')) return;
    await api.delete(`/clients/${id}`);
    fetchClients();
  };

  const filtered = clients.filter(c => {
    const nom = (c.user?.nom || '') + ' ' + (c.user?.prenom || '') + ' ' + (c.user?.email || '');
    return nom.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="flex flex-col h-full">
      <TopBar title="Clients" />
      <div className="flex-1 overflow-y-auto p-6">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher un client..."
            className="bg-[#161b27] border border-[#2d3348] rounded-lg px-4 py-2 text-sm text-slate-300 w-72 focus:outline-none focus:border-indigo-500"
          />
          <button
            onClick={() => { setSelected(null); setForm({ nom: '', prenom: '', email: '', telephone: '', type: 'PARTICULIER', statut: 'ACTIF' }); setShowForm(true); }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm px-4 py-2 rounded-lg transition-colors"
          >
            + Ajouter client
          </button>
        </div>

        {/* Table */}
        <div className="bg-[#161b27] border border-[#2d3348] rounded-xl overflow-hidden">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="border-b border-[#2d3348]">
                {['Nom', 'Email', 'Téléphone', 'Type', 'Statut', 'Date inscription', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-[11px] text-slate-500 font-normal">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((c: any) => (
                <tr key={c.id} className="border-b border-[#1a2035] last:border-0 hover:bg-[#1a2035] transition-colors">
                  <td className="px-4 py-3 text-slate-200 font-medium">{c.user?.nom} {c.user?.prenom}</td>
                  <td className="px-4 py-3 text-slate-400">{c.user?.email}</td>
                  <td className="px-4 py-3 text-slate-400">{c.telephone || '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${c.type === 'PROFESSIONNEL' ? 'bg-blue-950 text-blue-400' : 'bg-slate-800 text-slate-400'}`}>
                      {c.type}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${c.statut === 'ACTIF' ? 'bg-green-950 text-green-400' : 'bg-red-950 text-red-400'}`}>
                      {c.statut}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-400">
                    {c.dateInscription ? new Date(c.dateInscription).toLocaleDateString('fr-FR') : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(c)} className="text-indigo-400 hover:text-indigo-300 text-[11px] px-2 py-1 rounded border border-indigo-900 hover:border-indigo-700 transition-colors">Modifier</button>
                      <button onClick={() => handleDelete(c.id)} className="text-red-400 hover:text-red-300 text-[11px] px-2 py-1 rounded border border-red-900 hover:border-red-700 transition-colors">Supprimer</button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-500 text-[12px]">Aucun client trouvé</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-[#161b27] border border-[#2d3348] rounded-xl p-6 w-[480px] max-h-[90vh] overflow-y-auto">
            <h2 className="text-slate-200 font-semibold mb-4">{selected ? 'Modifier client' : 'Nouveau client'}</h2>
            <div className="space-y-3">
              {[
                { label: 'Nom', key: 'nom' },
                { label: 'Prénom', key: 'prenom' },
                { label: 'Email', key: 'email' },
                { label: 'Téléphone', key: 'telephone' },
              ].map(({ label, key }) => (
                <div key={key}>
                  <label className="text-[11px] text-slate-400 mb-1 block">{label}</label>
                  <input
                    value={(form as any)[key]}
                    onChange={e => setForm({ ...form, [key]: e.target.value })}
                    className="w-full bg-[#0f1420] border border-[#2d3348] rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              ))}
              <div>
                <label className="text-[11px] text-slate-400 mb-1 block">Type</label>
                <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}
                  className="w-full bg-[#0f1420] border border-[#2d3348] rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-indigo-500">
                  <option value="PARTICULIER">Particulier</option>
                  <option value="PROFESSIONNEL">Professionnel</option>
                </select>
              </div>
              <div>
                <label className="text-[11px] text-slate-400 mb-1 block">Statut</label>
                <select value={form.statut} onChange={e => setForm({ ...form, statut: e.target.value })}
                  className="w-full bg-[#0f1420] border border-[#2d3348] rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-indigo-500">
                  <option value="ACTIF">Actif</option>
                  <option value="INACTIF">Inactif</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowForm(false)} className="flex-1 border border-[#2d3348] text-slate-400 text-sm py-2 rounded-lg hover:bg-[#1a2035] transition-colors">Annuler</button>
              <button onClick={handleSubmit} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-sm py-2 rounded-lg transition-colors">
                {selected ? 'Modifier' : 'Créer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}