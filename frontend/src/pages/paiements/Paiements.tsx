import { useState, useEffect } from 'react';
import TopBar from '../../components/layout/TopBar';
import api from '../../services/api';

const METHODE_ICONS: Record<string, string> = {
  ESPECES: '💵',
  VIREMENT: '🏦',
  CHEQUE: '📄',
  CARTE: '💳',
};

export default function Paiements() {
  const [paiements, setPaiements] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [stats, setStats] = useState({ total: 0, count: 0 });

  useEffect(() => { fetchPaiements(); }, []);

  const fetchPaiements = async () => {
    try {
      const r = await api.get('/factures');
      const factures = r.data;
      const allPaiements: any[] = [];
      factures.forEach((f: any) => {
        (f.paiements || []).forEach((p: any) => {
          allPaiements.push({ ...p, facture: f });
        });
      });
      allPaiements.sort((a, b) => new Date(b.datePaiement).getTime() - new Date(a.datePaiement).getTime());
      setPaiements(allPaiements);
      setStats({
        total: allPaiements.reduce((s, p) => s + Number(p.montantVerse || 0), 0),
        count: allPaiements.length,
      });
    } catch {
      setPaiements([]);
    }
  };

  const filtered = paiements.filter(p =>
    (p.methode || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full">
      <TopBar title="Paiements" />
      <div className="flex-1 overflow-y-auto p-6">

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total encaissé', value: `${stats.total.toLocaleString()} MAD`, color: 'text-green-400' },
            { label: 'Nombre de paiements', value: stats.count, color: 'text-indigo-400' },
            { label: 'Espèces', value: paiements.filter(p => p.methode === 'ESPECES').length, color: 'text-yellow-400' },
            { label: 'Virements', value: paiements.filter(p => p.methode === 'VIREMENT').length, color: 'text-blue-400' },
          ].map(s => (
            <div key={s.label} className="bg-[#161b27] border border-[#2d3348] rounded-xl p-4">
              <p className="text-slate-500 text-[11px] mb-1">{s.label}</p>
              <p className={`text-xl font-semibold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between mb-4">
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Filtrer par méthode..."
            className="bg-[#161b27] border border-[#2d3348] rounded-lg px-4 py-2 text-sm text-slate-300 w-72 focus:outline-none focus:border-indigo-500" />
        </div>

        <div className="bg-[#161b27] border border-[#2d3348] rounded-xl overflow-hidden">
          <table className="w-full text-[12px]">
            <thead>
              <tr className="border-b border-[#2d3348]">
                {['Méthode', 'Montant versé', 'Date', 'Facture', 'Client'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-[11px] text-slate-500 font-normal">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((p: any, i) => (
                <tr key={i} className="border-b border-[#1a2035] last:border-0 hover:bg-[#1a2035] transition-colors">
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-2 text-slate-300">
                      <span>{METHODE_ICONS[p.methode] || '💰'}</span>
                      <span>{p.methode}</span>
                    </span>
                  </td>
                  <td className="px-4 py-3 text-green-400 font-medium">{Number(p.montantVerse || 0).toLocaleString()} MAD</td>
                  <td className="px-4 py-3 text-slate-400">{p.datePaiement ? new Date(p.datePaiement).toLocaleDateString('fr-FR') : '—'}</td>
                  <td className="px-4 py-3 text-slate-400">F-{String(i + 1).padStart(4, '0')}</td>
                  <td className="px-4 py-3 text-slate-300">
                    {p.facture?.commande?.client?.user?.nom} {p.facture?.commande?.client?.user?.prenom}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500 text-[12px]">Aucun paiement trouvé</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}