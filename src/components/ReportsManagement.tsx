'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileText, Download, TrendingUp, Users, Package, Shirt } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface ReportData {
  inventory?: any[];
  workerClothing?: any;
  ordersByStatus?: any;
  activity?: any[];
}

export function ReportsManagement() {
  const { isManager } = useAuth();
  const [reportData, setReportData] = useState<ReportData>({});
  const [selectedReport, setSelectedReport] = useState('inventory');
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    if (isManager) {
      fetchReport();
    }
  }, [selectedReport, dateRange]);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        type: selectedReport,
        ...(dateRange.startDate && { startDate: dateRange.startDate }),
        ...(dateRange.endDate && { endDate: dateRange.endDate })
      });

      const response = await fetch(`/api/reports?${params}`);
      const data = await response.json();
      setReportData(data);
    } catch (error) {
      console.error('Error fetching report:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportToCSV = (data: any[], filename: string) => {
    if (!data || data.length === 0) return;

    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => row[header]).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const renderInventoryReport = () => {
    if (!reportData.inventory) return null;

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">Készlet riport</h3>
          <Button onClick={() => exportToCSV(reportData.inventory, 'keszlet_riport')}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Fajta</TableHead>
              <TableHead>Szín</TableHead>
              <TableHead>Méret</TableHead>
              <TableHead>Összes mennyiség</TableHead>
              <TableHead>Állapot</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reportData.inventory.map((item: any, index: number) => (
              <TableRow key={index}>
                <TableCell>{item.Fajta}</TableCell>
                <TableCell>{item.Szin}</TableCell>
                <TableCell>{item.Meret}</TableCell>
                <TableCell>{item.OsszMennyiseg}</TableCell>
                <TableCell>
                  {item.OsszMennyiseg === 0 ? (
                    <Badge variant="destructive">Kifogyott</Badge>
                  ) : item.OsszMennyiseg < 5 ? (
                    <Badge variant="secondary" className="bg-orange-100 text-orange-800">Alacsony</Badge>
                  ) : (
                    <Badge variant="default" className="bg-green-100 text-green-800">Rendelkezésre áll</Badge>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  };

  const renderWorkerClothingReport = () => {
    if (!reportData.workerClothing) return null;

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">Dolgozók ruházata</h3>
          <Button onClick={() => {
            const flatData = Object.entries(reportData.workerClothing).flatMap(([worker, data]: [string, any]) => 
              data.Ruhak.map((ruha: any) => ({
                Dolgozo: data.Dolgozo.DNev,
                Munkakor: data.Dolgozo.Munkakor,
                Fajta: ruha.Fajta,
                Szin: ruha.Szin,
                Meret: ruha.Meret,
                Mennyiseg: ruha.Mennyiseg,
                KiadasDatum: ruha.KiadasDatum
              }))
            );
            exportToCSV(flatData, 'dolgozok_ruhazata');
          }}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>
        {Object.entries(reportData.workerClothing).map(([worker, data]: [string, any]) => (
          <Card key={worker}>
            <CardHeader>
              <CardTitle className="text-base">{data.Dolgozo.DNev}</CardTitle>
              <CardDescription>{data.Dolgozo.Munkakor}</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fajta</TableHead>
                    <TableHead>Szín</TableHead>
                    <TableHead>Méret</TableHead>
                    <TableHead>Mennyiség</TableHead>
                    <TableHead>Kiadás dátuma</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.Ruhak.map((ruha: any, index: number) => (
                    <TableRow key={index}>
                      <TableCell>{ruha.Fajta}</TableCell>
                      <TableCell>{ruha.Szin}</TableCell>
                      <TableCell>{ruha.Meret}</TableCell>
                      <TableCell>{ruha.Mennyiseg}</TableCell>
                      <TableCell>{new Date(ruha.KiadasDatum).toLocaleDateString('hu-HU')}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  };

  const renderOrdersReport = () => {
    if (!reportData.ordersByStatus) return null;

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">Rendelések állapot szerint</h3>
          <Button onClick={() => {
            const flatData = Object.entries(reportData.ordersByStatus).flatMap(([status, orders]: [string, any]) =>
              orders.map((order: any) => ({
                Status: status,
                RendelesID: order.RID,
                Ruha: `${order.Ruha.Fajta} - ${order.Ruha.Szin} - ${order.Ruha.Meret}`,
                Mennyiseg: order.Mennyiseg,
                Rendelo: order.Dolgozo.DNev,
                Datum: new Date(order.RDatum).toLocaleDateString('hu-HU')
              }))
            );
            exportToCSV(flatData, 'rendelesek_riport');
          }}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>
        {Object.entries(reportData.ordersByStatus).map(([status, orders]: [string, any]) => (
          <Card key={status}>
            <CardHeader>
              <CardTitle className="text-base capitalize">{status}</CardTitle>
              <CardDescription>{orders.length} rendelés</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Rendelés ID</TableHead>
                    <TableHead>Ruha</TableHead>
                    <TableHead>Mennyiség</TableHead>
                    <TableHead>Rendelő</TableHead>
                    <TableHead>Dátum</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order: any) => (
                    <TableRow key={order.RID}>
                      <TableCell>#{order.RID}</TableCell>
                      <TableCell>{order.Ruha.Fajta} - {order.Ruha.Szin} - {order.Ruha.Meret}</TableCell>
                      <TableCell>{order.Mennyiseg}</TableCell>
                      <TableCell>{order.Dolgozo.DNev}</TableCell>
                      <TableCell>{new Date(order.RDatum).toLocaleDateString('hu-HU')}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  };

  const renderActivityReport = () => {
    if (!reportData.activity) return null;

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold">Aktivitási napló</h3>
          <Button onClick={() => exportToCSV(reportData.activity, 'aktivitas_naplo')}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Dolgozó</TableHead>
              <TableHead>Ruha</TableHead>
              <TableHead>Mennyiség</TableHead>
              <TableHead>Kiadás dátuma</TableHead>
              <TableHead>Visszavétel dátuma</TableHead>
              <TableHead>Állapot</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reportData.activity.map((item: any, index: number) => (
              <TableRow key={index}>
                <TableCell>{item.Dolgozo.DNev}</TableCell>
                <TableCell>{item.Ruha.Fajta} - {item.Ruha.Szin} - {item.Ruha.Meret}</TableCell>
                <TableCell>{item.Mennyiseg}</TableCell>
                <TableCell>{new Date(item.KiadasDatum).toLocaleDateString('hu-HU')}</TableCell>
                <TableCell>{item.VisszaDatum ? new Date(item.VisszaDatum).toLocaleDateString('hu-HU') : '-'}</TableCell>
                <TableCell>
                  {item.VisszaDatum ? (
                    <Badge variant="secondary" className="bg-green-100 text-green-800">Visszahozva</Badge>
                  ) : (
                    <Badge variant="default">Aktív</Badge>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    );
  };

  if (!isManager) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold">Nincs hozzáférése</h3>
          <p className="text-gray-600">Csak managerek és adminok láthatják a jelentéseket</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Jelentések</h2>
          <p className="text-gray-600">Riportok és statisztikák a rendszer működéséről</p>
        </div>
      </div>

      {/* Report Type Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Riport típusa</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Select value={selectedReport} onValueChange={setSelectedReport}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="inventory">Készlet riport</SelectItem>
                <SelectItem value="workerClothing">Dolgozók ruházata</SelectItem>
                <SelectItem value="orders">Rendelések riport</SelectItem>
                <SelectItem value="activity">Aktivitási napló</SelectItem>
              </SelectContent>
            </Select>
            
            {(selectedReport === 'activity') && (
              <>
                <div>
                  <Label htmlFor="startDate">Kezdő dátum</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={dateRange.startDate}
                    onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="endDate">Befejező dátum</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={dateRange.endDate}
                    onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                  />
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Report Content */}
      <Card>
        <CardContent className="pt-6">
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="text-lg">Riport betöltése...</div>
            </div>
          ) : (
            <div>
              {selectedReport === 'inventory' && renderInventoryReport()}
              {selectedReport === 'workerClothing' && renderWorkerClothingReport()}
              {selectedReport === 'orders' && renderOrdersReport()}
              {selectedReport === 'activity' && renderActivityReport()}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}