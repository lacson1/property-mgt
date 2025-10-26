import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Properties from './components/Properties';
import Maintenance from './components/Maintenance';
import Finance from './components/Finance';
import Guidance from './components/Guidance';
import PropertyDetail from './components/PropertyDetail';
import Tenants from './components/Tenants';
import Header from './components/Header';
import Auth from './components/Auth';
import { View, Property, MaintenanceRequest, Transaction, Document, Tenant, PropertyStatus } from './types';
import { triageMaintenanceRequest, extractDocumentInfo } from './services/geminiService';
import * as apiService from './services/apiService';
import { ApiError } from './services/apiService';
import { NotificationProvider, useNotification } from './components/Notification';

const App: React.FC = () => (
    <NotificationProvider>
        <AppContent />
    </NotificationProvider>
);

const AppContent: React.FC = () => {
  const { addNotification } = useNotification();
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Data states
  const [properties, setProperties] = useState<Property[]>([]);
  const [maintenanceRequests, setMaintenanceRequests] = useState<MaintenanceRequest[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  
  const handleLogout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    // Clear all data
    setProperties([]);
    setTenants([]);
    setMaintenanceRequests([]);
    setTransactions([]);
    setDocuments([]);
    setCurrentView('dashboard');
  }, []);

  const fetchData = useCallback(async (authToken: string) => {
    try {
      // Fetch all data in parallel for a faster load time
      const [props, tenantsData, maintenanceData, transactionsData] = await Promise.all([
        apiService.getProperties(authToken),
        apiService.getTenants(authToken),
        apiService.getMaintenanceRequests(authToken),
        apiService.getTransactions(authToken),
      ]);
      
      setProperties(props);
      setTenants(tenantsData);
      setMaintenanceRequests(maintenanceData);
      setTransactions(transactionsData);

      // Documents are still handled locally for now
      setDocuments([]);

    } catch (error) {
      console.error("Failed to fetch data:", error);
      if (error instanceof ApiError && error.status === 401) {
        addNotification('Your session has expired. Please log in again.', 'info');
        handleLogout();
      } else {
        addNotification(error instanceof Error ? error.message : 'Failed to load portfolio data.');
      }
    }
  }, [addNotification, handleLogout]);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (storedToken && storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setToken(storedToken);
      setUser(parsedUser);
      fetchData(storedToken);
    }
    setIsLoading(false);
  }, [fetchData]);

  useEffect(() => {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
    }
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const handleAuthSuccess = (data: { token: string; name: string; email: string }) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify({ name: data.name, email: data.email }));
    setToken(data.token);
    setUser({ name: data.name, email: data.email });
    fetchData(data.token);
  };
  
  const handleSelectProperty = (property: Property) => {
    setSelectedProperty(property);
    setCurrentView('properties');
  };

  const handleBackToProperties = () => {
    setSelectedProperty(null);
  };

  const handleAddRequest = async (propertyId: string, issue: string) => {
    if (!token) throw new Error("Authentication token not found.");
    const triageResult = await triageMaintenanceRequest(issue, token);
    const newRequestData = {
        propertyId,
        issue,
        status: triageResult.status,
        urgency: triageResult.urgency,
        suggestedTradesperson: triageResult.suggestedTradesperson,
        reportedDate: new Date().toISOString().split('T')[0],
        cost: 0,
    };
    
    const newRequest = await apiService.addMaintenanceRequest(newRequestData, token);
    setMaintenanceRequests(prev => [newRequest, ...prev]);
  };

  const handleAddTransaction = async (newTransactionData: Omit<Transaction, 'id' | 'propertyAddress'>) => {
      if (!token) throw new Error("Authentication token not found.");
      const newTransaction = await apiService.addTransaction(newTransactionData, token);
      setTransactions(prev => [newTransaction, ...prev].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  };

   const handleAddTenant = async (tenantData: Omit<Tenant, 'id' | 'propertyAddress'>) => {
        if (!token) throw new Error("Authentication token not found.");
        const newTenant = await apiService.addTenant(tenantData, token);
        setTenants(prev => [...prev, newTenant]);
        // The backend handles setting the property to occupied, so we update the frontend to match.
        setProperties(prev => prev.map(p => p.id === tenantData.propertyId ? { ...p, status: PropertyStatus.Occupied } : p));
    };
  
  const fileToDataUrl = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleAddDocument = async (propertyId: string, file: File) => {
    if (!token) throw new Error("Authentication token not found.");
    const dataUrl = await fileToDataUrl(file);
    const base64Data = dataUrl.split(',')[1];
    
    const tempId = `temp_${Date.now()}`;
    const tempDoc: Document = {
      id: tempId,
      propertyId,
      fileName: file.name,
      fileType: file.type,
      fileDataUrl: dataUrl,
      expiryDate: 'extracting...'
    };
    setDocuments(prev => [...prev, tempDoc]);

    try {
        const documentInfo = await extractDocumentInfo(base64Data, file.type, token);
        
        // This would be an API call to save the document
        const finalDoc: Document = {
            ...tempDoc,
            id: `doc_${Date.now()}`,
            expiryDate: documentInfo.expiryDate,
        };
        
        setDocuments(prev => prev.map(d => d.id === tempId ? finalDoc : d));
    } catch (e) {
        console.error("Failed to extract document info", e);
        setDocuments(prev => prev.map(d => d.id === tempId ? {...d, expiryDate: 'extraction-failed'} : d));
        throw e; // Re-throw to be caught by the component
    }
  };

  if (isLoading) {
    // Optional: Add a nice loading spinner for the initial auth check
    return <div className="h-screen w-full flex items-center justify-center bg-slate-50 dark:bg-slate-900"><p>Loading...</p></div>;
  }

  if (!token) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }

  const renderView = () => {
    if (currentView === 'properties' && selectedProperty) {
        return <PropertyDetail 
                    property={selectedProperty} 
                    onBack={handleBackToProperties}
                    maintenanceRequests={maintenanceRequests.filter(r => r.propertyId === selectedProperty.id)}
                    transactions={transactions.filter(t => t.propertyId === selectedProperty.id)}
                    documents={documents.filter(d => d.propertyId === selectedProperty.id)}
                    tenants={tenants}
                    onAddDocument={handleAddDocument}
                />;
    }

    switch (currentView) {
      case 'dashboard':
        return <Dashboard properties={properties} maintenanceRequests={maintenanceRequests} tenants={tenants} token={token} />;
      case 'properties':
        return <Properties properties={properties} onSelectProperty={handleSelectProperty} />;
      case 'tenants':
        return <Tenants tenants={tenants} properties={properties} onAddTenant={handleAddTenant} />;
      case 'maintenance':
        return <Maintenance maintenanceRequests={maintenanceRequests} properties={properties} onAddRequest={handleAddRequest} />;
      case 'finance':
        return <Finance properties={properties} transactions={transactions} onAddTransaction={handleAddTransaction} />;
      case 'guidance':
        return <Guidance token={token} />;
      default:
        return <Dashboard properties={properties} maintenanceRequests={maintenanceRequests} tenants={tenants} token={token} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
      <Sidebar 
        currentView={currentView} 
        setCurrentView={setCurrentView} 
        theme={theme} 
        toggleTheme={toggleTheme}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)} 
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          onMenuClick={() => setIsSidebarOpen(true)}
          user={user}
          onLogout={handleLogout}
        />
        <div className="flex-1 overflow-y-auto">
          {renderView()}
        </div>
      </div>
    </div>
  );
};

export default App;