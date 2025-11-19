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
import { Plus, Edit, Trash2, Package, AlertTriangle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface Ruha {
  KID: number;
  Fajta: string;
  Szin: string;
  Meret: string;
  Mennyiseg: number;
  createdAt: string;
  updatedAt: string;
}

export function InventoryManagement() {
  const { isAdmin } = useAuth();
  const [ruhak, setRuhak] = useState<Ruha[]>([]);
  const [filteredRuhak, setFilteredRuhak] = useState<Ruha[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingRuha, setEditingRuha] = useState<Ruha | null>(null);
  const [formData, setFormData] = useState({
    Fajta: '',
    Szin: '',
    Meret: '',
    Mennyiseg: ''
  });
  const [filters, setFilters] = useState({
    fajta: '',
    szin: '',
    meret: ''
  });

  useEffect(() => {
    fetchRuhak();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [ruhak, filters]);

  const fetchRuhak = async () => {
    try {
      const response = await fetch('/api/ruhak');
      const data = await response.json();
      setRuhak(data);
    } catch (error) {
      console.error('Error fetching ruhak:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = ruhak;
    
    if (filters.fajta) {
      filtered = filtered.filter(ruha => 
        ruha.Fajta.toLowerCase().includes(filters.fajta.toLowerCase())
      );
    }
    if (filters.szin) {
      filtered = filtered.filter(ruha => 
        ruha.Szin.toLowerCase().includes(filters.szin.toLowerCase())
      );
    }
    if (filters.meret) {
      filtered = filtered.filter(ruha => 
        ruha.Meret.toLowerCase().includes(filters.meret.toLowerCase())
      );
    }
    
    setFilteredRuhak(filtered);
  };

  const handleAddRuha = async () => {
    try {
      const response = await fetch('/api/ruhak', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          Mennyiseg: parseInt(formData.Mennyiseg)
        }),
      });

      if (response.ok) {
        await fetchRuhak();
        setIsAddDialogOpen(false);
        setFormData({ Fajta: '', Szin: '', Meret: '', Mennyiseg: '' });
      }
    } catch (error) {
      console.error('Error adding ruha:', error);
    }
  };

  const handleEditRuha = async () => {
    if (!editingRuha) return;

    try {
      const response = await fetch(`/api/ruhak/${editingRuha.KID}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          Mennyiseg: parseInt(formData.Mennyiseg)
        }),
      });

      if (response.ok) {
        await fetchRuhak();
        setIsEditDialogOpen(false);
        setEditingRuha(null);
        setFormData({ Fajta: '', Szin: '', Meret: '', Mennyiseg: '' });
      }
    } catch (error) {
      console.error('Error updating ruha:', error);
    }
  };

  const handleDeleteRuha = async (kid: number) => {
    if (!confirm('Biztosan törölni szeretnéd ezt a ruhadarabot?')) return;

    try {
      const response = await fetch(`/api/ruhak/${kid}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchRuhak();
      }
    } catch (error) {
      console.error('Error deleting ruha:', error);
    }
  };

  const openEditDialog = (ruha: Ruha) => {
    setEditingRuha(ruha);
    setFormData({
      Fajta: ruha.Fajta,
      Szin: ruha.Szin,
      Meret: ruha.Meret,
      Mennyiseg: ruha.Mennyiseg.toString()
    });
    setIsEditDialogOpen(true);
  };

  const getStockBadge = (mennyiseg: number) => {
    if (mennyiseg === 0) {
      return <Badge variant="destructive">Kifogyott</Badge>;
    } else if (mennyiseg < 5) {
      return <Badge variant="secondary" className="bg-orange-100 text-orange-800">
        <AlertTriangle className="h-3 w-3 mr-1" />
        Alacsony ({mennyiseg})
      </Badge>;
    } else if (mennyiseg < 20) {
      return <Badge variant="secondary">Korlátozott ({mennyiseg})</Badge>;
    } else {
      return <Badge variant="default" className="bg-green-100 text-green-800">Rendelkezésre áll ({mennyiseg})</Badge>;
    }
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
          <h2 className="text-2xl font-bold">Készletkezelés</h2>
          <p className="text-gray-600">Ruhakészlet kezelése és nyomon követése</p>
        </div>
        {isAdmin && (
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Új ruha hozzáadása
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Új ruha hozzáadása</DialogTitle>
                <DialogDescription>
                  Adja meg az új ruhadarab adatait
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="fajta">Fajta</Label>
                  <Input
                    id="fajta"
                    value={formData.Fajta}
                    onChange={(e) => setFormData({ ...formData, Fajta: e.target.value })}
                    placeholder="pl. Munkaruház"
                  />
                </div>
                <div>
                  <Label htmlFor="szin">Szín</Label>
                  <Input
                    id="szin"
                    value={formData.Szin}
                    onChange={(e) => setFormData({ ...formData, Szin: e.target.value })}
                    placeholder="pl. kék"
                  />
                </div>
                <div>
                  <Label htmlFor="meret">Méret</Label>
                  <Input
                    id="meret"
                    value={formData.Meret}
                    onChange={(e) => setFormData({ ...formData, Meret: e.target.value })}
                    placeholder="pl. L"
                  />
                </div>
                <div>
                  <Label htmlFor="mennyiseg">Mennyiség</Label>
                  <Input
                    id="mennyiseg"
                    type="number"
                    value={formData.Mennyiseg}
                    onChange={(e) => setFormData({ ...formData, Mennyiseg: e.target.value })}
                    placeholder="0"
                  />
                </div>
                <Button onClick={handleAddRuha} className="w-full">
                  Hozzáadás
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
            <CardTitle className="text-sm font-medium">Összes ruhatípus</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{ruhak.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Összes készlet</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {ruhak.reduce((sum, ruha) => sum + ruha.Mennyiseg, 0)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alacsony készlet</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {ruhak.filter(ruha => ruha.Mennyiseg < 5).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Kifogyott</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {ruhak.filter(ruha => ruha.Mennyiseg === 0).length}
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
              <Label htmlFor="filterFajta">Fajta</Label>
              <Input
                id="filterFajta"
                value={filters.fajta}
                onChange={(e) => setFilters({ ...filters, fajta: e.target.value })}
                placeholder="Fajta szerinti szűrés"
              />
            </div>
            <div>
              <Label htmlFor="filterSzin">Szín</Label>
              <Input
                id="filterSzin"
                value={filters.szin}
                onChange={(e) => setFilters({ ...filters, szin: e.target.value })}
                placeholder="Szín szerinti szűrés"
              />
            </div>
            <div>
              <Label htmlFor="filterMeret">Méret</Label>
              <Input
                id="filterMeret"
                value={filters.meret}
                onChange={(e) => setFilters({ ...filters, meret: e.target.value })}
                placeholder="Méret szerinti szűrés"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Ruhakészlet</CardTitle>
          <CardDescription>
            Összesen {filteredRuhak.length} ruhadarab
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fajta</TableHead>
                <TableHead>Szín</TableHead>
                <TableHead>Méret</TableHead>
                <TableHead>Mennyiség</TableHead>
                <TableHead>Állapot</TableHead>
                {isAdmin && <TableHead>Műveletek</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRuhak.map((ruha) => (
                <TableRow key={ruha.KID}>
                  <TableCell className="font-medium">{ruha.Fajta}</TableCell>
                  <TableCell>{ruha.Szin}</TableCell>
                  <TableCell>{ruha.Meret}</TableCell>
                  <TableCell>{ruha.Mennyiseg}</TableCell>
                  <TableCell>{getStockBadge(ruha.Mennyiseg)}</TableCell>
                  {isAdmin && (
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditDialog(ruha)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteRuha(ruha.KID)}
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

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ruha szerkesztése</DialogTitle>
            <DialogDescription>
              Módosítsa a ruhadarab adatait
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="editFajta">Fajta</Label>
              <Input
                id="editFajta"
                value={formData.Fajta}
                onChange={(e) => setFormData({ ...formData, Fajta: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="editSzin">Szín</Label>
              <Input
                id="editSzin"
                value={formData.Szin}
                onChange={(e) => setFormData({ ...formData, Szin: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="editMeret">Méret</Label>
              <Input
                id="editMeret"
                value={formData.Meret}
                onChange={(e) => setFormData({ ...formData, Meret: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="editMennyiseg">Mennyiség</Label>
              <Input
                id="editMennyiseg"
                type="number"
                value={formData.Mennyiseg}
                onChange={(e) => setFormData({ ...formData, Mennyiseg: e.target.value })}
              />
            </div>
            <Button onClick={handleEditRuha} className="w-full">
              Mentés
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}