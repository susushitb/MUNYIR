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
import { Plus, Edit, Trash2, Users, UserCheck, UserX } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface Dolgozo {
  DID: number;
  DNev: string;
  Email: string;
  Telefonszam: string;
  Nem: string;
  Munkakor: string;
  Admin: boolean;
  FelhasznaloNev: string;
  createdAt: string;
}

export function WorkersManagement() {
  const { isAdmin, user } = useAuth();
  const [dolgozok, setDolgozok] = useState<Dolgozo[]>([]);
  const [filteredDolgozok, setFilteredDolgozok] = useState<Dolgozo[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingDolgozo, setEditingDolgozo] = useState<Dolgozo | null>(null);
  const [formData, setFormData] = useState({
    DNev: '',
    Email: '',
    Telefonszam: '',
    Nem: '',
    Munkakor: '',
    Admin: false,
    FelhasznaloNev: '',
    Jelszo: ''
  });
  const [filters, setFilters] = useState({
    nev: '',
    munkakor: ''
  });

  useEffect(() => {
    fetchDolgozok();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [dolgozok, filters]);

  const fetchDolgozok = async () => {
    try {
      const response = await fetch('/api/dolgozok');
      const data = await response.json();
      setDolgozok(data);
    } catch (error) {
      console.error('Error fetching dolgozok:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = dolgozok;
    
    if (filters.nev) {
      filtered = filtered.filter(dolgozo => 
        dolgozo.DNev.toLowerCase().includes(filters.nev.toLowerCase())
      );
    }
    if (filters.munkakor) {
      filtered = filtered.filter(dolgozo => 
        dolgozo.Munkakor.toLowerCase().includes(filters.munkakor.toLowerCase())
      );
    }
    
    setFilteredDolgozok(filtered);
  };

  const handleAddDolgozo = async () => {
    try {
      const response = await fetch('/api/dolgozok', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await fetchDolgozok();
        setIsAddDialogOpen(false);
        resetForm();
      }
    } catch (error) {
      console.error('Error adding dolgozo:', error);
    }
  };

  const handleEditDolgozo = async () => {
    if (!editingDolgozo) return;

    try {
      const response = await fetch(`/api/dolgozok/${editingDolgozo.DID}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        await fetchDolgozok();
        setIsEditDialogOpen(false);
        setEditingDolgozo(null);
        resetForm();
      }
    } catch (error) {
      console.error('Error updating dolgozo:', error);
    }
  };

  const handleDeleteDolgozo = async (did: number) => {
    if (!confirm('Biztosan törölni szeretnéd ezt a dolgozót?')) return;

    try {
      const response = await fetch(`/api/dolgozok/${did}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchDolgozok();
      }
    } catch (error) {
      console.error('Error deleting dolgozo:', error);
    }
  };

  const openEditDialog = (dolgozo: Dolgozo) => {
    setEditingDolgozo(dolgozo);
    setFormData({
      DNev: dolgozo.DNev,
      Email: dolgozo.Email,
      Telefonszam: dolgozo.Telefonszam,
      Nem: dolgozo.Nem,
      Munkakor: dolgozo.Munkakor,
      Admin: dolgozo.Admin,
      FelhasznaloNev: dolgozo.FelhasznaloNev,
      Jelszo: ''
    });
    setIsEditDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      DNev: '',
      Email: '',
      Telefonszam: '',
      Nem: '',
      Munkakor: '',
      Admin: false,
      FelhasznaloNev: '',
      Jelszo: ''
    });
  };

  const getRoleBadge = (dolgozo: Dolgozo) => {
    if (dolgozo.Admin) {
      return <Badge variant="destructive">Admin</Badge>;
    } else if (dolgozo.Munkakor.toLowerCase().includes('manager') || dolgozo.Munkakor.toLowerCase().includes('vezető')) {
      return <Badge variant="secondary">Manager</Badge>;
    } else {
      return <Badge variant="outline">Dolgozó</Badge>;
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
          <h2 className="text-2xl font-bold">Dolgozók kezelése</h2>
          <p className="text-gray-600">Dolgozók hozzáadása, módosítása, törlése</p>
        </div>
        {isAdmin && (
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Új dolgozó hozzáadása
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Új dolgozó hozzáadása</DialogTitle>
                <DialogDescription>
                  Adja meg az új dolgozó adatait
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="dnev">Név</Label>
                  <Input
                    id="dnev"
                    value={formData.DNev}
                    onChange={(e) => setFormData({ ...formData, DNev: e.target.value })}
                    placeholder="pl. Minta János"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.Email}
                    onChange={(e) => setFormData({ ...formData, Email: e.target.value })}
                    placeholder="pl. janos.minta@ceg.hu"
                  />
                </div>
                <div>
                  <Label htmlFor="telefonszam">Telefonszám</Label>
                  <Input
                    id="telefonszam"
                    value={formData.Telefonszam}
                    onChange={(e) => setFormData({ ...formData, Telefonszam: e.target.value })}
                    placeholder="pl. +36301234567"
                  />
                </div>
                <div>
                  <Label htmlFor="nem">Nem</Label>
                  <Select value={formData.Nem} onValueChange={(value) => setFormData({ ...formData, Nem: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Válasszon nemet" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="férfi">Férfi</SelectItem>
                      <SelectItem value="nő">Nő</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="munkakor">Munkakör</Label>
                  <Select value={formData.Munkakor} onValueChange={(value) => setFormData({ ...formData, Munkakor: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Válasszon munkakört" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dolgozó">Dolgozó</SelectItem>
                      <SelectItem value="manager">Manager</SelectItem>
                      <SelectItem value="vezető">Vezető</SelectItem>
                      <SelectItem value="adminisztrátor">Adminisztrátor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="felhasznaloNev">Felhasználónév</Label>
                  <Input
                    id="felhasznaloNev"
                    value={formData.FelhasznaloNev}
                    onChange={(e) => setFormData({ ...formData, FelhasznaloNev: e.target.value })}
                    placeholder="pl. janos.minta"
                  />
                </div>
                <div>
                  <Label htmlFor="jelszo">Jelszó</Label>
                  <Input
                    id="jelszo"
                    type="password"
                    value={formData.Jelszo}
                    onChange={(e) => setFormData({ ...formData, Jelszo: e.target.value })}
                    placeholder="Jelszó"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="admin"
                    checked={formData.Admin}
                    onChange={(e) => setFormData({ ...formData, Admin: e.target.checked })}
                  />
                  <Label htmlFor="admin">Adminisztrátori jogok</Label>
                </div>
                <Button onClick={handleAddDolgozo} className="w-full">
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
            <CardTitle className="text-sm font-medium">Összes dolgozó</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dolgozok.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Adminok</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {dolgozok.filter(d => d.Admin).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Managerek</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {dolgozok.filter(d => d.Munkakor.toLowerCase().includes('manager') || d.Munkakor.toLowerCase().includes('vezető')).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Dolgozók</CardTitle>
            <UserX className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {dolgozok.filter(d => !d.Admin && !d.Munkakor.toLowerCase().includes('manager') && !d.Munkakor.toLowerCase().includes('vezető')).length}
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
              <Label htmlFor="filterNev">Név</Label>
              <Input
                id="filterNev"
                value={filters.nev}
                onChange={(e) => setFilters({ ...filters, nev: e.target.value })}
                placeholder="Név szerinti szűrés"
              />
            </div>
            <div>
              <Label htmlFor="filterMunkakor">Munkakör</Label>
              <Input
                id="filterMunkakor"
                value={filters.munkakor}
                onChange={(e) => setFilters({ ...filters, munkakor: e.target.value })}
                placeholder="Munkakör szerinti szűrés"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Dolgozók</CardTitle>
          <CardDescription>
            Összesen {filteredDolgozok.length} dolgozó
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Név</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Telefonszám</TableHead>
                <TableHead>Munkakör</TableHead>
                <TableHead>Jogosultság</TableHead>
                <TableHead>Felhasználónév</TableHead>
                {isAdmin && <TableHead>Műveletek</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDolgozok.map((dolgozo) => (
                <TableRow key={dolgozo.DID}>
                  <TableCell className="font-medium">{dolgozo.DNev}</TableCell>
                  <TableCell>{dolgozo.Email}</TableCell>
                  <TableCell>{dolgozo.Telefonszam || '-'}</TableCell>
                  <TableCell>{dolgozo.Munkakor}</TableCell>
                  <TableCell>{getRoleBadge(dolgozo)}</TableCell>
                  <TableCell>{dolgozo.FelhasznaloNev}</TableCell>
                  {isAdmin && (
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditDialog(dolgozo)}
                          disabled={dolgozo.DID === user?.DID}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteDolgozo(dolgozo.DID)}
                          disabled={dolgozo.DID === user?.DID}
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
            <DialogTitle>Dolgozó szerkesztése</DialogTitle>
            <DialogDescription>
              Módosítsa a dolgozó adatait
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="editDnev">Név</Label>
              <Input
                id="editDnev"
                value={formData.DNev}
                onChange={(e) => setFormData({ ...formData, DNev: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="editEmail">Email</Label>
              <Input
                id="editEmail"
                type="email"
                value={formData.Email}
                onChange={(e) => setFormData({ ...formData, Email: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="editTelefonszam">Telefonszám</Label>
              <Input
                id="editTelefonszam"
                value={formData.Telefonszam}
                onChange={(e) => setFormData({ ...formData, Telefonszam: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="editNem">Nem</Label>
              <Select value={formData.Nem} onValueChange={(value) => setFormData({ ...formData, Nem: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="férfi">Férfi</SelectItem>
                  <SelectItem value="nő">Nő</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="editMunkakor">Munkakör</Label>
              <Select value={formData.Munkakor} onValueChange={(value) => setFormData({ ...formData, Munkakor: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dolgozó">Dolgozó</SelectItem>
                  <SelectItem value="manager">Manager</SelectItem>
                  <SelectItem value="vezető">Vezető</SelectItem>
                  <SelectItem value="adminisztrátor">Adminisztrátor</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="editFelhasznaloNev">Felhasználónév</Label>
              <Input
                id="editFelhasznaloNev"
                value={formData.FelhasznaloNev}
                onChange={(e) => setFormData({ ...formData, FelhasznaloNev: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="editJelszo">Új jelszó (hagyja üresen, ha nem akarja módosítani)</Label>
              <Input
                id="editJelszo"
                type="password"
                value={formData.Jelszo}
                onChange={(e) => setFormData({ ...formData, Jelszo: e.target.value })}
                placeholder="Új jelszó"
              />
            </div>
            {isAdmin && (
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="editAdmin"
                  checked={formData.Admin}
                  onChange={(e) => setFormData({ ...formData, Admin: e.target.checked })}
                />
                <Label htmlFor="editAdmin">Adminisztrátori jogok</Label>
              </div>
            )}
            <Button onClick={handleEditDolgozo} className="w-full">
              Mentés
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}