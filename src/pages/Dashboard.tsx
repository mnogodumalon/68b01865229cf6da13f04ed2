import { useEffect, useState } from 'react';
import { LivingAppsService, extractRecordId, createRecordUrl } from '@/services/livingAppsService';
import type { Einkaufsgruppe, Produkte, Produkt, Preise } from '@/types/app';
import { APP_IDS } from '@/types/app';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { TrendingDown, ShoppingCart, Users, Package, Euro, PlusCircle, AlertCircle, Store } from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

interface DashboardData {
  einkaufsgruppen: Einkaufsgruppe[];
  produkte: Produkte[];
  produkteInGruppen: Produkt[];
  preise: Preise[];
}

interface PreisVergleich {
  produktName: string;
  anbieter: string;
  preis: number;
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form state für "Neuen Preis erfassen"
  const [formData, setFormData] = useState({
    produkt: '',
    anbieter: '',
    preis: '',
    bemerkung: '',
  });

  // Daten laden
  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [einkaufsgruppen, produkte, produkteInGruppen, preise] = await Promise.all([
        LivingAppsService.getEinkaufsgruppe(),
        LivingAppsService.getProdukte(),
        LivingAppsService.getProdukt(),
        LivingAppsService.getPreise(),
      ]);

      setData({
        einkaufsgruppen,
        produkte,
        produkteInGruppen,
        preise,
      });
    } catch (err) {
      console.error('Fehler beim Laden der Daten:', err);
      setError('Fehler beim Laden der Daten. Bitte später erneut versuchen.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Handle form submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.produkt || !formData.anbieter || !formData.preis) {
      alert('Bitte alle Pflichtfelder ausfüllen');
      return;
    }

    try {
      setSubmitting(true);

      // Erstelle vollständige URL für applookup-Feld
      const produktUrl = createRecordUrl(APP_IDS.PRODUKTE, formData.produkt);

      await LivingAppsService.createPreiseEntry({
        produkt: produktUrl,
        anbieter: formData.anbieter,
        preis: parseFloat(formData.preis),
        bemerkung: formData.bemerkung || undefined,
      });

      // Reset form und schließe Dialog
      setFormData({ produkt: '', anbieter: '', preis: '', bemerkung: '' });
      setDialogOpen(false);

      // Reload data
      await loadData();

      alert('Preis erfolgreich erfasst!');
    } catch (err) {
      console.error('Fehler beim Speichern:', err);
      alert('Fehler beim Speichern des Preises. Bitte erneut versuchen.');
    } finally {
      setSubmitting(false);
    }
  };

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mb-4"></div>
          <p className="text-gray-600 font-medium">Lade Dashboard...</p>
        </div>
      </div>
    );
  }

  // Error State
  if (error || !data) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3 text-red-600 mb-4">
              <AlertCircle className="h-6 w-6" />
              <h3 className="font-semibold text-lg">Fehler beim Laden</h3>
            </div>
            <p className="text-gray-600 mb-4">{error}</p>
            <Button onClick={loadData} className="w-full">
              Erneut versuchen
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ===== DATEN-AGGREGATIONEN =====

  // KPIs
  const anzahlGruppen = data.einkaufsgruppen.length;
  const anzahlProdukte = data.produkte.length;
  const anzahlPreise = data.preise.length;

  // Durchschnittspreis berechnen
  const durchschnittspreis = data.preise.length > 0
    ? data.preise.reduce((sum, p) => sum + (p.fields.preis || 0), 0) / data.preise.length
    : 0;

  // Produkte pro Gruppe aggregieren
  const produkteProGruppe = data.produkteInGruppen.reduce((acc, produkt) => {
    const gruppeId = extractRecordId(produkt.fields.einkaufsgruppe);
    if (!gruppeId) return acc;
    acc[gruppeId] = (acc[gruppeId] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Preisvergleich: Günstigste Anbieter pro Produkt
  const preisVergleichData: PreisVergleich[] = [];
  const preiseNachProdukt: Record<string, Preise[]> = {};

  data.preise.forEach((preis) => {
    const produktId = extractRecordId(preis.fields.produkt);
    if (!produktId) return;
    if (!preiseNachProdukt[produktId]) {
      preiseNachProdukt[produktId] = [];
    }
    preiseNachProdukt[produktId].push(preis);
  });

  // Für jedes Produkt den günstigsten Preis finden
  Object.entries(preiseNachProdukt).forEach(([produktId, preisListe]) => {
    const produkt = data.produkte.find((p) => p.record_id === produktId);
    if (!produkt || !produkt.fields.produktname) return;

    // Sortiere nach Preis und nimm die Top 3 günstigsten
    const sortiert = [...preisListe]
      .filter((p) => p.fields.preis !== undefined)
      .sort((a, b) => (a.fields.preis || 0) - (b.fields.preis || 0))
      .slice(0, 3);

    sortiert.forEach((preis) => {
      preisVergleichData.push({
        produktName: produkt.fields.produktname || 'Unbekannt',
        anbieter: preis.fields.anbieter || 'Unbekannt',
        preis: preis.fields.preis || 0,
      });
    });
  });

  // Top 6 für Chart (zu viele machen Chart unübersichtlich)
  const preisVergleichChart = preisVergleichData.slice(0, 6);

  // Anbieter-Verteilung für Pie Chart
  const anbieterVerteilung: Record<string, number> = {};
  data.preise.forEach((preis) => {
    const anbieter = preis.fields.anbieter || 'Unbekannt';
    anbieterVerteilung[anbieter] = (anbieterVerteilung[anbieter] || 0) + 1;
  });

  const anbieterChartData = Object.entries(anbieterVerteilung).map(([name, value]) => ({
    name,
    value,
  }));

  // Neueste Preise (letzte 5)
  const neuestePreise = [...data.preise]
    .sort((a, b) => new Date(b.createdat).getTime() - new Date(a.createdat).getTime())
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                Einkaufsgruppen Dashboard
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Gemeinsam Einkaufen & Preise Vergleichen
              </p>
            </div>

            {/* Action Button */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="bg-indigo-600 hover:bg-indigo-700">
                  <PlusCircle className="mr-2 h-5 w-5" />
                  Neuen Preis erfassen
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Neuen Preis erfassen</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                  <div>
                    <Label htmlFor="produkt">Produkt *</Label>
                    <Select
                      value={formData.produkt}
                      onValueChange={(value) => setFormData({ ...formData, produkt: value })}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Produkt auswählen" />
                      </SelectTrigger>
                      <SelectContent>
                        {data.produkte.map((produkt) => (
                          <SelectItem key={produkt.record_id} value={produkt.record_id}>
                            {produkt.fields.produktname || 'Unbenannt'}
                            {produkt.fields.menge && produkt.fields.einheit &&
                              ` (${produkt.fields.menge} ${produkt.fields.einheit})`
                            }
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="anbieter">Anbieter / Geschäft *</Label>
                    <Input
                      id="anbieter"
                      value={formData.anbieter}
                      onChange={(e) => setFormData({ ...formData, anbieter: e.target.value })}
                      placeholder="z.B. REWE, EDEKA, Lidl"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="preis">Preis (in Euro) *</Label>
                    <Input
                      id="preis"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.preis}
                      onChange={(e) => setFormData({ ...formData, preis: e.target.value })}
                      placeholder="0.00"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="bemerkung">Bemerkung</Label>
                    <Textarea
                      id="bemerkung"
                      value={formData.bemerkung}
                      onChange={(e) => setFormData({ ...formData, bemerkung: e.target.value })}
                      placeholder="Optionale Notizen zum Preis..."
                      rows={3}
                    />
                  </div>

                  <div className="flex gap-3 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setDialogOpen(false)}
                      className="flex-1"
                      disabled={submitting}
                    >
                      Abbrechen
                    </Button>
                    <Button type="submit" className="flex-1" disabled={submitting}>
                      {submitting ? 'Speichert...' : 'Preis speichern'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Einkaufsgruppen</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{anzahlGruppen}</p>
                </div>
                <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Produkte</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{anzahlProdukte}</p>
                </div>
                <div className="h-12 w-12 bg-green-100 rounded-full flex items-center justify-center">
                  <Package className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Preisvergleiche</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{anzahlPreise}</p>
                </div>
                <div className="h-12 w-12 bg-purple-100 rounded-full flex items-center justify-center">
                  <ShoppingCart className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Ø Preis</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {durchschnittspreis.toFixed(2)}€
                  </p>
                </div>
                <div className="h-12 w-12 bg-yellow-100 rounded-full flex items-center justify-center">
                  <Euro className="h-6 w-6 text-yellow-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Preisvergleich Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingDown className="h-5 w-5 text-green-600" />
                Günstigste Preise
              </CardTitle>
            </CardHeader>
            <CardContent>
              {preisVergleichChart.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={preisVergleichChart}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="produktName"
                      angle={-45}
                      textAnchor="end"
                      height={100}
                      fontSize={12}
                    />
                    <YAxis />
                    <Tooltip
                      formatter={(value: number) => `${value.toFixed(2)}€`}
                      labelFormatter={(label) => `Produkt: ${label}`}
                    />
                    <Bar dataKey="preis" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-gray-500">
                  <div className="text-center">
                    <TrendingDown className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                    <p>Noch keine Preise erfasst</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Anbieter Verteilung */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Store className="h-5 w-5 text-indigo-600" />
                Anbieter-Verteilung
              </CardTitle>
            </CardHeader>
            <CardContent>
              {anbieterChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={anbieterChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => `${entry.name}: ${entry.value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {anbieterChartData.map((_entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-gray-500">
                  <div className="text-center">
                    <Store className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                    <p>Noch keine Anbieter erfasst</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Content Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Einkaufsgruppen Übersicht */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600" />
                Aktive Einkaufsgruppen
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data.einkaufsgruppen.length > 0 ? (
                <div className="space-y-4">
                  {data.einkaufsgruppen.map((gruppe) => {
                    const anzahlProdukte = produkteProGruppe[gruppe.record_id] || 0;
                    return (
                      <div
                        key={gruppe.record_id}
                        className="flex items-start justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">
                            {gruppe.fields.gruppenname || 'Unbenannte Gruppe'}
                          </h3>
                          {gruppe.fields.beschreibung && (
                            <p className="text-sm text-gray-600 mt-1">
                              {gruppe.fields.beschreibung}
                            </p>
                          )}
                          <div className="flex items-center gap-3 mt-2 text-sm text-gray-500">
                            {gruppe.fields.organisator_vorname && gruppe.fields.organisator_nachname && (
                              <span>
                                Organisator: {gruppe.fields.organisator_vorname} {gruppe.fields.organisator_nachname}
                              </span>
                            )}
                            {gruppe.fields.datum && (
                              <span>
                                Seit: {format(new Date(gruppe.fields.datum), 'dd.MM.yyyy', { locale: de })}
                              </span>
                            )}
                          </div>
                        </div>
                        <Badge variant="secondary" className="ml-4">
                          {anzahlProdukte} {anzahlProdukte === 1 ? 'Produkt' : 'Produkte'}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Users className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                  <p>Noch keine Einkaufsgruppen vorhanden</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Neueste Preise */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-purple-600" />
                Neueste Preise
              </CardTitle>
            </CardHeader>
            <CardContent>
              {neuestePreise.length > 0 ? (
                <div className="space-y-4">
                  {neuestePreise.map((preis) => {
                    const produktId = extractRecordId(preis.fields.produkt);
                    const produkt = produktId
                      ? data.produkte.find((p) => p.record_id === produktId)
                      : null;

                    return (
                      <div
                        key={preis.record_id}
                        className="flex items-start justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">
                            {produkt?.fields.produktname || 'Unbekanntes Produkt'}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">
                            {preis.fields.anbieter || 'Unbekannter Anbieter'}
                          </p>
                          {preis.fields.bemerkung && (
                            <p className="text-xs text-gray-500 mt-1">
                              {preis.fields.bemerkung}
                            </p>
                          )}
                          <p className="text-xs text-gray-400 mt-2">
                            Erfasst: {format(new Date(preis.createdat), 'dd.MM.yyyy HH:mm', { locale: de })}
                          </p>
                        </div>
                        <div className="ml-4 text-right">
                          <p className="text-2xl font-bold text-green-600">
                            {(preis.fields.preis || 0).toFixed(2)}€
                          </p>
                          {produkt?.fields.menge && produkt?.fields.einheit && (
                            <p className="text-xs text-gray-500 mt-1">
                              {produkt.fields.menge} {produkt.fields.einheit}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <ShoppingCart className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                  <p>Noch keine Preise erfasst</p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4"
                    onClick={() => setDialogOpen(true)}
                  >
                    Ersten Preis erfassen
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
