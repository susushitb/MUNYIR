'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ThemeToggle } from '@/components/ThemeToggle';
import { InventoryManagement } from '@/components/InventoryManagement';
import { IssueReturnManagement } from '@/components/IssueReturnManagement';
import { WorkersManagement } from '@/components/WorkersManagement';
import { OrdersManagement } from '@/components/OrdersManagement';
import { ReportsManagement } from '@/components/ReportsManagement';
import { 
  Users, 
  Package, 
  ShoppingCart, 
  TrendingUp, 
  LogOut,
  Shirt,
  ArrowRightLeft,
  FileText,
  Plus,
  Settings,
  XCircle
} from 'lucide-react';

interface DashboardStats {
  totalWorkers: number;
  totalClothing: number;
  activeIssues: number;
  pendingOrders: number;
  lowStock: number;
}

interface RecentActivity {
  id: number;
  type: 'kiadas' | 'visszavetel';
  workerName: string;
  clothingType: string;
  date: string;
}

export function Dashboard() {
  const { user, logout, isAdmin, isManager, isEmployee } = useAuth();
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState<DashboardStats>({
    totalWorkers: 0,
    totalClothing: 0,
    activeIssues: 0,
    pendingOrders: 0,
    lowStock: 0
  });
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // Fetch stats
      const [workersRes, clothingRes, issuesRes, ordersRes] = await Promise.all([
        fetch('/api/dolgozok'),
        fetch('/api/ruhak'),
        fetch('/api/kiadas?onlyActive=true'),
        fetch('/api/rendelesek?status=függőben')
      ]);

      const workers = await workersRes.json();
      const clothing = await clothingRes.json();
      const issues = await issuesRes.json();
      const orders = await ordersRes.json();

      const totalClothing = clothing.reduce((sum: number, item: any) => sum + item.Mennyiseg, 0);
      const lowStock = clothing.filter((item: any) => item.Mennyiseg < 5).length;

      setStats({
        totalWorkers: workers.length,
        totalClothing,
        activeIssues: issues.length,
        pendingOrders: orders.length,
        lowStock
      });

      // Fetch recent activity
      const activityRes = await fetch('/api/kiadas?limit=10');
      const activity = await activityRes.json();
      
      const formattedActivity = activity.map((item: any) => ({
        id: item.KiadasID,
        type: item.VisszaDatum ? 'visszavetel' : 'kiadas',
        workerName: item.Dolgozo.DNev,
        clothingType: `${item.Ruha.Fajta} - ${item.Ruha.Szin} - ${item.Ruha.Meret}`,
        date: new Date(item.KiadasDatum).toLocaleDateString('hu-HU')
      }));

      setRecentActivity(formattedActivity);
    } catch (error) {
      console.error('Dashboard data fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Adatok betöltése...</div>
      </div>
    );
  }

  // Block employee access - only managers and admins can access the system
  if (isEmployee) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <XCircle className="h-6 w-6 text-red-600" />
            </div>
            <CardTitle className="text-xl text-red-600">Hozzáférés megtagadva</CardTitle>
            <CardDescription>
              Ez a rendszer csak vezetők és adminisztrátorok számára elérhető.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-sm text-gray-600">
              A Munyir munkaruhakezelő rendszer kizárólag vezetői és adminisztrátori jogosultsággal rendelkező felhasználók számára biztosít hozzáférést.
            </p>
            <Button onClick={logout} variant="outline" className="w-full">
              <LogOut className="h-4 w-4 mr-2" />
              Kijelentkezés
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'dark' : ''} bg-gray-50 dark:bg-gray-900 transition-colors duration-300`}>
      {/* Animated Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="transform transition-transform duration-300 hover:scale-105">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Munyir</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">Munkaruhakezelő Rendszer</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right transform transition-transform duration-300 hover:scale-105">
                <p className="text-sm font-medium text-gray-900 dark:text-white">{user?.DNev}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{user?.Munkakor}</p>
              </div>
              <ThemeToggle />
              <Button 
                variant="outline" 
                onClick={logout}
                className="transform transition-all duration-300 hover:scale-105 hover:shadow-md hover:bg-gray-100 dark:hover:bg-gray-800 animate-fade-in"
              >
                <LogOut className="h-4 w-4 mr-2 transition-transform duration-300 hover:rotate-12" />
                Kijelentkezés
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8 transform transition-all duration-500">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white transform transition-transform duration-300 hover:scale-105">
            Üdvözlünk, {user?.DNev}!
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            {user?.Admin ? 'Adminisztrátori felület' : 
             user?.Munkakor.toLowerCase().includes('manager') || user?.Munkakor.toLowerCase().includes('vezető') ? 
             'Manager felület' : 
             'Dolgozói felület'}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Dolgozók</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalWorkers}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Készlet</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalClothing}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Aktív kiadások</CardTitle>
              <Shirt className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeIssues}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Függő rendelések</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingOrders}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Alacsony készlet</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{stats.lowStock}</div>
            </CardContent>
          </Card>
        </div>

        {/* Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="dashboard" className="transition-all duration-300 hover:scale-105">Áttekintés</TabsTrigger>
            {(isManager || isAdmin) && (
              <TabsTrigger value="inventory" className="transition-all duration-300 hover:scale-105">Készlet</TabsTrigger>
            )}
            {(isManager || isAdmin) && (
              <TabsTrigger value="issue-return" className="transition-all duration-300 hover:scale-105">Kiadás/Visszavétel</TabsTrigger>
            )}
            {isAdmin && (
              <TabsTrigger value="workers" className="transition-all duration-300 hover:scale-105">Dolgozók</TabsTrigger>
            )}
            {(isManager || isAdmin) && (
              <TabsTrigger value="orders" className="transition-all duration-300 hover:scale-105">Rendelések</TabsTrigger>
            )}
            {(isManager || isAdmin) && (
              <TabsTrigger value="reports" className="transition-all duration-300 hover:scale-105">Jelentések</TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle>Legutóbbi aktivitás</CardTitle>
                  <CardDescription>Legutóbbi kiadások és visszvételek</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentActivity.length === 0 ? (
                      <p className="text-gray-500">Nincs recent aktivitás</p>
                    ) : (
                      recentActivity.map((activity) => (
                        <div key={activity.id} className="flex items-center space-x-4">
                          <div className={`p-2 rounded-full ${
                            activity.type === 'kiadas' ? 'bg-green-100' : 'bg-blue-100'
                          }`}>
                            {activity.type === 'kiadas' ? (
                              <Shirt className="h-4 w-4 text-green-600" />
                            ) : (
                              <ArrowRightLeft className="h-4 w-4 text-blue-600" />
                            )}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium">{activity.workerName}</p>
                            <p className="text-xs text-gray-500">{activity.clothingType}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-gray-500">{activity.date}</p>
                            <Badge variant={activity.type === 'kiadas' ? 'default' : 'secondary'}>
                              {activity.type === 'kiadas' ? 'Kiadás' : 'Visszavétel'}
                            </Badge>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Gyors műveletek</CardTitle>
                  <CardDescription>Gyakran használt funkciók</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {(isManager || isAdmin) && (
                      <>
                        <Button 
                          className="w-full justify-start transform transition-all duration-300 hover:scale-105 hover:shadow-md" 
                          variant="outline"
                          onClick={() => setActiveTab('inventory')}
                        >
                          <Shirt className="h-4 w-4 mr-2" />
                          Ruha kiadása
                        </Button>
                        <Button 
                          className="w-full justify-start transform transition-all duration-300 hover:scale-105 hover:shadow-md" 
                          variant="outline"
                          onClick={() => setActiveTab('issue-return')}
                        >
                          <ArrowRightLeft className="h-4 w-4 mr-2" />
                          Ruha visszavétele
                        </Button>
                        <Button 
                          className="w-full justify-start transform transition-all duration-300 hover:scale-105 hover:shadow-md" 
                          variant="outline"
                          onClick={() => setActiveTab('orders')}
                        >
                          <ShoppingCart className="h-4 w-4 mr-2" />
                          Új rendelés
                        </Button>
                      </>
                    )}
                    {isAdmin && (
                      <Button 
                        className="w-full justify-start transform transition-all duration-300 hover:scale-105 hover:shadow-md" 
                        variant="outline"
                        onClick={() => {
                          const tab = document.querySelector('[value="workers"]');
                          if (tab) tab.click();
                          }}
                      >
                        <Users className="h-4 w-4 mr-2" />
                        Dolgozó hozzáadása
                      </Button>
                    )}
                    <Button 
                      className="w-full justify-start transform transition-all duration-300 hover:scale-105 hover:shadow-md" 
                      variant="outline"
                      onClick={() => setActiveTab('reports')}>
                    <FileText className="h-4 w-4 mr-2" />
                    Jelentések
                  </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Other tab contents will be added in separate components */}
          <TabsContent value="inventory">
            <InventoryManagement />
          </TabsContent>

          <TabsContent value="issue-return">
            <IssueReturnManagement />
          </TabsContent>

          <TabsContent value="workers">
            <WorkersManagement />
          </TabsContent>

          <TabsContent value="orders">
            <OrdersManagement />
          </TabsContent>

          <TabsContent value="reports">
            <ReportsManagement />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}