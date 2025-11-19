'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, ArrowRightLeft, Shirt, Package, CheckCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface Dolgozo {
  DID: number;
  DNev: string;
  Email: string;
  Munkakor: string;
}

interface Ruha {
  KID: number;
  Fajta: string;
  Szin: string;
  Meret: string;
  Mennyiseg: number;
}

interface Kiadas {
  KiadasID: number;
  DID: number;
  KID: number;
  KiadasDatum: string;
  VisszaDatum: string | null;
  Mennyiseg: number;
  Dolgozo: Dolgozo;
  Ruha: Ruha;
}

export function IssueReturnManagement() {
  const { isManager } = useAuth();
  const [dolgozok, setDolgozok] = useState<Dolgozo[]>([]);
  const [ruhak, setRuhak] = useState<Ruha[]>([]);
  const [kiadasok, setKiadasok] = useState<Kiadas[]>([]);
  const [loading, setLoading] = useState(true);
  const [isIssueDialogOpen, setIsIssueDialogOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [issueForm, setIssueForm] = useState({
    DID: '',
    KID: '',
    Mennyiseg: '1'
  });
  const [filters, setFilters] = useState({
    did: '',
    kid: '',
    onlyActive: true
  });

  useEffect(() => {
    fetchData();
  }, [filters.did, filters.kid, filters.onlyActive, refreshKey]);

  const fetchData = async () => {
    try {
      const [dolgozokRes, ruhakRes, kiadasokRes] = await Promise.all([
        fetch('/api/dolgozok'),
        fetch('/api/ruhak'),
        fetch(`/api/kiadas?${new URLSearchParams({
          ...(filters.did && filters.did !== 'all' && { did: filters.did }),
          ...(filters.kid && filters.kid !== 'all' && { kid: filters.kid }),
          ...(filters.onlyActive && { onlyActive: 'true' })
        })}`)
      ]);

      const dolgozokData = await dolgozokRes.json();
      const ruhakData = await ruhakRes.json();
      const kiadasokData = await kiadasokRes.json();

      setDolgozok(dolgozokData);
      setRuhak(ruhakData);
      setKiadasok(kiadasokData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleIssue = async () => {
    try {
      const response = await fetch('/api/kiadas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          DID: parseInt(issueForm.DID),
          KID: parseInt(issueForm.KID),
          Mennyiseg: parseInt(issueForm.Mennyiseg)
        }),
      });

      if (response.ok) {
        // Force re-fetch
        setRefreshKey(prev => prev + 1);
        setIsIssueDialogOpen(false);
        setIssueForm({ DID: '', KID: '', Mennyiseg: '1' });
      } else {
        const errorData = await response.json();
        alert(`Hiba: ${errorData.error || 'Ismeretlen hiba történt'}`);
      }
    } catch (error) {
      console.error('Error issuing clothing:', error);
      alert('Hálózati hiba történt');
    }
  };

  const handleReturn = async (kiadasId: number) => {
    if (!confirm('Biztosan visszavételre kerül ez a ruhadarab?')) return;

    try {
      const response = await fetch(`/api/kiadas/${kiadasId}`, {
        method: 'PUT',
      });

      if (response.ok) {
        // Force re-fetch
        setRefreshKey(prev => prev + 1);
      } else {
        const errorData = await response.json();
        alert(`Hiba: ${errorData.error || 'Ismeretlen hiba történt'}`);
      }
    } catch (error) {
      console.error('Error returning clothing:', error);
      alert('Hálózati hiba történt');
    }
  };

  const getAvailableClothing = () => {
    return ruhak.filter(ruha => ruha.Mennyiseg > 0);
  };

  const getSelectedClothing = () => {
    return ruhak.find(ruha => ruha.KID === parseInt(issueForm.KID));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Betöltés...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Kiadás és Visszavétel</h2>
          <p className="text-gray-600">Ruhák kiadása dolgozóknak és visszavétele</p>
        </div>
        {isManager && (
          <Dialog open={isIssueDialogOpen} onOpenChange={setIsIssueDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Ruha kiadása
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Ruha kiadása</DialogTitle>
                <DialogDescription>
                  Válassza ki a dolgozót és a kiadandó ruhát
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="dolgozo">Dolgozó</Label>
                  <Select value={issueForm.DID} onValueChange={(value) => setIssueForm({ ...issueForm, DID: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Válasszon dolgozót" />
                    </SelectTrigger>
                    <SelectContent>
                      {dolgozok.map((dolgozo) => (
                        <SelectItem key={dolgozo.DID} value={dolgozo.DID.toString()}>
                          {dolgozo.DNev} - {dolgozo.Munkakor}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="ruha">Ruha</Label>
                  <Select value={issueForm.KID} onValueChange={(value) => setIssueForm({ ...issueForm, KID: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Válasszon ruhát" />
                    </SelectTrigger>
                    <SelectContent>
                      {getAvailableClothing().map((ruha) => (
                        <SelectItem key={ruha.KID} value={ruha.KID.toString()}>
                          {ruha.Fajta} - {ruha.Szin} - {ruha.Meret} (Készlet: {ruha.Mennyiseg})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="mennyiseg">Mennyiség</Label>
                  <Input
                    id="mennyiseg"
                    type="number"
                    min="1"
                    max={getSelectedClothing()?.Mennyiseg || 1}
                    value={issueForm.Mennyiseg}
                    onChange={(e) => setIssueForm({ ...issueForm, Mennyiseg: e.target.value })}
                  />
                  {getSelectedClothing() && (
                    <p className="text-sm text-gray-500 mt-1">
                      Elérhető készlet: {getSelectedClothing()?.Mennyiseg}
                    </p>
                  )}
                </div>
                <Button 
                  onClick={handleIssue} 
                  className="w-full"
                  disabled={!issueForm.DID || !issueForm.KID || !issueForm.Mennyiseg}
                >
                  Kiadás
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aktív kiadások</CardTitle>
            <Shirt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {kiadasok.filter(k => !k.VisszaDatum).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Összes kiadás</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{kiadasok.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Visszahozott</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {kiadasok.filter(k => k.VisszaDatum).length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Szűrés</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="filterDolgozo">Dolgozó</Label>
              <Select value={filters.did} onValueChange={(value) => setFilters({ ...filters, did: value === 'all' ? '' : value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Összes dolgozó" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Összes dolgozó</SelectItem>
                  {dolgozok.map((dolgozo) => (
                    <SelectItem key={dolgozo.DID} value={dolgozo.DID.toString()}>
                      {dolgozo.DNev}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="filterRuha">Ruha</Label>
              <Select value={filters.kid} onValueChange={(value) => setFilters({ ...filters, kid: value === 'all' ? '' : value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Összes ruha" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Összes ruha</SelectItem>
                  {ruhak.map((ruha) => (
                    <SelectItem key={ruha.KID} value={ruha.KID.toString()}>
                      {ruha.Fajta} - {ruha.Szin} - {ruha.Meret}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="filterActive">Csak aktív kiadások</Label>
              <Select value={filters.onlyActive.toString()} onValueChange={(value) => setFilters({ ...filters, onlyActive: value === 'true' })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">Csak aktív kiadások</SelectItem>
                  <SelectItem value="false">Összes kiadás</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Kiadások és visszvételek</CardTitle>
          <CardDescription>
            Összesen {kiadasok.length} kiadás
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Dolgozó</TableHead>
                <TableHead>Ruha</TableHead>
                <TableHead>Mennyiség</TableHead>
                <TableHead>Kiadás dátuma</TableHead>
                <TableHead>Visszavétel dátuma</TableHead>
                <TableHead>Állapot</TableHead>
                {isManager && <TableHead>Műveletek</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {kiadasok.map((kiadas) => (
                <TableRow key={kiadas.KiadasID}>
                  <TableCell className="font-medium">{kiadas.Dolgozo.DNev}</TableCell>
                  <TableCell>
                    {kiadas.Ruha.Fajta} - {kiadas.Ruha.Szin} - {kiadas.Ruha.Meret}
                  </TableCell>
                  <TableCell>{kiadas.Mennyiseg}</TableCell>
                  <TableCell>{new Date(kiadas.KiadasDatum).toLocaleDateString('hu-HU')}</TableCell>
                  <TableCell>
                    {kiadas.VisszaDatum ? new Date(kiadas.VisszaDatum).toLocaleDateString('hu-HU') : '-'}
                  </TableCell>
                  <TableCell>
                    {kiadas.VisszaDatum ? (
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        Visszahozva
                      </Badge>
                    ) : (
                      <Badge variant="default">Aktív</Badge>
                    )}
                  </TableCell>
                  {isManager && (
                    <TableCell>
                      {!kiadas.VisszaDatum && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleReturn(kiadas.KiadasID)}
                        >
                          <ArrowRightLeft className="h-4 w-4 mr-2" />
                          Visszavétel
                        </Button>
                      )}
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}