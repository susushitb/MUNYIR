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
import { Plus, Edit, Trash2, ShoppingCart, Package, CheckCircle, XCircle, Clock } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface Ruha {
  KID: number;
  Fajta: string;
  Szin: string;
  Meret: string;
  Mennyiseg: number;
}

interface Rendeles {
  RID: number;
  KID: number;
  RDatum: string;
  Mennyiseg: number;
  Status: string;
  DID: number;
  Ruha: Ruha;
  Dolgozo: {
    DID: number;
    DNev: string;
    Email: string;
  };
}

export function OrdersManagement() {
  const { isAdmin, isManager } = useAuth();
  const [rendelesek, setRendelesek] = useState<Rendeles[]>([]);
  const [ruhak, setRuhak] = useState<Ruha[]>([]);
  const [filteredRendelesek, setFilteredRendelesek] = useState<Rendeles[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [formData, setFormData] = useState({
    KID: '',
    Mennyiseg: '1'
  });
  const [filters, setFilters] = useState({
    status: '',
    kid: ''
  });

  useEffect(() => {
    fetchData();
  }, [filters.status, filters.kid, refreshKey]);

  const fetchData = async () => {
    try {
      const [rendelesekRes, ruhakRes] = await Promise.all([
        fetch(`/api/rendelesek?${new URLSearchParams({
          ...(filters.status && filters.status !== 'all' && { status: filters.status }),
          ...(filters.kid && filters.kid !== 'all' && { kid: filters.kid })
        })}`),
        fetch('/api/ruhak')
      ]);

      const rendelesekData = await rendelesekRes.json();
      const ruhakData = await ruhakRes.json();

      setRendelesek(rendelesekData);
      setRuhak(ruhakData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateOrder = async () => {
    try {
      const response = await fetch('/api/rendelesek', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          KID: parseInt(formData.KID),
          Mennyiseg: parseInt(formData.Mennyiseg)
        }),
      });

      if (response.ok) {
        // Force re-fetch
        setRefreshKey(prev => prev + 1);
        setIsAddDialogOpen(false);
        setFormData({ KID: '', Mennyiseg: '1' });
      }
    } catch (error) {
      console.error('Error creating order:', error);
    }
  };

  const handleUpdateStatus = async (rid: number, status: string) => {
    try {
      const response = await fetch(`/api/rendelesek/${rid}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ Status: status }),
      });

      if (response.ok) {
        // Force re-fetch
        setRefreshKey(prev => prev + 1);
      }
    } catch (error) {
      console.error('Error updating order status:', error);
    }
  };

  const handleDeleteOrder = async (rid: number) => {
    if (!confirm('Biztosan törölni szeretnéd ezt a rendelést?')) return;

    try {
      const response = await fetch(`/api/rendelesek/${rid}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        // Force re-fetch
        setRefreshKey(prev => prev + 1);
      }
    } catch (error) {
      console.error('Error deleting order:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'függőben':
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Függőben</Badge>;
      case 'jóváhagyva':
        return <Badge variant="default" className="bg-blue-100 text-blue-800">Jóváhagyva</Badge>;
      case 'teljesítve':
        return <Badge variant="default" className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Teljesítve</Badge>;
      case 'elutasítva':
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Elutasítva</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getSelectedClothing = () => {
    return ruhak.find(ruha => ruha.KID === parseInt(formData.KID));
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
          <h2 className="text-2xl font-bold">Rendelések kezelése</h2>
          <p className="text-gray-600">Rendelések létrehozása és állapotkezelése</p>
        </div>
        {isManager && (
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Új rendelés
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Új rendelés létrehozása</DialogTitle>
                <DialogDescription>
                  Válassza ki a rendelendő ruhát és a mennyiséget
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="ruha">Ruha</Label>
                  <Select value={formData.KID} onValueChange={(value) => setFormData({ ...formData, KID: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Válasszon ruhát" />
                    </SelectTrigger>
                    <SelectContent>
                      {ruhak.map((ruha) => (
                        <SelectItem key={ruha.KID} value={ruha.KID.toString()}>
                          {ruha.Fajta} - {ruha.Szin} - {ruha.Meret}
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
                    value={formData.Mennyiseg}
                    onChange={(e) => setFormData({ ...formData, Mennyiseg: e.target.value })}
                    placeholder="1"
                  />
                </div>
                <Button 
                  onClick={handleCreateOrder} 
                  className="w-full"
                  disabled={!formData.KID || !formData.Mennyiseg}
                >
                  Rendelés létrehozása
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Összes rendelés</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{rendelesek.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Függőben</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {rendelesek.filter(r => r.Status === 'függőben').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Jóváhagyva</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {rendelesek.filter(r => r.Status === 'jóváhagyva').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Teljesítve</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {rendelesek.filter(r => r.Status === 'teljesítve').length}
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="filterStatus">Állapot</Label>
              <Select value={filters.status} onValueChange={(value) => setFilters({ ...filters, status: value === 'all' ? '' : value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Összes állapot" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Összes állapot</SelectItem>
                  <SelectItem value="függőben">Függőben</SelectItem>
                  <SelectItem value="jóváhagyva">Jóváhagyva</SelectItem>
                  <SelectItem value="teljesítve">Teljesítve</SelectItem>
                  <SelectItem value="elutasítva">Elutasítva</SelectItem>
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
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Rendelések</CardTitle>
          <CardDescription>
            Összesen {rendelesek.length} rendelés
          </CardDescription>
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
                <TableHead>Állapot</TableHead>
                {isAdmin && <TableHead>Műveletek</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rendelesek.map((rendeles) => (
                <TableRow key={rendeles.RID}>
                  <TableCell className="font-medium">#{rendeles.RID}</TableCell>
                  <TableCell>
                    {rendeles.Ruha.Fajta} - {rendeles.Ruha.Szin} - {rendeles.Ruha.Meret}
                  </TableCell>
                  <TableCell>{rendeles.Mennyiseg}</TableCell>
                  <TableCell>{rendeles.Dolgozo.DNev}</TableCell>
                  <TableCell>{new Date(rendeles.RDatum).toLocaleDateString('hu-HU')}</TableCell>
                  <TableCell>{getStatusBadge(rendeles.Status)}</TableCell>
                  {isAdmin && (
                    <TableCell>
                      <div className="flex space-x-2">
                        {rendeles.Status === 'függőben' && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleUpdateStatus(rendeles.RID, 'jóváhagyva')}
                            >
                              Jóváhagyás
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleUpdateStatus(rendeles.RID, 'elutasítva')}
                            >
                              Elutasítás
                            </Button>
                          </>
                        )}
                        {rendeles.Status === 'jóváhagyva' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleUpdateStatus(rendeles.RID, 'teljesítve')}
                          >
                            Teljesítés
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteOrder(rendeles.RID)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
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