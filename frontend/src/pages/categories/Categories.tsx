import { useState, useEffect } from 'react';
import TopBar from '../../components/layout/TopBar';
import api from '../../services/api';

export default function Categories() {
  const [categories, setCategories] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [form, setForm] = useState({ libelle: '', description: '' });

  useEffect(() => { fetchCategories(); }, []);

  const fetchCategories = () => {
    api.get('/categories').then(r => setCategories(r.data)).catch(() => setCategories([]));
  };

  const handleSubmit = async () => {
    if (selected) {
      await api.patch(`/categories/${selected.id}`, form);
    } else {
      await api.post('/categories', form);
    }
    setShowForm(false);
    setSelected(null);
    setForm({ libelle: '', description: '' });
    fetchCategories();
  };

  const handleEdit = (c: any) => {
    setSelected(c);
    setForm({ libelle: c.libelle || '', description: c.description || '' });
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Supprimer cette catégorie ?')) return;
    await api.delete(`/categories/${id}`);
    fetchCategories();
  };

  const filtered = categories.filter(c =>
    c.libelle?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full">
      <TopBar title="Catégories" />
      <div className="flex-1 overflow-y-auto p-6">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher une catégorie..."
            className="bg-[#161b27] border border-[#2d3348] rounded-lg px-4 py-2 text-sm text-slate-300 w-72 focus:outline-none focus:border-indigo-500"
          />
          <button
            onClick={() => { setSelected(null); setForm({ libelle: '', description: '' }); setShowForm(true); }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm px-4 py-2 rounded-lg transition-colors"
          >
            + Ajouter catégorie
          </button>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((c: any) => (
            <div key={c.id} className="bg-[#161b27] border border-[#2d3348] rounded-xl p-4 hover:border-indigo-800 transition-colors">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="text-slate-200 font-medium text-sm">{c.libelle}</h3>
                  <p className="text-slate-500 text-[11px] mt-1">{c.description || 'Aucune description'}</p>
                </div>
                <span className="bg-indigo-950 text-indigo-400 text-[10px] px-2 py-0.5 rounded-full">
                  {c.produits?.length || 0} produits
                </span>
              </div>
              {c.caracTypes?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1">
                  {c.caracTypes.map((ct: any) => (
                    <span key={ct.id} className="bg-[#1a2035] text-slate-400 text-[10px] px-2 py-0.5 rounded">
                      {ct.nom}
                    </span>
                  ))}
                </div>
              )}
              <div className="flex gap-2 mt-4">
                <button onClick={() => handleEdit(c)} className="flex-1 text-indigo-400 hover:text-indigo-300 text-[11px] py-1 rounded border border-indigo-900 hover:border-indigo-700 transition-colors">Modifier</button>
                <button onClick={() => handleDelete(c.id)} className="flex-1 text-red-400 hover:text-red-300 text-[11px] py-1 rounded border border-red-900 hover:border-red-700 transition-colors">Supprimer</button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-3 py-12 text-center text-slate-500 text-[12px]">Aucune catégorie trouvée</div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-[#161b27] border border-[#2d3348] rounded-xl p-6 w-[420px]">
            <h2 className="text-slate-200 font-semibold mb-4">{selected ? 'Modifier catégorie' : 'Nouvelle catégorie'}</h2>
            <div className="space-y-3">
              <div>
                <label className="text-[11px] text-slate-400 mb-1 block">Libellé</label>
                <input value={form.libelle} onChange={e => setForm({ ...form, libelle: e.target.value })}
                  className="w-full bg-[#0f1420] border border-[#2d3348] rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-indigo-500" />
              </div>
              <div>
                <label className="text-[11px] text-slate-400 mb-1 block">Description</label>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3}
                  className="w-full bg-[#0f1420] border border-[#2d3348] rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-indigo-500 resize-none" />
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