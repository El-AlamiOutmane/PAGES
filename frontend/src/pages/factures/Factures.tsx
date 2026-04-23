import { useState, useEffect } from 'react';
import TopBar from '../../components/layout/TopBar';
import api from '../../services/api';

const STATUT_COLORS: Record<string, string> = {
  EN_ATTENTE: 'bg-orange-950 text-orange-400',
  PARTIEL: 'bg-blue-950 text-blue-400',
  SOLDE: 'bg-green-950 text-green-400',
  ANNULE: 'bg-red-950 text-red-400',
};

export default function Factures() {
  const [factures, setFactures] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [showPaiement, setShowPaiement] = useState(false);
  const [selectedFacture, setSelectedFacture] = useState<any>(null);
  const [paiementForm, setPaiementForm] = useState({ montantVerse: '', methode: 'ESPECES' });

  useEffect(() => { fetchFactures(); }, []);

  const fetchFactures = () => {
    api.get('/factures').then(r => setFactures(r.data)).catch(() => setFactures([]));
  };

  const handlePaiement = async () => {
    await api.post(`/factures/${selectedFacture.id}/paiements`, {
      montantVerse: Number(paiementForm.montantVerse),
      methode: paiementForm.methode,
    });
    setShowPaiement(false);
    setPaiementForm({ montantVerse: '', methode: 'ESPECES' });
    fetchFactures();
  };

  const filtered = factures.filter(f =>
    (f.commande?.client?.user?.nom || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full">
      <TopBar title="Factures" />
      <div className="flex-1 overflow-y-auto p-6">

        <div className="flex items-center justify-between mb-6">
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher une facture..."
            className="bg-[#161b27] border border-[#2d3348] rounded-lg px-4 py-2 text-sm text-slate-300 w-72 focus:outline-none focus:border-indigo-500" />
          <div className="flex gap-3">
            {['Toutes', 'En attente', 'Soldées'].map(f => (
              <button key={f} className="text-[11px] text-slate-400 px-3 py-1.5 rounded-lg border border-[#2d3348] hover:border-indigo-700 hover:text-indigo-400 transition-colors">{f}</button>
            ))}
          </div>
        </div>

        <div className="bg-[#161b27] border border-[#2d3348] rounded-xl overflow-hidden">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="border-b border-[#2d3348]">
                {['#', 'Client', 'Date émission', 'Montant HT', 'TVA', 'Montant TTC', 'Statut', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-[11px] text-slate-500 font-normal">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((f: any, i) => (
                <tr key={f.id} className="border-b border-[#1a2035] last:border-0 hover:bg-[#1a2035] transition-colors">
                  <td className="px-4 py-3 text-slate-500">F-{String(i + 1).padStart(4, '0')}</td>
                  <td className="px-4 py-3 text-slate-200 font-medium">
                    {f.commande?.client?.user?.nom} {f.commande?.client?.user?.prenom}
                  </td>
                  <td className="px-4 py-3 text-slate-400">{f.dateEmission ? new Date(f.dateEmission).toLocaleDateString('fr-FR') : '—'}</td>
                  <td className="px-4 py-3 text-slate-300">{Number(f.montantHt || 0).toLocaleString()} MAD</td>
                  <td className="px-4 py-3 text-slate-400">{Number(f.tva || 20)}%</td>
                  <td className="px-4 py-3 text-slate-200 font-medium">{Number(f.montantTtc || 0).toLocaleString()} MAD</td>
                  <td className="px-4 py-3">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${STATUT_COLORS[f.statut] || 'bg-slate-800 text-slate-400'}`}>
                      {f.statut?.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {f.statut !== 'SOLDE' && f.statut !== 'ANNULE' && (
                      <button
                        onClick={() => { setSelectedFacture(f); setShowPaiement(true); }}
                        className="text-green-400 hover:text-green-300 text-[11px] px-2 py-1 rounded border border-green-900 hover:border-green-700 transition-colors"
                      >
                        Paiement
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-8 text-center text-slate-500 text-[12px]">Aucune facture trouvée</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Paiement */}
      {showPaiement && selectedFacture && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-[#161b27] border border-[#2d3348] rounded-xl p-6 w-[420px]">
            <h2 className="text-slate-200 font-semibold mb-1">Enregistrer un paiement</h2>
            <p className="text-slate-500 text-[11px] mb-4">Facture — Reste à payer : {Number(selectedFacture.montantTtc || 0).toLocaleString()} MAD</p>
            <div className="space-y-3">
              <div>
                <label className="text-[11px] text-slate-400 mb-1 block">Montant versé (MAD)</label>
                <input type="number" value={paiementForm.montantVerse} onChange={e => setPaiementForm({ ...paiementForm, montantVerse: e.target.value })}
                  className="w-full bg-[#0f1420] border border-[#2d3348] rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-indigo-500" />
              </div>
              <div>
                <label className="text-[11px] text-slate-400 mb-1 block">Méthode de paiement</label>
                <select value={paiementForm.methode} onChange={e => setPaiementForm({ ...paiementForm, methode: e.target.value })}
                  className="w-full bg-[#0f1420] border border-[#2d3348] rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-indigo-500">
                  <option value="ESPECES">Espèces</option>
                  <option value="VIREMENT">Virement bancaire</option>
                  <option value="CHEQUE">Chèque</option>
                  <option value="CARTE">Carte bancaire</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowPaiement(false)} className="flex-1 border border-[#2d3348] text-slate-400 text-sm py-2 rounded-lg hover:bg-[#1a2035] transition-colors">Annuler</button>
              <button onClick={handlePaiement} className="flex-1 bg-green-700 hover:bg-green-600 text-white text-sm py-2 rounded-lg transition-colors">Confirmer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}